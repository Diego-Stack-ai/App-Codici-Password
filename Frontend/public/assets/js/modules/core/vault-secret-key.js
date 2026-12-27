// Format v1 uses 160 random bits encoded as 32 RFC 4648 Base32 characters.
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const KEY_LENGTH = 32;

export function generateOfflineCode() {
    const random = globalThis.crypto.getRandomValues(new Uint8Array(KEY_LENGTH));
    try {
        // Each byte supplies five uniformly distributed bits.
        return Array.from(random, byte => ALPHABET[byte & 31]).join('');
    } finally {
        random.fill(0);
    }
}

export function encode32Bytes(bytes) {
    if (bytes.length !== 32) throw Error('Expected 32 bytes');
    let bits = 0, buffer = 0, text = '';
    for (const byte of bytes) {
        buffer = (buffer << 8) | byte;
        bits += 8;
        while (bits >= 5) {
            bits -= 5;
            text += ALPHABET[(buffer >>> bits) & 31];
        }
    }
    return text + ALPHABET[(buffer << (5 - bits)) & 31];
}

export function generateSecretKey() {
    const bytes = crypto.getRandomValues(new Uint8Array(32));
    try { return encode32Bytes(bytes); } finally { bytes.fill(0); }
}


// Normalize display separators only. Keep the canonical validator and password untouched.
function setupKeyInput(key,pass,note){
    key.autocomplete='off';
    key.setAttribute('data-1p-ignore','true');
    key.setAttribute('data-lpignore','true');
    key.setAttribute('autocorrect','off');
    note.id='vault-key-feedback';
    note.style.fontWeight='600';
    note.setAttribute('aria-atomic','true');
    for(const input of [key,pass]){
        input.setAttribute('aria-describedby',note.id);
        input.addEventListener('input',()=>{
            note.textContent='';
            key.removeAttribute('aria-invalid');
            pass.removeAttribute('aria-invalid');
        });
    }
    function invalid(input,message){
        input.setAttribute('aria-invalid','true');
        note.textContent=message;
        const field=input.getBoundingClientRect();
        const text=note.getBoundingClientRect();
        if(field.top<0||field.bottom>innerHeight||text.top<0||text.bottom>innerHeight)
            note.scrollIntoView({block:'center'});
        return null;
    }
    return ()=>{
        if(!pass.value)return invalid(pass,'Inserisci la password utente.');
        if(key.value.length>256)return invalid(key,'Secret Key troppo lunga. Copia soltanto la chiave.');
        const raw=key.value.replace(/[\s\u200B\uFEFF]/gu,'').replace(/[\u2010-\u2014\u2212]/gu,'-').replace(/[a-z]/g,c=>c.toUpperCase());
        if(!raw)return invalid(key,'Inserisci la Secret Key.');
        if(/[^A-Z2-7-]/.test(raw))return invalid(key,'Secret Key con caratteri non validi. Usa solo lettere A–Z e cifre 2–7. Controlla la compilazione automatica.');
        const count=raw.replaceAll('-','').length;
        if(count===32)return invalid(key,'Hai inserito 32 caratteri. Verifica di non aver copiato il codice offline al posto della Secret Key.');
        if(count!==52)return invalid(key,'Secret Key di '+count+' caratteri. Ne servono 52.');
        try{return normalize256(raw)}
        catch{return invalid(key,'Controlla il formato della Secret Key. Ricopiala per intero senza modificarla.')}
    };
}
export function normalize256(value) {
    if (typeof value !== 'string' || value.length > 64) throw Error('Invalid Security Key');
    const raw = /^(?:[A-Z2-7]{4}-){12}[A-Z2-7]{4}$/.test(value) ? value.replaceAll('-', '') : value;
    if (!/^[A-Z2-7]{51}[AQ]$/.test(raw) || raw.length !== 52) throw Error('Invalid Security Key');
    return raw;
}

export function normalizeSecretKey(value) {
    if (typeof value !== 'string' || value.length > 128) throw new TypeError('SECRET_KEY_INVALID');
    if (value.length >= 52) return normalize256(value);
    const key = value.replace(/[ -]/g, '');
    if (key.length !== KEY_LENGTH || /[^A-Z2-7]/.test(key)) throw new TypeError('SECRET_KEY_INVALID');
    return key;
}

export function formatSecretKey(value) {
    return normalizeSecretKey(value).match(/.{4}/g).join('-');
}

const encoder = new TextEncoder();
const envelopeType = 'vault-secret-key-envelope';

