import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import {testTranslate} from './helpers/test-translator.mjs';
const base='../Frontend/public/assets/js/modules/shared/';
const sources=await Promise.all(['account-widget-lifecycle.js','account-shared-credentials.js','account-embedded-widgets.js'].map(async name=>(await readFile(new URL(base+name,import.meta.url),'utf8')).replace(/^import[\s\S]*?;\r?\n/gm,'').replace(/export (async )?function/g,(_,a)=>`${a||''}function`)));
const deferred=()=>{let resolve;return {promise:new Promise(r=>resolve=r),resolve}};
function fixture(which=1){
 const nodes=[], listeners=new Set(), toasts=[], writes=[], globalListeners=new Map();
 class Node {
  constructor(tag,props={},children=[]){this.tag=tag;this.children=[];this.value='';this.dataset={};this.events={};Object.assign(this,props);const classes=new Set((this.className||'').split(' '));this.classList={add:x=>classes.add(x),remove:x=>classes.delete(x),contains:x=>classes.has(x),toggle:(x,v)=>{const yes=v??!classes.has(x);yes?classes.add(x):classes.delete(x);return yes}};children.filter(Boolean).forEach(x=>this.appendChild(x));nodes.push(this);}
  appendChild(n){n.parent=this;this.children.push(n);return n}
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);this.parent=null}
  addEventListener(k,fn){this.events[k]=fn}
  setAttribute(k,v){this[k]=v}
  focus(){}
  click(){return this.onclick?.({currentTarget:this})}
  get firstElementChild(){return this.children[0]}
  get previousElementSibling(){return this.parent?.children[this.parent.children.indexOf(this)-1]}
  querySelectorAll(selector){const matches=n=>selector.split(',').some(raw=>{const q=raw.trim();return q.startsWith('.')?n.classList.contains(q.slice(1)):n.tag===q});return this.children.flatMap(n=>[...(matches(n)?[n]:[]),...n.querySelectorAll(selector)])}
  querySelector(s){return this.querySelectorAll(s)[0]}
 }
 const createElement=(...args)=>new Node(...args),clearElement=n=>{n.children.forEach(c=>c.parent=null);n.children=[]};
 const roots={};for(const prefix of ['shared-credentials','account-widgets']){roots[prefix+'-section']=createElement('section');roots[prefix+'-list']=createElement('div');}
 roots['btn-link-shared-credential']=createElement('button');roots['btn-add-account-widget']=createElement('button');
 const body=createElement('body');Object.values(roots).forEach(n=>body.appendChild(n));
 const auth={currentUser:{uid:'A'}};
 const sandbox={WeakMap,URLSearchParams,URL,AbortController,crypto:{randomUUID:()=> 'fixture'},auth,onAuthStateChanged:(_auth,fn)=>{listeners.add(fn);return()=>listeners.delete(fn)},createElement,clearElement,setChildren:(n,children)=>{clearElement(n);(Array.isArray(children)?children:[children]).filter(Boolean).forEach(c=>n.appendChild(c))},document:{body,getElementById:id=>roots[id],querySelectorAll:()=>[]},navigator:{onLine:true},showToast:(...x)=>toasts.push(x),t:testTranslate,ensureVaultKeyMaterial:async()=> 'key',decrypt:async()=> 'secret',listAccountWidgets:async()=>[],listAccountWidgetsConfirmed:async()=>[],listAccountWidgetProfiles:async()=>[],listAccountWidgetProfilesConfirmed:async()=>[],profilesForCategory:(profiles,category)=>profiles.filter(profile=>profile.category===category),legacyAccountWidgetTemplates:()=>[],profileFieldSummary:profile=>(profile.fields||[]).map(field=>field.label).join(', '),isProfileAlreadyInserted:()=>false,isWidgetTemplateAlreadyInserted:()=>false,listSharedVaultData:async()=>[],listSharedVaultDataConfirmed:async()=>[],updateSharedCredential:async(...x)=>writes.push(x),linkSharedCredential:async(...x)=>writes.push(x),unlinkSharedCredential:async(...x)=>writes.push(x),createWidgetProfile:async()=>({profileId:'profile'}),createAccountWidget:async(...x)=>writes.push(x),updateAccountWidget:async(...x)=>writes.push(x),deleteAccountWidget:async(...x)=>writes.push(x)};
 sandbox.addEventListener=(name,callback)=>{if(!globalListeners.has(name))globalListeners.set(name,new Set());globalListeners.get(name).add(callback)};
 sandbox.removeEventListener=(name,callback)=>globalListeners.get(name)?.delete(callback);
 sandbox.dispatchEvent=event=>{for(const callback of [...(globalListeners.get(event.type)||[])])callback(event)};
 vm.createContext(sandbox);vm.runInContext(sources[0],sandbox);vm.runInContext(sources[which],sandbox);
 const scope={uid:'A',context:'private',accountId:'one',editable:true};
 const makeLife=(signal)=>sandbox.createAccountWidgetLifecycle({...scope,signal},{section:roots['shared-credentials-section'],list:roots['shared-credentials-list'],add:roots['btn-link-shared-credential']});
 return {sandbox,roots,body,nodes,listeners,toasts,writes,scope,makeLife,globalListeners,lock(){sandbox.dispatchEvent({type:'vault-session-locked'})},logout(){auth.currentUser=null;for(const fn of [...listeners])fn(null)},button:text=>nodes.find(n=>n.textContent===text),get dialogs(){return body.children.filter(n=>n.classList.contains('modal-overlay'))}};
}

