import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const root=new URL('../Frontend/public/assets/js/modules/azienda/',import.meta.url);
async function moduleFile(file){return import('data:text/javascript;base64,'+Buffer.from(await readFile(new URL(file,root),'utf8')).toString('base64'));}
const model=await moduleFile('company-profile-model.js');
const {buildCompanyVCard}=await moduleFile('company-vcard.js');
test('telefono aziendale nel QR richiede consenso esplicito e non inietta proprietà', () => {
 const data={telefonoAzienda:'111\r\nEMAIL:iniettata',referenteCellulare:'222'};
 for (const value of [undefined,false,'true']) assert.doesNotMatch(buildCompanyVCard({...data,qrConfig:{telefonoAzienda:value}}),/111/);
 const card=buildCompanyVCard({...data,qrConfig:{telefonoAzienda:true}});
 assert.match(card,/TEL;TYPE=WORK:111\\nEMAIL:iniettata/);
 assert.match(card,/TEL;TYPE=CELL:222/); assert.doesNotMatch(card,/\nEMAIL:iniettata/);
});
async function controller(file,deps,names){const src=(await readFile(new URL(file,root),'utf8')).replace(/import\s+(?!\()[\s\S]*?\sfrom\s*['"][^'"]+['"];?/g,'').replace(/export\s+(?=(async\s+)?function|const|let)/g,'').replace('await import("/assets/js/vendor/firebase-runtime.js")','fakeRuntime');return new Function(...Object.keys(deps),src+'\nreturn {'+names.join(',')+'};')(...Object.values(deps));}

test('email legacy e aggiuntive: collegamento e scollegamento conservano credenziali e metadati',()=>{
 const data={aziendaEmail:'old@example.test',aziendaEmailPassword:'cipher:original',emails:{extra:[{email:'extra@example.test',password:'cipher:extra',username:'user',custom:42}]},telefonoAzienda:'123'};
 const before=structuredClone(data);
 for(const contact of model.companyProfileContacts(data).emails){const linked=model.companyContactLinkPatch(data,contact,'email',{linkedAccountId:'a',linkedAccountCompanyId:'c'});const merged={...data,...linked};const fresh=model.findCompanyProfileContact(merged,'email',contact.id);assert.equal(fresh.password,contact.password);const unlinked=model.companyContactLinkPatch(merged,fresh,'email',{linkedAccountId:'',linkedAccountCompanyId:''});assert.equal(model.findCompanyProfileContact({...merged,...unlinked},'email',contact.id).password,contact.password);}
 assert.deepEqual(data,before);assert.doesNotMatch(JSON.stringify(model.companyProfileDraft(model.companyProfileContacts(data).emails[0],'source','email','owner')),/cipher:original/);
});

test('rimozione password esplicita pulisce sia lo slot email sia il fallback PEC',()=>{
 const data={aziendaEmail:'pec@example.test',aziendaEmailPassword:'cipher:root',emails:{pec:{email:'pec@example.test',password:'cipher:slot'},extra:[{id:'extra',email:'extra@example.test',password:'cipher:extra'}]}};
 const pec=model.companyProfileContacts(data).emails.find(item=>item.id==='pec');
 const pecPatch=model.companyContactLinkPatch(data,pec,'email',{linkedAccountId:'a',linkedAccountCompanyId:''},{clearPassword:true});
 assert.equal(pecPatch.emails.pec.password,'');assert.equal(pecPatch.aziendaEmailPassword,'');
 const extra=model.companyProfileContacts(data).emails.find(item=>item.id==='extra');
 const extraPatch=model.companyContactLinkPatch(data,extra,'email',{linkedAccountId:'b',linkedAccountCompanyId:''},{clearPassword:true});
 assert.equal(extraPatch.emails.extra[0].password,'');assert.equal(extraPatch.aziendaEmailPassword,undefined);
});

test('classifica le password del Profilo senza normalizzare o perdere spazi',()=>{
 assert.equal(model.classifyCompanyProfilePassword('', 'account'),'profile-empty');
 assert.equal(model.classifyCompanyProfilePassword('profilo', ''),'account-empty');
 assert.equal(model.classifyCompanyProfilePassword(' uguale ', ' uguale '),'same');
 assert.equal(model.classifyCompanyProfilePassword(' uguale ', 'uguale'),'different');
});

test('tessera: selezione rispettata, valori escapati e credenziali escluse',()=>{
 const card=buildCompanyVCard({ragioneSociale:'Nome\nTEL:iniettato',aziendaEmail:'pec@example.test',aziendaEmailPassword:'SECRET',emails:{pec:{password:'SECRET2'},amministrazione:{email:'admin@example.test'},extra:[{email:'hidden@example.test',qr:false,password:'SECRET3'}]},note:'PRIVATE-NOTE',qrConfig:{aziendaEmail:false,adminEmail:true}});
 assert.doesNotMatch(card,/SECRET|PRIVATE-NOTE|pec@example|hidden@example|\nTEL:iniettato/);assert.match(card,/admin@example.test/);assert.match(card,/Nome\\nTEL:iniettato/);
});

async function companySaveFixture({siteUtility=false,conflict=false,changedEmail=false,locked=false,reordered=false,removePhone=false,phoneConflict=false,linkedPhone=false,createCompany=false}={}){
 const original={emails:{pec:{email:'pec@example.test',password:'cipher: old ',linkedAccountId:'a',linkedAccountCompanyId:'c',username:'user',custom:42},extra:[]},qrConfig:{custom:true}};
 if(removePhone || phoneConflict || linkedPhone) original.telefonoAzienda='0123456';
 if(linkedPhone) original.phoneAccountLinks={telefonoAzienda:{linkedAccountId:'phone-account'}};
 if(siteUtility){
   original.altreSedi=[{id:'site',tipo:'Operativa'}];
   original.siteUtilities=[{id:'u',siteId:'site',value:'synthetic-cipher'}];
 }
 const remote=structuredClone(original);
 if(reordered) remote.emails={extra:[],pec:Object.fromEntries(Object.entries(original.emails.pec).reverse())};
 if(phoneConflict) remote.telefonoAzienda='999999';
 const inputs=new Map();const get=id=>{if(!inputs.has(id))inputs.set(id,{value:'',disabled:false});return inputs.get(id);};
 for(const [id,value] of Object.entries({'ragione-sociale':'Fixture','email-pec':changedEmail?'different@example.test':'pec@example.test','email-pec-password':' old ','type-pec':'PEC','type-amministrazione':'Amministrazione','type-personale':'Personale'}))get(id).value=value;
 if(!removePhone)get('telefono-azienda').value=original.telefonoAzienda || '';
 const writes=[];const messages=[];const redirects=[];const state={currentUid:'owner',currentAziendaId:createCompany?null:'company',originalCompany:original,formLoaded:true,selectedFiles:[],existingAttachments:[]};
 const ctrl=await controller('ma_save.js',{state,fakeRuntime:{collection:(...parts)=>parts,addDoc:async(_ref,data)=>{writes.push(data);return{id:'created-company'};}},db:{},doc:(...p)=>p,runTransaction:async(db,cb)=>{const staged=[];await cb({get:async()=>({exists:()=>true,data:()=>conflict?{...remote,emails:{}}:remote}),update:(ref,data)=>staged.push(data)});writes.push(...staged);},serverTimestamp:()=>1,window:{location:{replace:url=>redirects.push(url)}},document:{getElementById:get,querySelectorAll:()=>[]},ensureVaultKeyMaterial:async()=>locked?null:'key',encrypt:async value=>value?'cipher:'+value:'',showToast:(message)=>messages.push(message),t:k=>k,logError:()=>{},setTimeout:()=>{},createElement:()=>({}),setChildren:()=>{}},['saveAzienda']);
 await ctrl.saveAzienda();return {writes,original,messages,redirects};
}
test('modifica azienda conserva link, username, password con spazi e configurazione QR',async()=>{const {writes,original}=await companySaveFixture();assert.equal(writes.length,1);assert.deepEqual(writes[0].emails.pec,{...original.emails.pec,tipo:'PEC',note:''});assert.equal(writes[0].qrConfig.custom,true);});
for(const condition of ['conflict','changedEmail','locked'])test('modifica azienda bloccata senza perdita dati: '+condition,async()=>{assert.deepEqual((await companySaveFixture({[condition]:true})).writes,[]);});

test('elimina telefono non collegato anche quando Firestore riordina le chiavi delle email',async()=>{
 const {writes,original}=await companySaveFixture({removePhone:true,reordered:true});
 assert.equal(writes.length,1);assert.equal(writes[0].telefonoAzienda,'');
 assert.equal(original.telefonoAzienda,'0123456');
 assert.equal(writes[0].emails.pec.linkedAccountId,'a');
});
test('conflitto reale sul telefono blocca la cancellazione senza sovrascrivere il dato remoto',async()=>{
 const {writes,messages}=await companySaveFixture({removePhone:true,phoneConflict:true});
 assert.deepEqual(writes,[]);assert.ok(messages.some(message=>message.startsWith('Contatti modificati')));
});
test('telefono collegato richiede scollegamento e non segnala un falso conflitto',async()=>{
 const {writes,messages}=await companySaveFixture({removePhone:true,linkedPhone:true,reordered:true});
 assert.deepEqual(writes,[]);assert.ok(messages.some(message=>message.startsWith('Scollega')));
 assert.equal(messages.some(message=>message.startsWith('Contatti modificati')),false);
});

test('dopo salvataggio confermato ritorna subito al dettaglio richiedendo dati aggiornati',async()=>{
 const {writes,redirects}=await companySaveFixture({removePhone:true});
 assert.equal(writes.length,1);assert.deepEqual(redirects,['dati_azienda.html?id=company&afterWrite=1']);
});
test('un salvataggio respinto non naviga e non dichiara dati aggiornati',async()=>{
 const {redirects}=await companySaveFixture({phoneConflict:true});assert.deepEqual(redirects,[]);
});

test('dopo creazione confermata apre subito la nuova azienda con richiesta server',async()=>{
 const {writes,redirects}=await companySaveFixture({createCompany:true});
 assert.equal(writes.length,1);assert.deepEqual(redirects,['dati_azienda.html?id=created-company&afterWrite=1']);
});

import purge from '../functions/archive-purge-service.js';
test('sede con utenza conservata: nessuna scrittura',async()=>{
 const {writes,original,messages}=await companySaveFixture({siteUtility:true});
 assert.deepEqual(writes,[]);assert.ok(messages.some(text=>text.includes('utenze associate')));
 assert.equal(original.siteUtilities[0].siteId, original.altreSedi[0].id);
});
test('purge selettivo e ricollegamento a un altro account',()=>{
 const item={id:'u',siteId:'site',value:'synthetic-cipher',linkedAccountId:'old',linkedAccountCompanyId:'c'};
 const other={...item,id:'u2',linkedAccountCompanyId:'another'};
 const data={siteUtilities:[item,other]};
 const patch=purge.planProfileReferenceCleanup(data,{context:'company',companyId:'c',accountId:'old'},{company:true});
 const clean={...data,...patch}, utility=model.findCompanyProfileContact(clean,'utility','u');
 assert.equal(utility.linkedAccountId,'');assert.deepEqual(patch.siteUtilities[1],other);
 const next=model.companyContactLinkPatch(clean,utility,'utility',{linkedAccountId:'new',linkedAccountCompanyId:'c'});
 assert.deepEqual(next.siteUtilities,[{...item,linkedAccountId:'new'},other]);
});