function envelopeContext(uid) {
    if (typeof uid !== 'string' || !uid || uid.length > 128) throw new TypeError('VAULT_UID_INVALID');
    return encoder.encode(JSON.stringify(['CodiciPassword', envelopeType, 1, uid]));
}

function base64(bytes) {
    return btoa(String.fromCharCode(...bytes));
}

function readBase64(value, size) {
    if (typeof value !== 'string' || value.length !== 4 * Math.ceil(size / 3)) {
        throw new TypeError('SECRET_KEY_ENVELOPE_INVALID');
    }
    const bytes = Uint8Array.from(atob(value), character => character.charCodeAt(0));
    if (bytes.length !== size || base64(bytes) !== value) throw new TypeError('SECRET_KEY_ENVELOPE_INVALID');
    return bytes;
}

async function deriveWrappingKey(secretKey, salt, context, usage) {
    const bytes = encoder.encode(normalizeSecretKey(secretKey));
    try {
        const input = await crypto.subtle.importKey('raw', bytes, 'HKDF', false, ['deriveKey']);
        return await crypto.subtle.deriveKey(
            {name: 'HKDF', hash: 'SHA-256', salt, info: context},
            input, {name: 'AES-GCM', length: 256}, false, [usage]
        );
    } finally {
        bytes.fill(0);
    }
}

export async function wrapVaultKeyWithSecretKey(vaultKey, secretKey, uid) {
    const context = envelopeContext(uid);
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const plaintext = readBase64(vaultKey, 32);
    try {
        const key = await deriveWrappingKey(secretKey, salt, context, 'encrypt');
        const ciphertext = await crypto.subtle.encrypt({name: 'AES-GCM', iv, additionalData: context}, key, plaintext);
        return {version: 1, type: envelopeType, salt: base64(salt), iv: base64(iv), wrappedKey: base64(new Uint8Array(ciphertext))};
    } finally {
        plaintext.fill(0);
    }
}

export async function unwrapVaultKeyWithSecretKey(envelope, secretKey, uid) {
    if (envelope?.version !== 1 || envelope?.type !== envelopeType) throw new TypeError('SECRET_KEY_ENVELOPE_INVALID');
    const context = envelopeContext(uid);
    const salt = readBase64(envelope.salt, 16);
    const iv = readBase64(envelope.iv, 12);
    const ciphertext = readBase64(envelope.wrappedKey, 48);
    const key = await deriveWrappingKey(secretKey, salt, context, 'decrypt');
    const plaintext = new Uint8Array(await crypto.subtle.decrypt({name: 'AES-GCM', iv, additionalData: context}, key, ciphertext));
    try {
        return base64(plaintext);
    } finally {
        plaintext.fill(0);
    }
}

/**
 * Ask the caller to present the kit and collect the user's copy before returning
 * an envelope for registration. Cancellation or an incorrect copy returns no envelope.
 */
export async function prepareSecretKeyEnrollment(vaultKey, uid, confirmFromKit) {
    const secretKey = generateSecretKey();
    const envelope = await wrapVaultKeyWithSecretKey(vaultKey, secretKey, uid);
    const enteredKey = await confirmFromKit(formatSecretKey(secretKey));
    if (enteredKey === null) return null;
    await unwrapVaultKeyWithSecretKey(envelope, enteredKey, uid);
    return envelope;
}

export async function deriveVaultAuthKey(keyMaterial, uid) {
    if (typeof uid !== 'string' || !uid || uid.length > 128) throw new TypeError('VAULT_UID_INVALID');
    if (typeof keyMaterial !== 'string') throw new TypeError('VAULT_PRIMARY_KEY_INVALID');
    const encoded = keyMaterial.startsWith('CPVK2:')
        ? JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(keyMaterial.slice(6)), character => character.charCodeAt(0))))?.primaryKey
        : keyMaterial;
    const primary = readBase64(encoded, 32);
    try {
        const input = await crypto.subtle.importKey('raw', primary, 'HKDF', false, ['deriveBits']);
        const bits = new Uint8Array(await crypto.subtle.deriveBits({
            name: 'HKDF', hash: 'SHA-256', salt: encoder.encode(uid),
            info: encoder.encode('CodiciPassword:vault-auth:v1')
        }, input, 256));
        try {
            return base64(bits).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
        } finally {
            bits.fill(0);
        }
    } finally {
        primary.fill(0);
    }
}