test('same-UID Vault lock clears an open editor and confirmation and removes every lifecycle listener',async()=>{
 const f=fixture();const life=f.makeLife();
 await f.sandbox.editCredential({id:'common',revision:1,fields:[{label:'secret',encrypted:true,valueEnc:'cipher'}]}, {...f.scope,...life},async()=>{});
 const input=f.dialogs[0].querySelector('input'), save=f.button('Salva modifica comune');
 const pending=save.click();assert.equal(f.dialogs.length,2);f.lock();await pending;
 assert.equal(f.sandbox.auth.currentUser.uid,'A');assert.equal(life.active(),false);assert.equal(input.value,'');assert.equal(f.dialogs.length,0);
 assert.equal(f.listeners.size,0);assert.equal(f.globalListeners.get('vault-session-locked').size,0);assert.equal(f.globalListeners.get('pagehide').size,0);
 await save.click();assert.equal(f.writes.length,0);assert.equal(f.toasts.length,0);
});

test('same-UID Vault lock during decrypt prevents late clipboard output and leaves a newer mount intact',async()=>{
 const f=fixture(2);const life=f.makeLife();const gate=deferred();let copies=0;
 f.sandbox.navigator.clipboard={writeText:async()=>copies++};f.sandbox.decrypt=()=>gate.promise;
 const pending=f.sandbox.copyField({encrypted:true,valueEnc:'cipher'},{...f.scope,...life});await Promise.resolve();f.lock();
 const next=f.makeLife();gate.resolve('late-secret');await pending;life.destroy();
 assert.equal(copies,0);assert.equal(f.toasts.length,0);assert.equal(next.active(),true);assert.equal(f.globalListeners.get('vault-session-locked').size,1);
 next.destroy();assert.equal(f.globalListeners.get('vault-session-locked').size,0);
});
test('new mount destroys only previous instance, clears values, unregisters auth and resolves its prompt',async()=>{
 const f=fixture();const first=f.makeLife();const pending=first.requestDecision('Old','message','Yes','No',{initialValue:'private'});const old=f.dialogs[0];const input=old.querySelector('input');
 const next=f.makeLife();assert.equal(await pending,null);assert.equal(input.value,'');assert.equal(f.dialogs.length,0);assert.equal(f.listeners.size,1);
 const nextPrompt=next.requestDecision('New','message');first.destroy();assert.equal(f.dialogs.length,1);next.destroy();assert.equal(await nextPrompt,false);assert.equal(f.listeners.size,0);assert.equal(first.active(),false);
});
test('shared editor abort clears input and blocks retained save callback',async()=>{
 const f=fixture();const abort=new AbortController();const life=f.makeLife(abort.signal);
 await f.sandbox.editCredential({id:'common',revision:1,fields:[{label:'secret',encrypted:true,valueEnc:'cipher'}]}, {...f.scope,...life},async()=>{});
 const input=f.dialogs[0].querySelector('input');const save=f.button('Salva modifica comune');abort.abort();assert.equal(input.value,'');assert.equal(f.dialogs.length,0);await save.click();assert.equal(f.writes.length,0);
});
test('logout while shared confirmation waits closes both dialogs and never saves',async()=>{
 const f=fixture();const life=f.makeLife();await f.sandbox.editCredential({id:'common',revision:1,fields:[{label:'secret',encrypted:true,valueEnc:'cipher'}]}, {...f.scope,...life},async()=>{});
 const saving=f.button('Salva modifica comune').click();assert.equal(f.dialogs.length,2);f.logout();await saving;assert.equal(f.dialogs.length,0);assert.equal(f.writes.length,0);assert.equal(f.toasts.length,0);
});
test('aborted shared read cannot render into a newer account mount',async()=>{
 const f=fixture();const gate=deferred();f.sandbox.listAccountWidgetsConfirmed=()=>gate.promise;
 const a=new AbortController();const pending=f.sandbox.initAccountSharedCredentials({...f.scope,signal:a.signal});a.abort();
 f.sandbox.listAccountWidgetsConfirmed=async()=>[];const next=await f.sandbox.initAccountSharedCredentials({...f.scope,accountId:'two'});
 gate.resolve([{kind:'shared-reference',context:'private',accountId:'one',sharedDataId:'private'}]);await pending;assert.equal(f.roots['shared-credentials-list'].children.length,0);assert.equal(f.listeners.size,1);next.destroy();
});
test('embedded decrypt completed after abort cannot mount cards or reveal values',async()=>{
 const f=fixture(2);const gate=deferred();f.sandbox.listAccountWidgetsConfirmed=async()=>[{id:'one',kind:'embedded',context:'private',accountId:'one',fields:[{label:'PIN',encrypted:true,valueEnc:'cipher'}]}];f.sandbox.decrypt=()=>gate.promise;
 const a=new AbortController();const pending=f.sandbox.initAccountEmbeddedWidgets({...f.scope,signal:a.signal});await new Promise(r=>setImmediate(r));a.abort();gate.resolve('late-secret');const controller=await pending;
 assert.equal(f.roots['account-widgets-list'].children.length,0);await assert.rejects(controller.savePendingChanges(),/DISPOSED/);assert.equal(f.writes.length,0);
});
test('embedded editor cleanup clears fields and rejects stale submit after logout',async()=>{
 const f=fixture(2);const life=f.makeLife();await f.sandbox.openEditor({id:'w',title:'Widget',fields:[{id:'field',label:'PIN',encrypted:true,valueEnc:'cipher'}]}, {...f.scope,...life},async()=>{});
 const modal=f.dialogs[0];const form=modal.querySelector('form');const inputs=modal.querySelectorAll('input');f.logout();await form.events.submit({preventDefault(){}});assert.ok(inputs.every(n=>n.value===''));assert.equal(f.writes.length,0);assert.equal(f.dialogs.length,0);
});
test('late clipboard decrypt after teardown performs no copy or toast',async()=>{
 const f=fixture(2);const life=f.makeLife();const gate=deferred();let copies=0;f.sandbox.navigator.clipboard={writeText:async()=>copies++};f.sandbox.decrypt=()=>gate.promise;
 const pending=f.sandbox.copyField({encrypted:true,valueEnc:'cipher'},{...f.scope,...life});await Promise.resolve();life.destroy();gate.resolve('late');await pending;assert.equal(copies,0);assert.equal(f.toasts.length,0);
});

