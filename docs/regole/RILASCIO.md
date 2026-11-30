# Rilascio

<a id="rilascio-1301-procedura-2026-11-30"></a>

## APP 1.2.301 — confezione, non ancora distribuita

[Mandato](../progetto/INCARICO_CORRENTE.md#rilascio-1301-incarico-2026-11-30): solo Hosting per la #382 e la #383. Snapshot pre-bump dei 377 file pubblici, versione canonica 301, guida 16/reviewed 301, derivati offline invariati dal solo bump; confronto normalizzato con 0 differenze funzionali. Lo SHA di confezione va riportato a Codex prima del merge; poi merge con testa attesa, CI su `master`, `validate` Hosting dallo stesso sorgente e production protetto con approvazione di Diego, verifica pubblica e ricevuta. [Esiti](../evidenze/COLLAUDI.md#rilascio-1301-verifiche-2026-11-30).

<a id="rilascio-1300-procedura-2026-11-28"></a>

## APP 1.2.300 — confezione, non ancora distribuita

[Ordine diretto](../progetto/INCARICO_CORRENTE.md#rilascio-1300-incarico-2026-11-28): rilascio congiunto di PDF Tessera digitale e Censimento formati Vault. Snapshot pre-bump dei 376 pubblici, versione canonica 300, guida 16/reviewed 300 e derivati offline riesaminati; confronto normalizzato con 0 differenze funzionali dovute al bump. Il nuovo SHA va riportato a Codex prima del merge; poi merge con testa attesa, CI su `master`, validate Hosting con lo stesso sorgente e production protetto con approvazione di Diego, verifica pubblica integrale e ricevuta MD/GitHub senza secondo Hosting. L'anteprima di collaudo non usa la credenziale di produzione. [Esiti](../evidenze/COLLAUDI.md#rilascio-1300-verifiche-2026-11-28).

<a id="rilascio-1299-pubblico-2026-11-26"></a>

## APP 1.2.299 — Hosting eseguito

1.2.299 pubblicata solo Hosting dal sorgente `560f3f55b2372f1cdb12ce1288ba6468cbfc886a`: PR #367, due GO sulla testa finale, CI PR/master/Hosting concordi e deploy #1305 SUCCESS. Verifica pubblica integrale e riesame indipendente PASS. [Ricevuta](../evidenze/COLLAUDI.md#rilascio-1299-pubblico-2026-11-26).

Manifest Git/LF pulito, 370 file e digest 1d890a42919f51fb142b74516142e2b60defb9b5ee207ef78fce84507ed0c2ba. Scope hosting e master remoto fissato verificati prima di production protetto. Ricevuta MD/GitHub senza altro Hosting; nessuna pulizia di ref/worktree ereditati, lavoro parallelo #366 conservato. Prove fisiche ancora distinte.

<a id="rilascio-1299-2026-11-26"></a>

## Candidata1.2.299 — procedura Hosting

[Ordine diretto](../progetto/INCARICO_CORRENTE.md#rilascio-1299-2026-11-26) autorizza nuova versione, commit/push/PR/merge e solo Hosting dei due correttivi Scadenze. Snapshot370pubblici prima del bump, guida contenuto16 riesaminata299, offline350 e inventario QA aggiornati; confronto versioni/EOL e soli delta funzionali approvati. Due GO sullo SHA definitivo e CI PR verde prima del merge con testa attesa. Master e validate Hosting devono concordare per sorgente/digest, scope hosting e master remoto invariato prima di production protetto. Approvazione normale da strumenti disponibili senza cambiare protezioni. Manifest dai byte Git LF, verifica pubblica integrale più GET indipendenti dei produttori e del guard; ricevuta documentale senza altro Hosting. Nessuna operazione backend/Rules/dati reali o cambiamento generale fresh/blocco. Le ref e i worktree estranei sono preservati esplicitamente; preflight globale non dichiarato verde se segnala il patrimonio ereditato. Nessun nuovo tentativo di pulizia già rifiutata.

<a id="rilascio-1298-pubblico-2026-11-25"></a>

## APP 1.2.298 — procedura Hosting eseguita

1.2.298 pubblicata solo Hosting dal sorgente `7fa22b14e91948196ba29cef3e2e0f1c1c4abe5f`: PR #364, due GO sulla testa finale, CI PR/master/Hosting concordi e deploy #1299 SUCCESS. Verifica pubblica integrale e riesame indipendente PASS. [Ricevuta](../evidenze/COLLAUDI.md#rilascio-1298-pubblico-2026-11-25).

Master fissato e scope hosting controllati prima di production protetto; dispatch e approvazione da browser interno senza alterare gate. Manifest Git/LF pulito, 369 file e digest 35e4e29d7bfc8772819f3eab7ca477852d11123d25d9069fb38c7dca4ccfb5ff. Questa chiusura documentale non cambia il sourceCommit pubblico né avvia altro Hosting. Ricollaudo Safari fisico distinto.

<a id="rilascio-1298-2026-11-25"></a>

## Candidata 1.2.298 — gate dei contenuti Safari, solo Hosting

[Ordine diretto](../progetto/INCARICO_CORRENTE.md#rilascio-1298-2026-11-25): snapshot pre-bump dei 369 pubblici verificato prima della confezione298; versione canonica e catalogo guida riesaminato (contenuto16), offline349 e inventario QA aggiornati. Confronto normalizzato di versioni/EOL; i soli pubblici funzionali sono app.html/main-v129.js, core.css cambia un commento. Due nuovi GO indipendenti sullo SHA definitivo e CI PR completa prima del merge con testa attesa; master/validate Hosting devono concordare per sorgente/digest, scope hosting e master invariato prima di production protetto. Nessuna modifica a backend, workflow, protezioni o politica di blocco.

Manifest sui byte Git LF e verifica pubblica integrale dopo il deploy, più GET indipendente dei produttori e dipendenze di gate/ripresa. Ricevuta documentale MD/GitHub senza secondo Hosting; il successivo ricollaudo Safari resta distinto da CI/hash e non chiude automaticamente TEL297-S09, D05/D17/C1/C2. [Confezione e verifiche](../evidenze/COLLAUDI.md#rilascio-1298-2026-11-25).

<a id="rilascio-1297-pubblico-2026-11-25"></a>

## APP 1.2.297 — procedura Hosting eseguita

PR #362 unita dopo due GO sulla testa finale e CI PR #1292 verde; master #1293 e validate Hosting #1294 concordi per merge/digest. Scope hosting e master remoto invariato verificati prima di production; dispatch e approvazione da browser interno secondo la delega di pubblicazione, senza modificare protezioni. Deploy SUCCESS e verifica pubblica integrale/indipendente PASS. [Ricevuta](../evidenze/COLLAUDI.md#rilascio-1297-pubblico-2026-11-25).

Sorgente distribuito `1eabf8e095451cf18cf79168a97415d6b160f471`, sourceDirty=false, 369 file e digest `b91ab7dbe89b193877f13a945fe1d601ef6e1efef43de29f398410f8348d0b03`. Il futuro merge di questa ricevuta soltanto documentale non sostituisce il sorgente Hosting né richiede altro deploy. Backend, workflow, gate e blocco conservati; prova telefonica distinta e successiva.

<a id="rilascio-1297-2026-11-25"></a>

## Candidata 1.2.297 — superfici dei Profili, solo Hosting

[Ordine diretto](../progetto/INCARICO_CORRENTE.md#rilascio-1297-2026-11-25). Unico pubblico funzionale `profile-layout.css`: Panoramica dei due Profili usa i materiali comuni in Chiaro/Scuro; footer e linguette allineati in Scuro. Registri e test aggiornati, nessuna nuova palette o modifica alla cornice. Snapshot pre-bump verificato, confezione297/catalogo guida riesaminato senza nuovi contenuti, derivati offline/QA e confronto versioni/EOL; due GO indipendenti sulla testa finale e CI PR completa prima del merge con SHA atteso. CI master/validate Hosting stesso sorgente/digest, scope hosting e master invariato prima del gate production conservato. Verifica pubblica integrale e GET indipendente del CSS, poi ricevuta documentale senza altro Hosting. [Esiti e limiti](../evidenze/COLLAUDI.md#rilascio-1297-2026-11-25). Nessun cambio a workflow/protezioni, backend o blocco; ricollaudo fisico successivo distinto.

<a id="rilascio-1296-pubblico-2026-11-24"></a>

## APP 1.2.296 — procedura Hosting eseguita

PR #360 unita dopo due GO sulla testa finale e CI PR #1288 SUCCESS; master #1289 e validate Hosting #1290 concordi per sorgente e digest. Scope hosting verificato e master invariato prima di production. Dispatch dal browser interno dopo HTTP 403 della CLI; approvazione finale di Diego, deploy SUCCESS e verifica pubblica integrale PASS. [Ricevuta](../evidenze/COLLAUDI.md#rilascio-1296-pubblico-2026-11-24).

Sorgente distribuito `2d15657e37fec82bde0588f455aad9847d580b4f`, sourceDirty=false e digest `35f5243759ea10b74dea956e0363b50b8d31aad147de06919b414e8ce186353b`. I commit/merge di questa ricevuta documentale non sostituiscono il sorgente Hosting né richiedono altro deploy. Workflow, protezioni, backend e blocco conservati; ricollaudo iPhone distinto e ancora da acquisire.

<a id="rilascio-1296-2026-11-24"></a>

## Candidata 1.2.296 — avvio dopo logout, solo Hosting

[Ordine diretto](../progetto/INCARICO_CORRENTE.md#rilascio-1296-2026-11-24): snapshot funzionale pre-bump 369 pubblici con ZIP/hash coerenti, versione canonica 296 e derivati guida/offline/QA, confronto normalizzato delle sole versioni/EOL. Tre produttori funzionali: app.html, vault-frame-entry.js e nuovo vault-frame-logout-startup.js; offline-assets è derivato. Due GO indipendenti sulla testa finale, CI PR completa e merge con testa attesa. Master e validate Hosting devono concordare per sorgente/digest; scope hosting e master invariato prima del gate production conservato. Manifest dai byte Git LF, verifica pubblica integrale e GET dei tre produttori e dipendenze, poi ricevuta MD/GitHub separata senza altro Hosting. Nessun cambio a soglie, workflow/protezioni, backend o blocco. [Evidenze e limiti](../evidenze/COLLAUDI.md#rilascio-1296-2026-11-24); ricollaudo nativo successivo distinto.

<a id="rilascio-1295-pubblico-2026-11-24"></a>

## APP 1.2.295 — rilascio Hosting eseguito

PR #358 unita dopo due GO sulla testa finale e CI PR #1284 verde; master #1285 e validate Hosting #1286 concordi per sorgente/digest. Avvio manuale e approvazione production di Diego dopo il rifiuto CLI 403; job conferma master e scope solo Hosting, deploy SUCCESS e verifica pubblica integrale PASS. [Ricevuta completa](../evidenze/COLLAUDI.md#rilascio-1295-pubblico-2026-11-24). Sorgente distribuito `1eaa2da0ff1aec3aae9f8657fb65eb1d84845ab4`, sourceDirty=false; il merge della successiva ricevuta documentale resta distinto e non comporta altro Hosting. Workflow, protezioni, backend e blocco conservati; ricollaudo iPhone successivo, nessuna chiusura C1/C2.

<a id="rilascio-1295-2026-11-23"></a>

## Candidata1.2.295 — tre correttivi, solo Hosting

[Ordine diretto](../progetto/INCARICO_CORRENTE.md#rilascio-1295-2026-11-23): snapshot pre-bump e confronto normalizzato, versione295/catalogo guida riesaminato, derivati offline/QA allineati prima del commit. Due GO indipendenti sull'HEAD finale, CI PR completa, merge con testa attesa; CI master e validate Hosting stesso sorgente/digest, release_scope=hosting, master invariato e gate production conservato. Dopo deploy verificare manifest pulito sui byte Git LF, tutti hash/header/probe e GET dei cinque produttori funzionali; ricevuta MD/GitHub separata senza altro Hosting. Nessun ritocco alle soglie o ai workflow/backend/protezioni. [Collaudi del lotto](../evidenze/COLLAUDI.md#logout-cronologia-locale-2026-11-23); successiva prova iPhone distinta.

<a id="regole-tab-1294-pubblico-2026-11-21"></a>

## APP1.2.294 — procedura eseguita, solo Hosting

PR #356, due GO sulla testa finale, CI PR/master/validate Hosting concordi, master fissato e scope hosting prima di production protetto. Deploy SUCCESS e verifica pubblica367 hash/41 profili/25 GET PASS. [Ricevuta](../evidenze/COLLAUDI.md#regole-tab-1294-pubblico-2026-11-21). Nessuna modifica a backend/workflow/protezioni/blocco; chiusura dei soli documenti senza secondo Hosting.

<a id="regole-tab-1294-2026-11-21"></a>

## Linguetta Regole1.2.294 — solo Hosting

[Ordine](../progetto/INCARICO_CORRENTE.md#regole-tab-1294-2026-11-21): snapshot pre-bump e derivati canonici, due GO sulla testa finale e CI PR completa prima del merge con testa attesa. Master/validate Hosting sullo stesso sorgente e digest, scope hosting, master invariato e production protetto. Verifica pubblica integrale e GET dei due runtime, Regole e configuratore; ricevuta MD/GitHub senza secondo Hosting. Blocco/backend/workflow/protezioni invariati e prova iPhone successiva distinta.

<a id="destinatari-1293-pubblico-2026-11-21"></a>

## APP1.2.293 — procedura eseguita, solo Hosting

PR #354 dopo due GO sulla testa finale, CI PR/master/validate Hosting concordi per sorgente/digest, master fissato e scope hosting prima di production protetto. Approvazione registrata e deploy SUCCESS; verifica pubblica367 hash/41 profili/23 GET PASS. [Ricevuta](../evidenze/COLLAUDI.md#destinatari-1293-pubblico-2026-11-21). Backend, workflow, protezioni e blocco conservati; chiusura soltanto documentale senza secondo Hosting.

<a id="destinatari-ritorni-1293-2026-11-21"></a>

## Ritorni Destinatari1.2.293 — solo Hosting

[Ordine](../progetto/INCARICO_CORRENTE.md#destinatari-ritorni-1293-2026-11-21): regressioni negative prima del delta, snapshot prima del bump, versione293, guida16/reviewed293 e derivati offline/QA. Confronto normalizzato dei pubblici e due GO indipendenti sulla testa finale prima del merge con CI PR completa. CI master/validate Hosting concordi sul sorgente/digest, scope hosting e master invariato prima di production protetto; workflow, protezioni e backend conservati. Verifica pubblica integrale e GET indipendenti dei produttori modificati; ricevuta MD/GitHub senza secondo Hosting. Ricollaudo iPhone distinto e successivo.

<a id="nuova-scadenza-filtro-1292-pubblico-2026-11-21"></a>

## APP1.2.292 — procedura eseguita, solo Hosting

PR #352 dopo due GO sulla testa finale; CI PR/master/validate Hosting con sorgente e digest concordi, master fissato e scope hosting prima di production protetto. Approvazione registrata e deploy SUCCESS; verifica pubblica367 hash/41 profili/19 GET PASS. [Ricevuta](../evidenze/COLLAUDI.md#nuova-scadenza-filtro-1292-pubblico-2026-11-21). Backend, workflow, protezioni e blocco invariati; chiusura documentale senza secondo Hosting. Ricollaudo iPhone successivo.

<a id="nuova-scadenza-filtro-1292-2026-11-21"></a>

## Filtro Nuova Scadenza1.2.292 — solo Hosting

[Ordine](../progetto/INCARICO_CORRENTE.md#nuova-scadenza-filtro-1292-2026-11-21): snapshot pre-bump, versione292, guida16/reviewed292 e derivati offline/QA;367 pubblici con un solo runtime funzionale. Due nuovi GO sullo SHA finale, CI PR completa e merge con testa attesa; CI master e validate Hosting con stesso sorgente/digest, scope hosting e master invariato prima di production protetto. Nessuna modifica a backend, regole server, workflow, protezioni o blocco della Vault. Manifest dai byte Git LF, verifica pubblica integrale e GET indipendente di scadenze.js/pagine interessate. Ricevuta MD/GitHub senza secondo Hosting; ricollaudo fisico successivo e distinto. [Evidenze](../evidenze/COLLAUDI.md#nuova-scadenza-filtro-1292-2026-11-21).

<a id="rilascio-1291-pubblico-2026-11-20"></a>

## APP 1.2.291 — procedura eseguita, solo Hosting

PR #350 dopo due nuovi GO, CI PR/master/Hosting con sorgente e digest concordi, scope hosting e master fissato prima di production protetto, approvazione registrata e deploy SUCCESS. Verifica pubblica367 hash/41 profili/19 GET PASS, incluso il gestore modificato. [Ricevuta](../evidenze/COLLAUDI.md#rilascio-1291-pubblico-2026-11-20). Backend, regole server, workflow e protezioni conservati; chiusura documentale senza secondo Hosting.

<a id="cleanup-tardivo-1291-2026-11-20"></a>

## Cleanup tardivo 1.2.291 — solo Hosting

[Ordine](../progetto/INCARICO_CORRENTE.md#cleanup-tardivo-1291-2026-11-20): snapshot pre-bump, versione291, guida16/reviewed291 e derivati offline/QA;367 pubblici con un solo runtime funzionale. Nuovi due GO sulla testa finale e CI PR completa, merge con testa attesa; master e validate Hosting con stesso sorgente/digest, scope hosting e master invariato prima di production protetto. Backend, regole server, workflow e protezioni conservati. Manifest costruito dai byte Git LF; verifica pubblica integrale e GET indipendente del gestore modificato. Ricevuta negli MD esistenti e GitHub senza secondo Hosting. [Evidenze](../evidenze/COLLAUDI.md#cleanup-tardivo-1291-2026-11-20).

<a id="rilascio-1290-pubblico-2026-11-20-rilascio"></a>

## APP1.2.290 — procedura eseguita, solo Hosting

PR #348 dopo due GO sulla testa finale, CI PR/master/Hosting e digest concordi; master fissato e scope hosting prima di production protetto, approvazione registrata e deploy SUCCESS. Verifica pubblica367hash/41profili/18GET PASS, compresi i due runtime modificati. [Ricevuta](../evidenze/COLLAUDI.md#rilascio-1290-pubblico-2026-11-20). Backend, regole server, workflow e protezioni conservati. La chiusura documentale mantiene il runtime distribuito senza un secondo Hosting.

<a id="filtri-scadenze-1290-2026-11-20-rilascio"></a>

## Filtri manuali1.2.290 — solo Hosting

[Ordine](../progetto/INCARICO_CORRENTE.md#filtri-scadenze-1290-2026-11-20-incarico): snapshot pre-bump, versione290, guida16/reviewed290 e derivati offline/QA, confronto367pubblici con due runtime funzionali. Due nuovi GO sullo SHA finale e CI PR completa, merge con testa attesa; CI master/validate Hosting e digest concordi, scope hosting e master invariato prima di production protetto. Backend/regole server, workflow e protezioni conservati. Manifest da byte Git LF e verifica pubblica integrale, GET indipendenti di scadenze.js e vault-frame-policy.mjs e delle pagine interessate. Ricevuta MD/GitHub senza secondo Hosting. [Evidenze](../evidenze/COLLAUDI.md#filtri-scadenze-1290-2026-11-20); nessun PASS fisico dedotto.


<a id="rilascio-1289-pubblico-2026-11-20-rilascio"></a>

## APP1.2.289 — procedura eseguita, solo Hosting

PR #346 dopo due GO sulla testa finale, CI PR/master/Hosting e digest concordi; master fissato e scope hosting prima di production protetto, approvazione registrata e deploy SUCCESS. Verifica pubblica367hash/41profili/18GET PASS. [Ricevuta](../evidenze/COLLAUDI.md#rilascio-1289-pubblico-2026-11-20). Backend, workflow e protezioni conservati. La chiusura documentale mantiene il runtime distribuito e non richiede un secondo Hosting.

<a id="scadenze-indietro-1289-2026-11-20-rilascio"></a>

## Back Scadenze1.2.289 — procedura solo Hosting

[Ordine](../progetto/INCARICO_CORRENTE.md#scadenze-indietro-1289-2026-11-20-incarico): snapshot funzionale pre-bump, versione canonica289, guida16/reviewed289 e derivati offline/QA; confronto dei367pubblici con tre soli JS funzionali. Due nuovi GO sullo SHA finale e CI PR completa verde, merge con testa attesa; CI master e validate Hosting sullo stesso sorgente/digest, release_scope=hosting e master remoto invariato prima di production protetto. Workflow/protezioni conservati, nessuna operazione backend/policy. Manifest dai byte Git LF, verifica pubblica integrale e GET dei tre JS e delle pagine interessate; ricevuta MD/GitHub senza secondo Hosting. [Evidenze e limiti](../evidenze/COLLAUDI.md#scadenze-indietro-1289-2026-11-20); nessun PASS fisico o pubblicazione dedotto dai soli test locali.

<a id="rilascio-1288-pubblico-2026-11-20-rilascio"></a>

## APP1.2.288 — procedura eseguita, solo Hosting

PR #344 dopo due GO sulla testa finale; CI PR/master/validate Hosting e digest concordi. Master fissato prima di production protetto, scope hosting e approvazione registrati; deploy SUCCESS e verifica autonoma integrale più18GET. [Ricevuta](../evidenze/COLLAUDI.md#rilascio-1288-pubblico-2026-11-20). Workflow/protezioni conservati; nessun backend/policy modificato. La chiusura dei nove MD conserva il runtime distribuito e non richiede un secondo Hosting.

<a id="rilascio-1288-integrato-2026-11-20-rilascio"></a>

## Ripresa288 — nuova testa per il contenuto combinato

[Mandato](../progetto/INCARICO_CORRENTE.md#rilascio-1288-integrato-2026-11-20-incarico):288 ancora inedita, snapshot nuovo dopo integrazione e prima dei derivati, confronto sette pubblici funzionali. Due GO sul nuovo SHA e CI PR completa; merge con testa attesa. CI master/validate Hosting sullo stesso sorgente/digest, scope hosting e master invariato prima di production protetto. Manifest dai byte Git LF, verifica pubblica integrale e GET anche del CSS; ricevuta MD/GitHub senza secondo Hosting. Vecchio digest/GO della testa a7db687e non riusati.

<a id="azienda-indietro-1288-2026-11-20-rilascio"></a>

## Candidata1.2.288 — solo Hosting

[Ordine](../progetto/INCARICO_CORRENTE.md#azienda-indietro-1288-2026-11-20-incarico): snapshot funzionale originale, bump canonico288, guida16/reviewed288, derivati offline/QA e confronto normalizzato. Due GO sulla testa finale e CI PR completa verde; merge con SHA atteso. Poi CI master e validate del workflow manuale sullo stesso master fissato e digest pubblico, release_scope=hosting verificato e master remoto invariato prima di production protetto secondo la delega della sessione. Nessuna modifica workflow/protezioni o operazione backend/policy. Manifest dai byte Git LF, verifica pubblica integrale e GET indipendenti sui produttori corretti, poi ricevuta MD/GitHub senza secondo Hosting. [Evidenze](../evidenze/COLLAUDI.md#azienda-indietro-1288-2026-11-20); ricollaudo fisico distinto e successivo.

<a id="profilo-indietro-1287-pubblico-2026-11-19-rilascio"></a>

## APP 1.2.287 — procedura eseguita

Pubblicata e verificata 1.2.287 dal sorgente `08b19165e1124e958ca2d01189153c10fdb3904a`, sourceDirty=false. PR #342, due GO sulla testa finale e CI PR/master/Hosting concordi; scope solo Hosting e protezioni conservate. [Ricevuta](../evidenze/COLLAUDI.md#profilo-indietro-1287-pubblico-2026-11-19). Nessuna nuova certificazione dei dispositivi o chiusura degli audit completi; proposta grafica separata. CI PR/master/Hosting e digest pubblico concordi, master fissato prima di production, scope Hosting e backend/protezioni conservati. Approvazione protetta, deploy SUCCESS e verifica integrale; ricevuta documentale senza secondo Hosting.

<a id="profilo-indietro-1287-rilascio-2026-11-19"></a>

## Candidata1.2.287 — procedura solo Hosting

[Mandato](../progetto/INCARICO_CORRENTE.md#profilo-indietro-1287-incarico-2026-11-19): snapshot funzionale, bump canonico287, guida16/reviewed287, offline/QA e confronto normalizzato. Due riesami indipendenti e CI PR sulla testa finale; merge con SHA atteso. CI master e validate Hosting sullo stesso sorgente/digest, scope hosting e master invariato prima di production protetto secondo la delega della sessione. Workflow e protezioni conservati. Manifest dai byte Git LF, verifica pubblica integrale e GET indipendenti; ricevuta MD/GitHub senza ulteriore Hosting. [Evidenze](../evidenze/COLLAUDI.md#profilo-indietro-1287-collaudi-2026-11-19); collaudo fisico successivo, distinto dai test locali.

<a id="ripresa-contatori-1286-pubblico-2026-11-19-rilascio"></a>

## APP 1.2.286 — procedura eseguita

PR #340 unita dopo due GO sulla testa `d3713327b1fa9a288a70153e4d33d36828c3f26a` e CI PR #1235 SUCCESS. CI master #1236 e validate Hosting #1237 sul merge `9490020fbfe2f0075b9ec5f4d5975101ddd151f0` e medesimo digest pubblico; scope hosting verificato e master invariato prima di production. Diego ha approvato manualmente production su GitHub dopo i controlli PR/master/Hosting verdi e la verifica del master immutato; deploy solo Hosting SUCCESS e verifica pubblica integrale PASS. [Ricevuta](../evidenze/COLLAUDI.md#ripresa-contatori-1286-pubblico-2026-11-19). Workflow/protezioni conservati, ricevuta soltanto documentale senza altro Hosting.


<a id="ripresa-contatori-1286-2026-11-19-rilascio"></a>

## Candidata 1.2.286 — procedura autorizzata, solo Hosting

[Mandato](../progetto/INCARICO_CORRENTE.md#ripresa-contatori-1286-2026-11-19-incarico): snapshot funzionale pre-bump, script canonico286 e 307 riferimenti, guida 16/reviewed286, offline e inventario QA rigenerati. Confronto dei 367 file dopo sola normalizzazione versioni/EOL senza differenze ulteriori dal candidato funzionale. Nessuna soglia, workflow o protezione modificata.

Riesame indipendente sulla testa finale e CI PR completa verde → merge con SHA atteso → CI master e validate del workflow manuale firebase-deploy.yml sullo stesso master fissato, release_scope=hosting → production protetto dopo entrambi verdi e master remoto invariato, secondo la delega della sessione → manifest dai byte Git LF del sorgente distribuito, verifica integrale hash/intestazioni/probe e GET indipendenti → ricevuta MD/GitHub senza altro Hosting. Nessuna operazione backend, Rules, Functions, Storage, Auth o policy. [Evidenze](../evidenze/COLLAUDI.md#ripresa-contatori-1286-2026-11-19).


<a id="logout-mobile-1285-pubblico-2026-11-19-rilascio"></a>

## APP 1.2.285 — procedura eseguita

PR #337 unita dopo due GO sulla testa `6585d17bbf3d30f056ebc6b26c1b4dfdf349f221` e CI PR #1230 SUCCESS. CI master #1231 e validate Hosting #1232 sul medesimo merge `56fe4167e999c3baafa1857fc28b66acf49dff7f` e digest pubblico; scope hosting verificato e master invariato prima di production. Approvazione manuale di Diego dopo HTTP403 della CLI; gate production conservato; deploy solo Hosting SUCCESS e verifica pubblica integrale PASS. [Ricevuta](../evidenze/COLLAUDI.md#logout-mobile-1285-pubblico-2026-11-19). Workflow, credenziali e protezioni conservati; ricevuta soltanto documentale senza nuovo Hosting. Successivo ricollaudo telefonico [TEL285-F09 riferito positivo](../evidenze/COLLAUDI.md#logout-mobile-1285-telefono-2026-11-19), distinto dalle verifiche pubbliche e senza ulteriore rilascio; candidate sotto storiche.

<a id="logout-mobile-1285-rilascio-2026-11-19"></a>

## Candidata1.2.285 — logout, solo Hosting

[Ordine esplicito](../progetto/INCARICO_CORRENTE.md#logout-mobile-1285-incarico-2026-11-19), confezione canonica285 e derivati verificati; solo vault-frame-owner.mjs cambia funzionalmente nel runtime dopo normalizzazione versioni/EOL. Due riesami indipendenti della testa finale e CI PR verde prima del merge con SHA atteso. Poi CI master e validate del workflow manuale sullo stesso sorgente immutabile, release_scope=hosting verificato e master invariato, production protetto secondo la delega corrente, verifica pubblica integrale manifest/hash/intestazioni/probe e GET indipendenti. Ricevuta MD/GitHub distinta, senza nuovo Hosting per i soli documenti. Nessun cambiamento a workflow, credenziali, protezioni, policy, Rules o Functions. La ripetizione fisica della prova8 segue il rilascio e resta necessaria per riprendere il giro personale.

<a id="urgenze-home-1284-pubblico-2026-11-19-rilascio"></a>

## APP 1.2.284 — procedura eseguita

#334 unita dopo due GO e CI PR #1221 SUCCESS; CI master #1222 e validate Hosting #1223 sullo stesso sorgente d4f09597b41ff86fe069b036aaed95f2b7f3f821 e digest pubblico. Scope hosting verificato prima dell'approvazione; production manuale di Diego dopo HTTP403 del collegamento automatico, deploy solo Hosting SUCCESS e verifica pubblica completa PASS. [Ricevuta](../evidenze/COLLAUDI.md#urgenze-home-1284-pubblico-2026-11-19). La successiva PR della ricevuta conserva workflow, credenziali, protezioni e runtime e non richiede un secondo Hosting.

<a id="urgenze-home-1284-rilascio-2026-11-18"></a>

## Candidata 1.2.284 — Urgenze Home, solo Hosting

[Ordine](../progetto/INCARICO_CORRENTE.md#urgenze-home-1284-incarico-2026-11-18): correzione delle icone e registri, snapshot pre-bump, script canonico284, guida16/reviewed284, offline e inventario QA rigenerati. Confronto dopo normalizzazione delle sole versioni/EOL senza differenze funzionali. Nessuna soglia modificata.

Sequenza richiesta: riesame indipendente dello SHA finale e CI PR completa verde → merge con testa attesa → CI master e validate del workflow manuale sullo stesso master fissato, scope hosting verificato → production protetto dopo entrambi verdi e master invariato, secondo la delega della sessione → verifica pubblica integrale manifest/hash/intestazioni/probe e GET indipendenti → ricevuta MD/GitHub senza un ulteriore Hosting. Nessuna modifica workflow, credenziali, protezioni, Auth, backend, Rules, Functions, Storage, policy o cornice. [Evidenze](../evidenze/COLLAUDI.md#urgenze-home-1284-collaudi-2026-11-18).

<a id="rilascio-1283-pubblico-procedura-2026-11-18"></a>

## APP 1.2.283 — procedura eseguita

#332 unita dopo GO indipendenti e CI #1216 SUCCESS; CI master #1217 e validate Hosting #1218 sul medesimo SHA5d51f9f5 e digest pubblico. Scope hosting verificato nel log prima dell'approvazione. Dopo il rifiuto403 della CLI e l'indisponibilità della finestra browser, Diego ha completato manualmente production; deploy solo Hosting SUCCESS il18/11 alle19:01:30 CET. Workflow, credenziali e protezioni conservati. Verifica autonoma367 file/41 profili/3 probe e sei GET separati PASS. [Ricevuta completa](../evidenze/COLLAUDI.md#rilascio-1283-pubblico-2026-11-18). La chiusura documentale conserva il codice pubblico e non richiede un secondo Hosting; il doppio avvio #1219 non è parte della pubblicazione attestata.


<a id="rilascio-1283-procedura-2026-11-18"></a>

## Candidata1.2.283 — contatti e conferma recente

[Ordine](../progetto/INCARICO_CORRENTE.md#rilascio-1283-incarico-2026-11-18): snapshot funzionale pre-bump, versione canonica283, guida reviewed283 e derivati offline/QA aggiornati senza mutare le soglie. Riesame indipendente sulla testa immutabile e CI completa verde; merge con SHA atteso. CI master e workflow firebase-deploy.yml sul medesimo master fissato, release_scope=hosting; production dopo entrambi i validate verdi e master invariato, secondo la delega della sessione, senza cambiare protezioni o credenziali. Poi manifest pulito con byte Git LF, verifica integrale file/header/probe e GET indipendenti. Ricevuta documentale senza secondo Hosting. Nessuna operazione backend/policy; prove native fisiche ancora distinte.


<a id="rilascio-1282-pubblico-procedura-2026-11-18"></a>

## APP 1.2.282 — procedura eseguita

#330 unita dopo GO indipendenti e CI #1210 SUCCESS; master #1211 e validate Hosting #1212 sul medesimo SHA4fe88340/digest pubblico. Dopo il gate ancora pendente e il rifiuto HTTP403 della CLI, Diego ha completato manualmente production; deploy solo Hosting SUCCESS il 18/11 alle 08:06:17 CET. Workflow, credenziali e protezioni conservati. Verifica autonoma367 file/41 profili/3 probe e cinque GET indipendenti PASS. [Ricevuta completa](../evidenze/COLLAUDI.md#rilascio-1282-pubblico-2026-11-18). La chiusura documentale conserva il codice pubblico e non richiede un secondo Hosting.


<a id="rilascio-1282-procedura-2026-11-17"></a>

## Candidata1.2.282 — correttivo contatto

[Ordine](../progetto/INCARICO_CORRENTE.md#rilascio-1282-incarico-2026-11-17): snapshot funzionale prima del bump; versione282, guida16/reviewed282, offline e QA rigenerati prima del commit finale. Riesame indipendente sullo SHA immutabile e CI completa sulla testa; merge con SHA atteso. CI master e workflow manuale firebase-deploy.yml sullo stesso master fissato, release_scope=hosting. Approvazione production già delegata solo dopo entrambi i validate verdi e master invariato; workflow/protezioni conservati. Poi manifest dalla sorgente pulita pubblicata con byte Git LF, verifica integrale file/header/probe e cinque GET indipendenti; ricevuta documentale senza ulteriore Hosting.


<a id="rilascio-1281-eseguito-2026-11-17"></a>

## APP1.2.281 — pubblicazione Hosting conclusa

Procedura eseguita: GO sulla testa finale b312feac, CI#1206 SUCCESS, #328 unita in6b77e6d6; CI master#1207 e validateHosting#1208 sullo stesso SHA e digest pubblico identico. Production approvato circa17:15CET dopo master remoto invariato; deploy job134180408076 SUCCESS alle17:16:28CET. Verifica pubblica367hash/41profili/3probe e cinque GET indipendenti PASS. [Ricevuta](../evidenze/COLLAUDI.md#rilascio-1281-verifiche-2026-11-17). Confezione canonica281/307riferimenti, guida15/reviewed281, offline61/347. Il gate require-clean è conservato: inventario QA generato allineato prima della CI finale. Il manifest locale è confrontato dai byte Git LF, con zero delta Git; nessun confronto fra hash CRLF e LF è usato come prova di distribuzione. Chiusura documentale senza altro Hosting.


<a id="ingresso-contatti-1281-rilascio-2026-11-17"></a>

## Candidata1.2.281 — ingresso e contatti

[Mandato](../progetto/INCARICO_CORRENTE.md#ingresso-contatti-1281-2026-11-17). Snapshot funzionale prima del bump canonico281; guida contentVersion15/reviewed281, derivati offline e confronto confezione. Budget conservati. Riesame indipendente sul commit immutabile, CI sulla testa, merge con SHA atteso. Master e Hosting validate sul medesimo SHA fisso possono procedere in parallelo; production solo dopo entrambi verdi e master invariato. SoloHosting, nessuna operazione backend/policy. Poi manifest dalla sorgente pubblicata pulita, verifica integrale file/header/probe e cinque GET indipendenti; ricevuta/GitHub. Una prova280 non attesta281.


<a id="vcard-1280-rilascio-2026-11-17"></a>

## APP 1.2.280 completa — pubblicata, solo Hosting

**Procedura eseguita il17/11:** #326 → master d4e20c29; CI#1198/#1199 e Hosting#1200 SUCCESS, approvazione delegata dopo entrambi i validate verdi e master invariato. Verifica pubblica367hash/41profili/3probe PASS. [Ricevuta completa](../evidenze/COLLAUDI.md#rilascio-1280-completo-verifiche-2026-11-17). Le istruzioni sotto descrivono il percorso eseguito; la PR della ricevuta soltanto documentale non richiede nuovoHosting.

L'[ordine ampliato](../progetto/INCARICO_CORRENTE.md#vcard-1280-incarico-2026-11-17) riunisce i correttivi nella stessa280, mai pubblicata. #325 è già unita ma il suo Hosting#1196 è stato annullato prima del deploy. Non ripetere il bump alla stessa versione: verificare307 riferimenti280 e rigenerare offline, con guida contentVersion14. La nuova candidata aggiunge due moduli pubblici; confrontare tutti367 file contro lo snapshot completo pre-confezione, ammettendo solo il derivato offline atteso.

Nuovo riesame sullo SHA immutabile e nuova CI completa della PR; merge con testa attesa. CI master e validazione del workflow manuale possono partire in parallelo sullo stesso master fissato; production è approvabile soltanto dopo entrambi verdi e master invariato. Input `release_scope=hosting`, protezioni e approvazione delegata conservate; nessun deploy locale o modifica workflow. Dopo Hosting, manifest canonico dalla sorgente pulita distribuita, verifica pubblica integrale e ricevuta distinta dalla successiva documentazione. I banchi nativi simulati non sostituiscono i dispositivi fisici.

Perimetro applicativo nel [contratto](INTERFACCIA.md#vcard-1280-ui-2026-11-17), prove in [COLLAUDI](../evidenze/COLLAUDI.md#vcard-1280-verifiche-2026-11-17). Cornice ordinaria/faro e policy restano invariati. Il transitorio post-passkey è un seguito separato.

<a id="rilascio-1280-2026-11-17"></a>

## UI 1.2.280 — contrasto e tipografia approvati, solo Hosting

[Ordine diretto](../progetto/INCARICO_CORRENTE.md#rilascio-1280-incarico-2026-11-17): implementare il solo perimetro approvato e confezionare **1.2.280** con script canonico, offline e guida `reviewedAppVersion=1.2.280`, mantenendo `contentVersion=13` se i contenuti d'aiuto non cambiano. Confrontare il pacchetto col correttivo prima del bump, normalizzando soltanto versioni/EOL e verificando i derivati. Soglie e gate invariati.

GO indipendente su candidata immutabile e CI completa verde sulla stessa testa, merge con testa attesa, CI master e workflow manuale `firebase-deploy.yml` sul master effettivo, input `release_scope=hosting`, production protetto con approvazione già delegata. Nessun deploy locale né modifica del workflow/protezioni. Dopo Hosting verificare integralmente manifest, hash, intestazioni, redirect/rewrite e probe canonici; ricevuta distinta fra candidata, merge e sorgente distribuito. La sola ricevuta documentale non richiede un altro Hosting. Nessuna operazione policy, Rules, Functions, Storage, Auth, claim o IAM; cornice ordinaria e dati preservati. [Stato](../progetto/STATO.md#rilascio-1280-stato-2026-11-17), [prove e limiti](../evidenze/COLLAUDI.md#rilascio-1280-verifiche-2026-11-17).

<a id="rilascio-1279-2026-11-16"></a>

## UI 1.2.279 — icone delle singole Scadenze, solo Hosting

Applicazione completata il **17/11/2026**: #322 unita in **9cbf2d42** dopo GO sulla candidata **2099a651** e CI #1189 verde; CI master #1190 e [Hosting #1191](https://github.com/Diego-Stack-ai/App-Codici-Password/actions/runs/43975431125) SUCCESS. Production approvato da Codex nella sessione GitHub già autorizzata; nessun cambio di credenziali o protezioni. Verifica pubblica completa **365 hash / 41 profili / tre probe PASS**, più cinque GET indipendenti. [Ricevuta](../evidenze/COLLAUDI.md#rilascio-1279-verifiche-2026-11-16). I successivi commit soltanto documentali non richiedono un ulteriore deploy.

L'[ordine diretto](../progetto/INCARICO_CORRENTE.md#rilascio-1279-incarico-2026-11-16) abilita nuova versione, PR, merge e deploy del correttivo già revisionato. Bump con script canonico, rigenerazione offline e guida `reviewedAppVersion=1.2.279`; `contentVersion=13` invariato. Verificare i365 pubblici contro il correttivo pre-confezione dopo la sola normalizzazione278/279/EOL; solo `offline-assets.js` è ammesso come derivato diverso. Nessuna modifica alle soglie di performance o ai gate.

GO indipendente sul pacchetto e CI completa verde sullo SHA finale della PR; merge con testa attesa, poi workflow manuale `firebase-deploy.yml` da master effettivo, scope **hosting** e production protetto con approvazione già delegata. Nessun deploy dal PC, modifica di workflow o protezioni. Concludere con verifica integrale manifest/hash/intestazioni/redirect/rewrite e probe canonici, più ricevuta che distingua candidata, merge e runtime distribuito. Eventuali commit della ricevuta soltanto documentali non richiedono altro Hosting. Rollback tramite revert revisionato, nuova versione e stesso percorso; preservare cornice e dati. Nessuna operazione policy, Rules, Functions, Storage, Auth, claim o IAM. [Stato](../progetto/STATO.md#rilascio-1279-stato-2026-11-16), [evidenze e limiti](../evidenze/COLLAUDI.md#rilascio-1279-verifiche-2026-11-16).

<a id="rilascio-1278-2026-11-16"></a>

## UI 1.2.278 — base comune e livree, solo Hosting

Applicazione completata: #320 unita in **a02c76a7**, candidata **9caed90d** revisionata con CI #1185 verde; CI master #1186 e [Hosting #1187](https://github.com/Diego-Stack-ai/App-Codici-Password/actions/runs/43950718707) SUCCESS, verifica pubblica completa PASS. Production approvato da Codex su delega di Diego, protezioni conservate. [Ricevuta](../evidenze/COLLAUDI.md#rilascio-1278-verifiche-2026-11-16). I successivi commit della ricevuta sono solo documentali e non richiedono un altro Hosting.

L'[ordine di Diego](../progetto/INCARICO_CORRENTE.md#rilascio-1278-incarico-2026-11-16) autorizza il rilascio dei correttivi Ricerca e delle livree comuni. Versione con script canonico, rigenerazione offline e inclusione del nuovo produttore delle decorazioni, `reviewedAppVersion` della guida allineato; `contentVersion` resta 13 se gli aiuti applicativi non cambiano. Controllare l'identità del sorgente dopo normalizzazione delle versioni e riesaminare i soli derivati rigenerati. Richiesti GO indipendente sul pacchetto e CI completa verde sullo SHA finale della PR, merge con testa attesa, workflow manuale `firebase-deploy.yml` sul master finale e scope `hosting`, production protetto con approvazione delegata. Nessun cambio di workflow/protezioni o deploy dal PC.

Dopo il deploy verificare manifest, tutti gli hash, intestazioni, redirect/rewrite e probe canonici sullo SHA effettivamente pubblicato. Ricevute documentali successive restano distinte dal runtime e non richiedono un altro deploy. Rollback eventuale tramite revert revisionato, nuova versione canonica e stesso workflow Hosting, preservando dati e disponibilità ordinaria della cornice. Nessuna operazione policy, Rules, Functions, Storage, Auth, claim o IAM. [Stato](../progetto/STATO.md#rilascio-1278-stato-2026-11-16), [ricevuta](../evidenze/COLLAUDI.md#rilascio-1278-verifiche-2026-11-16).

<a id="rilascio-1277-2026-11-16"></a>

## UI 1.2.277 — giro completo #313, solo Hosting

Applicazione completata: #318 unita in **8d28c7b5**, candidata 630aed9f con GO indipendente e CI #1180 PASS; CI master #1181 e [Hosting #1182](https://github.com/Diego-Stack-ai/App-Codici-Password/actions/runs/43877847216) SUCCESS, verifica pubblica completa PASS. Approvazione production eseguita da Codex su delega di Diego, protezioni conservate. [Ricevuta](../evidenze/COLLAUDI.md#rilascio-1277-verifiche-2026-11-16). Questa chiusura è soltanto documentale e non richiede un ulteriore Hosting.

L'[ordine corrente](../progetto/INCARICO_CORRENTE.md#rilascio-1277-incarico-2026-11-16) abilita il rilascio della #318, sorgente funzionale a1becaa7 già verificata. Confezionamento tramite lo script canonico e reviewedAppVersion della guida; contentVersion invariato se i contenuti non cambiano. Verificare i file pubblici contro la sorgente dopo la sola normalizzazione delle versioni, versione/offline/guida/documenti e riesame indipendente del pacchetto. La CI completa deve essere verde sullo SHA finale della PR; merge con testa attesa, quindi workflow manuale **hosting** sul master finale e approvazione production già delegata, senza bypass di protezioni. Verifica pubblica completa dopo il deploy: manifest, hash, intestazioni e probe di normalizzazione. [Ricevuta](../evidenze/COLLAUDI.md#rilascio-1277-verifiche-2026-11-16).

La disponibilità ordinaria della cornice viene conservata secondo l'attivazione .275; il pilot storico è ritirato. Questo rilascio non esegue policy, Rules, Functions, Storage, Auth, claim o IAM. Nessun test sintetico viene promosso a collaudo fisico.

<a id="temi-rilascio-1276-2026-11-15"></a>

## UI 1.2.276 — solo Hosting, cornice ordinaria conservata

Applicazione completata: #314, master **e649fd079d2b651745365fb80c302a83dd3c5205**, Hosting #1173 e verifica pubblica completa PASS. [Ricevuta](../evidenze/COLLAUDI.md#temi-rilascio-1276-verifiche-2026-11-15). Disponibilità ordinaria della cornice conservata; nessuna scrittura policy o backend.

L'[ordine del 15/11](../progetto/INCARICO_CORRENTE.md#temi-rilascio-1276-incarico-2026-11-15) autorizza la sequenza PR → revisione e CI verde → merge → workflow manuale **hosting** sul master finale → approvazione production delegata → verifica pubblica completa. Gli undici correttivi non cambiano policy o backend: la sequenza Rules/Hosting/attivazione sotto riguarda la prima attivazione 275 e non va ripetuta per questa UI. Registrare SHA candidato e finale, versione, run, hash e intestazioni; preservare le protezioni. Il seguito Claude #313 è distinto.


<a id="cornice-ordinaria-rilascio-2026-11-14"></a>

## Cornice ordinaria e UI 1.2.275 — ordine del 14/11/2026

Prima applicazione completata il **14/11/2026** sul master **44a64edf7e9d3d15a041df50ca5c3d7d0349a06f**: Rules #1167 → Hosting #1168 → verifica pubblica → policy #2, ON alle **23:58:56 CET**. [Ricevuta aggiornata il 15/11](../evidenze/COLLAUDI.md#cornice-ordinaria-1275-verifiche-2026-11-14), [riscontro GitHub](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/311#issuecomment-6885570026). Approvazioni eseguite da Codex su delega esplicita di Diego; nessun altro deploy è richiesto da questa ricevuta. Contratto e procedura OFF restano quelli descritti sotto.

L'[incarico](../progetto/INCARICO_CORRENTE.md#cornice-ordinaria-1275-incarico-2026-11-14) autorizza la candidata, merge e distribuzione senza attendere Claude, mantenendo CI e production protetto; Codex ha delega esplicita per i clic di questo rilascio. Il workflow Firebase e i quattro scope esistenti restano invariati. Le validazioni dei due run possono svolgersi in parallelo; l'esecuzione approvata deve distribuire prima **vault-frame-rules**, poi **hosting**, sullo stesso SHA master.

L'attivazione è l'ultimo passo, distinto da entrambi i deploy: workflow manuale `vault-frame-ordinary-policy.yml`, mode predefinito **disable**, unica risorsa scrivibile `vaultFramePolicy/current`. Avviare questo workflow soltanto dopo la verifica pubblica dell'Hosting: anche un job fermo al gate può occupare la coda condivisa e impedire i deploy precedenti. Nessun input UID, path, progetto o selettore libero; nessuna operazione Auth, Function, Storage, indice o IAM. Environment production, dipendenza dalla validazione, ref master e serializzazione `firebase-production` restano protetti.

Per ON: SHA atteso esatto, checkout pulito e master corrente; verifica integrale del manifest/hash/intestazioni pubblico e sorgente delle Rules realmente pubblicate. Migrazione consentita soltanto dal pilot OFF; sostituzione con precondizione che elimina anche uid/expiresAt. Documento assente creato prima OFF e riletto; ON eseguito per ultimo, senza retry ciechi. Manifest e Rules sono ricontrollati vicino alla scrittura e dopo ON, seguito da rilettura conclusiva della policy. Una risposta incerta non costituisce successo.

OFF non dipende da Hosting/Rules o dal fatto che master non sia avanzato durante il run: resta vincolato al workflow attendibile avviato da master, al repository e HEAD pulito. Anche il pilot v1 acceso può essere portato OFF preservando i campi privati. Rete, credenziale, approvazione o coda possono impedire l'operazione: non si promette uno spegnimento immediato. Un rollback automatico usa CAS soltanto sul write posseduto dall'operazione; conflitti non vengono sovrascritti. Esito chiuso OFF_VERIFIED oppure OFF_REQUIRED, senza dati della policy o errori provider liberi.

Si usa esclusivamente il secret CI FIREBASE_TOKEN già esistente, esplicito e non vuoto, con token derivato mascherato e mantenuto in RAM; niente fallback ADC o nuove credenziali. Il CLI amministrativo rifiuta l'esecuzione locale. La distribuzione e la rilettura della policy non certificano D15 fisico, D18 o piattaforme telefoniche: conservare le prove e i limiti effettivi.

<a id="cornice-adc-impersonata-2026-11-10"></a>

## Cornice — opzione A: istruzioni da revisionare, non ancora eseguite

Diego sceglie l'impersonazione senza chiave privata di service account. [GO sospeso di Claude sulla #285](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/285#issuecomment-6766818781): questo aggiornamento prepara credenziale, rimozione del claim e gate del singleton, ma non esegue login, operazioni Firebase/Google Cloud o merge. Ogni passo reale richiede il suo ordine. Il vecchio ADC authorized_user non è il canale accettato dal runner aggiornato. Nessun UID in output, anche dry-run: l'ultimo ordine supera l'eccezione precedente. Produzione e durata canary restano invariate.

### Limiti effettivi dei permessi, da conoscere prima di concederli

IAM non restringe qui Auth a un singolo utente/custom claim, né Firestore a un singolo documento: il ruolo Auth consente lettura/aggiornamento utenti del progetto; il ruolo Firestore consente GET dei documenti del solo database default. Il runner limita invece utente, sola mappa dei claim e singolo documento fisso. Non promettere isolamento IAM al singleton. Se questo residuo non è accettabile, fermarsi e progettare un intermediario server dedicato con nuovo incarico. [Permessi Auth](https://docs.cloud.google.com/identity-platform/docs/access-control), [condizioni per database Firestore](https://firebase.google.com/docs/firestore/manage-databases#configure_database_access_conditions).

Il JSON ADC impersonato non contiene una chiave privata SA, ma contiene il refresh token dell'utente sorgente, in chiaro: resta una credenziale sensibile. Se l'utente è Owner, un soggetto che leggesse il file potrebbe riutilizzare quelle credenziali sorgente; i ruoli minimi del SA limitano l'identità adottata dal runner, non costituiscono una barriera contro un PC compromesso. Fuori Git/OneDrive, niente copie/report o stampa dei token; sessione temporanea e revoca finale. [Protezione ADC locali](https://docs.cloud.google.com/docs/security/bps-for-protecting-developer-credentials).

### Passo A1 — console Google Cloud, progetto corretto e API

1. Aprire console.cloud.google.com, selezionare il progetto con ID appcodici-password, controllando l'ID nel selettore. Non usare altri progetti.
2. API e servizi → Libreria: verificare IAM API e IAM Service Account Credentials API (iamcredentials.googleapis.com). Abilitare solo se necessario e dopo autorizzazione; non attivare credenziali o chiavi dalla Libreria. Auth e Firestore appartengono già all'app: nessuna risorsa nuova da creare.
3. Fermarsi e confermare il progetto/API prima del passo seguente. Non serve un nuovo FIREBASE_TOKEN.

### Passo A2 — creare due ruoli personalizzati

IAM e amministrazione → Ruoli → Crea ruolo, nel progetto appcodici-password. Per ciascuno: titolo indicato, ID esatto, fase di lancio General Availability, Aggiungi autorizzazioni, selezionare solo quelle della tabella e Crea. Se un permesso non è disponibile, fermarsi senza sostituirlo con un ruolo ampio.

| Titolo / ID | Autorizzazioni esatte |
|---|---|
| Vault frame claim operator / vaultFrameClaimOperator | firebaseauth.users.get; firebaseauth.users.update |
| Vault frame policy reader / vaultFramePolicyReader | datastore.entities.get |

Nessun datastore.entities.list, create/delete utenti, gestione IAM, Rules o scrittura Firestore. Auth users.get consente anche QueryUserInfo/DownloadAccount, quindi può enumerare utenti: il runner usa solo lookup del destinatario privato. Nessun ruolo Owner, Editor, Firebase Admin o Datastore User. I ruoli sono due perché la condizione database si applicherà solo alla lettura Firestore. Fermarsi e far verificare l'elenco. [Creazione ruoli personalizzati](https://docs.cloud.google.com/iam/docs/creating-custom-roles).

### Passo A3 — service account e assegnazioni

1. IAM e amministrazione → Account di servizio → Crea account di servizio.
2. Nome: Vault frame canary operator; ID: vault-frame-canary-operator. L'indirizzo proposto, che il runner verifica esattamente, è vault-frame-canary-operator@appcodici-password.iam.gserviceaccount.com. Se esiste già, fermarsi e verificarne l'uso prima di riutilizzarlo. Crearlo senza assegnazioni automatiche di ruoli e senza chiavi.
3. IAM e amministrazione → IAM → Concedi accesso: principale = quel service account. Assegnare il solo ruolo personalizzato Vault frame claim operator, senza condizione.
4. Nuova assegnazione per lo stesso principale, ruolo Vault frame policy reader; Aggiungi condizione, titolo vault_frame_default_database, Editor condizioni:
   ```cel
   resource.name == "projects/appcodici-password/databases/(default)"
   ```
   Salvare. Non applicare questa condizione al ruolo Auth. Verificare che non esistano assegnazioni equivalenti più ampie o ereditate.
5. Account di servizio → aprire quello dedicato → Autorizzazioni / Gestisci accesso → Concedi accesso: principale = l'account Google di Diego che farà il login. Ruolo Service Account Token Creator (roles/iam.serviceAccountTokenCreator), **su questo service account soltanto**, non dalla pagina IAM del progetto. Verificare ambito della risorsa e principale; non creare una chiave nella scheda Chiavi.
6. Fermarsi per controllo e ordine separato prima del login locale. [Accesso al singolo service account](https://docs.cloud.google.com/iam/docs/manage-access-service-accounts).

### Passo A4 — ADC locale isolata, solo dopo approvazione

Nuovo PowerShell sul PC di Diego, senza trascrizione o cattura output sensibile. Usare una directory privata dedicata fuori Git/OneDrive; non sovrascrivere l'ADC precedente. Il blocco seguente è un'istruzione, **non è stato eseguito**:

```powershell
$canaryAdcDir = Join-Path $env:LOCALAPPDATA 'AppCodiciPassword\vault-frame-canary-adc'
if (Test-Path -LiteralPath $canaryAdcDir) {
    throw 'Directory gia presente: fermarsi e verificarla prima del riuso.'
}
$env:CLOUDSDK_CONFIG = $canaryAdcDir
Remove-Item Env:GOOGLE_APPLICATION_CREDENTIALS -ErrorAction SilentlyContinue
Remove-Item Env:GOOGLE_CLOUD_QUOTA_PROJECT -ErrorAction SilentlyContinue
gcloud auth application-default login `
  --impersonate-service-account=vault-frame-canary-operator@appcodici-password.iam.gserviceaccount.com `
  --project=appcodici-password `
  --disable-quota-project
if ($LASTEXITCODE -ne 0) { throw 'Login ADC non riuscito: fermarsi.' }
$env:GOOGLE_APPLICATION_CREDENTIALS = Join-Path $canaryAdcDir 'application_default_credentials.json'
```

Accedere nel browser con lo stesso principale del passo A3; può essere necessario consenso/login, non è garantito il riuso di una sessione precedente. CLOUDSDK_CONFIG isola gcloud, GOOGLE_APPLICATION_CREDENTIALS indica esplicitamente il file al runner; niente setx, nessuna modifica permanente delle variabili. Il runner valida una sola volta il JSON, tipo impersonated_service_account, URL ufficiale/SA dedicato, nessun delegate, universo predefinito, nessun quota_project_id/override; costruisce la credenziale dal JSON già validato, senza ulteriore scoperta ADC o cache applicationDefault. Non richiede nuovi pacchetti globali.

--disable-quota-project evita la configurazione di un progetto quota e il suo permesso aggiuntivo serviceusage.services.use. Non garantisce l'assenza di ogni requisito del servizio: su 403 fermarsi, non aggiungere ruoli ampi o chiavi. Non eseguire print-access-token, firebase login/deploy o il runner per verificare di nascosto la credenziale. La compatibilità è provata offline; efficacia IAM/progetto sarà verificata solo con successivo dry-run autorizzato. [ADC impersonata supportata da Node](https://docs.cloud.google.com/docs/authentication/set-up-adc-local-dev-environment), [flag del comando](https://docs.cloud.google.com/sdk/gcloud/reference/auth/application-default/login).

### Passo A5 — precondizioni e claim: restano ordini separati

Prima del grant: Claude conferma QA2 candidata; identità privata verificata; Diego porta manualmente il singleton ancora OFF al solo account sintetico ammesso, schemaVersion/version 1 ed expiresAt vero Timestamp UTC futuro. Il documento predisposto finora è personale e incompleto: non viene riparato o spostato dal runner. Concordare prima dell'attivazione i sette giorni, senza avviare oggi il conto alla rovescia.

Il comando amministrativo usa --uid esplicito e piano privato concordanti, ma il rapporto non riporta UID, email, token, valori/nomi degli altri claim o errori liberi. Per evitare l'UID nella cronologia del terminale inserirlo privatamente con Read-Host e passare la variabile; non avviare transcript. Resta un argomento del processo locale: non condividere liste processi o catture. Dry-run, apply, attivazione e ogni cambio fase richiedono approvazioni proprie; default dry-run non scrive. Apply richiede finestra esclusiva e nuova ricevuta DPAPI.

Per passare a Diego: OFF → verifica revoca → --remove --dry-run → approvazione → --remove --apply con gli altri flag obbligatori → verifica claim rimossi e altri preservati → solo allora cambiare il destinatario del singleton. Rimozione idempotente, anche con scadenza passata/assente, ma documento OFF ancora associato al vecchio destinatario e identità Auth valida restano obbligatori. Se utente disabilitato/non verificato o binding già cambiato, fermarsi: niente override. Nessun rollback dell'intera mappa. C1 fase 1 e fase 2 restano entrambe NE.

### Fine canary — revoca da autorizzare e verificare prima di C2

1. Diego spegne il singleton, verifica la revoca dei client e, mentre la credenziale funziona ancora e il binding è quello giusto, rimuove il solo claim con il modo --remove revisionato, ricevuta e rilettura. Non cancellare il singleton o cambiarne UID prima della rimozione. Refresh/login utente e prove di diniego sono passi distinti.
2. Console → Account di servizio → quello dedicato → Autorizzazioni: rimuovere l'assegnazione Token Creator a Diego; controllare eventuali permessi ereditati/alternativi. Disabilitare il service account (Azioni → Disabilita); eliminarlo solo dopo verifica che non sia usato da altri processi e approvazione.
3. Nello stesso PowerShell/configurazione isolata, rimuovere la variabile GOOGLE_APPLICATION_CREDENTIALS e revocare l'ADC:
   ```powershell
   $env:CLOUDSDK_CONFIG = $canaryAdcDir
   Remove-Item Env:GOOGLE_APPLICATION_CREDENTIALS -ErrorAction SilentlyContinue
   gcloud auth application-default revoke
   if ($LASTEXITCODE -ne 0) { throw 'Revoca locale da verificare.' }
   Test-Path -LiteralPath (Join-Path $canaryAdcDir 'application_default_credentials.json')
   ```
   L'ultimo risultato atteso è False, senza leggere il contenuto. Per ADC impersonata il comando può eliminare il file locale segnalando che non può revocare la credenziale sul server: **non sostituisce rimozione IAM e disabilitazione**. Verificare l'esito, non interpretare un warning come revoca remota riuscita.
4. Togliere le due assegnazioni dei ruoli al SA; eliminare eventualmente SA/ruoli inutilizzati dopo controllo degli usi. Chiudere il PowerShell temporaneo, così le variabili non persistono; verificare nessun nuovo file ADC/receipt nel progetto o in copie sincronizzate. Non revocare implicitamente l'accesso OAuth globale di altre sessioni.
5. Token già emessi e propagazione IAM non sono istantanei; i token SA normalmente durano fino a un'ora. Registrare verifiche senza identificativi, non dichiarare revoca immediata dal solo clic. [Revoca ADC](https://docs.cloud.google.com/sdk/gcloud/reference/auth/application-default/revoke), [disabilitare/eliminare il SA](https://docs.cloud.google.com/iam/docs/service-accounts-disable-enable), [durata token](https://docs.cloud.google.com/iam/docs/service-account-creds).

<a id="cornice-claim-runner-2026-11-10"></a>

## Runner una tantum del claim — candidato, nessuna esecuzione

[Nuovo mandato](../progetto/INCARICO_CORRENTE.md#cornice-claim-preparazione-2026-11-10): prima QA2 sintetica candidata da far confermare a Claude, poi account personale, con un solo UID ammesso. Il precedente piano B3 sotto rimane storico nei suoi riferimenti «solo Diego»; valgono i gate aggiornati della [decisione](../progetto/DECISIONI.md#cornice-canary-due-fasi-2026-11-10). La #284 è unita in 28c97128, produzione 1.2.268 invariata.

`scripts/prepare-vault-frame-claim.mjs` riceve obbligatoriamente `--uid`, `--phase test|personal` e `--private-config`; nessun default QA o UID nel repository. Il JSON privato approvato ha esattamente schemaVersion=1, projectId=appcodici-password, uid, expectedEmail, phase, approvedForCanary=true. Il parametro UID e la fase devono coincidere col piano privato, Auth e singleton: email verificata, account abilitato; per test indirizzo sintetico .invalid del progetto. Il flag approved è una dichiarazione operativa da compilare solo dopo approvazione, non una prova automatica del consenso. Nessun file privato reale preparato dalla consegna.

Default `--dry-run`: legge singleton e utente, non espone identificativi, mostra solo modifica prevista del solo vault_frame_canary=true e conteggio degli altri claim, senza stamparli. Uno staging OFF senza expiresAt viene segnalato incompleto e non idoneo alla scrittura; non viene completato con date arbitrarie. Prima di qualsiasi prova reale richiedere GO Claude, verifica dell'account scelto e ordine personale; il dry-run non è autorizzato dal semplice fatto che lo script è disponibile.

La futura modalità `--apply` richiede anche `--confirm-exclusive-writer` e un nuovo `--receipt-file` privato. Percorsi fuori da Git/OneDrive, nessun overwrite; protezione Windows DPAPI CurrentUser via stdin, roundtrip in memoria e scrittura CreateNew prima del set. Requisiti di progetto, singleton completo e spento, UID/fase/config approvati e Timestamp futuro; nessuna creazione/riparazione automatica. Rileggere policy/revisione e Auth subito prima del set confrontando identità e mappa, preservare tutti i claim JSON e limite 1000 byte, un solo set, poi rileggere mappa completa e policy. Flag già true è idempotente, senza set. La doppia lettura non elimina la corsa: nessun altro writer deve operare nella finestra. Errori dopo set sono esito incerto, nessun retry o rollback automatico. La ricevuta cifrata non è uno script di ripristino globale.

SDK Admin ufficiale già bloccato in functions per la lettura Auth, GoogleAuth per la credenziale impersonata validata e GET REST fisso per il singleton, importato soltanto all'esecuzione dopo le guardie locali; non importa functions/index, non esegue login, provision-qa-user, revoca sessioni o deploy. La mutazione usa un solo fetch POST all'endpoint ufficiale [projects.accounts.update](https://docs.cloud.google.com/identity-platform/docs/reference/rest/v1/projects.accounts/update), progetto fisso, solo localId/customAttributes, Bearer ADC in RAM, timeout 15 secondi e redirect vietati. Non usa il writer Auth SDK con retry automatici; nessun tentativo aggiuntivo su 503/reset/timeout. La risposta non viene stampata e la verità è accertata con la rilettura. La ricevuta è riletta e decrittata dal file prima di proseguire. Il canale scelto successivamente è l'impersonazione dedicata descritta sopra; percorsi privati, finestra esclusiva e ogni uso reale rimangono da approvare. Questa PR contiene solo preparazione e test con adattatori sintetici/ricevuta DPAPI locale; **nessuna esecuzione Firebase**. Cambio UID del singleton, expiresAt, claim reale, attivazione, passaggio fase e rimozione del vecchio claim sono passi separati da approvare. Le matrici C1 restano NE.

## B3.5 — verifica del modello dopo Hosting, 10/11/2026

Rules #1059 e Hosting #1060 sullo SHA 79ebd9b8 sono già pubblicati; il piano preparatorio sottostante è storico per quei passaggi. Il seguito autorizzato corregge soltanto modello/script/test/documenti, non richiede un nuovo deploy e non autorizza provisioning. [Mandato e gate](../progetto/INCARICO_CORRENTE.md#cornice-b35-modello-incarico-2026-11-10).

Il verificatore usa un inventario esplicito di file pubblici e il [contratto di normalizzazione degli header](INTERFACCIA.md#cornice-b1-header-2026-11-09). Tre richieste aggiuntive controllano figlia codificata (profilo figlia, ma diniego del router JavaScript), cornice codificata (DENY/ancestors none **e frame-src self**) e pagina pubblica codificata (DENY/none senza concessioni della cornice). Richiesti stato 200, hash del file canonico, CSP completa e Permissions Policy: il solo DENY non distingue gli ultimi due casi. I tre probe non aggiungono campi o route al manifest, preservandone l'identità. Il banco dell'emulatore conserva esplicitamente il matching letterale di superstatic; non attesta la normalizzazione della CDN. Evidenze di produzione e test locali restano distinti da C1 fisico e dall'attivazione.

<a id="cornice-b3-piano-2026-11-10"></a>

## Cornice B3 — pacchetto proposto, nessuna esecuzione

Fonte: Diego trasmette il [GO D11 di Claude](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/278#issuecomment-6757406980) sul commit `3820afe6be11fbdb1c1c724592232c5ad36e8503` e ordina di preparare B3 e il suo avviso sulla #278. **Questa è preparazione:** applicazione del workflow, merge e ogni operazione Firebase, comprese letture amministrative, provisioning e attivazione, attendono revisione di Claude del pacchetto B3 e approvazione personale di Diego. GitHub contiene soltanto il ramo/avviso autorizzati; nessun workflow_dispatch o approvazione production da questo passo. Candidata 1.2.268, produzione attestata 1.2.267.

**Seguito del 10/11/2026:** il piano B3 ha ricevuto GO Claude su c79770f6; Diego ordina ora il [passo DIAG](../progetto/INCARICO_CORRENTE.md#cornice-diag-incarico-2026-11-10) prima della sua esecuzione. DIAG cambia Hosting: proprio GO/check prima del seguito B3 e nuova verifica dello SHA finale; nessuna applicazione CI o operazione Firebase per deduzione dal GO del piano. Quel checkpoint precede il GO DIAG. **Ordine successivo di Diego:** [DIAG approvata](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/278#issuecomment-6758777089), consegna del workflow da caricare personalmente e arresto dopo ogni passo fino alla sua approvazione. Durata canary scelta **7 giorni**, distinta dal limite del journal. Singleton creato personalmente in console con istruzioni successive; script claim una tantum da preparare separatamente e far rivedere a Claude prima dell’esecuzione. Nessuna operazione Firebase da questa consegna.

### Percorso CI da approvare

Il workflow attuale offre Hosting, prerequisiti recovery e risposta MFA: manca lo scope sole Rules Firestore. **Non usare recovery-prerequisites-disabled**, che seleziona 43 Functions, Firestore e Storage. La proposta riproducibile aggiunge soltanto `vault-frame-rules`: comando fisso con progetto appcodici-password, selettore firestore:rules, non-interactive, token dell'environment. Nessuna Function, Storage, indice o Hosting in quella run; niente dipendenze Functions aggiuntive. Restano default hosting, SHA uguale al master remoto, validate completo, controlli credenziali/segreti, environment production, concorrenza e approvazione personale. Segue una distinta run hosting sullo **stesso SHA finale di master**, mantenuto fermo fra i rilasci.

`scripts/plan-vault-frame-release.mjs` è un pianificatore locale: non importa SDK amministrativi, non accetta apply/deploy/UID, non contiene un runner di provisioning. `--check` legge solo file locali; `--write-proposal` scrive esclusivamente nella cartella fissa .codex-tmp/vault-frame-b3-proposal, esclusa da Git, il **contenuto completo** firebase-deploy.yml e plan.json. Le quattro modifiche della proposta sono scelta, allowlist, step Rules e sua ricevuta; il confronto strutturale dopo averle rimosse impone l'identità del resto del workflow. Verificatore e test del ramo supportano già il contratto candidato completo, mentre il file .github/workflows/firebase-deploy.yml resta invariato.

SHA-256 della proposta completa UTF-8/LF: **`f08956fc606c554a661a898bd80a9a69b7e89c4becc73db2c169aee3d8d16bb3`**. Dopo GO e ordine specifico, il proprietario o un canale da lui esplicitamente autorizzato applicherà il file sullo stesso ramo; confrontare l'hash del blob GitHub con quello consegnato e ripetere check/revisione sullo SHA risultante. Il PAT locale non ha Workflows: non aggirare il limite con App/browser e non trattare questa proposta come delega. Il campo installed del piano indica soltanto il contratto presente nei file locali: non prova l’identità della proposta approvata né sostituisce il confronto SHA-256. Il solo GO D11 non copre una modifica della catena CI.

### Sequenza futura, subordinata ai gate

1. Claude rivede questo pacchetto B3. Diego decide applicazione del workflow, canale amministrativo privato e perimetro operativo. Dopo l'eventuale applicazione della CI: hash uguale alla proposta, check validate/docs/Gitleaks verdi e GO finale di Claude sul candidato; nessun merge finché manca l'approvazione personale di Diego.
2. Registrare il vero SHA di merge approvato, senza inventarlo da quello di D11; tenere master fermo. Solo dopo l'autorizzazione: preflight privato di progetto/database, account amministrativo disponibile, identità verificata/abilitata di Diego, singleton/claim correnti, Rules release e versione Hosting correnti. Nessun nuovo login, chiave di service account o aumento dei permessi implicito. Se identità, canale o stato non sono verificabili, arrestarsi.
3. Run CI vault-frame-rules, Diego approva personalmente production dopo aver controllato SHA e scope. Verificare il release/ruleset Firestore effettivo e la sorgente delle Rules rispetto al commit, non soltanto il log del deploy. Il delta candidato censito aggiunge solo il singleton protetto; pubblicare Rules sostituisce comunque l'intero file. Documentare baseline e deriva eventuale prima di procedere.
4. Run CI hosting separata sul medesimo SHA, nuova approvazione personale. Verificare manifest, tutti gli hash pubblici, header delle route/alias/risposte negative, redirect e rewrite. Gli header selettivi sono per percorso e cambiano per **tutti** i visitatori; solo il routing/ammissione della cornice è individuale. Senza permesso valido non si attiva alcun utente. Nessun deploy dal PC.
5. Dopo entrambe le verifiche, predisporre **privatamente** il singleton inizialmente disabilitato per il solo UID appena verificato di Diego: schemaVersion=1, version=1, uid, enabled=false, expiresAt come vero Timestamp Firestore UTC. Sono ammessi esattamente questi cinque campi; ricevute/metadati stanno fuori dal documento. Durata scelta da Diego: **7 giorni dall’attivazione**; il Timestamp UTC effettivo va concordato vicino a quel passo, prima della scrittura. Il singleton sarà creato personalmente da Diego in console: le istruzioni e le verifiche di concorrenza richiedono un passo successivo approvato. Nessun rinnovo automatico.
6. Creazione solo se assente oppure aggiornamento con precondizione updateTime previamente approvata; fermarsi su documento appartenente ad altro UID, schema diverso, scadenza o stato cambiati. Acquisire ricevuta privata dello stato precedente senza credenziali o dati Vault, protetta sul PC fuori OneDrive e fuori Git; percorso e protezione da confermare prima dell’operazione. Non riutilizzare provision-qa-user: quel runner può cambiare password, profilo e dati di prova.
7. In finestra amministrativa a scrittore unico, leggere la mappa Auth corrente, impostare soltanto vault_frame_canary=true preservando ogni altro claim e rileggere subito confrontandoli. **Non è un merge atomico né una transazione con Firestore**: in caso di concorrente o differenza fermarsi, lasciare singleton disabilitato e riconciliare prima di riprendere. Non ripristinare l'intera vecchia mappa. Nessun UID/email/claim personale nei log o documenti pubblici. [Semantica custom claims](https://firebase.google.com/docs/auth/admin/custom-claims).
8. Ultimo passo amministrativo, ancora nel perimetro approvato: enabled=true mediante precondizione sulla revisione attesa e rilettura, stessa identità e Timestamp UTC approvato. Ricontrollare immediatamente che la scadenza sia ancora futura e sufficiente: un ritardo riduce la durata residua, non dà diritto a estenderla; se non è adeguata serve una nuova scadenza approvata. Se la precondizione fallisce, non sovrascrivere o ritentare alla cieca. Il claim è solo hint e non scade da solo: autorità/kill switch sono singleton e expiresAt, non il token. [Precondizioni Firestore](https://firebase.google.com/docs/firestore/reference/rest/v1/Precondition).
9. Diego rinnova soltanto il proprio token con logout/login normale; niente token o comandi in console. Verifica ammissione server effettiva, un primo sblocco e navigazione interna. Quindi C1: 19 casi/quattro ambienti, prima PWA iPhone e Chrome desktop, poi Safari e Android. Il collaudo del version skew resta NE fino al rilascio successivo. Nessuna certificazione o CORNICE CHIUSA dal solo esito dei deploy.

### Arresto e rollback

Qualunque mancata verifica di SHA/hash/header, Rules, identità, claim conservati o precondizione arresta la sequenza prima dell'attivazione; un errore C1 segue i criteri della lista. Il rollback operativo primario è **disabilitare il singleton con precondizione**, rileggere e verificare blocco/revoca. La sola rimozione del claim non è il kill switch. Se anche il rollback incontra deriva, rileggere e ottenere una decisione esplicita sullo stato corrente, senza overwrite incondizionato; isolare il canary, non allargare la coorte.

Dopo il diniego, se previsto dall'approvazione, rimuovere/ripristinare **solo** il claim della cornice sulla mappa Auth attuale, preservando gli altri claim, sempre con esclusione dei writer concorrenti e verifica. Non cancellare Vault/utente, non revocare tutti gli account, non ripristinare globalmente vecchie Rules o Functions. Eventuale rimozione del routing/header tramite una PR di rollback revisionata, nuova versione coerente e Hosting CI approvato; non forzare master o distribuire dal PC. Identificativi effettivi di Hosting/Rules prima del rilascio vanno acquisiti nel preflight privato: il solo SHA storico non li sostituisce.

[Mandato B3](../progetto/INCARICO_CORRENTE.md#cornice-b3-preparazione-2026-11-10), [evidenze della preparazione](../evidenze/COLLAUDI.md#cornice-b3-preparazione-2026-11-10), [lista C1](../evidenze/COLLAUDI.md#cornice-b2-lista-2026-11-09). La nota non bloccante D11 sugli ID notifiche malformati resta lavoro separato; nessuna correzione runtime viene aggiunta a B3.

## Rilascio 1.2.262 — Storage 403 e prova delle protezioni — 08/11/2026

Per questo incarico sono autorizzati branch, commit, push pubblico, PR e merge con i tre check verdi; la PR Dependabot #268 resta esclusa. La pubblicazione avviene soltanto nel workflow GitHub esistente, senza `firebase deploy` dal PC. Lo scope **`recovery-prerequisites-disabled`** è necessario perché quello Hosting non distribuisce Storage Rules: seleziona 43 Functions, Firestore Rules e Storage. Workflow, script di deploy, Functions e Firestore sono invariati rispetto al sorgente pubblicato `eab609be`; la ricevuta deve distinguere risorse selezionate e aggiornamenti effettivi. Segue Hosting sullo stesso SHA, tenendo fermo `master` fino alla verifica di entrambi gli scope.

Per questo rilascio Diego dispone **«Conserva i vecchi rami e pubblica»**. Sono preservati esplicitamente i tre rami locali/remoti `codex/complete-recovery`, `codex/release-1.2.261-receipts`, `codex/release-security-1.2.261` e il worktree `.codex-tmp/security-closure-20261107` con il suo ramo locale, oltre a Dependabot #268. Il preflight resta non verde per queste sole segnalazioni note: uscita e rapporto sono conservati integralmente, con archivio e bundle fuori OneDrive. La preservazione non autorizza merge del loro contenuto, cancellazioni, modifica delle protezioni o disattivazione del gate. Segnalazioni su riferimenti diversi, candidata sporca, base arretrata o SHA non pubblicato bloccano il rilascio.

Diego approva personalmente ciascun job `production` dopo il controllo dello SHA e della catena eseguita. Si conserva la cronologia delle approvazioni e si verifica l'uso riuscito del nuovo segreto dell'environment. Per il backend si rileggono Rules e metadati Functions prima/dopo; per Hosting si confrontano manifest, header e tutti gli hash pubblici. Il collaudo QA usa solo contenuto sintetico e deve riuscire sulle Rules realmente pubblicate prima di chiudere il 403. Recovery resta disabilitato, senza migrazioni o attivazione canary. [Incarico](../progetto/INCARICO_CORRENTE.md), [ricevuta del rilascio](../evidenze/COLLAUDI.md#rilascio-storage-403-1-2-262).

Rilascio concluso: PR #269, sorgente **`ef7cae863756ffa0ad97a2aff2cba8c8c290ab17`**, backend **42496064235** e Hosting **42505080699** riusciti dopo le due attese e approvazioni personali previste. Verifica indipendente completata su Rules, metadati delle 47 Functions, SDK QA, manifest, 326 file e header/cache. Il nuovo `FIREBASE_TOKEN` dell'environment ha funzionato per entrambi i job; le protezioni restano attive. I commit successivi contenenti soltanto ricevute MD sono distinti dallo SHA pubblicato e non avviano un nuovo deploy. Esiti e limiti nella ricevuta collegata sopra.

## Accesso locale degli agenti a GitHub — 08/11/2026

Diego conferma esplicitamente di mantenere l'app GitHub Claude su **tutti i repository**. La configurazione dell'installazione resta quella verificata; questa scelta non estende i permessi del PAT locale e non autorizza gli agenti ad approvare deploy o modificare le protezioni.

`gh` e Git usano lo stesso PAT fine-grained **Agenti App-Codici-Password**, salvato nel keyring Windows e limitato al solo repository dell'app, con scadenza 06/02/2027. Contents e Pull requests hanno scrittura; Actions, Commit statuses e Metadata soltanto lettura. Administration, Deployments, Environments, Secrets, Workflows e permessi account non sono concessi. Non ampliare i permessi per superare un errore: le modifiche dei workflow e le operazioni amministrative richiedono il percorso separato del proprietario. Il helper globale di Git per `github.com` e `gist.github.com` riutilizza `gh`; gli altri repository GitHub risentono quindi del perimetro del PAT. Le precedenti credenziali locali e i grant OAuth GitHub CLI/Git Credential Manager sono rimossi.

Le GitHub Apps e la sessione browser non ereditano questi limiti. Jules e Cursor sono rimossi da installazioni e autorizzazioni personali; Claude e ChatGPT Codex Connector restano collegati con i propri permessi, inclusa scrittura dei workflow. Nessun agente deve usarli per approvare un deploy o eludere le protezioni. La scadenza del PAT richiede rinnovo esplicito e una nuova verifica del perimetro, senza credenziali nei documenti o nel repository. [Ricevuta](../evidenze/COLLAUDI.md#credenziali-agenti-2026-11-08).

## Dependabot: soli avvisi e aggiornamenti di sicurezza — 08/11/2026

Dependabot alerts e security updates sono abilitati; version updates resta spento, senza file di pianificazione `.github/dependabot.yml` o `.yaml`. Auto-merge resta disabilitato. Le eventuali PR automatiche propongono correzioni: prima dell'integrazione devono superare `validate`, `docs` e `Gitleaks on changed commits`, essere valutate e unite manualmente. Il deploy rimane nel workflow autorizzato con approvazione di Diego. L'attivazione non autorizza aggiornamenti, merge, cambi di versione o pubblicazioni autonomi degli agenti.

I manifest/lock npm da esaminare sono quelli root e di `functions/`; i due manifest interni al Frontend dichiarano soltanto il tipo modulo. Le dipendenze browser gestite dal manifest root producono bundle vendorizzati: una PR relativa a tali pacchetti richiede anche verifica della ricostruzione, degli asset risultanti e dei test, prima del rilascio. La configurazione del servizio non garantisce che ogni advisory abbia una PR automatica o sia già corretto. [Ricevuta](../evidenze/COLLAUDI.md#dependabot-2026-11-08).

## Ruleset del ramo predefinito — aggiornamento 08/11/2026

Il ruleset esistente **Protezione master** è Active, ha bypass list vuota e include `~DEFAULT_BRANCH` (oggi `master`). Mantiene blocco dell'eliminazione, blocco dei force push e obbligo di pull request con zero approvazioni richieste. I check obbligatori sono ora **`validate`**, **`docs`** e **`Gitleaks on changed commits`**, tutti associati all'app GitHub Actions. Le altre opzioni restano quelle preesistenti, compresa la policy non strict dei check. Docs e Gitleaks partono su ogni PR senza filtri di percorso o ramo. La mancanza della vecchia branch protection non dimostra assenza di protezione: il controllo operativo deve includere ruleset e regole effettive del ramo. [Ricevuta](../evidenze/COLLAUDI.md#master-ruleset-2026-11-08).

<a id="production-protection-2026-11-08"></a>

## Protezioni e segreti production — 08/11/2026

L'ambiente GitHub `production` richiede il revisore `Diego-Stack-ai`, conserva `prevent_self_review: false`, non permette il bypass amministratore (`can_admins_bypass: false`) e ammette soltanto il branch `master`, senza regole tag. Il job `deploy` resta legato a questo ambiente; `Waiting for review` è una sosta prevista. Diego approva personalmente tramite **Review deployments → Approve and deploy**. Gli agenti non devono inviare l'approvazione, usare il bypass o modificare queste protezioni per sbloccare un rilascio.

Prima dell'approvazione Diego confronta lo SHA effettivo della run con il commit del rilascio atteso ed esamina le modifiche sensibili dall'ultimo rilascio approvato: `.github/workflows/`, script eseguiti dal job, azioni e workflow riutilizzabili richiamati con le rispettive versioni. Identificazione dello SHA, confronto e segnalazione delle differenze possono essere automatizzati; la decisione finale di fiducia e approvazione resta personale. Dopo l'approvazione il codice del job può usare i segreti dell'environment: questa verifica riguarda l'intera catena di esecuzione del commit, oltre al file YAML. [Segreti dell'environment](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments#environment-secrets).

`FIREBASE_TOKEN` è ora un segreto dell'environment, assente dai repository secrets. Il vecchio segreto `FIREBASE_SERVICE_ACCOUNT_APPCODICI_PASSWORD`, non referenziato dai workflow e dagli script esaminati, è stato eliminato da GitHub; la chiave Google Cloud richiede invece un successivo inventario degli utilizzatori. Solo `deploy` legge `FIREBASE_TOKEN`; `validate` non lo richiede, quindi il workflow non cambia. L'environment secret viene letto all'avvio del job ([GitHub](https://docs.github.com/en/actions/reference/security/secrets)). Il token CLI resta transitorio e deprecato: Workload Identity richiede un incarico separato.

Limite tecnico: il nuovo PAT locale non dispone dei permessi necessari per approvare deploy o modificare protezioni. Una diversa credenziale del revisore con permessi adeguati, la sessione browser amministrativa e le GitHub Apps sono canali da valutare separatamente; il proprietario Google conserva inoltre i propri accessi cloud. Le impostazioni proteggono il percorso GitHub, ma non costituiscono isolamento totale fra agente e persona. Nessun nuovo workflow viene avviato soltanto per dimostrare l'attesa o provare il token. Le [evidenze](../evidenze/COLLAUDI.md#production-secrets-2026-11-08) distinguono configurazione verificata e primo utilizzo CI ancora da attestare; il [passo 5](../evidenze/COLLAUDI.md#credenziali-agenti-2026-11-08) descrive il successivo restringimento degli accessi locali.

## Rilascio 1.2.261 — correzioni di sicurezza — 08/11/2026

Conclusa la pubblicazione autorizzata di backend/Rules e Hosting sullo stesso SHA, dopo i gate completi. Per sorgente, run, hash e identificativi Hosting correnti/precedenti vale la [ricevuta canonica](../evidenze/COLLAUDI.md#pubblicazione-sicurezza-1-2-261); il blocco 1.2.260 seguente è storico.

L'ordine backend/Rules prima di Hosting preserva il riconoscimento dei nuovi inviti v2. I vecchi client devono aggiornarsi per crearli; le operazioni sugli inviti legacy esistenti restano supportate. Un rollback deve conservare namespace protetto, writer/fence e lock/piani: ripristinare il vecchio Hosting reintrodurrebbe difetti client e non ripristinerebbe la creazione di inviti legacy contro le Rules nuove. Non è autorizzato un ritorno globale alle vecchie Rules/Functions per ottenere compatibilità. Le sole ricevute documentali successive non richiedono una nuova pubblicazione.

## Rilascio 1.2.260 — prerequisiti recovery disabilitati e Hosting — 06/11/2026

L'ordine corrente «Pubblica», registrato nell'[incarico](../progetto/INCARICO_CORRENTE.md), autorizza per questa release i soli 43 prerequisiti Functions, Firestore Rules e Storage Rules, seguiti da Hosting sullo stesso SHA verificato. Sono state integrate le PR #263 e #264 e pubblicato **`a392b9c80e006dcce50c724cad232020194500e2`**: backend **42250314439**, confronto indipendente metadata/Rules e Hosting **42252368644** sono riusciti. La conferma CLI riguarda soltanto i quattro retry approvati; ogni altra domanda interrompe il processo, senza `--force` e senza modificare la retention degli artefatti già configurata.

Il manifest online attesta **1.2.260**, sorgente pulito, 325 file e hash **`4a117f4ad67a2435e70c6f81cc14cfa4b654f06f843c877875d731c130e506b2`**. La ricevuta completa e i limiti delle verifiche sono nei [collaudi](../evidenze/COLLAUDI.md). I commit successivi delle sole ricevute non richiedono un altro deploy e non sostituiscono lo SHA di provenienza del sito. Recovery mantiene policy `disabled`, coorte vuota e flag client `false`; attivazione, drain, canary, migrazioni e scritture recovery restano esclusi.

La versione Hosting precedente identificata per un eventuale ritorno è **0321154d29c61fee**, release **1793955523972000**. Non è stata ripristinata. Un eventuale ritorno di Hosting non autorizza un ripristino globale delle vecchie Functions/Rules: fence, writer protetti e lock/piani incompleti devono restare conservati.

## Candidata 1.2.249 — grafo di conoscenza condiviso per Ricerca e Codex AI.2 — 02/11/2026

Il catalogo verificato della guida genera ora una mappa immutabile delle pagine e dei percorsi dell’app. **Ricerca** la usa deterministicamente per rispondere alle domande operative e spiegare la pagina corrente; **Codex AI.2** riceve soltanto la scheda della pagina e un massimo di quattro riepiloghi correlati. Query string, valori della Vault, credenziali, immagini e strumenti restano esclusi.

Graphify rimane uno strumento di analisi del repository e non entra nel runtime distribuito. La Home documenta anche i comandi rapidi del footer; creazione e modifica continuano a richiedere un gesto esplicito dell’utente. Il nuovo grafo non introduce autoapprendimento, scritture o raccolta di conversazioni.

L’ordine **«pubblica»** autorizza bump patch, commit, push, pull request, merge e workflow manuale del solo Firebase Hosting. Functions, Firestore Rules, Storage Rules, indici, migrazioni, pacchetti del modello e dati reali restano esclusi.

## Candidata 1.2.248 — separazione definitiva fra Ricerca e Codex AI.2 — 01/11/2026

**Ricerca** e **Codex AI.2** hanno ora percorsi, cronologie e responsabilità indipendenti. Ricerca continua a usare soltanto il motore deterministico locale per trovare e aprire dati verificabili; Codex AI.2 usa realmente Qwen per ogni domanda conversazionale, ricevendo esclusivamente guida della pagina e breve cronologia effimera. Il modello non riceve Vault, credenziali o strumenti e non può compiere scritture.

Installazione e comando esplicito **Verifica** continuano a inizializzare Worker, WebGPU e modello ed eseguono la prova sintetica. Dopo che il pacchetto è verificato, l'uso ordinario di Codex AI.2 inizializza direttamente la conversazione senza ripetere lo smoke test; richieste concorrenti sono serializzate e timeout, interruzione o chiusura invalidano e liberano il Worker. Il runtime può restare caldo per trenta minuti nella stessa pagina.

Il probe fisico Chrome/WebGPU ha superato due domande conversazionali consecutive e l'interruzione controllata sul pacchetto Qwen reale: inizializzazione circa **6,65 s**, completamento della prima risposta circa **41,60 s**, **1,54 token/s** e cancellazione circa **1,39 s**. La suite applicativa completa, inclusi i profili Firebase Emulator, termina con codice 0.

L'ordine **«aggiorna GitHub e pubblica»** autorizza bump patch, commit, push, pull request, merge e workflow manuale del solo Firebase Hosting. Functions, Firestore Rules, Storage Rules, indici, migrazioni, pacchetti del modello e dati reali restano esclusi.

## Candidata 1.2.247 — AI.2 visibile soltanto dopo il gate runtime — 01/11/2026

La verifica del pacchetto non abilita più da sola **Codex AI.2**. Nella sessione corrente l'app deve inizializzare WebGPU, modello e Worker e completare una breve generazione sintetica valida prima di creare il selettore della modalità generativa. Inizializzazione e smoke test hanno timeout separati; un fallimento interrompe la generazione, termina il Worker, chiude il runtime e conserva esclusivamente codice e fase diagnostici sicuri.

Se il gate non viene superato, il dialogo rimane in **Ricerca**, che continua a funzionare senza modello. Il runtime riuscito può essere riutilizzato per cinque minuti nella stessa pagina. La suite applicativa completa, inclusi i profili Firebase Emulator, è verde; sono inoltre verdi Assistente **17/17**, AI locale **61/61**, sintassi JavaScript su **226 moduli**, documentazione **11/11** e `git diff --check`.

L'ordine **«procedi e pubblica»** autorizza bump patch, commit, push, pull request, merge e workflow manuale del solo Firebase Hosting. Functions, Firestore Rules, Storage Rules, indici, migrazioni, pacchetti del modello e dati reali restano esclusi.

## Candidata 1.2.246 — AI.2 con stato reale e percorso ibrido — 31/10/2026

La correzione elimina l'uso della grammatica nativa WebLLM che, nel collaudo con il modello reale, poteva riutilizzare un `GrammarMatcher` gia eliminato. Qwen restituisce ora testo strutturato; l'app estrae il candidato JSON, completa soltanto i campi tecnici ammessi e convalida localmente tipo e limiti dell'intento. Il modello non riceve strumenti, non accede direttamente alla Vault e non può eseguire scritture.

Lo stato visibile distingue pacchetto verificato, avvio nella scheda corrente, motore realmente pronto ed errore. Un fallimento non lascia più AI.2 apparentemente attiva: il selettore viene nascosto, Ricerca resta disponibile e la ripetizione della verifica è esplicita. Saluti, spiegazione della pagina, ricerca dichiarata e selezione ordinale percorrono il motore deterministico immediato; Qwen viene inizializzato soltanto per richieste discorsive. Sono presenti cancellazione, blocco dei doppi invii e timeout coordinati.

Il probe fisico Chrome/WebGPU sul pacchetto Qwen ha superato inizializzazione, generazione, cancellazione, ricerca con refusi, saluto, selezione del secondo risultato e spiegazione in una sola frase. Gli avvisi Windows su `powerPreference` restano messaggi informativi di Chromium. L'ordine **«procedi e pubblica»** autorizza bump patch, commit, push, pull request, merge e workflow manuale del solo Firebase Hosting. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali restano esclusi.

## Candidata 1.2.244 — contrasto del menu Rubrica nelle Scadenze — 29/10/2026

Il menu nativo **Seleziona dalla rubrica** del compositore Scadenze non eredita più il testo bianco del tema scuro quando Chrome o Edge su Windows presentano l'elenco su sfondo bianco. Le singole opzioni e i gruppi ricevono colori espliciti ad alto contrasto; il controllo chiuso conserva invece i colori del tema dell'app. Il contenuto, l'ordine e le associazioni dei destinatari restano invariati.

La correzione è coperta da un test dedicato incluso nel gate di navigazione. Il rilascio resta limitato al solo Firebase Hosting: AI2 in lavorazione, Functions, Rules, indici, migrazioni e dati reali sono esclusi.

## Candidata 1.2.243 — rubrica destinatari con associazioni esplicite — 29/10/2026

Nel compositore ogni voce della rubrica mostra soltanto **Nome Cognome — e-mail**. Il nome dell’azienda corrente non viene aggiunto all’etichetta e non viene copiato nei destinatari non collegati; quando esiste un contesto aziendale, i contatti realmente associati vengono soltanto ordinati per primi.

La pagina **Gestisci destinatari** espone i collegamenti aziendali come scelte esplicite. L’azienda di provenienza è preselezionata soltanto per un nuovo contatto; modificando un contatto esistente si vedono e si salvano esclusivamente le associazioni reali. La rimozione richiede conferma e non modifica le Scadenze già esistenti. Nessuna migrazione o scrittura automatica sui dati viene eseguita.

L’ordine **«procedi e poi pubblica»** autorizza bump patch, commit, push, pull request, merge e workflow manuale del solo Firebase Hosting. Il lavoro separato su AI2, Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali resta escluso.

## Candidata 1.2.240 — contrasto delle fasce e cancellazione Scadenze — 26/10/2026

Header e footer comuni aumentano di 15 punti percentuali il contrasto della maschera, dal 40% al 55%, mantenendo la dissolvenza verso il contenuto e lo stesso comportamento nei temi chiaro e scuro. La modifica resta centralizzata in `core_fascie.css` e vale per tutte le pagine che usano le fasce condivise.

Nella lista Scadenze il cestino tramite scorrimento verso sinistra è disponibile sia per le Scadenze attive sia nel filtro **Archiviate**. Lo scorrimento verso destra continua ad archiviare o ripristinare; la cancellazione definitiva richiede sempre conferma esplicita ed è limitata alle Scadenze possedute, senza estendere azioni di mutazione alle copie ricevute.

L'ordine **«Pubblica ed aggiorna GitHub»** autorizza bump patch, commit, push, pull request, merge e workflow manuale del solo Firebase Hosting. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali restano esclusi.

## Candidata 1.2.239 — manifest tensoriale AI.2 verificato — 26/10/2026

Il collaudo reale successivo alla reinstallazione ha escluso pacchetti obsoleti e ha recuperato dal Worker la causa originale: WebLLM 0.2.86 richiedeva `tensor-cache.json`, mentre tutte e tre le revisioni MLC fissate e verificate dall'app pubblicano il manifest dei pesi come `ndarray-cache.json`. Il `404` veniva trasformato dalla Cache API in `TypeError: Failed to execute 'add' on 'Cache': Request failed` e poi ridotto dal loader al codice generico `LOCAL_AI_RUNTIME_INITIALIZATION_FAILED`.

Il runtime usa ora in modo coerente `ndarray-cache.json` in tutti i percorsi interni e riceve la revisione URL `codex-runtime=3`, così le taglie già installate conservano i pesi e scaricano soltanto circa 6,8 MB di runtime corretto. La diagnostica riconosce anche le eccezioni serializzate dal Worker senza registrare messaggi liberi, stack, prompt o dati della Vault. Un probe reale in Edge ha inizializzato il modello `light` al 100% su WebGPU Intel; lo stesso runtime viene copiato dal workflow nei pacchetti `medium` e `power` e il relativo hash entra nella chiave della cache CI.

L'ordine **«Pubblica tutto»** autorizza bump patch, commit, push, pull request, merge e workflow manuale del solo Firebase Hosting anche per gli aggiornamenti già verificati dell'Archivio portatile. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali restano esclusi.

## Candidata 1.2.238 — runtime AI.2 isolato e verificabile — 25/10/2026

AI.2 esegue WebLLM in un Web Worker dedicato e carica il runtime incluso nel pacchetto verificato della taglia selezionata. Il preflight richiede un adattatore WebGPU reale; il Service Worker consulta soltanto le cache applicative promosse, mentre rimozione e recupero eliminano anche le cache derivate WebLLM. Lo smoke test accetta soltanto un JSON conforme allo schema chiuso degli intenti autorizzati. Il runtime puo restare caldo per cinque minuti nella scheda senza persistere conversazioni o dati della Vault.

Chrome ed Edge reali hanno superato il probe del Worker e WebGPU. Firefox e Safari restano condizionati alla disponibilita effettiva di WebGPU e allo smoke test sul dispositivo; mobile conserva AI.1 come percorso supportato. Sono verdi i test AI locale **41/41**, Assistente **17/17**, sicurezza **25/25**, offline **14/14**, sintassi JavaScript su **224 moduli**, riferimenti statici su **317 file**, documentazione **11/11** e l'intera suite `npm test` con codice **0**.

L'ordine **«commit, push e deploy procedi»** autorizza bump patch, commit, push, pull request, merge e workflow manuale del solo Firebase Hosting. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali restano esclusi. Il collaudo autenticato del modello reale installato avviene dopo la pubblicazione.

## Candidata 1.2.237 — Widget generici e recupero configurazione AI.2 — 25/10/2026

Il menu dei Widget Account proietta anche le strutture generiche legacy prive di `profileId`, escludendo valori, ciphertext e Widget bancari. Un solo cestino presenta **Solo dall’account** e **Account e lista**; la seconda azione è disponibile soltanto quando nessun altro Account usa il profilo e il backend ripete il controllo autoritativo.

Il collaudo autenticato precedente al rilascio ha distinto gli avvisi innocui di Chrome dal blocco reale `LOCAL_AI_MODEL_CONFIG_INVALID · SyntaxError`. Poiché i JSON e il manifest Hosting pubblici risultano validi, la factory WebLLM ripara il residuo delle prime pubblicazioni incomplete: al primo `SyntaxError` elimina esclusivamente `mlc-chat-config.json` dalla cache interna WebLLM e ripete una volta l'inizializzazione. Il pacchetto verificato e i pesi restano conservati.

L'ordine **«ok procedi e pubblica»** autorizza bump patch, commit, push, pull request, merge e workflow manuale del solo Firebase Hosting. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali restano esclusi.

## Candidata 1.2.236 — Archivio portatile completo e diagnostica AI.2 — 25/10/2026

L'Archivio portatile mantiene il contenitore cifrato v2 e il flusso progressivo già pubblicato, ma rende la consultazione offline completa: dati principali ordinati, metadati raccolti in **Informazioni tecniche**, date leggibili, anteprime su richiesta per foto, video, audio, PDF e testo, salvataggio facoltativo del singolo allegato o dell'intera cartella e bonifica applicativa delle risorse temporanee. I formati non visualizzabili restano scaricabili; visualizzatore e `LEGGIMI.txt` distinguono codec non supportato, limiti del browser, memoria insufficiente, PDF non visualizzabile e allegato incompleto. Ogni esportazione decifrata richiede un avviso di sicurezza. Alle proiezioni JSON, CSV e ODS si aggiunge un file XLSX OOXML nativo con fogli separati, filtri, colonne dimensionate e codici conservati come testo.

La stessa candidata amplia la diagnostica sicura di AI.2: il fallimento della verifica continua a non esporre messaggi originali, stack, prompt o dati della Vault, ma classifica cause stabili come WebGPU, limiti GPU, memoria, fetch, configurazione, WebAssembly e artefatti del modello. Il pannello mostra codice, fase e tipo di errore consentito, così il prossimo collaudo reale può individuare la causa di `LOCAL_AI_RUNTIME_INITIALIZATION_FAILED` senza ridurre la riservatezza.

L'ordine **«pubblichiamo tutto»** autorizza bump patch, commit, push, pull request, merge e workflow manuale del solo Firebase Hosting per entrambe le modifiche. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali restano esclusi.

## Candidata 1.2.235 — aggiornamento mirato del runtime AI.2 — 25/10/2026

Il collaudo autenticato della `1.2.234` ha dimostrato che il service worker poteva riutilizzare una copia precedente di `web-llm.js` già presente nella cache locale del pacchetto AI.2. Di conseguenza la correzione Hosting era pubblicata ma il browser continuava a eseguire il runtime precedente e mostrava ancora `LOCAL_AI_RUNTIME_INITIALIZATION_FAILED`.

La candidata assegna una revisione esplicita soltanto all'import del runtime condiviso. La richiesta non coincide più con la vecchia voce in Cache Storage e scarica circa 6,8 MB di codice aggiornato, mentre il pacchetto `power` da 935 MiB e tutti i pesi già installati vengono conservati e riutilizzati. Il perimetro resta esclusivamente Firebase Hosting; Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali restano esclusi.

L'ordine **«pubblica»** autorizza bump patch, commit, push, pull request, merge e workflow manuale del solo Firebase Hosting anche per questa correzione emersa durante il collaudo conclusivo della pubblicazione.

## Candidata 1.2.234 — inizializzazione AI.2 con runtime locale condiviso — 25/10/2026

Il controllo diretto dell'app pubblicata ha confermato che **Verifica** avvia correttamente il percorso AI.2 ma termina nella fase `runtime-initialization`. La causa è la normalizzazione del runtime WebLLM: il suffisso Hugging Face `resolve/main/` veniva applicato anche agli URL same-origin dei pacchetti già installati su Firebase Hosting, producendo un percorso inesistente.

La candidata limita tale riscrittura al solo host `huggingface.co` e introduce una factory generativa condivisa per le taglie Leggera, Media e Potente. I pacchetti e i pesi già installati restano validi e non devono essere scaricati di nuovo. Il perimetro è esclusivamente Firebase Hosting; Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali restano esclusi.

L'ordine **«pubblica»**, ricevuto dopo diagnosi, correzione e suite completa locale conclusa con codice `0`, autorizza bump patch, commit, push, pull request, merge e workflow manuale del solo Firebase Hosting.

## Candidata 1.2.233 — Archivio portatile con allegati a blocchi e diagnostica AI.2 — 24/10/2026

La candidata estende il percorso già pubblicato senza cambiare `formatVersion: 2`: inventario, validazione manifest e decifratura progressiva trasformano tutti i blocchi di un video in una sola voce dell'archivio. I nuovi limiti sono 512 MiB per allegato, 1 GiB cumulativo e 1,5 GiB per il contenitore; i fallback senza salvataggio diretto restano intenzionalmente piccoli. Il visualizzatore continua a verificare autenticità, catena, manifest, terminatore ed EOF prima dell'uso.

La stessa candidata rende persistente per la sessione la diagnostica sicura della verifica AI.2: il pannello mostra soltanto codice `LOCAL_AI_*` e fase stabile, mentre la Console esclude messaggi originali, stack, prompt e contenuti della Vault. I gate richiesti comprendono test puri Portable Archive, sicurezza allegati, browser offline, probe sintetico da 485 MiB, AI locale, sintassi, i18n, documentazione e suite completa. Non usare file reali per il probe.

L'ordine **«Prosegui con commit push e pubblica»** autorizza bump patch, commit, push, pull request, merge e workflow manuale del solo Firebase Hosting. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali restano esclusi.

## Candidata 1.2.232 — pacchetti AI 2 inclusi e verificati nel deploy — 23/10/2026

Il collaudo dell'installazione AI 2 ha rilevato che gli URL pubblici delle taglie `medium` e `power` restituivano il fallback HTML dell'app anziché i file dei modelli. I manifest e il catalogo erano corretti, ma i pacchetti, volutamente esclusi dalla cronologia Git per dimensione, non venivano ricostruiti nella snapshot usata dal workflow Firebase Hosting.

Il job di pubblicazione ora ripristina una cache dedicata, materializza entrambe le taglie dalle revisioni immutabili dichiarate, verifica dimensioni e SHA-256 locali e rigenera il catalogo prima del deploy. Dopo il deploy controlla il manifest pubblico e la dimensione di ogni file, rifiutando fallback HTML o asset mancanti prima di registrare la release come riuscita. Questa fase trasferisce circa 1,87 GB al primo popolamento e rende il rilascio sensibilmente più lungo; non è un controllo superfluo, perché Firebase Hosting richiede l'intera snapshot del sito a ogni release.

L'ordine **«si procedi»**, impartito dopo la diagnosi e la conferma dell'installazione AI 2 fallita, autorizza bump patch, commit, push, pull request, merge e workflow manuale del solo Firebase Hosting. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali restano esclusi.

## Candidata 1.2.231 — Assistente locale operativo e proprietario Scadenze — 23/10/2026

La ricerca deterministica dell'Assistente riconosce domande naturali su Account, aziende, documenti e Scadenze, sinonimi controllati e piccoli errori di digitazione. L'AI locale avanzata produce soltanto intenti tipizzati e convalidati di spiegazione, ricerca, selezione o chiarimento; il motore deterministico resta l'unico componente che consulta i record locali. Scritture, modifiche e cancellazioni non sono consentite.

L'archiviazione di un Account dall'Assistente richiede sempre una conferma esplicita. Nel compositore Scadenze il proprietario autenticato dispone implicitamente del permesso di gestione e non vede il controllo ridondante **Può gestire**; per gli altri destinatari il controllo resta configurabile.

Gli ordini **«pubblica anche la modifica precedente»** e **«poi continua con AI»** autorizzano bump patch, commit, push, pull request, merge e workflow manuale del solo Firebase Hosting. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali restano esclusi.

## Esito operativo 1.2.230 — scheda aziendale PDF compatta — 23/10/2026

La scheda aziendale generata dall'app adotta un'impaginazione A4 compatta con logo della ditta salvato nell'app, intestazione aziendale e sezioni in tabella. Il caso ordinario rientra in una pagina; i testi eccezionalmente lunghi proseguono senza troncamento. Non vengono introdotti timbro, firma, richieste del fornitore, dati bancari o nuovi campi.

L'ordine **«mi sembra buono, procedi»**, ricevuto dopo la verifica dell'anteprima e la conferma della provenienza del logo, autorizza bump patch, commit, push, pull request, merge e workflow manuale del solo Firebase Hosting. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali restano esclusi.

La candidata ha superato i test PDF e integrazione **35/35**, controllo sintassi, budget prestazionale, documentazione, `git diff --check` e ispezione visiva dell'anteprima A4. La PR `#223` è stata unita nel merge commit `11d577c2`; il workflow manuale `39947698947` ha completato validazione e deploy del solo Hosting. La verifica HTTP pubblica restituisce `200` e conferma versione `1.2.230` e generatore aggiornato.

## Candidata 1.2.229 — spazi automatici nei testi delle Scadenze — 23/10/2026

Il compositore unico delle Scadenze normalizza i confini dei frammenti configurati e aggiunge un solo spazio quando necessario. Non inserisce spazi prima della punteggiatura né dopo apostrofi o parentesi aperte; anteprima e salvataggio usano la stessa funzione. I Documenti personali restano invariati.

L'ordine **«si può pubblicare»**, ricevuto dopo la conclusione del riallineamento delle Scadenze reali, autorizza bump patch, commit, push, pull request, merge e workflow manuale del solo Firebase Hosting. Functions, Firestore Rules, Storage Rules, indici, migrazioni e ulteriori scritture sui dati reali restano esclusi.

La candidata ha superato il compositore **21/21**, guida **6/6**, documentazione **11/11**, controllo versione, `git diff --check` e l'intera suite `npm test` con codice **0**.

## Esito operativo 1.2.228 — testo Scadenze non duplicato — 23/10/2026

Le Scadenze create dal nuovo form conservano in `templateText` il messaggio finale già completo. Dettaglio, e-mail e notifiche Push riconoscono il collegamento strutturato tramite `ruleId` e `ruleDomain` e non aggiungono più prefisso storico, modello o targa una seconda volta. I record legacy privi del collegamento continuano a usare la composizione precedente.

L'ordine **«pubblica la modifica che controllo subito»**, impartito dopo aver esplicitato la necessità del rilascio coordinato, autorizza bump patch, commit, push, PR, merge, deploy Firebase Hosting e deploy delle sole Functions Scadenze coinvolte: `checkDeadlines`, `onScadenzaCreated` e `onScadenzaUpdated`. Firestore Rules, Storage Rules, indici, migrazioni e dati reali restano esclusi.

La candidata ha superato la regressione completa `npm test` con codice **0**, i test mirati Dettaglio/e-mail/Push **60/60**, Functions/security **468 pass, 9 skip, 0 fail**, documentazione **11/11**, sintassi e controllo del diff.

La PR `#220` è stata unita nel merge commit `7c2d8ec9` dopo i gate verdi. Il workflow manuale `39908470577` ha ripetuto la suite completa sullo SHA corrente di `master` e ha pubblicato Firebase Hosting; la verifica HTTP senza cache restituisce `200`, conferma la versione `1.2.228` e il nuovo percorso `deadlineTemplateIsComplete`. Le sole Functions `checkDeadlines`, `onScadenzaCreated` e `onScadenzaUpdated` sono state aggiornate con esito positivo. Firestore Rules, Storage Rules, indici, migrazioni e dati reali non sono stati distribuiti o modificati.

## Candidata 1.2.227 — stato Push e affidabilità percepibile dei video grandi — 22/10/2026

Una registrazione Push conclusa con successo deve lasciare un solo stato canonico del dispositivo: `enabled: true`, `status: active` e nessun `invalidatedAt`. La candidata applica questi tre aggiornamenti nello stesso `setDoc` con merge e aggiunge una regressione automatica che impedisce di conservare l'invalidazione del token precedente.

Il perimetro di pubblicazione è esclusivamente Firebase Hosting e usa il cache-bust `push=20261022a`. Functions, Firestore Rules, Storage Rules, indici, migrazioni, destinatari e record delle Scadenze restano esclusi.

Il controllo autenticato del Memorandum segnalato dall'utente è soltanto di lettura: la foto è presente, mentre non esistono metadati o blocchi Storage del video da circa 485 MB. Il client deve accettare un video iOS supportato anche quando il picker restituisce MIME vuoto o `application/octet-stream`, deducendolo esclusivamente dalle estensioni ammesse. Durante l'upload a blocchi deve mostrare uno stato persistente, avvertire prima dell'uscita, richiedere il Wake Lock ove disponibile e lasciare visibile una causa operativa in caso di interruzione. Nessun retry sul file reale o caricamento automatico fa parte del rilascio.

La candidata ha superato localmente la suite integrale `npm test` con codice **0**, oltre ai test mirati **34/34**, budget su **30 pagine**, sintassi su **222 moduli**, riferimenti statici su **315 file**, CSS, fondamenta UI e controllo del diff.

## Esito operativo 1.2.226 — video grandi nei Memorandum e traduzioni Scadenze — 22/10/2026

I soli video allegati ad Account o Memorandum possono ora arrivare a 512 MiB. Oltre 32 MiB il client cifra e carica sequenzialmente blocchi autenticati da 8 MiB, mantenendo un solo allegato logico e una sola chiave-file condivisibile. Apertura tramite OPFS, condivisione, cancellazione dell'allegato, backup cifrato e inventari di purge riconoscono il manifest completo; un caricamento interrotto compensa i blocchi già inviati. L'Archivio portatile rifiuta esplicitamente questo formato invece di generare una copia incompleta. Il form **Componi scadenza** carica inoltre il catalogo specializzato e non espone più chiavi `deadline_*` grezze.

La suite applicativa completa è verde, inclusi Allegati **72/72**, navigazione **179/179**, Functions/security **466 pass e 9 skip dichiarati**, Rules Storage e tutti i profili Firebase Emulator. L'ordine **«quando hai finito pubblica»** autorizza bump patch, commit, push, PR, merge e workflow del solo Firebase Hosting. La modifica sorgente al purge viene inclusa e verificata ma non distribuita: finché non sarà autorizzato un deploy Functions separato, la cancellazione definitiva dell'intero Account contenente allegati a blocchi si interrompe in sicurezza. Firestore Rules, Storage Rules, indici, migrazioni e dati reali restano esclusi.

Il commit applicativo `91f99b8a` è stato unito tramite PR `#217` nel merge commit `17942a2b`. Il gate automatico del `master` `39813538756` e il workflow manuale `39813684766` sono verdi; quest'ultimo ha pubblicato esclusivamente Firebase Hosting. La verifica HTTP pubblica senza cache conferma la versione `1.2.226`, il nuovo modulo video a blocchi e il catalogo italiano del form Scadenze. Il ramo applicativo è stato rimosso localmente dopo il merge; Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali non sono stati distribuiti o modificati.

## Esito operativo 1.2.225 — scelta esplicita del tipo di Scadenza — 22/10/2026

Il form di creazione parte ora da **Tipo di scadenza** e presenta gli stessi otto ambiti delle Regole scadenze. Una nuova Scadenza non preseleziona più Automezzi, la prima regola o il primo riferimento: soltanto dopo la scelta dell'ambito mostra le configurazioni pertinenti e il relativo riferimento. Gli ambiti senza regole espongono uno stato vuoto con accesso alla configurazione; **Documenti personali** rimanda al Profilo, perché quelle Scadenze devono nascere dal Documento sorgente. Modifica e flusso Documento → Scadenza conservano le preselezioni necessarie a riaprire collegamenti esistenti.

La candidata comprende anche la classificazione conservativa dei controlli CI: solo le pull request composte interamente da Markdown o file sotto `docs/` evitano la ripetizione della suite applicativa; ogni modifica a codice, script, configurazioni o workflow, ogni push applicativo su `master` e ogni pubblicazione manuale continuano a eseguire `npm test` completo. Sono verdi localmente test mirati **16/16**, navigazione **179/179**, suite integrale, documentazione, sintassi JavaScript, CSS, i18n, purezza HTML, riferimenti statici, controllo versione e diff.

La PR `#215` è stata unita nel merge commit `22d5b5c5` dopo i gate verdi. Il run automatico del `master` `39802166170` ha completato la validazione in 8m14s; il workflow manuale `39803558242` ha ripetuto i controlli sullo stesso SHA e pubblicato esclusivamente Firebase Hosting in 43s. La verifica HTTP pubblica restituisce `200` e conferma versione, selezione del tipo e guida dei Documenti personali. Functions, Firestore Rules, Storage Rules, indici, migrazioni, riconciliazioni e dati reali sono rimasti esclusi.

## Classificazione conservativa dei controlli CI — 22/10/2026

Una pull request è **solo documentale** esclusivamente quando tutti i percorsi modificati sono file Markdown oppure si trovano sotto `docs/`. In tale caso il gate `validate` resta presente ma non installa dipendenze, Java o emulatori e non ripete la suite applicativa: la validazione effettiva è affidata al workflow documentale, che continua a eseguire elenco, collegamenti, regressioni e confronto della struttura con la base.

La classificazione fallisce in modo conservativo: una modifica vuota, ambigua, a script, configurazioni, workflow, codice o qualunque file non documentale mantiene la suite completa. Anche i push applicativi su `master` e ogni `workflow_dispatch` eseguono sempre `npm test`; il percorso rapido non è quindi utilizzabile per una pubblicazione. Restano invariati il vincolo allo SHA corrente del `master` remoto, il ricontrollo immediatamente prima e dopo il deploy e il perimetro manuale del rilascio.

Il workflow documentale è un controllo strutturale protetto e resta invariato: continua a verificare push, pull request e avvii manuali. Si accetta quindi la ripetizione del controllo documentale breve; l'ottimizzazione riguarda soltanto la suite applicativa completa nelle pull request interamente documentali e non riduce i gate applicativi o produttivi.

## Esito operativo 1.2.223 — form unico delle Scadenze — 22/10/2026

Il form di creazione e modifica usa il percorso unico **Ambito → Regola → Parametro**. Pianificazione e testo provengono dalle Regole scadenze; il record conserva gli identificativi stabili della configurazione selezionata. I Documenti personali entrano nello stesso catalogo dal Profilo, mantenendo tipo, numero, intestatario, ente e data nella sorgente Documento. La freccia del Dettaglio scadenza torna sempre al contenitore `scadenze.html`.

La suite completa della PR è verde in **6m26s** e il workflow manuale ha ripetuto tutti i controlli in **6m44s**. La PR `#211` è stata unita nel merge commit `c2482e2b`; il workflow `39752733091` ha pubblicato esclusivamente Firebase Hosting in **33s**. La verifica HTTP pubblica conferma la `1.2.223`, il nuovo selettore unificato e gli asset del Dettaglio aggiornati. Functions, Firestore Rules, Storage Rules, indici, migrazioni, riconciliazione e dati reali sono rimasti esclusi.

## Esito operativo 1.2.222 — riclassificazione delle regole e stato destinatari — 22/10/2026

La candidata sostituisce **Contratti e rapporti** con **Contratti e documenti**, elimina la linguetta vuota **Documenti generici** e rende operative le aree **Utente–azienda** e **Documenti aziendali**. La proiezione assegna Comodato d’uso a Utente–azienda e le regole Capannone a Documenti aziendali; vecchie regole generiche o non classificate ricadono in Contratti e documenti. Il Comodato conserva il comportamento a card modello/targa.

La rubrica Destinatari corregge la sola semantica visiva del comando di stato: spunta per il contatto attivo e omino barrato per quello disattivato, mentre **Disattiva/Riattiva** continuano a descrivere l’azione. Persistenza, filtri e dati reali non cambiano.

Il perimetro non comprende una migrazione Firestore: `deadlineConfig`, `deadlineConfigDocuments` e `generalConfig` restano sorgenti fisiche distinte; salvataggio e modifica puntano sempre alla sorgente originaria e le Scadenze esistenti non vengono riallineate. Il controllo autenticato è stato solo di lettura e non è stato premuto **Salva**. La convergenza futura delle regole in un contenitore canonico unico resta un cutover separato; `receivedDeadlines` conserva comunque il proprio contratto distinto. Test mirati **18/18** e suite integrale `npm test` sono verdi; Graphify principale è riallineato al merge `389dc47d` con **13.612 nodi**, **35.327 archi** e **913 comunità**. L’ordine **«pubblica»** autorizza bump patch, commit, push, PR, merge e workflow del solo Firebase Hosting dopo i gate verdi; Functions, Rules, indici, migrazioni e dati reali restano esclusi.

Il commit `62653066` è stato unito tramite PR `#209` nel merge commit `389dc47d`. Il run automatico `39739199567` ha verificato il `master` in 6m30s; il workflow manuale `39739980892` ha ripetuto la validazione in 14m35s e pubblicato esclusivamente Firebase Hosting in 2m47s. La verifica HTTP pubblica restituisce `200`, serve la `1.2.222` e conferma le nuove linguette, l’assenza di Documenti generici, le riclassificazioni e la semantica visiva corretta dei Destinatari. Il ramo applicativo è stato eliminato in locale e su GitHub. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali sono rimasti esclusi.

## Esito operativo 1.2.221 — note uniformi nelle linguette Regole scadenze — 22/10/2026

**Documenti personali** aggiunge una nota introduttiva autonoma prima delle card, mentre **Utente–azienda** e **Documenti aziendali** perdono la grande card esterna e mantengono messaggi e badge nel pannello neutro. La modifica è limitata al Frontend statico e ai testi localizzati: non autorizza né richiede Functions, Rules, indici, migrazioni o accessi ai dati reali. La suite integrale locale è verde con codice **0**, insieme ai controlli mirati, documentali, i18n, CSS, versione e diff.

La PR `#207` è stata unita nel commit `ee37c19e` dopo i gate verdi. Il run automatico `39712366772` ha verificato il `master` e il workflow manuale `39714092635` ha ripetuto la validazione e pubblicato esclusivamente Firebase Hosting. La verifica pubblica restituisce HTTP `200` e conferma la `1.2.221`, la nuova nota dei Documenti personali e i pannelli aziendali visivamente neutri. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali sono rimasti esclusi.

## Esito operativo 1.2.220 — uniformità delle linguette operative — 22/10/2026

Le sei linguette operative di **Regole scadenze** adottano una nota introduttiva autonoma e compatta, un pannello esterno visivamente neutro e card delle regole mostrate direttamente. L’editor contestuale usa una sola pianificazione per regola; Automezzi identifica le card tramite modello e targa, mentre gli altri ambiti richiedono un nome della configurazione. Le regole nuove o salvate volontariamente ricevono ID stabile, ambito esplicito e versione di schema, senza spostare le sorgenti storiche o modificare automaticamente le Scadenze reali.

La suite completa locale è verde con codice **0**, Graphify definitivo sul `master` pulito è aggiornato a **13.585 nodi, 35.321 archi e 893 comunità** e il preflight Git è stato superato. La PR `#204` è stata unita nel commit `ef7600eb` dopo gate GitHub verdi; il run automatico `39704130380` ha verificato il `master` in 8m03s e il workflow manuale `39704981716` ha validato e pubblicato esclusivamente Firebase Hosting in 6m23s. La verifica HTTP pubblica conferma la `1.2.220`, la pagina Regole, lo stile e i moduli aggiornati. Functions, Firestore Rules, Storage Rules, indici, migrazioni, riconciliazione delle Scadenze e accessi ai dati reali sono rimasti esclusi.

## Preflight Git e chiusura completa del ramo — release 1.2.219, 21/10/2026

Dopo commit e push, prima di aprire o unire la PR destinata al rilascio, si esegue `npm run git:preflight` dal ramo di lavoro. Il comando è un gate, non una pulizia automatica: richiede prefisso `codex/`, base non arretrata rispetto a `origin/master`, almeno un commit, worktree corrente pulito, SHA già presente sul ramo remoto corrispondente, nessun worktree secondario diverso dal checkout pulito di `master` e nessun altro ramo locale o remoto oltre a `master` e al ramo corrente, anche se già integrato. Qualunque anomalia blocca merge e deploy e deve essere risolta o preservata esplicitamente; non sono ammesse esclusioni per nascondere drift storico.

Dopo i gate GitHub verdi, il ramo viene unito in `master`; il workflow Hosting continua ad accettare soltanto lo SHA corrente del `master` remoto. Dopo la verifica pubblica si rimuove o archivia il worktree e si elimina il ramo di lavoro locale e remoto. Un branch già integrato non sparisce con il merge: la sua eliminazione è un passaggio esplicito e obbligatorio della chiusura. Per l'intervento corrente, dopo conferma esplicita dell'utente, sono stati rimossi 33 vecchi worktree, 104 rami locali e 27 rami remoti. Prima della rimozione, sei stati unici non committati sono stati preservati in commit snapshot e tutti i 289 riferimenti sono stati verificati nel bundle `all-refs-after-snapshots-2026-10-21.bundle`, SHA-256 `CD3FCE42C86F7E7D20F6890A95A37EBF1BE758FB2CE5054373140FAF374CE27E`. Restano soltanto `master` e il ramo corrente e il preflight è verde; la vecchia cartella `tmp` è stata conservata separatamente per recupero.

La stessa candidata corregge la sola proiezione legacy del Comodato: la `1.2.218` non ha creato né salvato nuove regole, ma mostrava automaticamente tutte le auto del catalogo. In assenza di `emailObjects` strutturati viene conservato un solo riferimento compatibile; associazioni esplicite già salvate non vengono ridotte. Nessuna migrazione o scrittura sui dati reali fa parte del rilascio.

Esito: PR `#202` unita in `master` nel commit `5abfa6b0` dopo gate GitHub verdi. Il workflow manuale `39603167116` ha validato lo stesso SHA in 8m01s e pubblicato esclusivamente Firebase Hosting in 46s. La verifica pubblica HTTP `200` conferma la `1.2.219` e il modulo aggiornato; il controllo autenticato in sola lettura conferma una sola card Comodato, Land Rover `GK910HB`, senza salvataggi. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali sono rimasti invariati.

## Esito operativo 1.2.218 — regole Automezzi coerenti e sorgente deploy vincolata — 21/10/2026

Comodato d’uso, Olio motore, Revisione Auto, Revisione Moto e Tagliando usano ora la stessa proiezione a pianificazione unica e card per mezzo verificata per Assicurazione e Bollo. La compatibilità legacy seleziona i mezzi pertinenti, esclude il rimorchio da Olio motore e compone articoli, raccordi e spazi in base alla regola e al tipo di mezzo, senza riscrivere configurazioni o Scadenze reali fino a un salvataggio esplicito.

La PR `#200` è stata unita nel commit `d6e70d9d`; il workflow `39557338915` ha validato in 7m33s e pubblicato il solo Firebase Hosting in 38s. Verifica HTTP e collaudo autenticato in sola lettura confermano versione `1.2.218`, asset aggiornati e quantità attese dei mezzi. Functions, Rules, indici, migrazioni e dati reali sono rimasti esclusi.

I deploy manuali successivi sono vincolati a `refs/heads/master`: `GITHUB_SHA` deve coincidere con il `master` remoto all’avvio, immediatamente prima della pubblicazione e dopo il deploy. Il workflow registra nel riepilogo ref, SHA e perimetro `hosting`; se `master` avanza durante la validazione o la pubblicazione, l’esito non può essere accettato come verde e il rilascio va ripetuto. Questo controllo non crea commit dopo il deploy e non modifica checkout locali: prima del lavoro si usa un checkout pulito aggiornato da `origin/master`, mentre modifiche locali non integrate vanno preservate e risolte separatamente.

## Esito operativo 1.2.217 — una card per mezzo e pianificazione unica Automezzi — 20/10/2026

Le regole **Automezzi** espongono una sola pianificazione comune e una card espandibile autonoma per ciascun mezzo associato, senza raggruppamenti intermedi per automobile, motociclo o rimorchio. Modello, targa, compositore guidato e anteprima restano nel mezzo; preavviso e frequenza appartengono alla regola. La compatibilità con le configurazioni storiche resta in sola lettura fino al salvataggio esplicito e nessuna Scadenza reale viene riallineata in questo rilascio.

La suite completa locale è terminata con codice **0**, inclusi sicurezza, Functions, Rules, Storage, Vault e tutti gli emulatori; Graphify principale è riallineato a **13.528 nodi, 35.338 archi e 829 comunità**. La PR `#198` è stata unita nel commit `bdb5948b`; il workflow manuale `39486639294` ha validato in 7m51s e pubblicato esclusivamente Firebase Hosting in 42s. La verifica HTTP pubblica restituisce `200` e conferma versione `1.2.217`, pagina e moduli aggiornati. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali sono rimasti esclusi.

## Esito operativo 1.2.216 — editor contestuale per tutte le regole non personali — 20/10/2026

Automezzi, Casa e immobili, Salute, Sport e associazioni, Contratti e rapporti e Documenti generici condividono ora l’editor contestuale a card **Parametri** espandibili. Preavviso e frequenza sono contenuti e affiancati nella singola card; Automezzi conserva modello, targa e compositore; le Regole generali non introducono il terzo riferimento storico. Le sei linguette operative consentono inoltre di creare nuove regole e aprono sempre la sola configurazione selezionata.

La PR `#196` è stata unita nel commit `2958c64f`; il workflow manuale `39474263554` ha validato in 8m09s e pubblicato esclusivamente Firebase Hosting in 43s. La verifica HTTP pubblica restituisce `200` e conferma versione `1.2.216`, sei comandi **Nuova regola**, sorgenti contestuali e card espandibili. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali sono rimasti esclusi; nessuna Scadenza esistente è stata cancellata o ricreata.

## Esito operativo 1.2.215 — Parametri compatti nell’editor Automezzi — 20/10/2026

L’editor contestuale delle regole **Automezzi** non mostra più i campi ridondanti **Nome configurazione** e **Oggetto della scadenza**. Il nome della regola alimenta automaticamente il compositore; ogni configurazione è una card **Parametri** con preavviso e frequenza affiancati anche su mobile, modello, targa, segmenti testuali e anteprima.

La PR `#194` è stata unita nel commit `10149429`; il workflow `39429041671` ha validato in 6m25s e pubblicato esclusivamente Firebase Hosting in 38s. La verifica HTTP della `1.2.215` e il collaudo autenticato a **393 × 852** sono verdi. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali non sono stati modificati o distribuiti.

## Esito operativo 1.2.214 — filtro Regola nella ricerca e apertura card — 20/10/2026

Il filtro ricevuto da **Regole invio scadenze** viene mostrato nel campo **Cerca scadenze** e non come chip aggiuntivo; modificarlo o cancellarlo rimuove il parametro `rule` e ripristina il comportamento di ricerca ordinario. Le card mostrano un chevron di apertura. La task nata fuori dal progetto è stata incorporata senza duplicare il lavoro e poi archiviata.

La PR `#193` è stata unita nel commit `c50ef87e`; il workflow manuale `39425358320` ha validato in 7m51s e pubblicato esclusivamente Firebase Hosting in 43s. La verifica HTTP pubblica restituisce `200` e conferma versione e asset `1.2.214`. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali non sono stati modificati o distribuiti.

## Esito operativo 1.2.213 — Documenti personali compatti ed espandibili — 20/10/2026

La pagina **Regole invio scadenze** non mostra più il badge «RICONCILIATE». Nella linguetta **Documenti personali** il pannello necessario alle schede non introduce più un contenitore visivo aggiuntivo e ogni Documento è una card nativa espandibile, accessibile anche da tastiera, con freccia di stato. La card chiusa conserva nome e stato; data, configurazione, destinatari e comando di gestione restano disponibili all’espansione, senza modificare Documenti o Scadenze reali.

I test mirati sono verdi **5/5**, i18n **14/14**, documentazione **11/11** e la suite completa locale è terminata con codice **0**, inclusi sicurezza, Functions, Rules, Storage, Vault e tutti gli emulatori. La shell offline contiene **309 risorse** e Graphify principale è riallineato a **13.479 nodi, 35.340 archi e 786 comunità**. La PR `#191` è stata unita nel commit `a3521b5c`; il workflow manuale `39421438256` ha validato in 7m59s e pubblicato esclusivamente Firebase Hosting in 52s. La verifica HTTP pubblica restituisce `200` e conferma versione e asset `1.2.213`. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali non sono stati modificati o distribuiti.

## Esito operativo 1.2.212 — editor Automezzi tradotto e riferimenti coerenti — 20/10/2026

L’editor contestuale **Configurazione Automezzi** carica ora il catalogo Regole scadenze e non mostra più chiavi tecniche nei campi, nei comandi o nell’anteprima. La proiezione delle configurazioni storiche separa i mezzi per automobile, motociclo, rimorchio o camion quando il testo è esplicito; i testi generici restano conservativi e nessun dato viene riscritto senza un salvataggio volontario.

I test mirati sono verdi **17/17**, i18n **14/14**, documentazione **11/11** e la catena completa locale, inclusi sicurezza, Functions, Rules, Storage, Vault ed emulatori, si è conclusa con codice **0**. Graphify principale è riallineato a **13.464 nodi, 35.340 archi e 771 comunità**. La PR `#189` è stata unita in `master` nel commit `bfd6b878`; il workflow manuale `39416691715` ha ripetuto la validazione completa in 8m12s e pubblicato esclusivamente Firebase Hosting in 45s. La verifica HTTP pubblica restituisce `200` e conferma la `1.2.212` e i nuovi asset. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali non sono stati modificati o distribuiti.

## Esito operativo 1.2.211 — regole Automezzi contestuali — 20/10/2026

Le linguette di **Regole invio scadenze** mostrano soltanto le regole disponibili, senza duplicare riferimenti, testi e Scadenze collegate. Il conteggio di ciascuna regola apre il contenitore canonico **Scadenze** con un filtro visibile e removibile. In Automezzi ogni card apre un editor contestuale che comprende uno o più oggetti email con pianificazione, modelli e targhe distinti e compositore guidato; i token Oggetto, Modello e Targa sono protetti, mentre i segmenti linguistici restano modificabili e persistiti. La pagina offre un solo comando **Nuova regola** e blocca rinomina o eliminazione quando esistono Scadenze collegate.

Le strutture storiche restano leggibili senza riscrittura automatica e vengono convertite solo dopo un salvataggio esplicito. Il flusso Codice fiscale usa il numero di serie del Documento e riallinea la Scadenza già collegata senza crearne una seconda. I test mirati sono verdi **32/32**; `npm test` ha codice **0**, inclusi documentazione **11/11**, navigazione **170/170**, i18n **14/14**, Profilo **169/169**, sintassi su **220 moduli**, sicurezza, Functions (**473 prove, 0 errori**), Rules, Storage, Vault e tutti gli emulatori. Anche i **6** scenari browser della Guida e `git diff --check` sono verdi. Graphify principale è riallineato a **13.451 nodi, 35.332 archi e 780 comunità**.

La PR `#187` è stata unita in `master` nel commit `6ff6c4ae` dopo i gate GitHub verdi. Il workflow manuale `39396442063` ha ripetuto la validazione completa in 8m00s e pubblicato esclusivamente Firebase Hosting in 50s. La verifica HTTP pubblica restituisce `200` e conferma versione e asset `1.2.211`. Functions, Rules, indici, migrazioni e dati reali non sono stati modificati o distribuiti. Le voci **Contratto** e **Comodato d'uso** ridondante e il valore FIV da 70 a 14 giorni restano correzioni manuali dell'utente dopo la pubblicazione.

## Esito operativo 1.2.210 — riconciliazione Scadenze per ambito — 20/10/2026

Le configurazioni storiche e le Scadenze non personali sono state presentate nelle nuove linguette di **Regole invio scadenze** senza migrare o riscrivere i record: 17 regole, 7 riferimenti/mezzi e 18 testi email sono rimasti inventari indipendenti; le 24 Scadenze riconciliate hanno conservato i propri valori effettivi e i collegamenti agli editor esistenti. Le card storiche separate sono state rimosse, mentre Destinatari email è rimasta condivisa.

I test mirati sono risultati verdi **13/13** e `npm test` si è concluso con codice **0**; Graphify è stato riallineato a **13.411 nodi, 35.159 archi e 753 comunità**. La PR `#185` è stata unita in `master` nel commit `e84ac87a` dopo i gate GitHub verdi. Il workflow manuale `39343048542` ha ripetuto la validazione in 6m34s e pubblicato esclusivamente Firebase Hosting in 43s. La verifica HTTP pubblica ha restituito `200` per Home, pagina Regole e moduli interessati, confermando la `1.2.210`; il collaudo autenticato ha confermato la selezione delle linguette e il rendering dei dati reali riconciliati. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali non sono stati modificati o distribuiti.

## Esito operativo 1.2.209 — selettore Account/Memorandum simmetrico — 19/10/2026

Diego ha autorizzato la pubblicazione sul solo Firebase Hosting della correzione ai moduli Account privato e aziendale. I quattro modi **Account**, **Account condiviso**, **Memorandum** e **Memorandum condiviso** appartengono ora allo stesso gruppo: durante la modifica il modo corrente resta nascosto e sono sempre disponibili le altre tre conversioni, senza il lampeggio della scelta poi rimossa.

Il primo gate integrale ha bloccato correttamente un import che portava i due form oltre il budget prestazionale. La logica è stata consolidata nel modello Account già caricato; budget e prove mirate sono tornati verdi. Dopo l'allineamento della Guida alla nuova base, la ripetizione completa di `npm test` è terminata con codice **0**, inclusi tutti gli emulatori.

La PR `#183` è stata unita in `master` nel commit `dc7d0955` dopo gate GitHub verdi. Il workflow manuale `39259111507` ha ripetuto la suite in 6m38s e pubblicato esclusivamente Firebase Hosting in 41s. La verifica HTTP pubblica restituisce `200` per Home, i moduli Account privato e aziendale e il modello condiviso, confermando la `1.2.209`. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali non sono stati modificati o distribuiti.

## Esito operativo 1.2.208 — card aziendali per tipologia — 19/10/2026

Diego ha autorizzato la pubblicazione del lotto frontend che separa, su ogni card Azienda, **Dati azienda**, **Account**, **Condivisi**, **Memorandum** e **Memo condivisi**. I quattro contatori derivano dai record non archiviati già esistenti; le azioni aprono la Lista Account con il filtro corrispondente e il comando Aggiungi eredita la categoria selezionata. Nessuna collezione, Rule o Function cambia.

La candidata `1.2.208` ha superato integralmente `npm test` dopo la rigenerazione della shell offline con 307 risorse. La PR `#181` è stata unita in `master` nel commit `eeb67bf7` dopo gate GitHub verdi. Il workflow manuale `39243406078` ha ripetuto la suite e pubblicato esclusivamente Firebase Hosting; la verifica HTTP `200` conferma versione e nuovi moduli. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali non sono stati modificati o distribuiti.

## Esito operativo 1.2.207 — 19/10/2026

PR `#179` unita in `master` nel commit `1d91eee1` dopo gate documentali e validazione GitHub completa verdi. Il workflow manuale `39221884870` ha ripetuto la suite e pubblicato esclusivamente Firebase Hosting. La verifica remota HTTP `200` conferma versione `1.2.207`, cache-bust Push `20261019c`, precontrollo della registrazione e recupero del dispositivo già non attivo. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali non sono stati modificati o distribuiti. La ricezione della notifica di sistema resta da confermare sull'iPhone.

## Esito operativo 1.2.206 — 19/10/2026

PR `#177` unita in `master` nel commit `7ce91633` dopo due controlli documentali e validazione GitHub completa verde. Il workflow `39212436454` ha ripetuto i gate e pubblicato esclusivamente Firebase Hosting. La verifica remota HTTP `200` conferma versione `1.2.206`, rotazione della sottoscrizione Push iPhone, selezione delle tre taglie AI.2 compatibili e CSP mirata per WebAssembly senza abilitare `'unsafe-eval'` JavaScript. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali non sono stati modificati o distribuiti. La ricezione effettiva della Push richiede un nuovo collaudo sull'iPhone.

## Esito operativo 1.2.200 — 17/10/2026

PR `#165` unita in `master` nel commit `572ad57b` dopo due controlli documentali e validazione GitHub completa verdi. Pubblicati **343 file** sul solo Firebase Hosting. La verifica remota ha restituito HTTP `200` e confermato versione `1.2.200`, data del Documento vincolante nell'editor Scadenza, campi Preavviso/Frequenza, ritorno protetto dalla rubrica Destinatari e catalogo guida aggiornato. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali non sono stati modificati o distribuiti.

## Esito operativo 1.2.199 — 17/10/2026

PR `#163` unita in `master` nel commit `5917cc93` dopo controlli documentali e validazione GitHub completa verdi. Pubblicati Firebase Hosting e Functions: **342 file** Hosting e Functions Node.js 22 in `europe-west1`, incluse le funzioni di scheduler, Email/Push e lifecycle delle Scadenze. La verifica remota ha restituito HTTP `200` per Home, Profilo e Regole scadenze, confermando versione `1.2.199` e moduli `profile-document-deadline-v1` online. Firestore Rules, Storage Rules, indici, migrazioni e dati reali sono rimasti invariati. Il collaudo reale Email/Push e la cancellazione manuale delle tre vecchie Scadenze personali restano attività dell'utente; gli allegati sono consultabili nell'app ma non vengono inviati come file nell'email.

## Esito operativo 1.2.175 — 12/10/2026

PR #130 unita in `master` (`83f70213`) dopo gate GitHub verdi. Pubblicato sul solo Hosting il componente **Seleziona sorgente** condiviso da Documenti del Profilo e Account privati/aziendali, mantenendo lo scanner guidato ID-1. Workflow di produzione `38285339424` verde; verifica remota HTTP 200 con versione `1.2.175` e nuovi asset presenti. Functions, Firestore Rules, Storage Rules e dati reali non sono stati modificati.

## Esito operativo 1.2.174 — 12/10/2026

Il rilascio unifica le sorgenti allegato dei Documenti del Profilo con quelle degli Account e collega alle nuove Scadenze gli allegati cifrati già presenti su Account o Documento, senza duplicazione Storage. Introduce inoltre il tipo Data e il flag Scadenza nei Widget Account. PR #128 unita in `master` (`7705aa04`); gate GitHub verdi, deploy Hosting e della sola callable `uploadProfileDocumentAttachment` riusciti. Verifica remota HTTP 200 con versione `1.2.174`. Firestore Rules, Storage Rules, indici, migrazioni e dati reali sono rimasti invariati.

## Esito operativo 1.2.170 — 12/10/2026

PR #122 unita in `master` (`219f9dc7`) con gate GitHub verdi. Pubblicato sul solo Hosting lo scanner Tessera/Carta negli allegati dei Documenti del Profilo, riusando guida ID-1, conferma regolabile e upload cifrato esistenti. Verifica remota HTTP 200 su home, Profilo, modulo e stile camera. Functions, Firestore Rules, Storage Rules e dati reali sono rimasti invariati.

## Esito operativo 1.2.169 — 12/10/2026

PR #120 unita in `master` (`ad06df59`) con gate GitHub verdi. Pubblicata sul solo Hosting la conferma Tessera/Carta dedicata con trascinamento, pinch/cursore, zoom limitato e upload diretto senza editor generale. Verifica remota HTTP 200 su home, dettagli e modulo camera. Functions, Firestore Rules, Storage Rules e dati reali sono rimasti invariati.

## Esito operativo 1.2.168 — 12/10/2026

PR #118 unita in `master` (`00297d21`) con gate GitHub verdi. Pubblicata sul solo Hosting l'acquisizione guidata Tessera/Carta per i dettagli Account privati e aziendali, con guida ID-1, ritaglio dell'area inquadrata e apertura diretta dell'editor Carta. Verifica remota HTTP 200 su home, dettagli e modulo camera. Functions, Firestore Rules, Storage Rules e dati reali sono rimasti invariati.

## Esito operativo 1.2.167 — 12/10/2026

PR #116 unita in `master` (`ba9cb84a`) con gate GitHub verdi. Pubblicato sul solo Hosting il filtro Galleria immagini+video nei dettagli Account privati e aziendali; verifica remota HTTP 200 con versione e attributi `accept` attesi. Functions, Firestore Rules, Storage Rules e dati reali sono rimasti invariati.

## Esito operativo 1.2.166 — 12/10/2026

PR #114 unita in `master` (`db5e4e1d`) con gate GitHub verdi. Pubblicate l'opzione **Allega originale**, la dicitura **Salva ritaglio** e la soglia coerente di 32 MiB. Deploy coordinato riuscito per Hosting, Storage Rules e `manageBackupRestoreV2`; controllo remoto HTTP 200 e callable attiva. Firestore Rules, migrazioni e dati reali sono rimasti esclusi.

## Esito operativo 1.2.164 — 12/10/2026

PR #111 unita in `master` (`d929601a`) con gate GitHub verdi. Il comando **Abbandona** è visibile sulla card ricevuta ed è collegato al flusso di uscita già autorizzato e confermato. Deploy del solo Hosting riuscito; controllo remoto HTTP 200, versione `1.2.164`, modulo e stile aggiornati. Nessuna modifica a Functions, Rules o dati.

## Esito operativo 1.2.163 — 12/10/2026

PR #109 unita in `master` (`4aef788b`) con gate GitHub verdi. Pubblicate quattro correzioni Account: conteggio confermato dopo rinomina, uscita del destinatario da un Account condiviso, azzeramento effettivo delle statistiche e conversione reversibile fra Account/memorandum privati o condivisi con revoca esplicita dei destinatari precedenti. Gate locali: sintassi **183 moduli**, navigazione **156/156**, condivisione **43/43**, Functions/security **454 pass, 9 skip, 0 fail**. Deploy riuscito per Hosting e `respondToInvitation`; controllo remoto HTTP 200 e versione `1.2.163`. Nessuna modifica a Rules o dati.

## Esito operativo 1.2.154 — 10/10/2026

PR #97 unita in `master` (`eb1380c0`). Pipeline completa verde sulla PR e nuovamente su `master`. Deploy riuscito sul progetto originale per Hosting, Firestore Rules, Storage Rules e le quattro callable necessarie ai profili Widget e agli allegati dei documenti personali. Verifica HTTP post-rilascio positiva con asset `1.2.154`.

Il rilascio non abilita i motori ancora safe-off: purge M7 generale, restore M8 riprendibile, recupero MFA automatico e writer CPFE2. Le prove fisiche, l'audit indipendente e la verifica privacy/legale restano gate esterni e non sono dichiarati superati.

## Esito operativo 1.2.150 — 09/10/2026

PR #90 unita in `master` (`326b83a3`) e Firebase Hosting pubblicato con successo. Il gate funzionale aggiuntivo ha eseguito due salvataggi consecutivi sullo stesso Account sintetico e due riletture server-confirmed riuscite. Il rilascio riguarda il caricamento versionato del modulo lazy e la stabilità dei valori catturati; Functions, Rules e migrazioni dati restano invariati.

## Esito operativo 1.2.144 — 09/10/2026

Il ciclo di rilascio corrente è chiuso: deploy completo riuscito sul progetto originale e verifica HTTP post-rilascio positiva. I gate esterni non eseguiti restano requisiti per una futura dichiarazione di maturità/certificazione, ma non mantengono aperto questo incarico. Le funzionalità non dimostrate rimangono disabilitate.

> Revisione documentale: 23/09/2026. Base delle fonti: `2900ccc0bbd83997de8e50d260b1868f33bc5e38`.
> Indice e autorità: [LEGGIMI](../LEGGIMI.md). Stato verificato e limiti: [STATO](../progetto/STATO.md).

<a id="checklist-operativa-prima-dellintegrazione--24092026"></a>

## Checklist operativa prima dell'integrazione — 24/09/2026

Promemoria datato, subordinato ai contratti e alle decisioni: non autorizza merge, deploy, variazioni di versione né chiude i gate conservati sotto.

1. **Preservare il PDF di master:** scheda, moduli, asset, build e test del rilascio 1.2.128 (`9d0f7065`, merge `4efda528`). È una divergenza master-only, non una cancellazione compiuta dai commit del ramo. Unire gli script di build e test dei due lati senza perdere le suite del ramo.
2. **Ricalcolare i conflitti:** i 22 file della simulazione HEAD–origin/master sono una fotografia della base `2900ccc0` rispetto a `4efda528`. Il riordino non committato è escluso da quella simulazione: dopo la sua integrazione occorre ripetere il confronto, senza presumere che le cancellazioni documentali non generino conflitti.
3. **Verificare rollout e rollback:** per ogni callable coinvolta serve una matrice client nuovo/vecchio × backend nuovo/vecchio, inclusi Rules, indici, errori mostrati e recupero. Le nuove richieste di `expectedOwnerUid` respingono i client precedenti che non inviano il campo; Functions-first non è una strategia sicura per questi percorsi. La matrice non è ancora approvata.
4. **Nessun ordine generale garantito:** una sequenza unica Rules → client → trigger non dimostra compatibilità. Verificare ogni percorso e il rollback; conservare i controlli di proprietà e non introdurre fallback permissivi.
5. **Distinguere i componenti:** Hosting, Functions, Rules e indici sono rilasci distinti, con dipendenze da verificare. Il workflow locale esaminato avvia il deploy Hosting solo con `workflow_dispatch`; non verifica automazioni esterne o stato di produzione.
6. **Provare la candidata integrata:** build, asset/versioni, PDF e suite pertinenti dopo la risoluzione dei conflitti. Test locali precedenti, 435 commit censiti e revisione mirata dei diff non certificano l'app integrata né tutti i 128 file frontend. I gate fisici e produttivi restano separati.

## Indice delle fonti conservate

- [M10_HARDENING_RILASCIO.md](#fonte-docs-m10-hardening-rilascio-md-l1)

<a id="fonte-docs-m10-hardening-rilascio-md-l1"></a>

## Fonte: M10_HARDENING_RILASCIO.md — righe originali 1–98

> Provenienza: `docs/M10_HARDENING_RILASCIO.md` a `2900ccc0`.

<a id="fonte-docs-m10-hardening-rilascio-md-m10--hardening-e-rilascio-maturo"></a>

## M10 — Hardening e rilascio maturo

> **Stato:** gate automatico superato per le versioni indicate; verifica reale e certificazione ancora aperte\
> **Autorità:** contratto di rilascio ed evidenza, subordinato ad [Architettura Sicurezza V1](SICUREZZA.md#fonte-docs-architettura-sicurezza-v1-md-l1)\
> **Ultima revisione documentale:** 11 settembre 2026

<a id="fonte-docs-m10-hardening-rilascio-md-stato-verificabile"></a>

### Stato verificabile

> “Verificabile” indica l’esecuzione dei controlli documentati nel repository. Non dimostra da solo il deploy effettivo, l’enforcement della Firebase Console, i dati reali, la resistenza crittografica o tutti i dispositivi.

Il gate automatico controlla header di sicurezza Hosting, assenza della sorgente generale `'unsafe-eval'`, presenza della sola sorgente mirata `'wasm-unsafe-eval'` richiesta dal motore AI locale, protezione anti-framing, vincoli UID nelle Rules, App Check obbligatorio su tutte le callable e lockfile moderno. La suite completa comprende inoltre sintassi, dipendenze circolari, CSP/riferimenti statici, sicurezza dei dati, emulatori Firestore e Storage e tutti i laboratori M5–M9.

L'audit del 08/09/2026 rileva zero vulnerabilità note nelle dipendenze di produzione. Le pagine non contengono script inline e la CSP non concede più `unsafe-inline` a `script-src`; sono inoltre vincolati `base-uri`, `object-src` e `form-action`. La sorgente `'wasm-unsafe-eval'` autorizza soltanto la compilazione WebAssembly degli artefatti AI fissati e same-origin e non autorizza `eval()` JavaScript. `unsafe-inline` resta per i soli stili perché alcuni componenti runtime impostano ancora proprietà visive dinamiche: è un debito esplicito da eliminare componente per componente, senza una rimozione globale non collaudata.

<a id="fonte-docs-m10-hardening-rilascio-md-gate-che-richiedono-ambiente-reale"></a>

### Gate che richiedono ambiente reale

Aggiornamento documentale 15/09/2026, riferimento candidato `054b045d`: [riepilogo delle chiusure verificate](../storico/REGISTRO.md#fonte-docs-piano-maturita-professionale-md-chiusura-documentale-dellincremento-054b045d--15092026). CI GitHub 34947029981 superata e controlli locali conclusi; non chiudono M10 né autorizzano il rilascio della shell. Il confronto delle Rules distribuite è documentato nell'audit Vault; non attesta App Check Enforcement o gli altri gate sotto elencati. Produzione 1.2.127 invariata.

- verificare App Check Enforcement, Firestore Rules e Storage Rules dalla console del progetto pubblicato;
- eseguire la matrice su iPhone, Windows e browser supportati, inclusi rete lenta, offline, riapertura e overscroll;
- provare backup, cancellazione e ripristino esclusivamente su una copia non produttiva;
- sottoporre crittografia e condivisione a un audit indipendente prima di dichiararle mature;
- ottenere approvazione esplicita prima di modificare Rules, Functions o dati di produzione.

Finché questi punti non sono firmati, la build è una candidata tecnica e non una release professionale definitiva.

<a id="fonte-docs-m10-hardening-rilascio-md-collaudo-esplorativo-v1264"></a>

### Collaudo esplorativo v1.2.64

L'8 settembre 2026 il product owner ha navigato nell'app pubblicata e nelle sue pagine senza rilevare malfunzionamenti. Questo costituisce un esito positivo di smoke test generale e conferma l'assenza di regressioni evidenti dopo il rilascio M0–M10. Non sostituisce la matrice M10: dispositivo, sistema, browser, tema, rete offline, riapertura, tastiera e modali non sono stati registrati come singoli casi verificati.

<a id="fonte-docs-m10-hardening-rilascio-md-gate-automatico-v1290"></a>

### Gate automatico v1.2.90

Il 10 settembre 2026 la suite M0–M10 è stata rieseguita integralmente con esito positivo. Sono risultati verdi shell offline, 88 controlli di sicurezza, contratto Vault, repository dati, navigazione, 29 pagine canoniche, fondazioni UI, purezza HTML, riferimenti statici, budget prestazionali, sintassi, CSS, dipendenze, crittografia, allegati, condivisione, coda offline, cronologia, backup, Salute credenziali, hardening di rilascio, Functions e Rules Firestore/Storage tramite emulatori.

Questo chiude il gate automatico della candidata v1.2.90. Restano separati e non mascherati: matrice fisica Windows, audit indipendente e consultazione offline reale già registrata in `M6_SINCRONIZZAZIONE_OFFLINE.md`.

La successiva evoluzione dell'Agente Codex è stata sottoposta ad audit prima dell'implementazione. Architettura, confini D0–D4 e nuovo ordine operativo post M0–M10 sono registrati in `AGENTE_CODEX_EVOLUZIONE.md`; modelli locali e servizi remoti non sono stati abilitati.

Prima di implementare tale evoluzione è stato aggiunto il blocco di coerenza Profilo/Account/Widget/Cache, descritto in `PROFILO_ACCOUNT_WIDGET_CACHE_ROADMAP.md`. Il lavoro parte dall'audit dei dati e assegna priorità alla proprietà read-your-writes; nessuna migrazione o modifica strutturale dei dati legacy è autorizzata dalla sola registrazione della roadmap.

<a id="fonte-docs-m10-hardening-rilascio-md-checklist-operativa-di-rilascio"></a>

### Checklist operativa di rilascio

1. working tree pulita, versione unica e suite completa verde;
2. inventario e budget prestazionali aggiornati;
3. backup cifrato della copia di collaudo e prova di ripristino riuscita;
4. deploy Preview e matrice fisica firmata;
5. controllo manuale di CSP, App Check, Rules, indici e log privi di dati sensibili;
6. piano di rollback identificato prima del deploy produzione;
7. monitoraggio errori tecnici senza contenuti del Vault;
8. chiusura o rollback immediato se autenticazione, cifratura, sync o recupero regrediscono.

<a id="fonte-docs-m10-hardening-rilascio-md-gate-aggiuntivo-authvault--12092026"></a>

### Gate aggiuntivo Auth/Vault — 12/09/2026

`npm run test:vault-emulators` verifica il collegamento SDK Authentication/Firestore e lettore v2 su progetto demo locale, con una copia identica delle Rules correnti. Undici test superati. Integrato nella suite completa; non modifica il canale pubblicato né dimostra enforcement remoto, MFA/PRF, App Check o recupero completo. [Audit §20](../storico/REGISTRO.md#fonte-docs-audit-vault-session-p0-md-20-sdk-firebase-e-sessione-protetta-in-emulatore--12092026).


<a id="fonte-docs-m10-hardening-rilascio-md-compatibilità-dei-controlli-proprietario--candidata-13092026"></a>

### Compatibilità dei controlli proprietario — candidata 13/09/2026

La protezione delle chiamate differite deve essere verificata su entrambi i lati: il token Firebase può essere acquisito dopo l'invocazione del client. Il confronto locale prima di chiamare `httpsCallable` non sostituisce la validazione del proprietario previsto nel backend. Il blocco backup è verificato al commit `273de41b`; l'estensione M6/widget è un blocco successivo, non inclusa nei 700 test di quel commit: i due ingressi M6 confrontano `data.uid`, mentre widget e Credenziali comuni richiedono `expectedOwnerUid`. I client M6 canonici già conservavano lo UID nella coda; il laboratorio è stato riallineato. I vecchi client widget/shared senza il nuovo campo vengono respinti.

| Combinazione backup | Esito atteso |
|---|---|
| Client nuovo + backend nuovo | `expectedOwnerUid` obbligatorio, confronto prima di Firestore |
| Client nuovo + backend vecchio | Campo ignorato dal backend: protezione completa non dimostrata |
| Client vecchio + backend nuovo | Campo mancante: ripristino respinto, Vault non modificato |
| Client vecchio + backend vecchio | Comportamento precedente, inclusa la race identificata |

Il rilascio deve prevedere aggiornamento delle copie PWA e un messaggio comprensibile durante eventuale incompatibilità temporanea. Non inserire un fallback che accetti il comando senza proprietario. Prima del deploy: provare entrambe le identità, chiamate in attesa, missing/mismatch e nessuna lettura/scrittura dopo rifiuto; collaudare anche il client già installato prima dell'aggiornamento.

Il rollback backend deve conservare sia il confronto proprietario sia il registro attendibile M6; una vecchia build integrale non soddisfa questo requisito. Un'eventuale disabilitazione temporanea del ripristino è diversa da una perdita di dati e va dichiarata. Nessun deploy o rollback eseguito da questa registrazione; resta necessaria approvazione esplicita per il backend di produzione.


Il candidato backup del 13/09 aggiunge ricevute vincolate al comando nel registro `mutationResults`, non scrivibile dai client. La matrice di collaudo e il rollback devono preservare anche questa verifica, oltre al proprietario: testare retry identico, riuso dell'ID con contenuti diversi, ricevuta storica e ricevuta malformata. Non migrare automaticamente gli esiti pregressi. Il gate di distribuzione backend resta aperto.


Compatibilità CAS backup candidata: il client richiede una risposta preview versione 1 completa e coerente; il backend richiede la versione attesa per ciascun record applicato. Provare anche vecchio client/nuovo backend e nuovo client/vecchio backend: devono interrompere il ripristino, senza fallback alla scrittura senza precondizioni. Il rollback conserva proprietario, ricevute attendibili e confronto con anteprima. Staging e Storage non diventano atomici per effetto di questo controllo.

Il candidato purge richiede anch’esso `expectedOwnerUid` prima di ogni accesso. Includere nelle prove di distribuzione e rollback i client Archivio precedenti, il cambio Auth durante conferma/token e lo svuotamento interrotto. Nessun fallback senza proprietario e nessun deploy eseguito.

Il rollback del purge candidato deve conservare anche il registro protetto e la verifica completa delle ricevute. Provare legacy processing/purged, binding diverso, ricevuta finale assente/alterata e interruzione dopo recursiveDelete. Non ripristinare un writer che considera attendibili gli esiti creati dal client.

Gestione Scadenze ricevute candidata: anche manageReceivedDeadline richiede expectedOwnerUid del destinatario autenticato prima di Firestore. I client precedenti privi del campo vengono rifiutati. Distribuzione e rollback devono conservare il vincolo e i controlli su destinatario, permesso manage e revoca. La correzione UI associata cattura il contesto prima della conferma; nessun fallback permissivo o deploy eseguito. Suite Functions: 110 test superati.

<a id="fonte-docs-m10-hardening-rilascio-md-candidata-integrata--13-settembre-2026"></a>

### Candidata integrata — 13 settembre 2026

Codice `4a431ec3`, versione 1.2.118: suite completa 887 test superati dopo integrazione UI Account/Vault e riconciliazione master 1.2.117. Versione, budget, Rules e Functions verificati localmente; nessuna pubblicazione o migrazione. Il risultato non sostituisce i gate reali elencati sopra. [Audit §51](../storico/REGISTRO.md#fonte-docs-audit-vault-session-p0-md-51-integrazione-account-ui-e-vault--candidata-13092026).

<a id="fonte-docs-m10-hardening-rilascio-md-distribuzione-widget-bancari--candidata-12119-13092026"></a>

### Distribuzione Widget bancari — candidata 1.2.119, 13/09/2026

Base a6699e8d: suite completa locale 352 test superati; budget invariati. La modifica backend riguarda solo manageAccountWidget e il validatore dedicato. Ordine previsto: pubblicare questa Function, poi Hosting; gli altri callable e Rules restano invariati. Vecchio client Widget che omette bankId conserva l'associazione via backend nuovo. Il frontend nuovo con backend vecchio non è una combinazione valida: il vecchio validatore scarterebbe bankId.

Aggiornare la PWA prima di modificare i conti: i vecchi form aziendali possono omettere gli identificativi bancari aggiunti. Un Widget con target mancante resta recuperabile dalla sezione generica, può essere spostato o eliminato; non viene cancellato automaticamente. Il blocco UI dell'eliminazione del conto non è un vincolo globale contro vecchi writer concorrenti. Nessuna migrazione o lettura di dati reali eseguita. Per rollback del frontend conservare il backend compatibile: ripristinare un validatore precedente può perdere l'associazione al successivo salvataggio. L'autorizzazione precedente era limitata a Hosting 1.2.118; la distribuzione di questa Function richiede approvazione esplicita.

<a id="fonte-docs-m10-hardening-rilascio-md-stato-successivo-ai-rilasci-ui--13092026"></a>

### Stato successivo ai rilasci UI — 13/09/2026

Il paragrafo precedente descrive la preparazione storica della 1.2.119. Successivamente autorizzati e pubblicati: Hosting 1.2.118–1.2.121 e la sola Function `manageAccountWidget` per i collegamenti bancari. Master è `6fc3546e`, versione 1.2.121. Le modifiche strutturali Vault, le nuove ricevute e i prerequisiti backend del ramo sperimentale non sono stati distribuiti.

Il merge `e2edd2b9` riconcilia questi rilasci nel solo ramo `experiment/vault-shell-v121`. Il push sperimentale non autorizza merge master o deploy: restano necessari distribuzione coordinata dei prerequisiti, compatibilità/rollback e i gate aperti del programma. Il coordinatore ibrido M6 è soltanto di laboratorio, senza upgrade IndexedDB né import nell'app.

### Gate AI.2 locale — candidata 1.2.241, 26/10/2026

Prima del rilascio dell'AI.2 devono essere verdi: contratto degli intenti, regressione conversazionale, probe browser, probe WebGPU con modello reale, verifica versione/catalogo, suite completa ed emulatori. La risposta grezza del modello non è considerata affidabile da sola: deve attraversare la validazione tipizzata e la barriera deterministica locale. Il fallback di ricerca resta disponibile se l'inizializzazione del modello fallisce; nessuna azione di scrittura può essere derivata dal modello. Il rollback ripristina gli asset Hosting precedenti senza toccare dati, Rules o Functions.