/** Select from an authoritative account state read by the caller. */
export async function resolveVaultUnlockMaterial({uid, state, readSecretKey, readPassword, readPair, unlockLegacy, assertCurrent}) {
    assertCurrent();
    if (state?.uid !== uid || !uid) throw new Error('VAULT_UNLOCK_STATE_INVALID');
    if (state.mode === 'legacy') {
        const material = await unlockLegacy();
        assertCurrent();
        return material;
    }
    if (state.mode !== 'secret-key' || !Number.isSafeInteger(state.generation) ||
        state.generation < 1 || state.envelopeGeneration !== state.generation || !state.envelope) {
        throw new Error('VAULT_UNLOCK_STATE_INVALID');
    }
    if (state.envelope.version === 2 && readPair) {
        const pair=await readPair(state);
        assertCurrent();
        if (!pair) return null;
        try {
            const {open}=await import('./vault-two-factor.js');
            assertCurrent();
            const material=await open(state.envelope,state,'unlock',pair);
            assertCurrent();
            return material;
        } finally {pair.password=pair.secretKey='';}
    }
    const secretKey = await readSecretKey();
    assertCurrent();
    if (secretKey === null) return null;
    let material;
    if (state.envelope.version === 2) {
        const password = await readPassword();
        assertCurrent();
        if (password === null) return null;
        const {open} = await import('./vault-two-factor.js');
        material = await open(state.envelope, state, 'unlock', {secretKey, password});
    } else {
        material = await unwrapVaultKeyWithSecretKey(state.envelope, secretKey, uid);
    }
    assertCurrent();
    return material;
}

export async function unlockVaultFromServer({readUnlockState, ...options}) {
    options.assertCurrent();
    const state = await readUnlockState();
    return resolveVaultUnlockMaterial({...options, state});
}

export async function unlockVaultForManager({uid, assertCurrent, showInputModal, options, accept, unlockLegacy}) {
    let usedLegacy = false;
    const material = await unlockVaultFromServer({
        uid, assertCurrent, readUnlockState: options.readUnlockState, readPair:options.takePair??(()=>requestPair(options.signal)),
        readSecretKey: async () => (await showInputModal('SBLOCCO VAULT', '', 'Secret Key',
            'Inserisci o incolla la Secret Key dal kit.', {vaultSecret: true, signal: options.signal})) || null,
        readPassword: async () => (await showInputModal('SBLOCCO VAULT', '', 'Password utente',
            'Inserisci la password.', {vaultSecret: true, signal: options.signal})) || null,
        unlockLegacy: () => {
            usedLegacy = true;
            return unlockLegacy();
        }
    });
    assertCurrent();
    if (!material) throw new Error('Chiave di crittografia non fornita.');
    return usedLegacy ? material : accept(material);
}

function requestPair(signal) {
    if (signal?.aborted || document.hidden || !globalThis.isSecureContext || window.top!==window) throw Error('VAULT_SESSION');
    return new Promise((resolve,reject)=>{
        const modal=document.createElement('div');
        modal.className='modal-overlay active';
        modal.id='protocol-input-modal';
        const dialog=document.createElement('div');
        dialog.className='modal-box';
        dialog.style.cssText='max-height:85dvh;overflow-y:auto';
        modal.append(dialog);
        function add(tag,text,cls,parent=dialog){
            const el=document.createElement(tag);
            el.textContent=text;el.className=cls;
            if(tag==='button')el.type='button';
            parent.append(el);return el;
        }
        add('h3','Sblocca','modal-title');
        add('p','Usa la password di accesso e la Secret Key della migrazione.','modal-text');
        function field(id,title){
            const label=add('label',title,'modal-input-label');
            const input=add('input','','glass-field modal-input-glass');
            input.id=input.name=label.htmlFor=id;
            input.type='password';input.autocomplete='off';input.spellcheck=false;
            input.setAttribute('autocapitalize','off');
            input.setAttribute('data-1p-ignore','true');
            input.setAttribute('data-lpignore','true');
            const toggle=add('button','Mostra','btn-modal btn-secondary');
            toggle.setAttribute('aria-label','Visibilità '+title);
            toggle.setAttribute('aria-pressed','false');
            toggle.onclick=()=>{
                const show=input.type==='password';
                input.type=show?'text':'password';
                toggle.textContent=show?'Nascondi':'Mostra';
                toggle.setAttribute('aria-pressed',String(show));
            };
            return input;
        }
        const pass=field('vault-account-password','Password utente');
        const key=field('vault-secret-key','Secret Key');
        const note=add('p','','modal-text');note.setAttribute('role','alert');
        const actions=add('div','','modal-actions');
        const cancel=add('button','Annulla','btn-modal btn-secondary',actions);
        const confirm=add('button','Sblocca','btn-modal btn-primary',actions);
        let scope,done=false;
        function finish(value,error){
            if(done)return;
            done=true;pass.value=key.value='';
            signal?.removeEventListener('abort',stop);
            modal.remove();scope?.close();
            if(error)reject(error);else resolve(value);
        }
        const stop=()=>finish(null);
        cancel.onclick=stop;
        const readKey=setupKeyInput(key,pass,note);
        function submit(){
            if(done||signal?.aborted||document.hidden)return stop();
            const secretKey=readKey();
            if(secretKey)finish({secretKey,password:pass.value});
        }
        confirm.onclick=submit;
        for(const input of [pass,key])input.onkeydown=e=>{
            if(e.key==='Enter'&&!e.isComposing){
                e.preventDefault();
                if(input===pass)key.focus();else submit();
            }
        };
        signal?.addEventListener('abort',stop,{once:true});
        document.body.append(modal);
        try{
            scope=window.vaultFrameNavigation?.beginModalFocus({modal,dialog,onCancel:stop,signal});
            if(!scope)throw Error('VAULT_FOCUS');
            pass.focus();
        }catch(e){finish(null,e)}
    });
}