test('owned prompt supports Escape and restores focus only within the surviving context',async()=>{
 const f=fixture();let focused=0;const previous={isConnected:true,focus:()=>focused++};f.sandbox.document.activeElement=previous;
 const life=f.makeLife();const pending=life.requestDecision('Confirm','message');const modal=f.dialogs[0];const section=modal.querySelector('section');assert.equal(section['aria-labelledby'],modal.querySelector('h3').id);
 modal.events.keydown({key:'Escape',preventDefault(){}});assert.equal(await pending,false);assert.equal(focused,1);
 const aborted=life.requestDecision('Another','message');life.destroy();assert.equal(await aborted,false);assert.equal(focused,1);
});

test('owned choice distinguishes actions and Escape never selects a destructive option',async()=>{
 const f=fixture();const life=f.makeLife();
 const cancelled=life.requestChoice('Remove','message',[{value:'account',text:'Only account'},{value:'catalog',text:'Account and list'}],{placeholder:'Widget'});
 f.dialogs[0].events.keydown({key:'Escape',preventDefault(){}});assert.equal(await cancelled,null);
 const selected=life.requestChoice('Remove','message',[{value:'account',text:'Only account'}],{placeholder:'Widget'});
 const dialog=f.dialogs[0],input=dialog.querySelector('input');input.value='Widget';
 dialog.querySelectorAll('button').find(button=>button.textContent==='Only account').click();
 const result=await selected;assert.equal(result.choice,'account');assert.equal(result.input,'Widget');life.destroy();
});