// No protected child, unlock operation or decrypted material exists during entry.
export function collectLockedPair({signal,deadline,identity}){
 if(!globalThis.isSecureContext || window.top!==window||window!==window.top||!Number.isFinite(deadline)) throw Error('VAULT_SCOPE');
 return new Promise((resolve,reject)=>{
  const panel=document.createElement('dialog');
  panel.id='vault-entry';
  const create=(tag,text='')=>{const el=document.createElement(tag);el.textContent=text;panel.append(el);return el};
  const title=create('h2','Sblocca');title.id='entry-title';panel.setAttribute('aria-labelledby',title.id);
  create('p','Puoi passare alle Note. La cassaforte resta chiusa fino alla verifica.');
  const clock=create('p');
  const controls=[];
  function field(label,id){
   create('label',label).htmlFor=id;
   const input=create('input'); input.id=id;input.type='password';input.autocomplete='off';
   input.spellcheck=false;input.autocapitalize='off';
   const toggle=create('button','Mostra');toggle.type='button';
   toggle.setAttribute('aria-label','Visibilità '+label);
   function mask(){input.type='password';toggle.textContent='Mostra';toggle.setAttribute('aria-pressed','false')}
   mask();controls.push(mask);
   toggle.onclick=()=>{if(!check()||document.hidden)return;if(input.type==='text')return mask();input.type='text';toggle.textContent='Nascondi';toggle.setAttribute('aria-pressed','true')};
   return input;
  }
  const pass=field('Password utente','vault-account-password'),key=field('Secret Key','vault-secret-key');
  const note=create('p');note.setAttribute('role','alert');
  const submit=create('button','Sblocca');submit.className='primary';
  const cancel=create('button','Annulla');
  const end=performance.now()+Math.min(300000,deadline-Date.now());
  let done=false,timer;
  const events=new AbortController();
  function finish(reason,secretKey){
   if(done)return;
   done=true;clearInterval(timer);events.abort();
   const pair=reason?null:{password:pass.value,secretKey};
   pass.value=key.value='';panel.close();panel.remove();
   if(reason)reject(Error(reason));else resolve(pair);
  }
  function check(){
   if(done)return false;
   const left=Math.min(deadline-Date.now(),end-performance.now());
   if(left<=0){finish('EXPIRED');return false}
   if(signal.aborted||!identity()||!navigator.onLine){finish('INTERRUPTED');return false}
   const seconds=Math.ceil(left/1000);
   clock.textContent='Tempo restante '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
   return true;
  }
  function visibility(){
   controls.forEach(mask=>mask());
   panel.style.visibility='hidden';
   if(check()&&!document.hidden)panel.style.visibility='visible';
  }
  const listen=(target,type,fn)=>target.addEventListener(type,fn,{signal:events.signal});
  listen(document,'visibilitychange',visibility);
  for(const [t,e] of [[window,'offline'],[window,'pagehide'],[window,'private-auth-blocked'],[signal,'abort']])listen(t,e,()=>finish('INTERRUPTED'));
  cancel.onclick=()=>finish('CANCELLED');
  panel.oncancel=e=>{e.preventDefault();finish('CANCELLED')};
  const readKey=setupKeyInput(key,pass,note);
  submit.onclick=()=>{
   if(!check()||document.hidden)return;
   const secretKey=readKey();
   if(secretKey)finish(null,secretKey);
  };
  pass.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();key.focus()}};
  key.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();submit.click()}};
  if(!check())return;
  document.body.append(panel);
  try{panel.showModal();visibility();timer=setInterval(check,500)}catch{finish('INTERRUPTED')}
 });
}