test('detached section during read cannot render and releases its auth listener',async()=>{
 const f=fixture();const gate=deferred();f.sandbox.listAccountWidgetsConfirmed=()=>gate.promise;
 const pending=f.sandbox.initAccountSharedCredentials(f.scope);f.roots['shared-credentials-section'].isConnected=false;
 gate.resolve([]);const controller=await pending;assert.equal(f.roots['shared-credentials-list'].children.length,0);assert.equal(f.listeners.size,0);controller.destroy();
});
test('detached section during editor decrypt clears existing UI and prevents late modal or write',async()=>{
 const f=fixture();const life=f.makeLife();const gate=deferred();f.sandbox.decrypt=()=>gate.promise;
 const pending=f.sandbox.editCredential({id:'common',revision:1,fields:[{label:'secret',encrypted:true,valueEnc:'cipher'}]}, {...f.scope,...life},async()=>{});
 await Promise.resolve();f.roots['shared-credentials-section'].isConnected=false;gate.resolve('late-secret');await pending;
 assert.equal(f.dialogs.length,0);assert.equal(f.writes.length,0);assert.equal(f.listeners.size,0);assert.equal(life.active(),false);
});
test('parent context invalidation destroys child lifecycle without an AbortSignal',async()=>{
 const f=fixture();let active=true;const life=f.sandbox.createAccountWidgetLifecycle({...f.scope,active:()=>active},{section:f.roots['shared-credentials-section'],list:f.roots['shared-credentials-list'],add:f.roots['btn-link-shared-credential']});
 const pending=life.requestDecision('Review','message');active=false;assert.equal(life.active(),false);assert.equal(await pending,false);assert.equal(f.dialogs.length,0);assert.equal(f.listeners.size,0);
});

test('external banking shortcut uses owned editor and refuses reopening after lock',async()=>{
 const f=fixture(2);const controller=await f.sandbox.initAccountEmbeddedWidgets(f.scope);
 assert.equal(await controller.openNewWidget(),true);assert.equal(f.dialogs.length,1);
 f.lock();assert.equal(f.dialogs.length,0);assert.equal(await controller.openNewWidget(),false);assert.equal(f.writes.length,0);
});
test('external shortcut catalog is removed during teardown and cannot reopen',async()=>{
 const f=fixture(2);const controller=await f.sandbox.initAccountEmbeddedWidgets(f.scope);
 assert.equal(await controller.openNewWidget(),true);assert.equal(f.dialogs.length,1);controller.destroy();
 assert.equal(f.dialogs.length,0);assert.equal(await controller.openNewWidget(),false);assert.equal(f.writes.length,0);
});

for (const company of [false, true]) {
 for (const which of [1, 2]) {
  test((company ? 'company' : 'private') + ': offline ' + (which === 1 ? 'common credential' : 'embedded widget') + ' renders cached fields, reveals and clears on lock', async () => {
   const f = fixture(which);
   f.sandbox.navigator.onLine = false;
   const scope = {...f.scope, editable: false, context: company ? 'company' : 'private', ...(company ? {companyId:'company-one'} : {})};
   const field = {label:'PIN', encrypted:true, valueEnc:'cipher', order:0};
   const widget = {id:'widget', kind:which === 1 ? 'shared-reference' : 'embedded', context:scope.context, companyId:scope.companyId, accountId:'one', sharedDataId:'common', title:'Test widget', fields:[field], order:0};
   f.sandbox.listAccountWidgets = async () => [widget];
   f.sandbox.listSharedVaultData = async () => [{id:'common', title:'Common', fields:[field]}];
   f.sandbox.listAccountWidgetsConfirmed = f.sandbox.listSharedVaultDataConfirmed = async () => { throw new Error('Unexpected server read offline'); };
   await (which === 1 ? f.sandbox.initAccountSharedCredentials : f.sandbox.initAccountEmbeddedWidgets)(scope);
   const reveal = f.nodes.find(node => node['aria-label'] === 'Mostra PIN');
   assert.ok(reveal, 'cached field is rendered');
   await reveal.click();
   assert.equal(reveal.previousElementSibling.textContent, 'secret');
   f.lock();
   assert.notEqual(reveal.previousElementSibling?.textContent, 'secret');
   assert.equal(f.writes.length, 0);
  });
 }
}

const deletionClient = (await readFile(new URL(base+'../data/account-widget-client.js',import.meta.url),'utf8'))
    .replace(/^import[\s\S]*?;\r?\n/gm,'').replace(/export /g,'');
for (const context of ['private','company']) {
    test('online ignores obsolete cached widget and profile / '+context, async()=>{
        const f=fixture(2),s=f.sandbox;
        const scope={...f.scope,context,...(context==='company'?{companyId:'demo'}:{})};
        const stale={id:'old',title:'Deleted',kind:'embedded',accountId:'one',context,companyId:scope.companyId,fields:[]};
        s.listAccountWidgets=async()=>[stale];
        s.listAccountWidgetProfiles=async()=>[{...stale,category:'account'}];
        const menu=f.roots['account-widget-template-select']=s.createElement('select');
        f.roots['btn-attach-account-widget']=s.createElement('button');
        await s.initAccountEmbeddedWidgets(scope);
        assert.equal(f.roots['account-widgets-list'].querySelectorAll('strong').length,0);
        assert.equal(menu.disabled,true);
    });
    for (const mode of ['missing','delayed','ok','lost','retry','refresh','cancel','account','conflict','denied','precondition','network','invalid']) {
        test('widget deletion '+context+' / '+mode, async () => {
            const f=fixture(2), s=f.sandbox;
            const scope={...f.scope,context,...(context==='company'?{companyId:'demo'}:{})};
            let widgets=['a','b'].map(id=>({id,title:id,revision:1,profileId:'p'+id,profileCategory:'account',
                kind:'embedded',accountId:'one',context,companyId:scope.companyId,
                fields:[{type:'text',label:'Test',value:'demo',order:0}]}));
            let profiles=widgets.map(w=>({id:w.profileId,title:w.title,category:'account',revision:1,fields:[]}));
            let confirmations=0, unavailable=['refresh','retry'].includes(mode);
            const calls=[];
            const gate=deferred();
            const menu=f.roots['account-widget-template-select']=s.createElement('select');
            f.roots['btn-attach-account-widget']=s.createElement('button');
            Object.assign(s,{
                functions:{}, widgetTemplateSignature:w=>w.title,
                listAccountWidgets:async()=>widgets, listAccountWidgetProfiles:async()=>profiles,
                listAccountWidgetProfilesConfirmed:async()=>profiles,
                listAccountWidgetsConfirmed:async()=>{if(calls.length && unavailable)throw Error('READ');if(calls.length && mode==='delayed')await gate.promise;return widgets},
                createEmbeddedWidgetIdentifiers:widgetId=>({widgetId,operationId:'op'}),
                confirmFrameAction:async()=>{confirmations++;if(mode==='cancel')throw Error('cancel')},
                httpsCallable:(_,name)=>async cmd=>{
                    calls.push({name,cmd});
                    if(mode==='conflict')return {data:{status:'conflict'}};
                    const codes={denied:'permission-denied',precondition:'failed-precondition',network:'unavailable',invalid:'invalid-argument'};
                    if(codes[mode])throw Object.assign(Error('PRIVATE_DETAIL'),{code:'functions/'+codes[mode]});
                    widgets=widgets.filter(w=>w.id!==cmd.widgetId);
                    if(mode==='missing')return {data:{status:'missing'}};
                    profiles=profiles.filter(p=>p.id!==cmd.profileId);
                    if(['lost','retry'].includes(mode))throw Error('NETWORK');
                    return {data:{status:'applied'}};
                }
            });
            s.deleteAccountWidget=vm.runInContext('(()=>{'+deletionClient+'; return deleteAccountWidget})()',s);
            await s.initAccountEmbeddedWidgets(scope);
            const cards=()=>f.roots['account-widgets-list'].querySelectorAll('strong').map(n=>n.textContent);
            const remove=f.body.querySelector('.account-widget-delete');
            const pending=remove.click();
            remove.click();
            assert.equal(f.dialogs.length,1);
            f.dialogs[0].querySelector('input').value='a';
            f.button(mode==='account'?'Solo dall’account':'Account e lista').click();
            if(mode==='delayed'){
                await new Promise(resolve=>setImmediate(resolve));
                assert.equal(cards().includes('a'),false);
                assert.equal(menu.children.length,2);
                gate.resolve();
            }
            await pending;
            assert.equal(confirmations,1);
            if(mode==='retry'){
                assert.ok(cards().includes('a'));
                unavailable=false;
                await f.button('Rimozione da verificare · Aggiorna').click();
            }
            assert.equal(calls.length,mode==='cancel'?0:1);
            if(calls.length){
                assert.equal(calls[0].name,'manageAccountWidget');
                assert.equal(calls[0].cmd.action,mode==='account'?'delete':'deleteWithProfile');
                assert.equal(calls[0].cmd.companyId,scope.companyId);
            }
            const retained=['cancel','conflict','denied','precondition','network','invalid'].includes(mode);
            assert.equal(cards().includes('a'),retained);
            assert.ok(cards().includes('b'));
            assert.ok(profiles.some(p=>p.id==='pb'));
            assert.equal(profiles.some(p=>p.id==='pa'),retained||mode==='account'||mode==='missing');
            assert.equal(menu.children.length,profiles.length+1);
            if(mode==='missing') assert.match(f.toasts.at(-1)[0],/già assente/i);
            const expected={conflict:/versione/i,denied:/autorizzat/i,precondition:/requisiti/i,network:/esito incerto/i,invalid:/richiesta non valida/i};
            if(expected[mode]) assert.match(f.toasts.at(-1)[0],expected[mode]);
            assert.ok(!JSON.stringify(f.toasts).includes('PRIVATE_DETAIL'));
            assert.equal(f.toasts.at(-1)[1],retained||mode==='refresh'||mode==='missing'?'warning':'success');
        });
    }
}
