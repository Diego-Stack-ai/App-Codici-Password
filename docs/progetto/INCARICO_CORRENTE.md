# Incarico corrente

## 1.2.312 — PR #408 in bozza

Integrati nella candidata il blocco offline, la ripresa, la revoca, la migrazione e il recupero con rotazione delle chiavi. Apertura online disattivata tramite ONLINE_VAULT_ENABLED. Modelli di migrazione e recupero fuori da Hosting e nuovi handler esclusi dagli export delle funzioni. Nessuna pubblicazione. Prima di attivare servono verifica integrata della candidata, controllo delle autorizzazioni temporanee per utente, prova di interruzione tra cambio password e conferma, revisione indipendente e piano di ripristino compatibile con le cassette migrate.

## 1.2.309 — Rimozione Widget Account

Autorizzati dall’utente sviluppo e collaudo locale per account privati e aziendali. Rimozione atomica del modello esclusivo e del widget con una conferma, verifica della vista e gestione delle interruzioni. Collaudo con dati sintetici completato. Autorizzati ramo, PR, merge dopo i controlli e rilascio tramite GitHub Actions della sola correzione widget. Aggiunto lo scope manuale account-widgets per manageAccountWidget. Prima la funzione, poi Hosting, con approvazione finale dell’utente per ciascun deployment. Esclusi Rules, altre funzioni e dati reali.


## 1.2.308 — Ritaglio foto

Diego autorizza la preparazione e i controlli locali sulla base 1.2.307 (64bd71c). Solo editor di ritaglio condiviso e aggiornamento di versione. Sono esclusi pubblicazione, modifiche ai servizi e integrazioni di laboratorio.


## 17/12/2026 — Rilascio 1.2.307

Diego chiede la pubblicazione della correzione degli allegati al rientro e alla riconnessione per Account privati e aziendali. Ramo dedicato, PR, controlli, merge e avvio del solo Hosting con approvazione production di Diego. Nessuna modifica a Functions, Rules o dati reali.

## 16/12/2026 — Rilascio 1.2.306

Diego chiede di pubblicare la correzione degli allegati eliminati negli Account privati e aziendali. Ramo dedicato, PR, controlli, merge su master e avvio del solo Hosting dopo validazione, con approvazione production di Diego. Nessuna modifica a Functions, Rules o dati reali. La 1.2.305 è stata verificata online sul commit 639ff77.

## 15/12/2026 — Validazione GitHub 1.2.305

Diego autorizza Codex a caricare la correzione allegati sul ramo separato codex/allegati-1.2.305, aprire la Pull Request verso master e verificare la CI. Inclusa la proposta di rilascio manuale separato della sola funzione allegati. Nessun merge, deploy o intervento su Firebase in questo passaggio. La verifica del 403 in produzione resta aperta.

## 15/12/2026 — Preparazione locale 1.2.305

Diego autorizza la preparazione dopo il collaudo con JPG sintetico in PROVA. Codex integra in copia isolata la correzione per identificativi uguali in schede diverse e prepara uno scope manuale separato per la sola funzione allegati. Conservare App Check e revoca. Nessun push, merge o rilascio di produzione in questo passaggio. Restano da verificare gli allegati storici reali e i 403.

## 15/12/2026 — Allegati Account, candidato locale

Diego chiede di completare il lavoro sugli allegati. Codex integra e verifica in copia isolata la lettura e il caricamento nelle schede Account personali e aziendali, in Dati Azienda e nelle Scadenze. Solo dati sintetici e servizi locali. Esclusi pubblicazione, operazioni Firebase remote e modifiche ai permessi. Nessun via libera per il rilascio.

## 14/12/2026 — Rilascio web 1.2.304

Diego chiede di passare alla 1.2.304 per pubblicarla. Codex cura il cambio versione, il commit sul ramo della PR #397, la validazione, il merge dopo i controlli e l’avvio manuale di Hosting su master con approvazione production. Nessuna autoapprovazione. Le regole Firestore per le notifiche presenti nella PR richiedono un rilascio distinto. Esclusi deploy backend, interventi sui dati e modifiche a Storage. Il 403 degli allegati rimane da diagnosticare.

## 14/12/2026 — Validazione GitHub della candidata 1.2.304

Diego conferma in chat il passaggio dalla copia locale alla validazione GitHub. Codex è l’unico esecutore di questo passaggio. Sono autorizzati commit su ramo separato codex/integrazione-304 e apertura della richiesta di revisione verso master per i controlli automatici. Perimetro limitato all’integrazione su 19c05bba, con prove sintetiche. Restano esclusi approvazione, merge, deploy, dati reali, accesso a Firebase remoto e modifiche ai rami di Claude. La versione dell’app resta 1.2.303 fino alla preparazione del rilascio. Il 403 in produzione rimane aperto.

## 14/12/2026 — Integrazione locale candidata 1.2.304

Diego autorizza Codex a verificare il ramo dipendenze 19c05bba, integrare i controlli automatici, correggere il test di preflight, verificare accesso, notifiche e allegati in copia isolata. Ammessi solo dati sintetici e servizi emulati per le prove applicative. Esclusi push, merge, rilascio, Firebase remoto e dati reali. Il 403 in produzione resta da verificare separatamente.

<a id="security-dependencies-304-2026-12-14"></a>

## Risoluzione vulnerabilità dipendenze — solo preparazione

Diego autorizza in chat del 14/12/2026 la verifica e correzione delle vulnerabilità delle dipendenze segnalate da GitHub Dependabot (39 avvisi: 4 critiche, 29 alte, 6 moderate). Claude Code è l'unico scrittore di questo incarico; Codex rivede. Base `master` `13a86692cc21b4957972ee13fc13ae82e72ebab9`. Il perimetro è esclusivamente le dipendenze necessarie, i relativi lockfile, gli adattamenti strettamente necessari e i test di regressione — nessun codice applicativo oltre quanto richiesto dagli adattamenti, nessuna Rule, nessun dato reale.

Verifica preliminare (`npm audit`, accesso diretto alle API Dependabot non disponibile — 403 "Resource not accessible by integration"): 18 pacchetti vulnerabili in root (2 critici, 2 alti, 14 moderati secondo npm, 41 avvisi GHSA distinti), 3 in `functions/` (tutti e tre già coperti dalle PR Dependabot aperte #390, #392, #393). La PR #394 copre `cross-spawn` in root. Perimetro di questo incarico: solo le vulnerabilità di root NON coperte da PR aperte; nessuna modifica a `functions/package.json`/lockfile per evitare duplicazioni.

Autorizzati: ramo `claude/security-dependencies-304`, commit, push. Esclusi: merge, deploy, modifica a Firebase remoto, Rules, dati reali, PR #391, #387, progetto PROVA, Security Key, test offensivi.

Consegna: tabella GHSA/CVE con esito per ciascuna vulnerabilità, test eseguiti localmente, limiti espliciti (collaudo emulatore non eseguibile in questa sandbox). DA_VERIFICARE da Codex. Pubblicazione valutata separatamente.

<a id="busta-vault-a1-2026-12-01"></a>

## Secret Key, PR-A1 — busta della Vault lato server, solo preparazione

Progetto nella issue #373, decisioni di Diego D1–D5 (commenti 7273390268 e 7277454416), conferma in chat del 01/12/2026 a procedere. Claude Code è l'unico scrittore; Codex rivede. Base `master` `5e41bd4d`. Il perimetro è la sola parte server: sei callable della busta con prova di possesso (`registerVaultAuth`, `initializeVaultEnvelope`, `replaceVaultEnvelope`, `readVaultEnvelopeHistory`, `restoreVaultEnvelope`, `resolveVaultAuthContest` per D5), nuove voci del registro attività e test sintetici. Le callable restano escluse da ogni scope di pubblicazione; l'app non le chiama. Restano fuori, per PR successive: client, transizione con i client precedenti, Rules della nuova busta (PR-A2). [Esiti e limiti](../evidenze/COLLAUDI.md#busta-vault-a1-2026-12-01).

Autorizzati: ramo `claude/`, commit, push e PR in bozza. Esclusi: merge, deploy, nuovi scope di pubblicazione, dati reali.

<a id="revoca-globale-2026-11-29"></a>

## Secret Key, PR-B — revoca globale applicata, solo preparazione

Progetto nella issue #373 (commento 7260145442), decisioni di Diego in chat (commento 7260509193) e riesame preliminare Codex 7260572915. Claude Code è l'unico scrittore; Codex rivede. Base `master` `97cb8a5876351e55fd398e0e2d558852dce4a924`. Il perimetro è la revoca globale delle sessioni: confine registrato da `revokeAllSessions`, controllo in Rules Firestore e Storage e in tutte le callable con le esclusioni decise, uscita automatica lato app. [Esiti e limiti](../evidenze/COLLAUDI.md#revoca-globale-2026-11-29).

Autorizzati: ramo `claude/`, commit, push e PR in bozza. Esclusi: merge e deploy di Functions, Rules e Hosting, che richiedono ordini separati nell'ordine Functions, Rules, Hosting; dati reali.

<a id="rilascio-1301-incarico-2026-11-30"></a>

## Rilascio Hosting 1.2.301 — Tessera PDF su iPhone e pulizia locale al logout, confezione

Richiesta di Codex nella PR #382 (commento 7270650307): Diego ha autorizzato in chat il merge della #382 e il deploy Hosting; Diego conferma a Claude Code in chat del 30/11 la confezione della 1.2.301. Claude Code è l'unico scrittore; Codex rivede. Base `master` `8e467bf139a4b8abc24cc0ef79719f0241476142`, che contiene la #382 (Tessera PDF su iPhone) e la #383 (pulizia locale al logout, PR-C della issue #373).

Autorizzati: confezione e versione 1.2.301 con la procedura ordinaria (snapshot pre-bump, versione canonica, riesame del catalogo guida, derivati offline), ramo `claude/`, commit, push e PR. Merge e Hosting restano a Codex con le autorizzazioni di Diego. Esclusi: Rules, Functions, migrazioni, dati reali e la #384, che segue il proprio rilascio. [Esiti](../evidenze/COLLAUDI.md#rilascio-1301-verifiche-2026-11-30), [stato](STATO.md#rilascio-1301-stato-2026-11-30).

<a id="tessera-pdf-iphone-2026-11-29"></a>

## Tessera digitale in PDF su iPhone — diagnosi e correzione, solo preparazione

Issue #381 del 29/11/2026 (riscontro fisico di Diego sulla 1.2.300: su iPhone Prepara PDF fa sparire il riquadro); Diego conferma in chat la diagnosi. Claude Code è l'unico scrittore; Codex rivede. Base `master` `97cb8a5876351e55fd398e0e2d558852dce4a924`. Il perimetro è il pannello PDF della Tessera: sblocco normale a Prepara, controlli di sessione invariati, attivazione utente per la condivisione invariata, test di regressione. [Esiti e limiti](../evidenze/COLLAUDI.md#tessera-pdf-iphone-2026-11-29).

Autorizzati: ramo `claude/`, commit, push e PR in bozza. Esclusi: merge, versione, deploy e dati reali.

<a id="logout-pulizia-locale-2026-11-29"></a>

## Secret Key, PR-C — pulizia locale al logout, solo preparazione

Mandato nella issue #373 (commento 7255936206 del 29/11/2026, con le verifiche Codex 7255947277 e 7255954720), confermato da Diego in chat. Claude Code è l'unico scrittore; Codex rivede. Base `master` `97cb8a5876351e55fd398e0e2d558852dce4a924`. Il perimetro è il logout esplicito: materiale di sblocco ricordato dell'account che esce, distinto dal blocco della Vault e dalla chiusura della scheda; coda offline cifrata e cache Firestore senza perdita di lavoro pendente né effetti su altri account. [Esiti e limiti](../evidenze/COLLAUDI.md#logout-pulizia-locale-2026-11-29).

Autorizzati: ramo `claude/`, commit, push e PR in bozza. Esclusi: merge, deploy, migrazione e dati reali.

<a id="rilascio-1300-incarico-2026-11-28"></a>

## Rilascio ordinario congiunto 1.2.300 — PDF Tessera digitale e Censimento formati Vault

Mandato di Diego del 28/11/2026 (commento delle 13:25 sulla PR #380, ripreso in chat): rilascio ordinario congiunto del PDF della Tessera digitale e del Censimento formati Vault. Claude Code è l'unico scrittore; Codex rivede il commit di rilascio prima del merge. Base `master` `21325b3b66d832ae4bde4dd51923d76eb99b1cc8`; testa della #380 revisionata `e81639dda224999de64c4d05ed64f93aadcf402d` (rimozione di `environment: production` dal job di anteprima), con documentazione, Gitleaks e `validate` verdi.

Autorizzati: confezione e versione 1.2.300 con la procedura ordinaria (snapshot pre-bump, versione canonica, riesame del catalogo guida, derivati offline), commit e push sul ramo della #380, revisioni, merge con testa attesa, CI su `master` e pubblicazione Hosting con i gate di produzione previsti. Se la confezione cambia lo SHA, il nuovo commit e le evidenze vanno riportati per il riesame Codex **prima** dell'integrazione. Esclusi: uso della credenziale di produzione nell'anteprima, migrazioni, modifiche a Rules/Functions, esecuzione del censimento su dati reali. La prova fisica su Safari iPhone resta aperta. Dopo il deploy vanno documentati versione, SHA, run e verifica pubblica. [Esiti](../evidenze/COLLAUDI.md#rilascio-1300-verifiche-2026-11-28), [stato](STATO.md#rilascio-1300-stato-2026-11-28).


<a id="tessera-digitale-pdf-2026-11-28"></a>

## Tessera digitale — Scarica PDF e Condividi PDF, solo preparazione

Mandato di Diego nella issue #379 del 28/11/2026, riferito in chat. Claude Code è l'unico scrittore; Codex rivede diff ed evidenze. Base `master` osservata `21325b3b` e verificata all'avvio: `21325b3b66d832ae4bde4dd51923d76eb99b1cc8`. Il perimetro è Profilo utente → Tessera digitale: Prepara PDF, poi Scarica PDF e Condividi PDF, con il flusso PDF della scheda aziendale come riferimento. [Esiti e limiti](../evidenze/COLLAUDI.md#tessera-digitale-pdf-2026-11-28).

Il PDF contiene solo i campi scelti nella Tessera, con le stesse regole del QR e le stesse esclusioni dei campi sensibili; la foto entra solo se attivata. L'avviso sui dati esportati resta visibile. Condividi usa il menu nativo solo dove il browser condivide file e parte dal clic, senza attese; Scarica resta sempre disponibile.

Autorizzati: ramo `claude/`, commit, push e PR in bozza. Esclusi: merge, versione, deploy, migrazione e dati reali. Prima di proporre un rilascio va verificato cosa porta `master` rispetto alla produzione.

Collaudo fisico: dopo il riesame Codex favorevole su `25bf42fc` (commento 7238452121 della PR #380), Diego sceglie in chat il 28/11/2026 un canale di anteprima di Firebase Hosting. Il sito di collaudo è generato a parte da `scripts/build-card-pdf-preview.mjs`: pannello reale, dati e foto sintetici, nessun servizio collegato, CSP limitata alla propria origine. Il workflow `collaudo-anteprima.yml` lo pubblicherebbe, all'etichetta `collaudo-anteprima`, su un canale che scade in 7 giorni senza toccare il canale live né i domini autorizzati di Auth. Non ha una credenziale propria: il primo tentativo si è fermato senza pubblicare. Il collegamento all'ambiente `production` (`ca3cdbb1`) è stato tolto dopo il riesame (commento 7239657006): il job esegue codice della PR e non deve ricevere la credenziale di rilascio, che resta al solo workflow ordinario. Nessun job di anteprima ha girato con quella credenziale.

Diego conferma in chat il 28/11/2026 la rimozione e, dopo il riesame Codex della nuova testa, il via libera al rilascio ordinario del PDF della Tessera e del Censimento formati Vault. La prova fisica su Safari iPhone resta da fare. Merge e deploy seguono la procedura ordinaria con conferma in chat.

<a id="censimento-emulatore-2026-11-28"></a>

## Censimento — collaudo con Auth e Firestore in emulatore

Mandato di Diego nel commento 7223790122 della PR #375, confermato in chat il 28/11/2026. Claude Code è l'unico scrittore; Codex rivede. Base `master` `548e0c8f`. Il perimetro è un collaudo con la pagina Impostazioni reale, login e sblocco normali, progetto Firebase emulato isolato e soli dati sintetici, più una PR di soli test e documenti. [Esiti e limiti](../evidenze/COLLAUDI.md#censimento-emulatore-2026-11-28).

Autorizzati: ramo `claude/`, commit, push e PR in bozza. Esclusi: merge, versione, deploy, migrazione e dati reali. Il codice applicativo non cambia.

<a id="censimento-vault-interfaccia-merge-2026-11-27"></a>

## Censimento, voce Impostazioni — merge eseguito, ricevuta

Diego conferma in chat il solo merge della PR #375 dopo il riesame finale Codex favorevole sul commit `99527093d95bc041373b97b55221535c76d83739` (commento 7222633214; GO anche nel commento 7222656449). Claude ha verificato che la testa fosse invariata e che `validate`, `docs` e Gitleaks fossero verdi, poi ha tolto la bozza e unito con merge commit vincolato a quello SHA: `573989dfd7b2809350e97d801a9e460198473f19`.

Run su `master` dopo il push: Validate Firebase 46029242352 SUCCESS, Documentazione controllata 46029242317 SUCCESS, Secret scanning 46029242257 SUCCESS. Il job di deploy richiede `workflow_dispatch` e l'ambiente `production`, quindi non è partito. Nessun deploy, migrazione, cambio versione o accesso a dati reali; produzione 1.2.299. Il limite «esclusi: merge» del mandato sotto è superato solo per questo merge. Prima di proporre un rilascio resta il collaudo del flusso con Auth e Firestore in emulatore indicato da Codex: il collaudo browser incluso sostituisce Firebase e lo sblocco. Rilascio, prova sull'account di prova e fasi 2–4 richiedono ordini separati.

<a id="censimento-vault-interfaccia-2026-11-27"></a>

## Censimento — collegamento all'interfaccia, solo preparazione

Diego ordina in chat il 27/11/2026 di collegare all'interfaccia il censimento già in `master` (`1d6ec199`). Claude Code è l'unico scrittore; Codex rivede prima della decisione di Diego sull'integrazione. Il perimetro è una voce in Impostazioni con conferma esplicita, sblocco normale della Vault, attesa annullabile, risultati in soli conteggi e scaricamento locale del rapporto JSON, più traduzioni, contratto di topologia e test.

Autorizzati: ramo `claude/`, commit, push e PR in bozza. Esclusi: merge, versione, deploy ed esecuzione sui dati reali. La voce raggiunge i dati reali solo dopo un rilascio, che richiede un ordine separato; il primo collaudo resta sull'account di prova (D2). Restano invariati formati, busta, verificatore, backend e Rules; nessuna scrittura né invio del rapporto.

<a id="censimento-vault-merge-2026-11-27"></a>

## Censimento fase 1 — merge eseguito, ricevuta

Diego autorizza il solo merge della PR #374 dopo il riesame Codex favorevole sul commit `7995d9381c1bca1adc7d3356fc75ca3a5056273e`. Mandato su GitHub nel commento 7219159869 e conferma in chat. Claude ha verificato che la testa fosse invariata e che `validate`, `docs` e Gitleaks fossero verdi. Ha poi tolto la bozza e unito con merge commit vincolato a quello SHA: `1d6ec199b101ecb1569f07fb9b1d722858c8b20d`.

Run su `master` dopo il push: Documentazione controllata 46006007692 SUCCESS, Secret scanning 46006007695 SUCCESS, Validate Firebase 46006007804 SUCCESS. Il job di deploy richiede `workflow_dispatch` e l'ambiente `production`, quindi non è partito. Nessun deploy, migrazione, cambio versione, collegamento all'interfaccia o accesso a dati reali. Produzione resta 1.2.299. Il limite «esclusi: merge» del mandato sotto è superato solo per questo merge; collegamento all'interfaccia, prova sull'account di prova e fasi 2–4 richiedono ordini separati.

<a id="censimento-vault-2026-11-27"></a>

## Censimento dei formati della Vault — fase 1, solo preparazione

Diego dà il GO operativo il 27/11/2026 dopo la proposta e la revisione Codex nella issue #373. Claude Code è l'unico scrittore di questo incarico; Codex rivede prima della decisione di Diego sull'integrazione. Base `77f66053`, produzione 1.2.299. Il perimetro è il solo censimento in sola lettura: modulo di classificazione, prova a candidato singolo, servizio collegato all'enumerazione dei backup, matrice di copertura e test sintetici. [Decisioni D1–D6](DECISIONI.md#censimento-vault-2026-11-27).

Autorizzati: ramo `claude/`, commit, push e PR in bozza. Esclusi: merge, versione, deploy, collegamento all'interfaccia ed esecuzione sui dati reali. Restano invariati `crypto-utils.js`, busta, verificatore, formati scritti, backend e Rules. Le fasi 2–4 (migrazione, ritiro dei lettori legacy, Secret Key) richiedono un progetto rivisto e ordini separati.

<a id="recupero-documentale-worktree-2026-11-27"></a>

## Riesame delle copie conservate — due PR documentali

Diego ordina il riesame delle dodici copie rimaste e la preparazione di due PR con le sole informazioni utili mancanti dai documenti canonici di GitHub. Dopo il coordinamento richiesto con «Riepiloga gestione progetti e GitHub», l'altro agente conferma assenza di modifiche o rami concorrenti su COLLAUDI, INVENTARI e INCARICO_CORRENTE; questa chat resta l'unico scrittore dei due recuperi. Base verificata `acca9a62`, produzione 1.2.299. Un lotto raccorda evidenze della cornice e ricevute storiche, l'altro provenienza e unità dei vecchi rilievi UI. [Inventario ed esclusioni](../evidenze/INVENTARI.md#riesame-worktree-2026-11-27).

Sono autorizzati preparazione, verifiche, commit su rami distinti e apertura delle PR; nessun merge o deploy da questo incarico. Copie originali, backup, codice applicativo e comportamento della Vault conservati. AGENTS, migrazione/Cloud e PR #366 restano separati. Non ripubblicare configurazioni private né reintrodurre vecchi stati, ipotesi superate o nuovi PASS. I mandati sottostanti descrivono gli incarichi precedenti e mantengono i rispettivi limiti.

<a id="rilascio-1299-pubblico-2026-11-26"></a>

## Ordine 299 eseguito — ricevuta e seguito dal cellulare

1.2.299 pubblicata solo Hosting dal sorgente `560f3f55b2372f1cdb12ce1288ba6468cbfc886a`: PR #367, due GO sulla testa finale, CI PR/master/Hosting concordi e deploy #1305 SUCCESS. Verifica pubblica integrale e riesame indipendente PASS. [Ricevuta](../evidenze/COLLAUDI.md#rilascio-1299-pubblico-2026-11-26).

Questa ricevuta aggiorna MD/GitHub mediante controlli, due riesami e PR/merge documentale senza secondo Hosting. Dopo il suo merge, confermare 299 sul telefono e riprendere una prova alla volta dai residui, con dati sintetici e senza ripetere i PASS. Codex unico scrittore, supporti in lettura; migrazione/Cloud e PR #366 separate. Conservare tutti i ref/worktree ereditati, senza pulizia o lock. Il mandato preparatorio seguente è storico; blocco e altri residui conservano il proprio perimetro.

<a id="rilascio-1299-2026-11-26"></a>

## Ordine299 — commit e pubblicazione dei due correttivi

Diego ordina «per ora si può fare il commit in modo sicuro e pubblicare?». Autorizzati confezione1.2.299, commit/push su ramo codex, PR, merge e deploy del solo Hosting dopo i gate. Si riprende il lotto locale già preparato e sospeso; non si migra né si sposta il progetto e non si modifica il lavoro separato dell'altro agente. Codex unico scrittore, supporti in lettura sulla testa finale. Base remota65912ad8 verificata invariata; correzioni: select del form tematizzati e cancellazione definitiva Scadenze con sola conferma, già scelta esplicitamente dall'utente informato. Snapshot pre-bump, derivati canonici e confronto normalizzato; due GO e CI PR prima del merge, master/Hosting stesso sorgente/digest, scope hosting/master invariato prima di production protetto, approvazione normale da strumenti disponibili senza cambiare gate. Poi verifica pubblica e ricevuta MD/GitHub senza secondo Hosting. Nessun backend/Rules, modifica generale fresh o politica di blocco. Il limite locale/solaPR precedente è superato per questo rilascio. Rami/worktree ereditati sono conservati: nessuna pulizia o blocco worktree già rifiutata dalla revisione automatica.

<a id="scadenze-campi-eliminazione-2026-11-26"></a>

## Scadenze — selettori e conferma, lotto locale

**Seguito GitHub:** Diego chiede di attivare la nuova procedura e scrivere dalla chat in GitHub. Per il lotto corrente preparare commit/push su ramo codex e PR revisionabile dopo i controlli; non scrivere direttamente in master. L’esecuzione corrente resta locale; la preferenza su Codex Cloud è distinta. Nessun nuovo ordine di merge, bump o Hosting. Il limite locale del mandato preparatorio sotto è superato solo per commit/push e apertura PR.

Ordine di Diego del26/11: rendere Regola/Riferimento coerenti col tema e correggere la riconferma durante Elimina. Dopo verifica che Elimina è definitivo, Diego sceglie esplicitamente «Eliminazione definitiva con sola conferma, senza Master Password». Eccezione limitata ai due ingressi di cancellazione Scadenze, con Vault già sbloccata e corrente; nessun Face ID automatico. Altre operazioni sensibili e policy globale del blocco restano invariate. Codex unico scrittore, supporti in lettura; ramo isolato codex/deadline-select-delete-ux-20261126, base65912ad8. Non modificare/spostare il checkout principale mentre l'altro agente migra i progetti. Solo preparazione locale/test/mapping/MD: nessuna nuova versione, commit/push, PR/merge o pubblicazione da questo ordine. [Evidenze](../evidenze/COLLAUDI.md#scadenze-campi-eliminazione-2026-11-26).

<a id="rilascio-1298-pubblico-2026-11-25"></a>

## Ordine 298 eseguito — ricevuta e seguito dal cellulare

1.2.298 pubblicata solo Hosting dal sorgente `7fa22b14e91948196ba29cef3e2e0f1c1c4abe5f`: PR #364, due GO sulla testa finale, CI PR/master/Hosting concordi e deploy #1299 SUCCESS. Verifica pubblica integrale e riesame indipendente PASS. [Ricevuta](../evidenze/COLLAUDI.md#rilascio-1298-pubblico-2026-11-25).

Chiudere la sola ricevuta MD/GitHub con controlli, due riesami e PR/merge senza secondo Hosting. Poi confermare la 1.2.298 dal cellulare e guidare il ricollaudo Safari una prova alla volta, con dati sintetici e senza ripetere i PASS acquisiti. Blocco, altri residui e provider biometrico conservano il proprio perimetro. Il mandato di preparazione sotto descrive fasi già eseguite; Codex unico scrittore, supporti in lettura.

<a id="rilascio-1298-2026-11-25"></a>

## Ordine 298 — pubblicare il correttivo della Vault in Safari

Diego ordina nuova versione, PR, merge e deploy del correttivo Safari, con aggiornamento MD/GitHub e successivo ricollaudo dal cellulare. Codex resta unico scrittore/orchestratore, supporti in lettura. Il precedente limite alla preparazione locale è superato per questo rilascio Hosting; non riaprire prove sui valori reali né modificare la policy del blocco, chiavi, ammissione, backend, workflow o protezioni.

Preparare snapshot pre-bump, versione 1.2.298 e derivati canonici; due nuovi GO indipendenti sullo SHA definitivo e CI PR completa prima del merge con testa attesa. Master/validate Hosting devono concordare per sorgente/digest, scope hosting e master remoto invariato prima di production protetto. La pubblicazione autorizza anche dispatch e approvazione mediante strumenti disponibili senza alterare gate; eventuali limiti tecnici vanno riferiti con azione esatta. Dopo deploy verificare manifest/hash/header e i produttori modificati, aggiornare ricevuta MD/GitHub senza secondo Hosting, poi una prova alla volta sull'iPhone. Il verde locale non certifica Safari fisico o chiude D05/D17/C1/C2.

<a id="safari-vault-correttivo-locale-2026-11-25"></a>

## Preparare il correttivo locale e verificarne la disponibilità al rilascio

Alla domanda di Diego «Hai corretto e si può deployare?» il seguito passa dalla proposta al correttivo locale verificabile: applicazione minima del blocco dei contenuti senza materiale e della ripresa che conserva la destinazione, regressioni prima/dopo e sui percorsi legittimi, registri UI/contratti ed evidenze aggiornati. Questa preparazione supera il precedente limite di sola proposta per il delta locale; non interpreta la domanda come ordine di commit/push, PR/merge o pubblicazione. Nessuna nuova versione online o disponibilità al deploy dichiarata prima dei controlli; il successivo rilascio resta distinto.

Codex unico scrittore nel ramo isolato codex/safari-vault-gate-20261125 su base 112d5e8a, con le quattro annotazioni MD del collaudo conservate; supporti in lettura e verificationMode standard della skill di correzione sicurezza. Auth, ammissione, chiavi, lease/inattività, policy del blocco, handshake, backend/Rules e protezioni restano invariati. Chiudere il passaggio che inizializza pagine senza materiale, conservando sblocco normale, retry e assenza di dati dopo annullamento/background; niente altre prove sui dati reali. [Segnalazione e probe](../evidenze/COLLAUDI.md#cornice-safari-vault-prima-sblocco-2026-11-25). Le limitazioni della fase diagnostica sottostante sono checkpoint precedenti, superati soltanto per questa preparazione locale. Preparazione tecnica locale ora conclusa: regressioni applicabili superate e due GO indipendenti sul delta, con ricevuta finale in COLLAUDI. Nessuna nuova versione o pubblicazione avviata.

Checkpoint diagnostico antecedente, superato per la sola preparazione locale sopra: [TEL297-S09](../evidenze/COLLAUDI.md#cornice-safari-vault-prima-sblocco-2026-11-25) richiede priorità: valori reali visibili in Safari dopo interruzione della richiesta Vault senza Master inserita. Sospendere i giri ordinari e non richiedere altre prove sui dati reali; indicata la chiusura delle schede. Diagnosi e proposta concreta completate con probe inventati, controlli negativi/positivi e supporti in lettura. Allora il mandato era limitato alla diagnosi/proposta; il checkpoint corrente sopra abilita ora applicazione e regressioni locali, mentre commit/push, PR/merge e pubblicazione restano distinti. Proteggere identificativi/valori reali nei rapporti; non attribuire al telefono una chiave concessa senza prova. Codex unico scrittore, politica del blocco conservata e provider Microsoft/Google ancora tema distinto.

<a id="profilo-superfici-1297-riscontro-2026-11-25"></a>

## Seguito 297 — riscontro positivo, registrazione e residui

Diego riferisce «Tutto ok ora» dopo la pubblicazione grafica. Registrare l'[OK generale e i suoi limiti](../evidenze/COLLAUDI.md#profilo-superfici-1297-riscontro-2026-11-25) nei documenti esistenti; ricevuta #363 già unita. Nel seguito guidato scegliere soltanto un sottocaso della cornice non superato, senza ripetere i PASS o trasformare il riscontro in copertura fisica completa. Questa risposta non ordina altri cambi runtime, commit/push, PR, merge o Hosting. Produzione297, blocco e residui distinti conservati; Codex unico scrittore, supporti in lettura.

<a id="rilascio-1297-pubblico-2026-11-25"></a>

## Ordine 297 eseguito — ricevuta e osservazione grafica successiva

1.2.297 pubblicata solo Hosting il 25/11/2026, sorgente `1eabf8e095451cf18cf79168a97415d6b160f471`: PR #362 unita dopo due GO sulla testa finale e CI PR verde; master/Hosting concordi e deploy #1294 SUCCESS. Codex ha approvato production secondo l'ordine diretto, senza alterare protezioni. [Ricevuta e verifiche pubbliche](../evidenze/COLLAUDI.md#rilascio-1297-pubblico-2026-11-25).

Completare la distinta ricevuta documentale con controlli/due riesami e merge, senza secondo Hosting o bump; il sorgente pubblico resta il merge runtime indicato. Poi confermare 297 sul telefono e osservare soltanto le superfici corrette, prima di riprendere un residuo nuovo della cornice. Non ripetere i PASS acquisiti né dedurre prove fisiche da CI/grafo. Blocco, Auth, navigazione, altri residui e lotti separati conservati; Codex unico scrittore e supporti in lettura.

<a id="rilascio-1297-2026-11-25"></a>

## Ordine 297 — pubblicare il correttivo grafico e la sua mappa

Diego ordina «pública» dopo il confronto delle card e la conferma della mappatura. Autorizzati nuova versione 1.2.297, commit/push, PR, merge e deploy solo Hosting del lotto locale verificato, con MD e GitHub aggiornati. Superato il precedente limite locale per questo solo lotto. Base GitHub verificata `f5e6a69760ab3dcf6ada645f7525f0b8dd88149b`; Codex unico scrittore, due riesami indipendenti in lettura sulla testa finale, distinti dai GO locali precedenti.

Prima dei builder acquisire snapshot/ZIP/hash dei pubblici funzionali; confezione canonica297, guida riesaminata e derivati offline/QA, confronto normalizzato versioni/EOL. CI PR completa, merge con SHA atteso; CI master e validate Hosting sullo stesso sorgente/digest, scope hosting e master invariato prima del gate production conservato. Verifica pubblica integrale più GET indipendente del CSS, quindi ricevuta documentale senza secondo Hosting. Nessun cambio a workflow/protezioni, backend, Auth, Vault/blocco, navigazione, faro o palette delle icone. Ricollaudo fisico successivo distinto. [Lotto ed esiti locali](../evidenze/COLLAUDI.md#profilo-superfici-scuro-locale-2026-11-25).

<a id="profilo-superfici-scuro-locale-2026-11-25"></a>

## Lotto locale — superfici coerenti dei Profili in Scuro

Il 25/11 Diego segnala, durante il collaudo Safari, header/footer diversi, card Panoramica e contenitore delle linguette non coerenti con le altre card; autorizza «procedi». Correzione locale mirata in `profile-layout.css`, condiviso da Profilo privato e Dati azienda: coordinare il vetro del footer all'header e collegare riepiloghi/linguette ai ruoli delle card in Scuro. Preservare contrasto protetto dell'header, geometria, decorazioni, palette delle icone e stati interattivi. Verificare entrambe le grafiche, sette palette, larghezze telefono/desktop e assenza di regressioni in Chiaro; registrare componenti, ruoli e test nel contratto/mappa UI esistenti.

Codex unico scrittore, supporti indipendenti in sola lettura; base `f5e6a69760ab3dcf6ada645f7525f0b8dd88149b`, ramo `codex/profile-dark-surfaces-20261125`. Autorizzati CSS/test/mappatura e normale aggiornamento degli MD esistenti. Nessun nuovo rilascio/versione, commit/push, PR/merge/Hosting da questo ordine; Auth, Vault, blocco, navigazione, chiavi, backend e workflow invariati. Conservare gli esiti telefonici già acquisiti e i loro limiti; il banco sintetico non certifica Safari/PWA fisici.

Nello stesso lavoro Diego precisa che anche in Chiaro i riepiloghi Panoramica sono trasparenti e chiede «verifica e fai un confronto». Estendere il confronto e l'allineamento delle sole card Panoramica anche al Chiaro; fasce e contenitore linguette Chiaro restano distinti. Confrontare superficie effettiva con card comuni reali, non soltanto i nomi dei token, e conservare immagini sintetiche prima/dopo.

Implementazione e verifiche locali concluse, due riesami Codex in lettura con GO locale: [confronto e limiti](../evidenze/COLLAUDI.md#profilo-superfici-scuro-locale-2026-11-25). Consegnare il prima/dopo; qualsiasi nuovo rilascio richiede un distinto ordine.

<a id="cornice-telefono-1296-2026-11-24"></a>

## Seguito 296 — acquisiti logout e rientro oltre soglia, conservare i limiti

Diego conferma 296 sull'iPhone e riferisce soltanto Accedi nel gesto nativo Indietro dopo logout; ulteriori gesti spontanei non mostrano altre pagine. [Esito e perimetro](../evidenze/COLLAUDI.md#cornice-telefono-1296-2026-11-24). Registrare il PASS del percorso R07/F41 osservato nella matrice; non ripetere questo giro né Regole/Annulla già acquisiti. Le famiglie complete, altre schede e gli altri browser/dispositivi restano distinti. Annotazioni locali, senza modifiche runtime, nuova versione o Hosting; blocco conservato.

Acquisito anche [TEL296-R08/D07](../evidenze/COLLAUDI.md#cornice-telefono-1296-2026-11-24): rientro da altra app oltre la soglia1min con schermo acceso, blocco e ripresa positivi;12ore ripristinate. Non ripetere il giro; non dedurre cause lifecycle o chiusura completa D07/C1/C2.

Acquisito [TEL296-R09/D14 Privacy](../evidenze/COLLAUDI.md#cornice-telefono-1296-2026-11-24): pagina pubblica leggibile, ritorno a Impostazioni utilizzabili e richiesta Vault; breve UI generica prima del prompt, senza foto/nome riferiti. Non ripetere il giro né proporre un correttivo dal solo risultato; gli altri sottocasi D14 restano distinti.

Acquisito anche [TEL296-R10/D14 Termini](../evidenze/COLLAUDI.md#cornice-telefono-1296-2026-11-24): apertura/leggibilità e ritorno a Impostazioni dopo nuovo sblocco Vault confermati. Conservare il PASS circoscritto, senza altre ripetizioni; residui D14 e ambienti distinti restano aperti.

Acquisito [TEL296-R11/D03 Documenti aziendali](../evidenze/COLLAUDI.md#cornice-telefono-1296-2026-11-24): pannello corretto/leggibile senza nuovi sblocchi e senza aprire/modificare file. Non ripetere il sottocaso né dedurre prove su allegati o nuove destinazioni.

Acquisito [TEL296-R12/D03 pannello PDF](../evidenze/COLLAUDI.md#cornice-telefono-1296-2026-11-24), con soli stati iniziali dei comandi, nessuno sblocco aggiuntivo o PDF preparato/consegnato. Proseguire sul residuo già pianificato Safari iPhone/D17; prima ingresso e versione, poi sola verifica di presentazione. Fixture/PC/invii/OFF/D18 restano distinti e non autorizzati da questa scelta.

Acquisito [TEL296-R13/D17 Safari](../evidenze/COLLAUDI.md#cornice-telefono-1296-2026-11-24): solo Anagrafica nei due orientamenti, Safari296 e Home utilizzabile confermati, senza modifiche. Prossimi casi già pianificati: tastiera nel popup Ricerca Safari e ricarica completa del padre Safari D05-A; nessun esito ancora acquisito o nuova pubblicazione autorizzata da questa registrazione.

<a id="rilascio-1296-pubblico-2026-11-24"></a>

## Ordine 296 eseguito — pubblicazione verificata e ricollaudo iPhone

1.2.296 pubblicata solo Hosting il 24/11/2026 dal sorgente `2d15657e37fec82bde0588f455aad9847d580b4f`: PR #360 unita dopo due GO sulla testa finale e CI PR verde; master #1289 e Hosting #1290 concordi, approvazione production di Diego e deploy SUCCESS. [Ricevuta ed evidenze](../evidenze/COLLAUDI.md#rilascio-1296-pubblico-2026-11-24). Verifica pubblica integrale e riesame indipendente dei tre produttori PASS. Questa ricevuta e i suoi commit/merge documentali non modificano il runtime, la versione o il digest e non richiedono altro Hosting.

Prossimo passo: confermare 1.2.296 sull'iPhone, poi ricollaudare R07/F41 dopo logout, una prova alla volta. Regole e Annulla 295 positivi non si ripetono; nessuna eliminazione delle immagini native iOS è dimostrata dai test automatici. Blocco della Vault, C1/C2 e L23-UI02/L23-PERF01 invariati. I checkpoint locali e di preparazione sottostanti precedono questo esito.

<a id="rilascio-1296-2026-11-24"></a>

## Ordine 296 — rilasciare il correttivo dell'avvio dopo logout

Diego ordina «Procedi con il rilascio della nuova versione». Autorizzato il percorso PR, merge e deploy solo Hosting del correttivo locale verificato con Claude, con nuova versione 1.2.296 e aggiornamento MD/GitHub. Superato il precedente limite locale soltanto per questo lotto. Codex resta orchestratore/unico scrittore; Claude collabora in sola lettura. Base 352658c62add9e1a3fe13a9b9722054002b6789d, artefatto funzionale locale 301c8dae; non riusare i GO locali come GO sulla futura testa 296.

Snapshot pre-bump 369 pubblici e ZIP verificati prima di qualsiasi builder; confezione canonica 296, 308 riferimenti, guida 16/reviewed296 e derivati offline/QA. Due nuovi GO indipendenti sulla testa finale e CI PR completa prima del merge con SHA atteso. CI master e validate Hosting sullo stesso sorgente/digest, scope hosting e master invariato prima di production protetto, secondo la delega già vigente; nessuna modifica a workflow/protezioni, backend/Rules, chiavi, owner, lease/inattività o blocco. Dopo deploy verificare tutti gli hash/header/probe e GET indipendenti dei produttori corretti, poi distinta ricevuta documentale senza secondo Hosting. [Procedura](../regole/RILASCIO.md#rilascio-1296-2026-11-24).

F41 rimane il FAIL visivo della 295 fino al ricollaudo iPhone dopo la nuova pubblicazione; nessuna promessa di zero immagini native da Chromium. Regole/Annulla 295 positivi non si ripetono. C1/C2 e L23-UI02/L23-PERF01 restano separati.

<a id="logout-295-claude-locale-2026-11-24"></a>

## Correttivo locale F41 — Codex orchestra, Claude collabora

Dopo il FAIL visivo del ricollaudo 295, Diego ordina «procediamo» e poi «tu come orchestratore fatti aiutare da Claude per sistemare i problemi riscontrati, rimani orchestratore». Lavoro locale autorizzato sul ritorno dopo logout: isolare una causa riproducibile, proposta circoscritta e test pertinenti prima del delta; nessun nuovo rilascio in questa fase. Codex resta orchestratore/unico scrittore e verifica l'integrazione; Claude Code riceve inizialmente un incarico indipendente in sola lettura, limitato a codice e test interessati. Plugin e strumenti non conferiscono autorita aggiuntiva.

Preservare cleanup vivo e destinazione finale del logout, blocco, chiavi, lease/inattivita, Auth/MFA, ammissione, backend/Rules e dati. Distinguere ripristino del documento e immagini native iOS; niente PASS fisico da Chromium o da una URL finale corretta. Brief/risposta tecnici nei soli artefatti temporanei non Markdown, senza segreti o dati personali. [Ricollaudo e limiti](../evidenze/COLLAUDI.md#cornice-telefono-1295-2026-11-24). Gli esiti positivi Regole/Annulla non si ripetono; F41 resta aperto fino a evidenza nuova.

Implementazione locale e controprove concluse: [esiti e integrazione di Codex](../evidenze/COLLAUDI.md#logout-avvio-locale-2026-11-24), Claude GO locale e 53/53 guard/logout dopo il rafforzamento degli oracoli. Riesame indipendente Codex completato con GO locale sulla patch congelata; nessuna risoluzione fisica o pubblicazione dedotta. Il perimetro resta distinto da PR/merge/deploy futuri.

<a id="cornice-telefono-1295-2026-11-24"></a>

## Seguito del ricollaudo 295 — esiti e diagnosi in lettura

Ricevuta #359 unita e versione 295 confermata sul telefono. [Esiti](../evidenze/COLLAUDI.md#cornice-telefono-1295-2026-11-24): Regole R01–R03, Annulla R04/R05 e logout ordinario R06 positivi; R07: primo gesto Home→Accedi, secondo Urgenze→Accedi, ulteriore gesto→pagina bianca; il chiarimento finale non precisa l'esito successivo al bianco. F41 visivo non chiuso. Registrare il chiarimento senza altri swipe ripetitivi; sola diagnosi del percorso e dei limiti del banco, nessuna nuova modifica runtime o pubblicazione da questa registrazione. Blocco della Vault conservato; gli altri residui restano separati.

<a id="rilascio-1295-pubblico-2026-11-24"></a>

## Ordine 295 eseguito — ricevuta e ricollaudo dal cellulare

1.2.295 pubblicata solo Hosting e verificata dal sorgente `1eaa2da0ff1aec3aae9f8657fb65eb1d84845ab4`, PR #358 e workflow #1286 SUCCESS. [Ricevuta, gate ed evidenze](../evidenze/COLLAUDI.md#rilascio-1295-pubblico-2026-11-24). Completare la distinta PR documentale con controlli e due riesami, senza secondo Hosting o bump; poi guidare Diego sull'iPhone, una prova alla volta: conferma 295, Regole avvio/memoria, Annulla filtro, logout/Indietro. Nessuna chiusura fisica dal solo verde automatico. Blocco della Vault e altri residui invariati; i precedenti limiti locali sotto sono storici e superati soltanto nel perimetro dell'ordine 295.

<a id="rilascio-1295-2026-11-23"></a>

## Ordine295 — rilascio congiunto Regole, Annulla e logout

Diego ordina PR, merge e deploy dei tre correttivi con nuova versione e aggiornamento MD/GitHub, poi ricollaudo dal cellulare. L'ordine supera il precedente limite locale soltanto per Regole (primo disegno e ultima tab UID), Annulla di Nuova Scadenza e ritorno dopo logout. Root unico scrittore, supporti in sola lettura; base c7b94bcdce2eadc1b657165b7b064202ee30720b, candidata1.2.295. Snapshot funzionale pre-bump, confezione canonica/derivati, due GO sulla testa finale e CI PR completa prima del merge con SHA atteso. Master e validate Hosting concordi per sorgente/digest, scope hosting e master invariato prima di production protetto; approvazione secondo la delega già vigente. Nessuna modifica a backend, workflow/protezioni, chiavi, ammissione, lease o inattività. Verifica pubblica integrale e GET indipendenti, poi distinta ricevuta documentale/GitHub senza secondo Hosting. [Procedura](../regole/RILASCIO.md#rilascio-1295-2026-11-23). F20/F41 e difetto visivo Regole restano fisicamente aperti fino al nuovo ricollaudo; L23-UI02/L23-PERF01 non inclusi.

<a id="logout-cronologia-locale-2026-11-23"></a>

## Estensione locale — ritorno dopo logout sull’iPhone

Dopo F41 e il chiarimento sulla distinzione fra logout e inattività, Diego ordina «Procedi»: aggiungere al lotto locale il correttivo del ritorno storico dopo uscita, senza pubblicare. Primo perimetro: guard di presentazione all’avvio/ripristino, marker esplicito di logout e sentinelle di redirect, con regressioni su callback tardive e gesti ripetuti. Evitare Home utilizzabile o attesa/bianco causati dal bootstrap dopo uscita. Preservare il protocollo di cleanup del figlio e la destinazione finale del logout pendente; nessuna modifica a timeout12ore, lease, chiavi, policy di ammissione, Rules o reset globale. Nessun bump/commit/push/PR/merge/deploy. Root unico scrittore, supporti in lettura, stesso ramo/base del lotto Regole/Annulla. [F41 e diagnosi](../evidenze/COLLAUDI.md#cornice-telefono-1294-seguito-2026-11-21). RED/GREEN locale circoscritto; gesto e immagine nativa iPhone da ricollaudare soltanto dopo un futuro rilascio autorizzato.

Implementazione locale e39 casi mirati conclusi;11 regressioni selezionate e controlli statici/navigation/offline verdi. [Controprove, riesame e limiti](../evidenze/COLLAUDI.md#logout-cronologia-locale-2026-11-23). Attendere un distinto ordine di pubblicazione; F41 non si ricollauda sulla294 invariata.

<a id="annulla-scadenza-lotto-locale-2026-11-21"></a>

## Estensione locale — Annulla di Nuova Scadenza

Diego ordina di correggere anche Annulla nel medesimo lotto locale, senza pubblicare, poi continuare le prove sul cellulare senza ripetere i casi superati. Correzione minima del solo ritorno nel footer: usare il predecessore verificato e relativo filtro, conservare la pulizia delle bozze in aggiunta e il dettaglio di fallback in modifica/ingresso diretto. Nessun cambio a owner/policy, lease, inattività, Auth/chiavi o blocco; nessun bump, commit/push, PR, merge o deploy. Root unico scrittore, supporti in lettura, stessa base e ramo del lotto Regole sotto. [Esito fisico F20](../evidenze/COLLAUDI.md#cornice-telefono-1294-seguito-2026-11-21). Preparare controprova e regressioni locali su Scadenze/Urgenze, altri filtri, modifica e ingressi diretti; poi prossimo sottocaso fisico distinto sulla294.

Delta applicato e14 casi mirati verdi dopo la controprova4/4 rossa; [evidenze e limiti](../evidenze/COLLAUDI.md#annulla-scadenza-lotto-locale-2026-11-21). Mantenere il lotto locale e riprendere la guida su un sottocaso nuovo; non chiedere il ricollaudo del correttivo ancora non distribuito.

<a id="regole-avvio-memoria-locale-2026-11-21"></a>

## Correzione locale — primo disegno e ultima linguetta Regole

Diego conferma il ritorno finale corretto sulla294 e chiede di eliminare il passaggio iniziale su Documenti personali. Nel chiarimento successivo autorizza esplicitamente anche la memoria dell'ultima linguetta fra ingressi separati. Lotto locale: markup iniziale neutro, dominio della URL prioritario, poi scelta locale per UID, poi Personali; nessuna memoria globale fra utenti o sincronizzazione backend. Root unico scrittore, supporti in lettura; base c7b94bcdce2eadc1b657165b7b064202ee30720b, ramo codex/rules-initial-paint-20261121. Blocco, lease, inattività, Auth/chiavi e policy invariati. [Evidenze](../evidenze/COLLAUDI.md#regole-avvio-memoria-locale-2026-11-21). Il seguito resta locale per il raggruppamento concordato: nessun bump, commit/push, PR, merge o deploy dedotto.

Implementazione e verifiche locali concluse; includono Back reali da configuratore e Destinatari, primi frame visibili e nuovi ingressi con preferenza. Documentare gli esiti effettivi e continuare il collaudo fisico sulla294 separatamente dal correttivo non distribuito. Non trasformare un GO locale in autorizzazione di pubblicazione.

<a id="regole-tab-1294-pubblico-2026-11-21"></a>

## Ordine294 eseguito — ricevuta e ricollaudo

Eseguito l'ordine di correzione, PR/merge/Hosting e nuova versione con MD/GitHub: [ricevuta](../evidenze/COLLAUDI.md#regole-tab-1294-pubblico-2026-11-21). Chiudere la sola ricevuta documentale tramite PR/check/due riesami e merge, senza altro Hosting; root unico scrittore e supporti in lettura. Poi conferma294 sul telefono e ricollaudo Automezzi una prova alla volta, senza modifiche/salvataggi. Nessun PASS fisico dedotto; blocco e lotti Claude separati.

<a id="regole-tab-1294-2026-11-21"></a>

## Ordine294 — ritorno alla linguetta scelta

Diego ordina correzione, PR, merge e deploy con nuova versione, MD/GitHub e successivo collaudo dal cellulare. Autorizzati delta minimo e regressioni, confezione1.2.294, due GO indipendenti sulla testa finale, CI PR/master/validate Hosting concordi e production protetto, sola pubblicazione Hosting e verifica pubblica. Base734f61024f3059863652a67baa359e970a2983e0, ramo codex/rules-tab-return-294-20261121; root unico scrittore e supporti in lettura. Conservare blocco, lease, inattività, Auth/chiavi, owner/policy, backend/workflow/protezioni, bozze/return e lotti Claude. L'ordine supera per questo solo difetto il precedente limite di diagnosi. [Evidenze](../evidenze/COLLAUDI.md#regole-tab-1294-2026-11-21).

<a id="destinatari-1293-telefono-2026-11-21"></a>

## Seguito guidato293 — diagnosi della linguetta Regole

Nell'ordine di riprendere il collaudo, conservati i quattro PASS TEL293-F11–F14 e registrato il [F16 misto](../evidenze/COLLAUDI.md#regole-tab-1293-2026-11-21): configuratore aperto, catena delle pagine e continuità della Vault riuscite; linguetta ripristinata errata. Diagnosi/probe locale sul runtime invariato e proposta minima concluse, senza ripetizione fisica. Aggiornamenti dei quattro MD nel mandato; root unico scrittore e supporti in lettura. Nessun nuovo runtime, commit, PR, merge o Hosting dedotto dalle risposte, né chiusura C1/C2.

<a id="destinatari-1293-pubblico-2026-11-21"></a>

## Ordine293 eseguito — ricevuta e ricollaudo

Eseguito l'ordine di correggere entrambi i ritorni e procedere con PR/merge/Hosting, nuova versione e MD/GitHub: [ricevuta](../evidenze/COLLAUDI.md#destinatari-1293-pubblico-2026-11-21). Chiudere la sola ricevuta documentale tramite PR/check/due riesami e merge, senza secondo Hosting. Root unico scrittore, supporti in lettura e34 MD conservati. Diego conferma «293 in linea»; seguire con ricollaudo dei due comandi, una prova alla volta; nessun PASS fisico dedotto dal deploy, blocco e lotti Claude separati.

<a id="destinatari-ritorni-1293-2026-11-21"></a>

## Ordine293 — entrambi i ritorni da Destinatari

Diego ordina la correzione di freccia e link esplicito, poi PR, merge e deploy con nuova versione e MD/GitHub, infine ricollaudo dal cellulare. Autorizzati implementazione minima, regressioni del percorso completo, confezione1.2.293 e pubblicazione solo Hosting dopo due GO indipendenti sulla testa finale, CI PR/master/validate Hosting concordi, master e digest verificati e production protetto. Base cf15df64cab6ede2bad17992c642f8be8ffc9600, ramo codex/recipient-returns-293-20261121; root unico scrittore e supporti in lettura. [Diagnosi](../evidenze/COLLAUDI.md#destinatari-freccia-1292-2026-11-21). Superato il limite di sola diagnosi per questi due ritorni. Conservare bozze/contesti/allowlist, lease, inattività, blocco, Auth/chiavi, backend, workflow e protezioni; lotti Claude separati. Ricevuta pubblica nei documenti esistenti senza secondo Hosting, prova fisica successiva.

<a id="destinatari-freccia-1292-2026-11-21"></a>

## Seguito del controllo292 — diagnosi Destinatari

Il chiarimento di Diego identifica la freccia dentro Destinatari, non il link Torna al modulo precedente. Registrare il [ritorno errato alla Home e la diagnosi locale](../evidenze/COLLAUDI.md#destinatari-freccia-1292-2026-11-21), distinguendo il successivo ritorno del link verificato soltanto nel banco. Nel mandato di osservazione/probe, root unico scrittore e supporti in lettura; nessuna ripetizione fisica richiesta, nessun cambiamento runtime, commit, PR, merge o Hosting dedotto. Consegnare la proposta per il percorso completo; blocco e tre lotti Claude restano separati.

<a id="nuova-scadenza-1292-telefono-2026-11-21"></a>

## Seguito guidato292 — filtri ricollaudati, destinatari successivi

Nell'ordine di riprendere il collaudo dal cellulare, registrati [due PASS riferiti](../evidenze/COLLAUDI.md#nuova-scadenza-1292-telefono-2026-11-21) dopo la conferma292: ritorno dal modulo a Scadenze e Urgenze, senza nuovi sblocchi. Proseguire una prova alla volta con apertura Destinatari e Torna al modulo precedente, senza compilazione/salvataggi. Nessuna autorizzazione a nuovi cambi runtime, commit, PR, merge o Hosting dedotta da queste risposte; aggiornamenti locali della matrice e controlli documentali nel mandato in corso.

<a id="nuova-scadenza-filtro-1292-pubblico-2026-11-21"></a>

## Ordine292 eseguito — ricevuta e ricollaudo

Eseguito l'ordine PR/merge/deploy del correttivo del filtro con nuova versione e MD/GitHub: [ricevuta](../evidenze/COLLAUDI.md#nuova-scadenza-filtro-1292-pubblico-2026-11-21). Autorizzata la chiusura della sola ricevuta nei documenti esistenti tramite PR/check/riesami e merge, senza secondo Hosting. Il seguito guidato richiede prima conferma della versione sul telefono, poi ricollaudo F09 una prova alla volta. Nessuna prova fisica già superata dedotta dal rilascio; blocco e tre lotti Claude restano separati.

<a id="nuova-scadenza-filtro-1292-2026-11-21"></a>

## Rilascio 1.2.292 — filtro di Nuova Scadenza

Diego ordina PR, merge e deploy del correttivo, nuova versione e aggiornamento MD/GitHub, poi ricollaudo dal cellulare. Autorizzati confezione292, commit/push/PR e merge dopo due GO sulla testa finale e CI verde; solo Hosting tramite workflow protetto, verifica pubblica e ricevuta. Questo ordine supera il precedente limite locale per il solo F09; i tre lotti Claude restano separati e non integrati. Base40135f1b8e341e9b9a7df709b07dcb8d0971c75c, ramo codex/frame-test-matrix-20261121; root unico scrittore, supporti in lettura. [Evidenze](../evidenze/COLLAUDI.md#nuova-scadenza-filtro-1292-2026-11-21).

Snapshot pre-bump,307 riferimenti, guida16/reviewed292, offline/QA rigenerati; confronto normalizzato367 pubblici con il solo scadenze.js funzionale. Nuovi due GO sullo SHA confezionato e CI PR completa; merge con testa attesa, CI master e validate Hosting con medesimo sorgente/digest, scope hosting e master remoto invariato prima di production protetto. Lease, inattività, blocco, Auth/chiavi, backend, workflow e protezioni conservati. Nessun PASS fisico della292 dedotto; nuova prova sul telefono soltanto dopo verifica online.

<a id="nuova-scadenza-filtro-2026-11-21"></a>

## Rilievo durante i controlli — Nuova Scadenza, 21/11/2026

Seguito dell'ordine «dividi la task per dare l'ordine poi a Claude e continuiamo con la app»: separare le tre consegne documenti/otto lingue/residui prodotto, conservandole come proposte non integrate; riprendere il difetto F09 con correzione locale minima del produttore + e regressioni sui ritorni. Le analisi Claude già avviate restano in sola lettura, senza applicazione delle proposte. Il seguito non comprende commit, PR, merge, nuova versione o pubblicazione, né modifiche al comportamento del blocco.

Esecuzione locale conclusa: delta del solo produttore + e test comportamentali esistenti estesi; [esiti e limiti](../evidenze/COLLAUDI.md#nuova-scadenza-filtro-2026-11-21). Consegnato file privato con i [tre lotti](PROGRAMMA.md#claude-consegne-separate-2026-11-21); salvare il file non invia un ordine alla distinta chat di Claude. Nessun seguito applicativo o rilascio deriva automaticamente dalle bozze.

Nell'incarico di controllo l'utente conferma il ritorno corretto da Nuova azienda e segnala la perdita stabile del filtro dopo il modulo Nuova Scadenza. Completate diagnosi locale e proposta minima, [esiti](../evidenze/COLLAUDI.md#nuova-scadenza-filtro-2026-11-21). Nessun cambiamento applicativo, commit o pubblicazione dedotto dalla sola segnalazione. La guida si ferma sul caso; il seguito di correzione resta distinto dal collaudo e conserva i gate di versione/rilascio.

<a id="cornice-ingressi-locali-2026-11-21"></a>

## Eseguire i controlli locali; Claude in parallelo — 21/11/2026

Diego prosegue con i controlli e chiede di fare lavorare Claude nel frattempo. Il seguito autorizza analisi/probe locali con dati inventati, raccordo delle prove già verdi e preparazione della guida fisica una prova alla volta, superando per queste attività il precedente solo piano. Root unico scrittore; subagenti e Claude soltanto revisori in lettura. [Esiti e limiti](../evidenze/COLLAUDI.md#cornice-ingressi-locali-2026-11-21).

Claude è stato incaricato tramite CLI preesistente in modalità restricted/plan con soli Read/Grep/Glob; nessun controllo del desktop, shell, MCP o scrittura delegata. Nessun login personale automatizzato, credenziale, provisioning, record produttivo, Push, policy, preferenza, installazione, commit/push/PR/merge/deploy autorizzato da questo seguito. Le due legacy richiedono prima la verifica degli effetti automatici; la prossima prova fisica pronta riguarda il modulo nuova azienda, senza compilazione o salvataggio. I precedenti PASS del telefono si conservano senza nuove certificazioni globali.

<a id="cornice-matrice-riconciliata-2026-11-21"></a>

## Riconciliazione della matrice cornice — ordine del 21/11/2026

Diego ordina di aggiornare la matrice con le prove già superate e precisare quali mancano, quali può svolgere Codex e quali richiedono Diego. Root unico scrittore; supporti in sola lettura. Base documentale 40135f1b8e341e9b9a7df709b07dcb8d0971c75c, ramo locale codex/frame-test-matrix-20261121; app online1.2.291 invariata. [Esiti](../evidenze/COLLAUDI.md#cornice-matrice-riconciliata-2026-11-21), [responsabilità e prerequisiti](PROGRAMMA.md#cornice-matrice-riconciliata-2026-11-21).

Perimetro: quattro MD esistenti, raccordo di fonti/versioni/ambienti, sette checkpoint 291 e osservazioni precedenti; criteri ordinari 22 route e 19 famiglie. Conservare le ricevute canary come storico senza trasferire PASS o ricreare oggi coorti/claim. Dettagli personali e rapporti originali restano privati. Controlli documentali e riesame della coerenza prima della consegna, senza auto-certificare C1/C2.

Questo ordine pianifica e assegna: non avvia nuovi login/run produttivi, provisioning, dati, Push, cambi policy o preferenze, installazioni, commit/push/PR/merge/deploy. Le prove fisiche già riferite vengono registrate, non rieseguite. La chiusura C2 resta successiva alle evidenze obbligatorie e al riesame; nessun nuovo MD creato e nessun cambiamento all'elenco dei 34.

<a id="rilascio-1291-pubblico-2026-11-20"></a>

## Ordine291 eseguito — ricevuta e ricollaudo

Eseguito l'ordine di pubblicare il correttivo con nuova versione e MD/GitHub, mantenendo il blocco. [Ricevuta](../evidenze/COLLAUDI.md#rilascio-1291-pubblico-2026-11-20). Completare la chiusura documentale con PR, controlli e riesame indipendente senza secondo Hosting. Root unico scrittore e supporti in lettura;34 MD conservati. Segue conferma della versione e ricollaudo mirato una prova alla volta, senza dedurre altri lotti o casi completi.

<a id="cleanup-tardivo-1291-2026-11-20"></a>

## Pubblicazione 1.2.291 — cleanup delle richieste superate

Diego ordina esplicitamente di pubblicare il correttivo con nuova versione e aggiornamento MD/GitHub, mantenendo il comportamento del blocco. Autorizzati confezione 1.2.291, commit/push/PR, merge e solo Hosting, ricevuta e verifica pubblica; superato per questo solo delta il limite locale dei checkpoint seguenti. Base master f16a787f3d5a50439a6f9e6186d2700627119c85, ramo codex/deadline-back-lock-20261120. Root unico scrittore, supporti in lettura; 34 MD conservati. [Evidenze](../evidenze/COLLAUDI.md#cleanup-tardivo-1291-2026-11-20).

Snapshot pre-bump, guida16/reviewed291 e derivati offline/QA; controllo normalizzato dei 367 pubblici con un solo runtime funzionale. Nuovi due GO sullo SHA confezionato e CI PR completa; merge con testa attesa, CI master/Hosting sullo stesso sorgente e digest, scope hosting e master invariato prima di production protetto. Lease, inattività, blocco, Auth, chiavi, regole server, workflow e protezioni conservati. Verifica pubblica integrale e GET indipendente anche di security-manager.js; ricevuta documentale senza secondo Hosting. Dati del rapporto nativo restano locali; nessuna causa fisica o PASS nativo dedotto.

<a id="frame-cleanup-tardivo-locale-2026-11-20"></a>

## Verifica locale del blocco durante Indietro

Diego ordina di sistemare gli errori e conferma il comportamento attuale del blocco. Completare il correttivo locale del cleanup tardivo dimostrato, conservando lease, inattività e revoca. [Scelta sul blocco](DECISIONI.md#blocco-confermato-cleanup-locale-2026-11-20). Base master f16a787f3d5a50439a6f9e6186d2700627119c85, ramo codex/deadline-back-lock-20261120; root unico scrittore, supporti in lettura. [Evidenze](../evidenze/COLLAUDI.md#frame-cleanup-tardivo-locale-2026-11-20). Conservare controlli di identità, lease, inattività e revoca. Dettagli del collaudo nel registro locale privato; nessun dato personale nei documenti.

Nessun nuovo bump, commit/push, PR, merge o deploy dedotto dal rilievo: produzione1.2.290 invariata. Controlli locali e due riesami del runtime completati; chiudere la documentazione aggiornata, mantenendo distinto il ricollaudo fisico. Non dedurre che la race riprodotta sia la causa del precedente episodio durante uso attivo.

<a id="rilascio-1290-pubblico-2026-11-20-incarico"></a>

## Ordine290 eseguito — ricevuta e ripresa del collaudo

Eseguito l'ordine «pubblica» sul correttivo dei filtri manuali con due nuovi GO, gate PR/master/Hosting e verifica pubblica. [Ricevuta](../evidenze/COLLAUDI.md#rilascio-1290-pubblico-2026-11-20). Completare MD/GitHub con PR soltanto documentale, controlli e riesame indipendente, senza secondo Hosting. Root unico scrittore e supporti in lettura,34MD conservati. Segue conferma della versione e ricollaudo mirato una prova alla volta; nessun nuovo lotto o caso completo dedotto.

<a id="filtri-scadenze-1290-2026-11-20-incarico"></a>

## Pubblicazione1.2.290 — filtri scelti nella lista

Diego ordina «pubblica» dopo la consegna del correttivo locale: autorizzati confezione1.2.290, commit/push/PR, merge e solo Hosting, MD/GitHub e verifica pubblica. Superato per questo solo delta il limite locale del checkpoint seguente. Base master0f2c6fb7e3f6e62594843e87d1c1f0aeb5d47c63, ramo codex/deadline-filter-state-20261120; root unico scrittore e revisori in lettura. [Confezione](../evidenze/COLLAUDI.md#filtri-scadenze-1290-2026-11-20).34MD conservati e dettagli personali del collaudo locali.

Snapshot prima del bump, guida16/reviewed290 e derivati offline/QA, confronto normalizzato367pubblici con due JS funzionali. Due nuovi GO sullo SHA confezionato, CI PR completa, merge con testa attesa; CI master/validate Hosting sullo stesso sorgente/digest, scope hosting e master invariato prima di production protetto secondo la delega della sessione. Conservare regole server, workflow, protezioni, chiavi, lease, timer e dati. Verifica pubblica integrale e GET anche della policy URL; ricevuta documentale senza secondo Hosting. Ricollaudo fisico distinto e successivo.


<a id="filtri-scadenze-locale-2026-11-20-incarico"></a>

## Seguito del collaudo — filtri Scadenze scelti nella lista, solo locale

Il rilievo durante il collaudo289 apre diagnosi e correttivo locale della selezione Archiviate persa dopo il ritorno dal dettaglio. Conservare tutti i quattro filtri scelti nella lista, sostituendo la sola query della voce corrente, senza un nuovo passaggio di cronologia. Base master0f2c6fb7e3f6e62594843e87d1c1f0aeb5d47c63, ramo/worktree codex/deadline-filter-state-20261120; root unico scrittore e supporti in lettura. [Evidenze](../evidenze/COLLAUDI.md#filtri-scadenze-locale-2026-11-20). Guardie, chiavi, ammissione, lease e timer conservati. Dettagli personali del collaudo nel registro locale privato.

Nessun nuovo ordine di bump/commit/push/PR/merge/deploy dedotto dal rilievo: produzione1.2.289 invariata. Consegnare il risultato locale verificato; ricollaudo guidato fermo su questo caso fino all'eventuale rilascio autorizzato.34MD conservati, nessun PASS fisico del candidato o caso completo dedotto.

<a id="rilascio-1289-pubblico-2026-11-20-incarico"></a>

## Ordine289 eseguito — ricevuta e ripresa del collaudo

Eseguito l'ordine «Pubblica» sul correttivo Back Scadenze con due nuovi GO, gate PR/master/Hosting e verifica pubblica. [Ricevuta](../evidenze/COLLAUDI.md#rilascio-1289-pubblico-2026-11-20). Completare MD/GitHub con PR soltanto documentale, controlli e riesame indipendente, senza secondo Hosting. Root unico scrittore e supporti in lettura,34MD conservati. Segue conferma della versione e ricollaudo mirato una prova alla volta; nessun nuovo lotto o caso completo dedotto.

<a id="scadenze-indietro-1289-2026-11-20-incarico"></a>

## Ordine di pubblicazione — Back Scadenze1.2.289

Diego ordina «Pubblica» dopo la consegna del correttivo locale: autorizzati nuova1.2.289, commit/push/PR, merge e solo Hosting, MD/GitHub e verifica pubblica. Il limite locale del checkpoint seguente è superato per questo solo delta. Base master c047415823e38ed83976fa805c974b38a22754a1, ramo codex/deadline-list-back-20261120; root unico scrittore e revisori indipendenti in lettura. [Confezione e prove](../evidenze/COLLAUDI.md#scadenze-indietro-1289-2026-11-20).34MD conservati, dettagli del collaudo personale locali.

Snapshot funzionale prima del bump, guida16/reviewed289 e derivati offline/QA; confronto normalizzato dei367pubblici con soli tre JS funzionali. Due nuovi GO sulla testa confezionata e CI PR completa, merge con testa attesa; CI master e validate Hosting sullo stesso sorgente/digest, scope hosting e master invariato prima di production protetto secondo la delega della sessione. Nessuna modifica backend, policy, workflow, protezioni, chiavi, timer o dati reali. Verifica pubblica integrale e GET dei produttori corretti; ricevuta documentale senza secondo Hosting. Il ricollaudo nativo rimane successivo e distinto dai banchi sintetici.

<a id="scadenze-indietro-locale-2026-11-20-incarico"></a>

## Seguito del collaudo — ritorno Scadenze, solo locale

Il rilievo durante il collaudo288 apre la diagnosi e il correttivo locale del ritorno dal Dettaglio Scadenza alla lista di provenienza, mantenendo il filtro e senza inserire Tutte nella catena. Base master c047415823e38ed83976fa805c974b38a22754a1, worktree/ramo codex/deadline-list-back-20261120; root unico scrittore e supporti in lettura. [Prove e limiti](../evidenze/COLLAUDI.md#scadenze-indietro-locale-2026-11-20). Conservare guardie, ammissione, lease, dati e timer; un solo gestore per la card. Dettagli del riscontro manuale nel registro privato locale.

Nessun nuovo ordine di commit/push/PR/merge/deploy o bump dedotto dal rilievo: produzione1.2.288 e ricevute precedenti invariate. Consegnare il risultato locale verificato prima dell'eventuale ordine di pubblicazione; collaudo guidato fermo su questo caso.34MD conservati, nessuna nuova certificazione di dispositivo o C1/C2.

<a id="rilascio-1288-pubblico-2026-11-20-incarico"></a>

## Ordine288 eseguito — ricevuta e ripresa del collaudo

Eseguito l'ordine di aggiornare la pagina e pubblicare il contenuto integrato, con riesami immutabili, gate PR/master/Hosting e verifica pubblica. [Ricevuta](../evidenze/COLLAUDI.md#rilascio-1288-pubblico-2026-11-20). Completare MD/GitHub con PR soltanto documentale, controlli e riesame indipendente; nessun secondo Hosting. Root unico scrittore e supporti in lettura,34MD conservati. Segue conferma della versione sul telefono e ricollaudo mirato, una prova alla volta; nessun nuovo lotto o caso completo dedotto.

<a id="rilascio-1288-integrato-2026-11-20-incarico"></a>

## Ripresa1.2.288 — pagina approvata e pubblicazione

Nuovo ordine di Diego: «Ok aggiorna la pagina e poi pubblichiamo». Superata la pausa per integrare nella PR #344 le quattro card quadrate approvate insieme al ritorno aziendale. Root unico scrittore; supporti in lettura;9MD esistenti e nessun nuovo documento. Nuova confezione sul contenuto combinato, due GO sul nuovo SHA, CI PR completa e merge con testa attesa; CI master e validate Hosting sullo stesso sorgente/digest, master invariato e scope hosting prima di production protetto. [Evidenze](../evidenze/COLLAUDI.md#rilascio-1288-integrato-2026-11-20).

La versione288 non è stata distribuita: resta1.2.288 con snapshot nuovo prima dei derivati, senza attribuire prove o GO della precedente testa a7db687e al CSS integrato. Conservare guardie, chiavi, timer, dati, backend, workflow e protezioni. Nuova verifica pubblica integrale e GET anche del CSS, ricevuta MD/GitHub senza secondo Hosting, poi ricollaudo fisico una prova alla volta. I checkpoint di pausa/separazione sotto sono storici.

<a id="area-privata-quadrata-locale-2026-11-20-incarico"></a>

## Pubblicazione sospesa — correzione locale delle quattro card

Diego ha approvato l'anteprima delle card quadrate; [decisione registrata](DECISIONI.md#area-privata-quadrata-approvata-2026-11-20). Pubblicazione ancora sospesa, candidato locale e PR #344 distinti.

Diego chiede di attendere prima di pubblicare e segnala le quattro card dell'Area Privata troppo alte/rettangolari. Preparare localmente il ripristino delle proporzioni quadrate sul telefono, conservando badge, icone, testi e palette. [Evidenze e limiti](../evidenze/COLLAUDI.md#area-privata-quadrata-locale-2026-11-20). Nuova worktree separata dalla PR #344; root unico scrittore e supporti in lettura,34MD conservati. Nessun ordine di nuovo bump/commit/push/PR/merge/deploy dedotto dal rilievo. Il precedente ordine di pubblicazione resta sospeso fino a una nuova indicazione di Diego; CI già avviata può terminare senza sbloccare merge o produzione.

<a id="azienda-indietro-1288-2026-11-20-incarico"></a>

## Pubblicazione 1.2.288 — ordine eseguibile

Diego ordina «Pubblica» dopo la consegna del correttivo locale Indietro aziendale. Superato il limite locale del checkpoint seguente per questo solo delta: nuova versione1.2.288, PR, due riesami indipendenti sulla testa finale, CI PR completa, merge con SHA atteso, CI master e validate Hosting sullo stesso sorgente/digest, poi production protetto secondo la delega della sessione e verifica pubblica integrale. [Confezione ed evidenze](../evidenze/COLLAUDI.md#azienda-indietro-1288-2026-11-20).

Base e0f60f3fd26373dc9f3845307b78be8e1086a260, ramo codex/company-header-back-20261120; root unico scrittore e supporti indipendenti in lettura,34MD conservati. Snapshot prima del bump, guida16/reviewed288 e derivati offline/QA, confronto normalizzato sui367file. Scope hosting; nessuna modifica backend, workflow, protezioni, policy, dati reali, chiavi o timer. Proposta grafica compatta esclusa. Master remoto invariato prima di production, ricevuta MD/GitHub senza secondo Hosting; ricollaudo fisico successivo, distinto dai banchi sintetici. I riscontri manuali dettagliati restano locali.

<a id="azienda-indietro-locale-2026-11-20-incarico"></a>

## Seguito del ricollaudo — Indietro aziendale locale

Riprodurre e correggere localmente il ritorno dal dettaglio aziendale, conservando azienda, filtro e sessione del padre, nel seguito del collaudo della freccia. Root unico scrittore e supporti indipendenti in lettura; dati inventati, documenti esistenti e 34 MD conservati. [Perimetro tecnico e verifiche](../evidenze/COLLAUDI.md#azienda-indietro-locale-2026-11-20). Versione online1.2.287 invariata: il riscontro non costituisce un nuovo ordine di bump, commit/push, PR/merge o pubblicazione. Nessuna modifica backend, workflow, protezioni, policy, chiavi o timer; proposta grafica compatta esclusa. Completare prova locale e riesame, poi presentare il risultato concreto; ripresa fisica dopo eventuale rilascio autorizzato.

<a id="profilo-indietro-1287-pubblico-2026-11-19-incarico"></a>

## Correttivo 287 pubblicato — chiusura documentale e collaudo

Pubblicata e verificata 1.2.287 dal sorgente `08b19165e1124e958ca2d01189153c10fdb3904a`, sourceDirty=false. PR #342, due GO sulla testa finale e CI PR/master/Hosting concordi; scope solo Hosting e protezioni conservate. [Ricevuta](../evidenze/COLLAUDI.md#profilo-indietro-1287-pubblico-2026-11-19). Nessuna nuova certificazione dei dispositivi o chiusura degli audit completi; proposta grafica separata. Ricevuta nei nove MD esistenti; merge documentale subordinato a controlli e riesame indipendente, senza secondo Hosting. Root unico scrittore, supporti in lettura e 34 MD conservati. Segue conferma della versione sul dispositivo e ricollaudo mirato del ritorno, poi ripresa guidata; nessun nuovo lotto o C1/C2 dedotto.

<a id="profilo-indietro-1287-incarico-2026-11-19"></a>

## Mandato corrente — navigazione Indietro e rilascio1.2.287

Autorizzati correzione della freccia, verifica del ritorno senza sblocchi aggiuntivi nella normale navigazione, PR/merge/Hosting con nuova versione e MD/GitHub, poi ripresa del collaudo. Base master4306b14e17fc7326785ebacd7130b47e19173d2e, ramo codex/profile-back-1287-20261119 isolato; root unico scrittore e revisori indipendenti in lettura. Proposta grafica compatta separata ed esclusa. [Evidenze tecniche](../evidenze/COLLAUDI.md#profilo-indietro-1287-collaudi-2026-11-19); dettagli manuali nel registro locale, senza pubblicarne la sequenza.

Singolo gestore e ritorno del padre su cronologia verificata o fallback interno; conservare ammissione, lease, inattività, revoca e isolamento dei documenti. Snapshot prima del bump canonico287, guida16/reviewed287 e derivati offline/QA coerenti, confronto normalizzato. Due GO sulla testa finale e CI PR completa verde, merge con SHA atteso; CI master e validate Hosting sullo stesso sorgente/digest, scope hosting e master invariato prima di production protetto secondo la delega della sessione. Verifica pubblica integrale e GET indipendenti, poi ricevuta MD/GitHub senza secondo Hosting. Backend, workflow, protezioni e dati reali conservati; collaudo successivo distinto dalle prove sintetiche.

<a id="ripresa-contatori-1286-pubblico-2026-11-19-incarico"></a>

## Rilascio 1.2.286 eseguito — riprende il collaudo telefono

Eseguito l'ordine PR/merge/Hosting dei due correttivi con i gate verdi sul sorgente `9490020fbfe2f0075b9ec5f4d5975101ddd151f0` e verifica pubblica PASS. [Ricevuta](../evidenze/COLLAUDI.md#ripresa-contatori-1286-pubblico-2026-11-19). Chiusura MD/GitHub con 34 MD conservati, root unico scrittore e revisori in sola lettura; nessun secondo Hosting per la ricevuta. Segue la conferma della versione286 sul telefono, poi controllo mirato e ripresa della cornice una prova alla volta. Nessun giro C1 live o C2 nuovo dedotto.


<a id="ripresa-contatori-1286-2026-11-19-incarico"></a>

## Rilascio 1.2.286 — rotellina e contatori autorizzati

Ordine diretto di Diego: «Procedi con PR, merge e deploy della rotellina di attesa e dei contatori dell’Area Privata, con nuova versione e aggiornamento di MD e GitHub. Poi riprendiamo il collaudo dal cellulare». Superato per questi due soli correttivi il precedente limite di preparazione locale senza pubblicazione. Root unico scrittore; revisori indipendenti in sola lettura; conservati 34 MD e i riscontri manuali della 1.2.285.

Confezionare 1.2.286 sul master verificato 88f5eb3a, ramo codex/resume-counters-1286-20261119. Perimetro: feedback occupato e animazione nella ripresa esistente della cornice, più i quattro contatori privati con la UI Aziende. Guardie, dati, destinazioni, ammissione e backend conservati. Snapshot prima del bump, versione canonica, guida 16/reviewed286 e derivati offline/QA; confronto dei 367 file dopo sola normalizzazione versioni/EOL. Riesame indipendente sul commit finale e CI PR completa verde; merge con testa attesa; CI master e validate Hosting sullo stesso merge immutabile. Production protetto solo dopo entrambi verdi e master invariato, secondo la delega della sessione, senza cambiare workflow o protezioni. Scope hosting; poi verifica pubblica integrale e ricevuta MD/GitHub. [Prove e checkpoint](../evidenze/COLLAUDI.md#ripresa-contatori-1286-2026-11-19). Riprendere il collaudo fisico una prova alla volta soltanto dopo pubblicazione e verifica della versione sul telefono.


## Seguito manuale — attesa dopo Sblocca e riprendi

TEL285-F15/prova 14 confermato da Diego. Nuova richiesta esplicita: mostrare una rotellina nei secondi tra il tocco su «Sblocca e riprendi» e la richiesta Vault/passkey. Implementare e verificare il feedback nel percorso reale, con stati conclusivi, modale accessibile e protezione dai doppi clic. [Evidenze del candidato locale](../evidenze/COLLAUDI.md#cornice-attesa-sblocco-2026-11-19); si aggiunge ai contatori, senza un nuovo ordine di pubblicazione. La guida del collaudo resta una prova alla volta.

<a id="logout-mobile-1285-pubblico-2026-11-19-incarico"></a>

## Logout mobile — pubblicazione eseguita, ricollaudo riferito positivo

Eseguito l'ordine di correzione, PR #337, merge e Hosting 1.2.285 sul sorgente `56fe4167e999c3baafa1857fc28b66acf49dff7f`, con gate e verifica pubblica PASS. [Ricevuta](../evidenze/COLLAUDI.md#logout-mobile-1285-pubblico-2026-11-19). Chiusura tramite soli MD/GitHub, root unico scrittore, supporti in lettura e 34 MD conservati; nessun secondo Hosting per questa ricevuta.

Prova 8/TEL285-F09 confermata positivamente da Diego dopo verifica della versione e domanda separata sulla stabilità di Accedi; issue #336 chiusa nel contesto provato. [Riscontro e limiti](../evidenze/COLLAUDI.md#logout-mobile-1285-telefono-2026-11-19). I [successivi TEL285-F10–F14](../evidenze/COLLAUDI.md#cornice-telefono-rientro-1285-2026-11-19) confermano nuovo sblocco e giri aziendali nel proprio perimetro. La guida prosegue una prova alla volta, senza dedurre casi completi o ulteriori permessi.

Per il distinto rilievo dei contatori Diego sceglie esplicitamente «stessa ui di aziende»: applicare ai quattro numeri privati lo stile già usato dalle tipologie Account di Le mie aziende, conservando ID, dati e link, e verificarlo nelle due grafiche e nei sette temi. Il riferimento esistente viene reso condiviso; nessuna modifica alla logica dei dati, Auth/Vault, backend o altri controlli. [Correttivo locale e prove](../evidenze/COLLAUDI.md#contatori-area-privata-telefono-2026-11-19); la produzione285 resta distinta dal candidato grafico. Gli altri lotti e il FAIL284 conservano autorità e limiti dei checkpoint storici sotto.

<a id="logout-mobile-1285-incarico-2026-11-19"></a>

## Logout mobile — correzione e rilascio1.2.285 autorizzati

Diego ordina: «Procedi con la correzione del logout sul cellulare, verifica il problema e poi fai PR, merge e deploy con nuova versione, aggiornando MD e GitHub. Dopo riprendiamo il collaudo». Superato il precedente perimetro di sola osservazione per questo difetto. Base master8847d75006b7d854899cdddd2e3fdbad30516d0b, ramo codex/logout-mobile-1285-20261119; root unico scrittore, revisori indipendenti in sola lettura. Conservare integralmente i riscontri del telefono e il ripristino12ore, senza trasferire PASS agli altri ambienti.

Correggere la presa in carico dell'uscita top-level prima del distacco del figlio, con revoca, mascheramento/inert e pulizia RAM sincroni; preservare origine/protocollo/documento, token cleanup, destinazioni reauth/recovery, attese finite e reset locale. Test integrato da click nel figlio con gate, fence, cleanup e owner reali, dati/SDK sintetici senza rete esterna; stress di interruzione del contesto dichiarato distinto da una riproduzione iPhone. Nessuna modifica a dati reali, Auth/MFA, policy, Rules, Functions, claim/IAM o workflow. Contatori rettangolari annotati ma esclusi dal correttivo.

Confezione canonica285 e derivati verificati; riesame sullo SHA finale e CI PR verde, merge con testa attesa, CI master e validate Hosting sul medesimo sorgente immutabile, production protetto secondo la delega della sessione, poi verifica pubblica integrale e ricevuta MD/GitHub. Scope solo hosting, nessun bypass delle protezioni. La ripetizione della prova8 sul telefono dopo la pubblicazione resta distinta dai test sintetici e precede la ripresa del giro guidato.

<a id="cornice-telefono-guidato-incarico-2026-11-19"></a>

## Cornice — collaudo guidato sul telefono, un passo alla volta

Ordine diretto di Diego del19/11/2026: «Procediamo con il collaudo della cornice. Guidami nelle prove dal cellulare, una alla volta». Autorizzata la guida alle normali azioni nell'app già disponibile sul proprio telefono e la registrazione dei riscontri negli MD esistenti; ogni prova successiva segue la risposta alla precedente. Contesto noto dalla sessione: app dalla schermata Home su iPhone, versione1.2.284 confermata. Modello e versione iOS non raccolti; non trasferire gli esiti a Safari, Chrome, Android o ad altre versioni.

**Seguito attuale:** giro fermato alla prova8/F09. Diego riferisce e documenta l'attesa «Verifica accesso in corso…» per minuti dopo Esci, ripetuta dopo chiusura completa e nuovo login con Authenticator; riferisce il PC esente. Registrare FAIL del ritorno al login e mantenere separati i precedenti riscontri positivi. Indagine locale in sola lettura, con due revisori, su gate/logout/cornice e test esistenti; nessuna causa WebKit o riuscita di signOut dedotta dalla foto. Nessuna ulteriore prova sul telefono richiesta durante questa indagine e nessuna modifica runtime/deploy autorizzata da un esito o da un'ipotesi. [Esito, copertura e limiti](../evidenze/COLLAUDI.md#cornice-telefono-guidato-2026-11-19).

Prime prove: Home → Profilo privato → Home → Impostazioni → Home e sottocaso Account con ritorno tramite freccia interna. Diego riferisce entrambi i giri completati senza nuove richieste e il ritorno corretto. Per D06 riferisce il timeout originario12ore, poi il blocco della Vault nella prova proposta con1minuto temporaneo e almeno75secondi senza attività in primo piano, infine ripresa con Face ID e ripristino a12ore. Il riscontro non costituisce una misura strumentale o D06 completo. Riferisce inoltre Profilo utilizzabile senza nuovo sblocco dopo il ritorno breve dalla schermata Home dell'iPhone e dopo il blocco dello schermo per circa20secondi, distinguendo lo sblocco del telefono da quello della Vault. Nella chiusura completa e riapertura dall'icona riferisce due ripetizioni con passaggio rapido dal login alla richiesta di passkey Vault e accesso alla Home dopo lo sblocco; D05 parziale distinto dal reload sulla stessa destinazione. Segue la sola uscita locale tramite Esci e osservazione della schermata Accedi per circa10secondi, senza comandi di login. Se compare una richiesta inattesa durante un giro continuo, fermare il percorso e registrare il passaggio, senza ulteriori sblocchi per mascherarlo. Lo sblocco di preparazione dopo una pausa nella conversazione resta distinto dall'esito del giro; lo scarto del processo da parte di iOS resta distinto dal ritorno nello stesso documento. La segnalazione dei contatori viola e rettangolari è identificata nel successivo screenshot dell'Area Privata su Chrome PC; lettura delle regole cromatiche/geometriche e rifinitura annotata separatamente, senza correzione runtime dedotta. Azioni, risposte e limiti hanno sede nel [registro](../evidenze/COLLAUDI.md#cornice-telefono-guidato-2026-11-19).

Questa guida manuale personale non è un'esecuzione del runner QA2 né un PASS complessivo C1/C2. La sola preferenza del timer può essere cambiata temporaneamente da Diego per il collaudo e poi ripristinata; non comprende mutazioni degli altri dati, cancellazioni, revoche globali, policy/claim/IAM, nuovi utenti, codice, commit/push, merge o deploy. D15 amministrativo e D18 attraverso rilasci reali restano distinti; ogni estensione dipendente da operazioni ulteriori richiede il proprio perimetro. Root unico scrittore, supporti in sola lettura; nessuna password o contenuto personale va riportato in chat o nel registro.

<a id="urgenze-home-1284-pubblico-2026-11-19-incarico"></a>

## Ordine Urgenze Home — pubblicazione eseguita e ricevuta

Eseguito il mandato del18/11: #334, riesami e CI PR/master/Hosting verdi, production manuale di Diego dopo HTTP403 del collegamento automatico, sorgente d4f09597b41ff86fe069b036aaed95f2b7f3f821 pubblicato e verificato integralmente. [Ricevuta](../evidenze/COLLAUDI.md#urgenze-home-1284-pubblico-2026-11-19). Chiudere MD/GitHub con PR soltanto documentale, controlli e riesame indipendente; nessun ulteriore Hosting. Root unico esecutore, supporti in lettura e34MD conservati. Nessun nuovo lotto o PASS fisico dedotto dalla pubblicazione.

<a id="urgenze-home-1284-incarico-2026-11-18"></a>

## Ordine del 18/11 — Urgenze Home, nuova versione e pubblicazione

Diego ordina la correzione del triangolo e delle icone delle singole scadenze nella sola card Urgenze della Home: rosso di stato coerente con le card interne, tutti i sette temi, Chiaro/Scuro e Classica/Nuova. Autorizza nuova versione 1.2.284, PR, riesame indipendente, CI verde, merge con testa attesa, Hosting protetto e verifica pubblica, con aggiornamento degli MD esistenti e GitHub. Il precedente limite al solo controllo fisico è superato per questo delta.

Root unico esecutore e supporti in lettura. Conservare glifi salvati, dati, badge, sfondi, link e icone delle Scadenze ordinarie; nessuna modifica Auth/Vault/cornice o backend/policy. Confezione canonica, CI PR/master e validate Hosting sul medesimo SHA, approvazione production secondo la delega già concessa dopo i gate verdi, poi verifica integrale e ricevuta. I riscontri fisici della 1.2.283 non attestano il correttivo ancora non pubblicato; la conferma generale «tutti i colori sono ok» non diventa automaticamente una matrice fisica di 28 PASS.

<a id="telefono-grafica-incarico-2026-11-18"></a>

## Ordine del 18/11 — punto 1 confermato, passare ai controlli grafici fisici

Diego conferma «1 ok passiamo al 2»: registrare il riscontro complessivo sul punto 1 della scaletta della sessione, relativo ad accesso/sblocco Face ID e contatti nella 1.2.283, e avviare il punto 2, controllo a vista di card Scadenze/rosso, QR, popup e contenuti tagliati. Per il nuovo giro dichiara app dalla schermata Home, Blu, Chiaro, Nuova. [Evidenza e limiti](../evidenze/COLLAUDI.md#telefono-1283-riscontro-grafica-2026-11-18).

Controllo guidato con osservazioni di Diego, senza dati nuovi o operazioni di modifica/cancellazione per completare i casi. Separare PASS riferiti, difetti e casi non osservati; non trasferire il riscontro a Master fallback, altre piattaforme o all'intera matrice grafica. Aggiornare i registri esistenti; il passaggio al punto 2 non avvia un nuovo rilascio o un lotto sulla cornice/sicurezza. Root unico esecutore, supporto in lettura; niente nuove pubblicazioni o operazioni backend dedotte dal controllo.

<a id="rilascio-1283-pubblico-incarico-2026-11-18"></a>

## Ordine del18/11 — pubblicazione eseguita e ricevuta

Eseguito l'ordine «Pubblica»: #332 unita sul sorgente5d51f9f5, CI PR/master e validate Hosting verdi, approvazione production manuale di Diego dopo i rifiuti403 del collegamento automatico, Hosting #1218 SUCCESS e verifica pubblica completa PASS. [Ricevuta](../evidenze/COLLAUDI.md#rilascio-1283-pubblico-2026-11-18). La versione online è1.2.283; il precedente limite locale è superato solo per il delta autorizzato.

Questa chiusura aggiorna i nove MD esistenti e GitHub tramite PR soltanto documentale, controlli e riesame indipendente, senza un ulteriore Hosting. Root unico esecutore e supporti in lettura; elenco34 MD, runtime, workflow, credenziali e protezioni conservati. Il doppio avvio #1219 resta distinto dalla run pubblicata. Nessun nuovo lotto o PASS fisico dedotto; prova del telefono, altri residui e Claude restano separati.


<a id="rilascio-1283-incarico-2026-11-18"></a>

## Pubblicazione1.2.283 — ordine eseguibile

Diego ordina «Pubblica» dopo la consegna del correttivo locale contatti. Il nuovo ordine autorizza nuova versione1.2.283, PR, riesame indipendente sulla testa immutabile, CI verde, merge con SHA atteso, CI master e validate Hosting sullo stesso master fissato, poi production protetto secondo la delega della sessione, verifica pubblica integrale e ricevuta MD/GitHub. Superato il limite locale sotto per questo solo delta: parità entry privata/aziendale e nuova PRF nella conferma backup-export con alternativa Master verificata.

Root unico esecutore, supporti in lettura,34 MD e protezioni invariati. Solo Hosting; nessuna operazione backend/Rules/Functions/Storage/policy/claim/IAM. Nessuna prova fisica Face ID dedotta dai banchi o dal rilascio.


<a id="contatti-conferma-biometrica-incarico-2026-11-18"></a>

## Riscontro 18/11 — pulsante contatto e conferma biometrica

Diego segnala che il comando della Tessera privata differisce da quello aziendale e che la conferma Vault dell'esportazione chiede solo la Master Password. Preparare un correttivo locale: stessa presentazione dei due comandi, nuova verifica PRF quando configurata per backup/export, Master Password come alternativa completa. Vault già aperta o chiave in RAM non valgono come nuova conferma; conservare proof monouso, gesto trusted, UID/fence/generazione, annullamento e revoche.

Root unico esecutore, supporti indipendenti in lettura; regressioni effettive e MD esistenti aggiornati. Questo riscontro non avvia nuova versione, commit, push, PR, merge, deploy o operazioni backend/policy. Produzione1.2.282 invariata; Face ID e condivisione sul dispositivo restano prove fisiche da eseguire dopo eventuale pubblicazione autorizzata.

<a id="rilascio-1282-pubblico-incarico-2026-11-18"></a>

## Ordine del 18/11 — verifica e chiusura documentale

Diego comunica l'approvazione e ordina verifica della 1.2.282 e aggiornamento MD/GitHub. Il primo controllo rilevava ancora il gate pendente; dopo la risposta «Ho premuto ora Approve and deploy», #1212 ha pubblicato 4fe88340b8b16d8f4db16bd34d07f7535f8d09c3. Verifica completa e cinque GET indipendenti PASS. [Ricevuta](../evidenze/COLLAUDI.md#rilascio-1282-pubblico-2026-11-18). Il mandato di pubblicazione del 17/11 è eseguito.

Completare i nove MD esistenti, PR soltanto documentale, controlli e riesame indipendente, merge con testa attesa e aggiornamento GitHub. Root unico esecutore, supporti in lettura; elenco di 34 MD e runtime pubblico conservati. La ricevuta non richiede nuovo Hosting.

Separati i punti 3–4, per cui sono state presentate le domande, e il punto 5 affidato a Claude. Claude Code avviato in sola lettura su sorgenti pubblici verificati; la risposta non contiene ancora l'elenco puntuale richiesto. Nessun lotto o audit dichiarato concluso.


<a id="rilascio-1282-incarico-2026-11-17"></a>

## Pubblicazione del correttivo contatti — ordine eseguibile

Diego ordina «pubblica» dopo il correttivo locale. Il nuovo ordine supera il precedente limite al solo lavoro locale per questo stesso delta: nuova versione1.2.282, guida16/reviewed282, PR, riesame indipendente, CI sulla testa, merge con SHA atteso, CI master e validazione Hosting sullo stesso master, poi production protetto secondo la delega già concessa, verifica pubblica completa e ricevuta MD/GitHub. Solo Hosting e correzione delle alternative del contatto; nessun cambiamento backend/policy/ingresso o nuovo incarico dedotto. Produzione281 fino alla ricevuta effettiva. Root unico esecutore, supporti in lettura e34MD invariati.


<a id="contatto-opzioni-incarico-2026-11-17"></a>

## Riscontro telefono — eliminare Scarica file dalle alternative

Diego, dopo la pubblicazione281, segnala «Altre opzioni/Scarica file» ridondante perché la condivisione del dispositivo consente già Salva in File; precisa che «Scarica file non si capisce… credo vada eliminato come opzione». Preparare il correttivo locale per entrambe le Tessere: niente opzione Download aggiuntiva; sole capacità native disponibili. Se mancano entrambe, un unico comando chiaro Salva file contatto usa il salvataggio browser con nome e destinazione spiegati. Nessuna scelta per user-agent o larghezza. Conservare proof, gesto trusted, esiti veritieri, revoche e assenza di fallback automatico dopo errori/annullamenti.

Un solo esecutore, supporti in lettura, MD esistenti e regressioni pertinenti. Il seguito locale non cambia versione e non avvia commit/push/PR/merge/deploy o operazioni backend/policy: il riscontro del telefono non viene trasformato in un nuovo ordine di pubblicazione. Prova dell’ingresso e altri riscontri ancora in attesa di Diego.


<a id="rilascio-1281-incarico-2026-11-17"></a>

## Ingresso e contatti1.2.281 — ordine eseguito, 17/11/2026

Completato il [mandato ingresso/contatti](#ingresso-contatti-1281-2026-11-17): #328 unita in6b77e6d6, CI#1206/#1207 e Hosting#1208 SUCCESS, produzione1.2.281 verificata367hash/41profili/3probe e cinque GET indipendenti PASS. Approvazione production eseguita da Codex sulla delega della sessione, dopo entrambi i gate verdi e master invariato; protezioni conservate. [Ricevuta](../evidenze/COLLAUDI.md#rilascio-1281-verifiche-2026-11-17). Il seguito immediato chiude gli stessi MD/GitHub con PR soltanto documentale e controlli leggeri; nessun nuovo Hosting o operazione backend/policy. La prova del telefono resta di Diego. Le formulazioni future sotto conservano il mandato e i checkpoint, non indicano un rilascio ancora pendente.


<a id="ingresso-contatti-1281-2026-11-17"></a>

## Ingresso e contatti — implementazione e prova sul telefono, 17/11/2026

Nuovo ordine diretto di Diego: «Implementa anche il flusso dell'ingresso e poi controllo dal cellulare». Si realizza il seguito proposto: correzione dimensionale e flusso unico dei contatti privato/azienda, più presentazione iniziale dell'ingresso senza Home vuota o messaggio di ripresa prematuro. Conservare i due scopi distinti (account e chiave Vault), i gate di identità/ammissione, timeout, UID/fence, revoche, sblocco, proof sensibili consumabili una volta e gesto nativo trusted. Nessuna modifica a password, chiavi persistite, credenziali o protocollo di trasporto.

Contatti: una entry, preparazione del file e una sola UI finale con nome, primaria per capacità effettive, Chiudi e alternative secondarie. Nessuna API nativa prima del click finale, nessun fallback dopo annullamento, prova nuova a ogni tentativo; PDF senza opzione contatto invariato. Ingresso: attesa neutra durante routing/sblocco/init Home, popup Master accessibile, trasporto visibile operativo; errori/cancellazioni terminano l'attesa in modo utilizzabile, blocchi reali mantengono ripresa e revoca.

L'ordine di rendere disponibile la prova sul cellulare viene eseguito con nuova versione1.2.281, PR/check/revisione indipendente, merge con testa attesa e Hosting protetto secondo la delega di pubblicazione della sessione. Validazioni master e Hosting sullo stesso SHA; approvazione solo dopo entrambe verdi, poi verifica pubblica e ricevuta. Un solo esecutore e supporti indipendenti in lettura;34MD invariati come elenco. Nessun backend/Rules/Functions/Storage/policy/claim/IAM. Il test fisico di Diego resta successivo al rilascio e non è sostituito dai banchi locali.

<a id="contatti-ux-2026-11-17"></a>

## Rilievi contatti dopo la280 — riproduzione e proposta locale

Diego mostra due foto: nel contatto azienda i pulsanti del popup sono enormi; osserva anche due comandi nella Tessera e più scelte ripetute nel popup, proponendo un unico «Salva o condividi contatto» con comportamento adatto alle capacità del dispositivo. Si riproduce il difetto e si prepara un correttivo dimensionale locale e una proposta concreta di semplificazione per privato/azienda, senza cambiare il protocollo della cornice o avviare una nuova pubblicazione. La scelta esatta del nuovo flusso resta una proposta da discutere, non un ordine di nuovo merge/deploy dedotto dalla segnalazione.

Conservare nome file visibile, gesto nativo esplicito, permessi/revoca e alternativa di download soltanto su scelta dell'utente. Il rilievo sul login resta separato. Nei sette fotogrammi successivi Diego mostra password salvata → verifica → Home → verifica → Vault bloccata → verifica → richiesta passkey. Registrare la sequenza fisica e confrontarla con routing/guardie, senza dedurre durata o causa interna dalle foto. Nessun cambiamento Auth o nuovo rilascio è autorizzato dalla sola osservazione.

<a id="vcard-1280-incarico-2026-11-17"></a>

## APP 1.2.280 completa — vCard e QR inclusi, 17/11/2026

**Esecuzione conclusa il17/11:** #326 unita in **d4e20c29**, CI#1198/#1199 e Hosting#1200 SUCCESS; verifica pubblica367hash/41profili/3probe PASS. [Ricevuta completa](../evidenze/COLLAUDI.md#rilascio-1280-completo-verifiche-2026-11-17). I paragrafi successivi conservano l’ordine e il checkpoint iniziale, superati da questa ricevuta; nessun ampliamento dei permessi.

Diego chiede «pubblichiamo tutto anche il lavoro precedente sulla versione280», dopo i rilievi su download, nomi, condivisione e zoom. L'ordine amplia la candidata non ancora distribuita: conservare il correttivo grafico della #325/master **a90fd274** e includere vCard private/aziendali con nomi riconoscibili, nome visibile prima dell'azione, scelta della destinazione quando supportata, download e condivisione con esiti comprensibili e zoom esplicito del QR della Tessera azienda. Nomi richiesti: `contatto-Nome-Cognome.vcf` e `contatto-azienda-Nome-Ditta.vcf`. La schermata transitoria dopo login/passkey resta separata.

Il workflow parziale Hosting **#1196** è annullato prima della pubblicazione: validate e deploy cancelled, nessun passo del deploy eseguito. Produzione ancora **1.2.279**. Il GO e la CI della #325 riguardano soltanto il correttivo grafico; non valgono come verifica della futura candidata completa. Ramo `codex/vcard-qr-1280-20261117`, base documentale **48528396**, un solo esecutore e supporti indipendenti in lettura. Implementazione locale completata; aggiornare registri/componenti/test e Markdown esistenti, provare i percorsi nativi con dati inventati e dichiarare separatamente i limiti fisici. Nuova PR/CI sulla testa completa, merge con testa attesa, controlli master/Hosting e production protetto già delegato, verifica pubblica e ricevuta. Versione resta **1.2.280**, non essendo stata ancora pubblicata. Nessuna modifica Auth, policy, Rules, Functions, Storage, claim o IAM; gesto nativo e revoche della cornice restano obbligatori. [Decisione](DECISIONI.md#vcard-1280-decisione-2026-11-17).

<a id="rilascio-1280-incarico-2026-11-17"></a>

## APP 1.2.280 — applicazione RG-02/RG-03 e rilascio autorizzati, 17/11/2026

Fonte diretta: Diego approva «il rosso proposto e le modifiche a card, maiuscole e spaziatura del Profilo in entrambe le grafiche» e ordina «PR, merge e deploy con nuova versione, aggiornando gli MD e GitHub». Il rosso vale per tutti e sette i temi, non soltanto il Blu mostrato nelle anteprime: **#A61B1B in Chiaro / #FECACA in Scuro** su icona/data delle Scadenze scadute dell'elenco. Approvati scrittura originaria degli intestatari e stile/etichette italiane selezionate del Profilo, senza trasformazioni dei valori personali o cambi di font/dimensioni. Questo ordine supera il limite alla sola proposta sotto; non certifica una prova fisica.

Base **de41428c**, ramo `codex/ui-rg02-1280-20261117`, versione prevista **1.2.280**. Un solo esecutore; riesami indipendenti in lettura. Implementare il perimetro approvato, registrare componenti/ruoli/test e aggiornare gli MD esistenti; confezionamento canonico, derivati offline/guida, controlli pertinenti e revisione del pacchetto, commit/push/PR e CI completa sullo SHA finale. Poi merge con testa attesa, CI master e workflow manuale `firebase-deploy.yml` sul master effettivo con scope **hosting**, approvazione production già delegata e protezioni conservate, verifica pubblica integrale e ricevuta. Cornice ordinaria e dati preservati; nessuna operazione policy, Rules, Functions, Storage, Auth, claim, IAM o cambio di workflow. [Proposta e limiti](../evidenze/COLLAUDI.md#rg02-proposta-verifiche-2026-11-17).

<a id="rg02-proposta-incarico-2026-11-17"></a>

## RG-02/RG-03 — proposta e confronto mobile, 17/11/2026

Fonte diretta: Diego ordina «Procedi con la proposta per correggere il contrasto del rosso e fammi vedere il confronto sul telefono di card, maiuscole e spaziatura, in entrambe le grafiche». Preparare una proposta misurata sui componenti reali con dati inventati, anteprime a larghezza telefono e confronto attuale/proposta Classica/Nuova. Il confronto renderizzato non è una prova fisica sul dispositivo di Diego.

Un solo esecutore e riesame indipendente in lettura. Ammessi banco locale, sovrapposizioni di stile e sole etichette nelle anteprime, misure pertinenti e aggiornamento degli MD esistenti. Nessuna preferenza estetica è attribuita a Diego prima della sua scelta; non applicare la proposta al runtime né cambiare versione, commit/push, PR, merge, deploy, account, policy/backend o strumenti installati. Il mandato integra la preparazione del lotto nella [scaletta](PROGRAMMA.md#residui-grafici-2026-11-17); esiti e limiti nella [ricevuta della proposta](../evidenze/COLLAUDI.md#rg02-proposta-verifiche-2026-11-17).

<a id="scaletta-chiusura-incarico-2026-11-17"></a>

## Scaletta aggiornata e preparazione dei residui grafici — 17/11/2026

Fonte diretta: Diego ordina «Aggiorna la scaletta negli MD e su GitHub con queste correzioni, poi procediamo con i residui grafici». Aggiornare il [programma corrente](PROGRAMMA.md#scaletta-chiusura-2026-11-17), distinguendo attività distribuite, collaudi residui e scelte ancora da compiere; allineare la #313 conservando il mandato originale come storico. Consegna tramite ramo e normale PR documentale su GitHub, controlli e riesame indipendente. Un solo esecutore; supporti in sola lettura.

Il seguito grafico parte dall'[elenco RG-01–RG-04](PROGRAMMA.md#residui-grafici-2026-11-17): preparazione del confronto sul telefono e riproduzione locale con dati inventati del contrasto rosso già segnalato. La valutazione estetica di Diego e i PASS fisici non sono sostituibili dal banco. Il presente ordine non cambia automaticamente rosso, maiuscole, tipografia o palette e non autorizza nuovi account, prove autenticate su dati reali, versioni/deploy, operazioni policy/backend, audit o installazioni. La produzione resta quella della ricevuta 1.2.279 sotto; l'aggiornamento degli MD non richiede Hosting.

<a id="rilascio-1279-incarico-2026-11-16"></a>

## APP 1.2.279 — ordine eseguito, ricevuta 17/11/2026

Rilascio completato: candidata **2099a651** con GO indipendenti e CI #1189 verde; [#322](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/322) unita in **9cbf2d42**, CI master #1190 e [Hosting #1191](https://github.com/Diego-Stack-ai/App-Codici-Password/actions/runs/43975431125) SUCCESS. Approvazione production eseguita da Codex su delega di Diego, protezioni conservate. Verifica pubblica **365 hash / 41 profili / tre probe PASS**, più cinque GET indipendenti conformi. [Ricevuta](../evidenze/COLLAUDI.md#rilascio-1279-verifiche-2026-11-16). L'ordine del16/11 sotto conserva il mandato eseguito; la chiusura successiva riguarda soltanto documenti/GitHub, senza nuovo Hosting o operazioni policy/backend.

Diego ordina «Procedi con PR, merge e deploy del correttivo delle icone delle scadenze, con una nuova versione, e aggiorna gli MD e GitHub». L'ordine estende il seguito locale sotto: confezionare **1.2.279**, ramo `codex/deadline-icons-1279-20261116` dalla base **39c78b02**, conservando esattamente il correttivo già revisionato e gli abbinamenti mostrati. Icone ordinarie nella palette primaria in Classica, companion +15% in Nuova; scadute rosse, glifi salvati e fallback conservati. Il debito di contrasto preesistente del rosso resta dichiarato.

Un solo esecutore, supporti in lettura. Autorizzati bump canonico, derivati offline/guida, documenti esistenti, commit/push e PR, GO indipendente e CI completa sullo SHA finale; quindi merge con testa attesa, workflow manuale `firebase-deploy.yml` sul master effettivo, scope **hosting**, approvazione production già delegata nella sessione e verifica pubblica completa. Protezioni e disponibilità ordinaria della cornice conservate. Nessuna operazione policy, Rules, Functions, Storage, Auth, claim o IAM. [Procedura](../regole/RILASCIO.md#rilascio-1279-2026-11-16), [stato](STATO.md#rilascio-1279-stato-2026-11-16), [ricevuta](../evidenze/COLLAUDI.md#rilascio-1279-verifiche-2026-11-16).

<a id="icone-scadenze-incarico-2026-11-16"></a>

## Seguito 1.2.278 — verifica diretta e identità delle Scadenze, 16/11/2026

Diego segnala icone apparentemente sempre ramate e simboli delle singole Scadenze ancora esclusi dalla livrea; chiede di verificare direttamente. Autorizzata l'ispezione dei soli stili della scheda Chrome aperta, con sblocco eseguito personalmente da Diego. La prova cambia i sette temi in Chiaro/Scuro e ripristina Verde/Nuova/Chiaro e la pagina Scadenze. Nessuna lettura di password o modifica di record.

Seguito locale della configurazione già approvata: collegare le identità delle righe Home e dell'elenco Scadenze al ruolo card, conservando simboli salvati, fallback, date/badge e rosso delle scadute; ampliare registri e regressioni. Un solo esecutore, riesame indipendente in lettura. Base **39c78b02**, checkout separato `.codex-tmp/search-footer-colors-20261116`; nessuna nuova versione, commit/push, PR o pubblicazione da questo seguito. La produzione resta **1.2.278/a02c76a7**. [Esiti e limiti](../evidenze/COLLAUDI.md#icone-scadenze-verifiche-2026-11-16).

<a id="rilascio-1278-incarico-2026-11-16"></a>

## APP 1.2.278 — ordine eseguito, 16/11/2026

Rilascio completato: candidata **9caed90d** con GO indipendente e CI #1185 verde, merge [#320](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/320) in **a02c76a7**, CI master #1186 e Hosting #1187 SUCCESS. Production approvato da Codex su delega di Diego, protezioni conservate; verifica pubblica **365 hash / 41 profili / tre probe PASS**. [Ricevuta](../evidenze/COLLAUDI.md#rilascio-1278-verifiche-2026-11-16). L'ordine sotto conserva il mandato eseguito; segue soltanto la chiusura documentale/GitHub, senza altro Hosting o operazioni policy/backend.

Diego ordina «procedi con il deploy ed aggiorna gli md e github». L'ordine estende la consegna locale sotto: confezionare la 1.2.278 con Ricerca corretta e base comune Classica/Nuova, aggiornare i Markdown esistenti e GitHub, commit/push e PR contro master, riesame indipendente e CI completa sullo SHA finale, merge con testa attesa, workflow manuale Hosting e verifica pubblica. L'approvazione production già delegata nella sessione resta operativa, con tutte le protezioni conservate. Nessuna operazione policy, Rules, Functions, Storage, Auth, claim o IAM; cornice ordinaria e limiti dei collaudi fisici invariati. [Procedura](../regole/RILASCIO.md#rilascio-1278-2026-11-16), [stato](STATO.md#rilascio-1278-stato-2026-11-16), [ricevuta](../evidenze/COLLAUDI.md#rilascio-1278-verifiche-2026-11-16).

<a id="livree-comuni-incarico-2026-11-16"></a>

## Base evoluta comune e due livree — implementazione locale, 16/11/2026

Diego ordina «Procedi con questa configurazione» e ribadisce «procedi»: Classica e Nuova condividono la base evoluta dell'app, comandi, impostazioni, disposizione ed effetti. Entrambe conservano iconcine dei titoli, filigrane piccole dove previste e filigrana decorativa sullo sfondo; faro invariato. **Solo Nuova** adotta i sette abbinamenti bicolore approvati nelle anteprime e rende il colore delle icone delle card circa il 15% più intenso. Questa precisazione diretta supera la precedente sintesi che attribuiva il 15% a entrambe. Classica è la stessa app evoluta con i colori della sola palette principale, non il vecchio assetto funzionale.

Ramo locale `codex/search-footer-colors-20261116`, base 917dfc7f / runtime 1.2.277; conservare i correttivi Ricerca già presenti e le modifiche documentali in corso. Ammessi implementazione pertinente, mappatura componenti/ruoli/test, prove sintetiche su entrambe le varianti × sette temi × chiaro/scuro e aggiornamento dei documenti esistenti. Un solo esecutore; supporti in lettura. Selettore e preferenze locali rimangono compatibili. La scelta cromatica non cambia Auth/Vault/cornice, dati, permessi o colori funzionali di errore/avviso/azioni distruttive. Nessun account reale, nuova versione, commit/push, PR, merge, deploy o operazione cloud è implicito in questo ordine. Consegna locale revisionabile con risultati e limiti effettivi.

<a id="ricerca-footer-incarico-2026-11-16"></a>

## Ricerca e icone footer — correttivi locali e proposta, 16/11/2026

Diego segnala il quadrato colorato durante l'apertura della Ricerca e l'ovale vuoto sopra il campo; chiede una linea divisoria e un colore alternativo armonico per le icone del footer in ciascuna delle sette palette, mantenendo sfondi e card nel tema. Autorizzati diagnosi, correttivi locali pertinenti, prove con produttori reali e dati sintetici e proposta visiva comparabile; gli abbinamenti sono una proposta da valutare, non un nuovo comportamento già pubblicato del selettore Classica/Nuova. Ramo `codex/search-footer-colors-20261116`, base documentale 917dfc7f, runtime di partenza 1.2.277.

Diego conferma che «Verifica accesso in corso» sparisce da solo, senza digitare la Master: spiegare il controllo di identità senza modificare Auth/Vault o cornice. Ha ritrovato il faro e dispone di lasciarlo invariato. Distinguere le differenze attuali Classica/Nuova dagli abbinamenti proposti. Un solo esecutore e supporti in lettura; nessun account o dato reale. Questo seguito non comprende nuova versione, commit/push, PR, merge, deploy o operazioni policy/backend. La cornice ordinaria e la ricevuta di produzione sottostante restano quelle già attestate.

<a id="rilascio-1277-incarico-2026-11-16"></a>

## APP 1.2.277 — ordine eseguito e ricevuta consolidata, 16/11/2026

Rilascio completato: #318 unita dopo GO indipendente e CI #1180 verde sulla candidata **630aed9f**; master pubblicato **8d28c7b5**, CI master #1181 e [Hosting #1182](https://github.com/Diego-Stack-ai/App-Codici-Password/actions/runs/43877847216) SUCCESS. Approvazione production eseguita da Codex su delega di Diego; verifica pubblica completa **365 hash / 41 profili / tre probe PASS** e cinque GET indipendenti conformi. [Ricevuta e limiti](../evidenze/COLLAUDI.md#rilascio-1277-verifiche-2026-11-16). L'ordine sotto conserva il mandato eseguito; questa chiusura aggiorna solo documenti e non richiede altro Hosting o operazioni policy/backend.

Il [nuovo ordine diretto di Diego](DECISIONI.md#rilascio-1277-decisione-2026-11-16) supera il precedente arresto alla sola consegna: pubblicare il giro completo Claude/Codex della [#318](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/318), sorgente funzionale **a1becaa75e5372e7646c23b41b44e5b687a75dcb**, già verificata con [CI completa #1179](https://github.com/Diego-Stack-ai/App-Codici-Password/actions/runs/43868314029) e [GO tecnico Codex](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/318#issuecomment-6917117282). Confezionare **1.2.277** sul ramo Codex della stessa PR, provare l'identità del runtime dopo normalizzazione delle sole versioni, aggiornare i documenti esistenti, ottenere riesame indipendente del pacchetto e CI sullo SHA finale; poi unire, avviare il workflow manuale **hosting** sul master effettivo, eseguire l'approvazione production già delegata e verificare manifest, hash e intestazioni pubbliche.

Un solo esecutore; supporti in sola lettura. Nessuna nuova correzione funzionale dedotta dalla confezione, nessun account/dato reale o prova Vault in produzione, nessuna modifica a policy/Rules/backend/permessi. Cornice ordinaria conservata, pilot storico ritirato. [Percorso di rilascio](../regole/RILASCIO.md#rilascio-1277-2026-11-16), [stato](STATO.md#rilascio-1277-stato-2026-11-16), [prove e ricevuta](../evidenze/COLLAUDI.md#rilascio-1277-verifiche-2026-11-16).

<a id="deep-temi-313-incarico-2026-11-16"></a>

## Giro #313 — seguito dei percorsi residui e futura CI, 16/11/2026

Fonte diretta: dopo la consegna #317, Diego chiede come procedere e ordina **«Procedi»** al piano di revisione Claude dei correttivi, chiusura dei percorsi residui (soprattutto Impostazioni/Profilo), CI completa sulla futura testa aggiornata e revisione finale Codex. Versione, merge e deploy richiedono un ordine successivo; Canary OFF come già disposto.

Alla verifica iniziale la #316 era ancora a **39e7bab**, la #317 alla ricevuta **a126d59d**. Dopo il [seguito comunicato](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/316#issuecomment-6914159103), [Claude ha confermato il riesame e recepito la #317](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/316#issuecomment-6915022674): la #316 è ora a **a126d59d** e la #317 è chiusa perché integrata nel suo ramo, senza unione in master. Claude dichiara di non avere altre scritture in corso. Codex completa i residui su **codex/ui313-deep-states-20261116**, checkout separato dalla stessa base, senza scrivere sul ramo di Claude. Supporti indipendenti in lettura; un solo esecutore.

Perimetro: ridurre le 492 occorrenze a comportamenti verificabili, riusare le prove già valide senza trasferirle a nuovi stati, completare fixture/strumento e correggere eventuali difetti riprodotti pertinenti, registrare azioni, produttori, proprietà/ruoli, test, esiti e limiti nei registri e documenti esistenti. Ammesse consegne revisionabili separate su GitHub. Nessun account/dato reale, salvataggio produttivo, operazione Firebase/Google Cloud, modifica Auth/Vault/backend, nuova versione, merge o deploy. La CI completa e il GO finale devono riferirsi alla futura testa effettiva della candidata integrata; il solo audit locale non li sostituisce.

La consegna del seguito comprende una bozza Codex contro master, che include la #316/a126d59d e i nuovi correttivi e consente la CI completa sullo SHA effettivo senza modificare il ramo di Claude. La [CI della #316/a126d59d](https://github.com/Diego-Stack-ai/App-Codici-Password/actions/runs/43857123906) ha incontrato un test statico che cercava ancora i rami cromatici rimossi: il seguito lo sostituisce con la prova del modello e dei renderer reali nei quattro modi Account/Memo privato/condiviso. La bozza e la revisione tecnica non autorizzano versione, merge o pubblicazione.

<a id="review-temi-313-incarico-2026-11-16"></a>

## Giro temi #313 — revisione Codex e completamento Automezzi, 16/11/2026

Fonte diretta: Diego consegna il commit **39e7bab90376d19d97349921e9458f6487f83ee4** di Claude, segnala il controllo incompleto di Automezzi e ordina **«Procedi»** al riepilogo di revisione, correzione del residuo riprodotto, verifiche sulle due grafiche/sette palette/chiaro-scuro e registrazione di componenti, colori, test ed esiti. Codex procede senza attendere la disponibilità di Claude; il confronto indipendente con Claude seguirà sulla candidata concreta. La [#316](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/316) resta la fonte del giro, base master **077b6a12b13ba9614bae0eabd0a860f8a2a93f8d**.

Ramo separato `codex/review-ui313-20261116`, partenza immutabile 39e7bab: un solo esecutore delle modifiche, supporti indipendenti in sola lettura. Autorizzati analisi, correzioni locali pertinenti, test con produttori reali e dati sintetici, aggiornamento dei documenti esistenti e consegna revisionabile dei correttivi per il confronto con Claude. Le regole cromatiche del giro sono quelle della [decisione registrata](DECISIONI.md#giro-temi-313-decisione-2026-11-15); nessuna eccezione o vista omessa viene promossa a PASS. Nessun account o dato reale, operazione Firebase/Google Cloud, nuova versione, merge o deploy deriva da questo incarico. La produzione 1.2.276 e la disponibilità ordinaria della cornice restano quelle già attestate; il precedente ordine di pubblicazione era riferito agli undici correttivi della #314.

Diego ribadisce **«Procedi con i 4 punti»**: completare matrice canonica, giro delle 22 pagine nelle due grafiche/sette palette, registrazione degli esiti e consegna del correttivo separato a Claude per il confronto con #316. La consegna comprende ramo e diff revisionabili su GitHub e notifica nel thread già autorizzato; nessuna unione automatica nel ramo di Claude o in master.

Consegna eseguita: correttivo **998a879cd8915a22f77ed5413f07ed277d8fb3b2** nella [bozza #317](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/317), con base esatta del ramo di Claude 39e7bab; [nota per Claude sulla #316](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/316#issuecomment-6913561562). Nessuna presa in carico o risposta di Claude ancora attestata.

<a id="temi-rilascio-1276-incarico-2026-11-15"></a>

## APP 1.2.276 — ordine eseguito e ricevuta consolidata, 15/11/2026

Completato: #314 unita su **e649fd079d2b651745365fb80c302a83dd3c5205**, CI #1171 e Hosting #1173 verdi, verifica pubblica completa e indipendente PASS. [Ricevuta](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/314#issuecomment-6893245374), [esiti e limiti](../evidenze/COLLAUDI.md#temi-rilascio-1276-verifiche-2026-11-15). La delega production è stata eseguita da Codex; questo consolidamento aggiorna soltanto documenti esistenti e non richiede un nuovo deploy.

Diego ordina: **«Procedi con PR, merge e deploy degli 11 correttivi con una nuova versione. Il secondo lavoro di Claude può continuare separatamente.»** L'ordine supera il precedente limite locale: confezionamento canonico **1.2.276**, commit/push/PR, revisione indipendente della candidata, merge con CI verde, workflow manuale di solo **hosting** sul master finale e verifica pubblica completa. Codex conserva la delega esplicita ai clic production; protezioni e scope esistenti invariati. Il secondo giro rimane nella [#313](https://github.com/Diego-Stack-ai/App-Codici-Password/issues/313), senza attenderne il GO per questo rilascio.

Ramo `codex/release-ui-1.2.276-20261115`, base master **06b8671341191362e360ebd25022d4cf7f8842c7**. Perimetro: undici correttivi UI275, mappa di popup/stati, relativi test e documenti, versioni e catalogo aiuti. [Evidenze locali e limiti](../evidenze/COLLAUDI.md#temi-dinamici-ui275-2026-11-15). La cornice ordinaria resta ON secondo la ricevuta 275: questo rilascio conserva il protocollo, le chiavi, le lease e i timer, senza nuovo dispatch policy, Rules, Functions, Storage, indici, claim o IAM. Nessuna prova autenticata o certificazione generale di telefoni/PWA deriva dal deploy. Stato di confezionamento e ricevute successive in [STATO](STATO.md#temi-rilascio-1276-stato-2026-11-15).


<a id="temi-annotazione-incarico-2026-11-15"></a>

## Temi — mappatura dinamica e undici correttivi autorizzati, 15/11/2026

Esecuzione locale completata: undici correttivi, registro e grafo dei collegamenti, matrice dinamica e controlli negativi. [Esiti e limiti](../evidenze/COLLAUDI.md#temi-dinamici-ui275-2026-11-15). Il successivo ordine di rilascio 1.2.276 sopra supera il limite locale; il seguito complessivo resta distinto nella #313.

Dopo la prima annotazione, Diego ordina esplicitamente di estendere la mappatura a popup e stati dinamici, correggere le [undici segnalazioni UI275](PROGRAMMA.md#temi-segnalazioni-1275-2026-11-15), verificare entrambe le grafiche con tutte le palette e registrare componenti, colori e test. Sono autorizzate implementazione e prove locali pertinenti, con produttori e CSS reali, dati sintetici e rete esterna bloccata. Ogni ID deve collegare pagina/stato, azione, componente, sorgenti, proprietà/ruoli cromatici e verifica riproducibile. Conservare colori funzionali e leggibilità, effetti Classica attenuati e confini Auth/Vault della cornice. Il vecchio limite alla sola annotazione è superato da questo ordine; quel primo ordine non comprendeva nuove prove su account reali o pubblicazione; l’ordine 1.2.276 sopra autorizza ora il rilascio Hosting. La disponibilità ordinaria della cornice e il rilascio completato sotto restano quelli già attestati.

Diego amplia poi il controllo alle opzioni di ogni pagina (QR, Ricerca, Impostazioni, informazioni delle fasce, sezioni del Profilo e viste aggiungi/modifica, nuova azienda/account/destinatari, allegati, guide, conferme ed errori) e ordina di passare **questo secondo lavoro a Claude**, informandolo dei difetti osservati. Consegna pubblicata nella [#313](https://github.com/Diego-Stack-ai/App-Codici-Password/issues/313) e notificata nel thread #308; presa in carico ancora da confermare. Codex completa gli undici correttivi e il primo banco; Claude riceve il giro completo e gli ulteriori rilievi su checkout separato, riusando la consegna Codex ed evitando modifiche sovrapposte. Nessun utente Auth o dato reale viene creato per questo audit.

<a id="cornice-ordinaria-1275-incarico-2026-11-14"></a>

## APP 1.2.275 — ordine eseguito, ricevuta 15/11/2026

UI e cornice ordinaria pubblicate sul master **44a64edf7e9d3d15a041df50ca5c3d7d0349a06f**: Rules #1167, Hosting #1168, verifica pubblica e attivazione policy #2 riusciti; disponibilità ordinaria ON confermata il **14/11 alle 23:58:56 CET**. [Ricevuta e limiti](../evidenze/COLLAUDI.md#cornice-ordinaria-1275-verifiche-2026-11-14), [riscontro GitHub](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/311#issuecomment-6885570026). I clic production sono stati eseguiti da Codex su delega esplicita di Diego. Questo completamento non certifica né avvia automaticamente nuove prove fisiche.

Diego ordina a Codex la correzione descritta nella relazione, l'aggiornamento GitHub, l'avviso a Claude e il deploy **senza attendere il GO di Claude**; chiarisce poi esplicitamente **«Anche cornice per tutti gli utenti»**. Sono autorizzati implementazione, prove pertinenti, commit/push/PR, merge con CI verde, Rules e Hosting sullo stesso master e attivazione finale della policy ordinaria verificata. Questa scelta supera l'attesa di Claude e l'OFF come destinazione finale, senza sostituire i controlli di sicurezza o inventare PASS fisici. Le protezioni production restano invariate; Codex conserva la delega esplicita a eseguire il clic per questo rilascio.

Preparazione eseguita sul ramo `codex/classic-effects-1.2.275-20261114`, produzione di partenza 1.2.274 / 51ff1673. Le ricevute già revisionate della #310 sono integrate nella #311; #301/#304/#307 restano distinte. UI: attenuare ombre decorative, conservare riempimenti leggibili e palette, gradiente originale invariato, vetro più discreto in entrambe le grafiche. Cornice: tutte le 22 route private, utenti verificati ammessi dal fence, nessun filtro browser o prestito di chiavi fra UID; aggiornare insieme client e Rules.

Policy cloud ordinaria esatta `{schemaVersion:2, version:2, enabled:boolean}`, senza UID destinatario o claim pilot. Il permesso interno resta personale e finito: conferma server valida per cinque minuti, rinnovo server coalescente soltanto nell'ultimo minuto e mai da cache/attività; rinnovo dell'ammissione distinto da rinnovo dell'inattività. I vecchi client rifiutano v2 e i nuovi rifiutano il pilot v1. OFF, perdita di autorità, errori, cambio UID/fence e scadenza continuano a bloccare. Una sospensione che supera la lease richiede un nuovo sblocco.

Distribuiti prima Rules, poi Hosting verificato, infine policy tramite l'operazione amministrativa limitata al singleton, con precondizione e rilettura. Nessun nuovo utente, claim, ruolo IAM, migrazione Vault, Function, Storage o indice. Il pilot è ritirato e la disponibilità ordinaria è attiva. Restano non attestati C1 residua, D15 in produzione, telefoni/PWA e D18 attraverso due rilasci; i sei PASS storici non diventano prove della 275 per effetto del deploy.

<a id="rilascio-ui-1274-incarico-2026-11-14"></a>

## APP 1.2.274 — rilascio completato; seguito cornice da preparare, 14/11/2026

Ordine diretto di Diego **«merge e deploy»**, dopo il [GO Codex](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/308#issuecomment-6883698758) e CI verde su c93cb4d. La #308 e gia integrata nel merge **a288023ca1287daa29f4c637160e6762404af090**. Codex prepara il solo pacchetto operativo sul ramo **codex/release-ui-1.2.274-20261114**: bump canonico 1.2.274, riferimenti asset/cache/precache, riesame del catalogo aiuti con reviewedAppVersion allineato, documenti esistenti e manifest generato su SHA pulito. Nessuna nuova modifica UI o funzionale rispetto alla fonte approvata; confronto indipendente del diff dopo normalizzazione delle versioni.

L'ordine è completato: #309 revisionata sul candidato **8dab73d48d1892dacc89d03340e198b9710347b4**, check verdi e integrazione nel master **51ff1673b0ebddc0e2bdc52443a21d146d2835d3**; [Hosting #1163](https://github.com/Diego-Stack-ai/App-Codici-Password/actions/runs/43640799691) riuscito. Codex ha eseguito l'approvazione production su delega esplicita di Diego nella sessione GitHub Diego-Stack-ai, conservando le protezioni e i permessi. [Verifica pubblica completa e ricevuta](../evidenze/COLLAUDI.md#rilascio-ui-1274-verifiche-2026-11-14).

Diego chiarisce il seguito: preparare la cornice ordinaria per **tutti gli utenti e tutte le pagine private**, indipendentemente dal numero attuale di utenti, conservando isolamento delle chiavi in RAM, inattività, logout e revoca. Chrome su PC, Android e iPhone sono i primi ambienti da collaudare; nessun blocco user-agent è richiesto. Il [percorso concreto](PROGRAMMA.md#rilascio-ui-1274-programma-2026-11-14) distingue l'ammissione ordinaria dal vecchio pilot e conserva i sei PASS QA2/Chrome Windows/1.2.270 senza ripetizioni automatiche.

Canary **OFF secondo Diego**, senza rilettura amministrativa. La preparazione del seguito è distinta dall'attivazione e da nuove prove autenticate: nessun account QA2/personale, claim, singleton, Rules, Functions, Storage o nuovo collaudo C1 è stato modificato o eseguito da questo rilascio. [Stato](STATO.md#rilascio-ui-1274-stato-2026-11-14). Le ricevute documentali #301/#304/#307 restano PR distinte, senza merge implicito; la nuova ricevuta aggiorna soltanto i documenti esistenti e non richiede un altro deploy.

<a id="mappa-visiva-incarico-2026-11-14"></a>

## Mappa visiva e colori — passaggio a Claude, 14/11/2026

Diego ordina di affidare a Claude l'intero seguito di mappatura e correzione UI, incluse Impostazioni e widget: Codex consegna la sua patch [nel commento della #283](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/283#issuecomment-6874217159) e sospende le modifiche applicative. Claude prepara la candidata unica #305 (strumento `audit:visual-map`, giro 1 dei colori fissi, patch Codex integrata) e la sottopone alla revisione di Codex; merge, versione 1.2.273 e deploy restano ordini distinti di Diego. Il giro sui testi a contrasto basso segue in una candidata successiva. [Stato](STATO.md#mappa-visiva-stato-2026-11-14). Canary **OFF secondo Diego**.

<a id="rilascio-ui-1272-incarico-2026-11-13"></a>

## APP 1.2.272 — confezionamento e rilascio Hosting autorizzato, 13/11/2026

Diego mantiene l'intensità corrente della palette con **«Proviamo così, saliamo poco alla volta»** e ordina **«Procedi»**, poi **«Fai anche deploy»**. La [decisione](DECISIONI.md#colori-intensita-rilascio-2026-11-13) autorizza la preparazione e il successivo rilascio solo Hosting CI, conservando revisione finale, check verdi e approvazione production personale. La #302 revisionata su `d65871aa` è unita in master **`0ffc0a3947f5131409053e2d0885cc904e57cfef`**; la #283 è chiusa come confluita. Base della candidata e ramo: `0ffc0a39`, **`codex/release-ui-1.2.272-20261113`**.

Preparare **1.2.272** con il bump canonico, riferimenti versione/cache/precache e confezionamento del manifest; nessun aumento dell'intensità o altra modifica grafica rispetto al merge revisionato. Riesaminare il catalogo aiuti e allineare `reviewedAppVersion`: il contenuto è invariato, con `contentVersion=13`, 31 pagine, 126 istruzioni e 111 target. Registrare i risultati effettivi dei controlli locali pertinenti e della verifica del manifest/header sullo SHA pulito; la candidata resta **DA_VERIFICARE** fino a nuova revisione di Claude e CI sul proprio SHA, senza auto-approvazione.

Dopo il GO finale e i check richiesti verdi, integrare la candidata e avviare il workflow Hosting già autorizzato, verificando SHA e scope; il clic **Approve and deploy** resta di Diego. Seguire il rilascio e verificarne online versione, manifest, hash e intestazioni per pagina, poi pubblicare la ricevuta. Nessun deploy dal PC, modifica workflow, Rules, Functions, claim, singleton, credenziali o cornice. Canary **OFF secondo Diego**, senza nuova rilettura amministrativa; nessun accesso QA2 o account personale. Il giro breve post-rilascio richiede un proprio ordine e non è incluso. [Stato](STATO.md#rilascio-ui-1272-stato-2026-11-13), [sequenza](PROGRAMMA.md#rilascio-ui-1272-programma-2026-11-13), [verifiche](../evidenze/COLLAUDI.md#rilascio-ui-1272-verifiche-2026-11-13).

I checkpoint sottostanti conservano i propri ordini ed esiti storici; non dichiarano lo stato della nuova candidata o della produzione.

<a id="ui-color-contract-incarico-2026-11-13"></a>

## Abbinamenti dei colori — contratto e banco locale, 13/11/2026

Diego chiede come conservare gli abbinamenti dei colori quando Graphify non li rappresenta e ordina **«Procedi»** alla proposta di ruoli CSS condivisi, contratto esistente e regressioni browser. Il lavoro parte dal correttivo di Claude per la #283, **`0f448a33311ef29da1e73bd93e5a691588914b04`**, su ramo separato **`codex/ui-color-contract-20261113`**; non modifica il ramo di Claude né considera il correttivo già approvato da Codex.

Perimetro: [contratto degli abbinamenti](../regole/INTERFACCIA.md#ui-color-contract-2026-11-13), registro di prova `scripts/ui-color-contract.json` e test locali che lo consumano con i fogli reali dei componenti censiti, sette palette × chiaro/scuro, composizione delle opacità e verifica dei gradienti. Conservare le sorgenti CSS dei valori e i controlli negativi; non duplicare le palette nel registro. Aggiornare i soli Markdown esistenti pertinenti, mantenendo l'elenco chiuso di 34. Nessuna estensione automatica di Graphify, estrazione semantica o installazione di hook è compresa.

Consegnare diff, risultati effettivi e limiti sulla candidata esatta per la revisione di Claude; stato **DA_VERIFICARE**, senza auto-approvazione. La 1.2.271 è già [pubblicata e verificata](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/300#issuecomment-6861098889); le ricevute della #301 restano una PR distinta in revisione. Questo incarico non ripete C1, non trasferisce PASS ai nuovi colori e non prepara un cambio versione. Canary **OFF secondo Diego**, senza nuova rilettura amministrativa. Nessun merge, deploy, dispatch produttivo, operazione Firebase/Google Cloud, singleton, claim, credenziale o file della cornice. [Stato](STATO.md#ui-color-contract-stato-2026-11-13) e [verifiche](../evidenze/COLLAUDI.md#ui-color-contract-verifiche-2026-11-13).

I checkpoint sottostanti conservano la cronologia; non riaprono incarichi conclusi o autorizzazioni di rilascio.

<a id="rilascio-ui-1271-incarico-2026-11-13"></a>

## Candidata APP 1.2.271 — preparazione e revisione, 13/11/2026

Ordine corrente di Diego: **«procedi»**, dopo aver precisato che vuole pubblicare l'app con UI, font e cornice ed e consapevole che le evidenze raccolte riguardano Chrome Windows, mentre gli altri browser restano da verificare. E autorizzata la preparazione completa e verificabile della candidata APP e della PR in bozza per Claude. L'ordine non sostituisce i gate di revisione e non autorizza il merge, il deploy o l'attivazione personale. Il checkpoint solo documentale sottostante e il predecessore incorporato, non il perimetro della preparazione corrente.

Base `0a599364e6c1f269fddf5f5601949170c4e0dbf7`, ramo `codex/release-ui-1.2.271-20261113`. Comporre la UI della #283 alla fonte `9764c5906ef16d69daa1b8580da3ee248f84e737` con master, preservando runner e workflow C1 correnti, e includere il consolidamento delle ricevute `0f39df3c6bbe6b8cc8f6757d327187ee2c1a54cd`. Predisporre versione **1.2.271**, relativi riferimenti di cache/precache e manifest di rilascio; verificare coerenza, hash e modello degli header senza pubblicare. La cornice resta quella gia presente nella 1.2.270, salvo le modifiche UI revisionate della fonte.

Eseguire i controlli locali pertinenti, compresi quelli documentali e il banco browser locale, poi consegnare diff, esiti effettivi e limiti sulla candidata esatta. Stato **DA_VERIFICARE** fino alla revisione di Claude sullo SHA finale e ai check richiesti; nessuna auto-approvazione e nessun esito inventato. I sei PASS QA2 / Chrome Windows / 1.2.270 restano evidenze della vecchia versione: il giro breve del nuovo pacchetto richiede ambiente e ordine propri e non e compreso come prova produttiva automatica.

Canary **OFF secondo Diego**. Nessuna prova su produzione, merge, dispatch, approvazione production, deploy, operazione Firebase/Google Cloud, modifica singleton/claim/credenziali o passaggio all'account personale. Nessuna implementazione dei seguiti sicurezza/efficienza su enum DIAG o ricariche standalone. Conservare i contratti e i gate C1/UI, l'elenco chiuso di 34 Markdown e il corpo generato dell'audit QA finale; aggiornare soltanto i documenti esistenti pertinenti. [Stato](STATO.md#rilascio-ui-1271-stato-2026-11-13), [verifiche](../evidenze/COLLAUDI.md#rilascio-ui-1271-verifiche-2026-11-13) e [sequenza](PROGRAMMA.md#rilascio-ui-1271-programma-2026-11-13) distinguono questa preparazione dai successivi ordini.

<a id="cornice-c1-fase1-incarico-2026-11-13"></a>

## C1 fase 1 — consolidamento delle ricevute prioritarie, 13/11/2026

Seguito della verifica e del consolidamento richiesti da Diego, dopo la [correzione e conferma di Claude sulla #299](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/299#issuecomment-6857416470): predisporre la candidata documentale dei sei sottocasi prioritari gia accettati su QA2 / Chrome Windows / v1.2.270. La richiesta di riesaminare gli esiti storici non autorizza a ripetere D02, D04-core o D05-A; il riscontro di Claude conferma che non occorre farlo.

Base master `0a599364e6c1f269fddf5f5601949170c4e0dbf7`, ramo `codex/c1-phase1-receipts-20261113`. Perimetro: contenuto di quattro Markdown esistenti, **COLLAUDI, STATO, INCARICO_CORRENTE e PROGRAMMA**. Elenco chiuso a 34 invariato. Le [evidenze](../evidenze/COLLAUDI.md#cornice-c1-fase1-prioritari-2026-11-13) riportano i GO individuali e consolidato, distinguono osservazioni di Diego/verifica Codex/rapporti PRE, mantengono i tentativi esclusi o limitati separati e attribuiscono l'OFF all'operatore. Nessun dato personale, identificativo di account, credenziale o testo libero di errore nei documenti.

Registrare separatamente il gruppo di occorrenze storiche `ERROR_FRAME_OPERATION`: il ricordo acquisito riguarda soltanto Home del 13/11; per i due episodi dell'11/11 non e ancora acquisito. La diagnosi piu precisa tramite enum chiuso e il rilievo sulle ricariche standalone sono [seguiti pianificati](PROGRAMMA.md#cornice-c1-fase1-seguito-2026-11-13), non implementazioni autorizzate da questa consegna. Gli orari originali prevalgono sulle sintesi: eventuali discordanze sono esplicite nelle evidenze e da riallineare in revisione, senza inventare causalita o cambiare i sei PASS.

Consegna: diff documentale, controllo di coerenza e `npm run test:docs`, candidata per revisione Claude sullo SHA esatto, stato **DA_VERIFICARE**, senza auto-approvazione. Pubblicazione della PR e passi successivi restano nei rispettivi ordini di Diego. La candidata non dichiara C1/C2 complete o CORNICE CHIUSA; conserva D15, altri ambienti/sottocasi, fase personale e D18 aperti. Il successivo candidato UI/font #283 richiede controlli e almeno un giro breve propri: nessun trasferimento dei PASS.

Canary **OFF secondo Diego**. Nessuna modifica a Frontend/cornice, workflow, versione, header, manifest/precache, Rules/Functions, claim, singleton, credenziali o servizi cloud; nessun nuovo giro, merge o deploy. I checkpoint sotto conservano le autorizzazioni e gli esiti precedenti, senza renderli nuovamente eseguibili.


<a id="cornice-c1-recaptcha-eccezione-2026-11-12"></a>

## C1 — strada A, eccezione reCAPTCHA stretta e registrata, 12/11/2026

Diego ordina **«Autorizzo la strada A: PR del solo runner con eccezione stretta e registrata per i messaggi nativi reCAPTCHA, banco RED → GREEN e negativi come indicato. Nessun giro senza mio ordine»**, dopo la [revisione Claude della ricevuta #5](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/297#issuecomment-6832293781). Base master `b2028a158e2374eff2e6069c663271064d62b129`, ramo codex/c1-recaptcha-native-exception-20261112. [Decisione e limiti](DECISIONI.md#cornice-c1-recaptcha-eccezione-2026-11-12).

Perimetro: solo runner/test e sei documenti esistenti pertinenti. Cambiare il criterio d'arresto soltanto per console error senza argomenti JS, origine Google e percorso reCAPTCHA da elenco chiuso, kind/tag OTHER e testo leggibile; esclusi segnali di risorsa o sicurezza. Registrazione obbligatoria e limitata nel rapporto candidato v4. Tutti gli altri canali, guardie QA2/pre-Master, primo fatal, deadline, timeout e assenza di retry invariati. Banco RED → GREEN e negativi richiesti; commit/push, PR in bozza e avviso Claude autorizzati.

Nessun app/cornice, workflow, versione, header, manifest/precache, Rules/Functions, segreto, logger o cloud modificato. Elenco di 34 MD invariato. Canary OFF secondo Diego, nessuna rilettura amministrativa. Nessuna esecuzione produttiva, merge, deploy o sesto giro: nuovi ordini personali e gate distinti dopo CI/revisione. Stato DA_VERIFICARE, nessuna auto-approvazione. I blocchi seguenti sono checkpoint precedenti.

<a id="cornice-c1-console-classificazione-2026-11-12"></a>

## C1 — classificazione chiusa dopo il quarto giro e la prova manuale, 12/11/2026

Diego ordina **«Pubblica la ricevuta e prepara la PR»**, dopo la [revisione Claude del quarto giro](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/296#issuecomment-6827859961) e la prova manuale autorizzata. [Ricevuta manuale pubblicata](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/296#issuecomment-6828585233); errore non riprodotto, nessun PASS C1. Base master `f5f0e0db1e4881c89a6b0ba4054aab3bd2d67634`, ramo codex/c1-console-categories-20261112.

Perimetro: solo runner C1, test locali RED → GREEN e i cinque documenti esistenti pertinenti. Rapporto candidato v3 con kind, origin, hasArgs e firebaseComponent chiusi: nessun messaggio, URL, stack, identificativo o valore degli argomenti. Preservare primo errore, fase, priorità, guardia prima della Master, timeout, arresto e assenza di retry. Gli indizi non provano origine o causa. Commit/push del ramo, PR in bozza e avviso per la revisione Claude autorizzati.

Nessun Frontend/cornice, workflow, versione, Rules/Functions, header, manifest/precache, segreto o cloud modificato. Elenco chiuso di 34 Markdown invariato. Canary OFF secondo Diego; nessuna rilettura amministrativa. Nessun merge, nuovo giro o deploy: ciascuno resta soggetto ai propri gate e a un nuovo ordine personale. Stato DA_VERIFICARE, nessuna auto-approvazione. I blocchi seguenti sono checkpoint precedenti.

<a id="cornice-c1-frame-entry-runtime-2026-11-12"></a>

## C1 — banco locale e PR dopo il runtime error del giro #3, 12/11/2026

Diego ordina: leggere la [revisione Claude della ricevuta #3](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/295#issuecomment-6823455981), preparare banco locale e PR come proposto. Base master `9ba1a034d75c034260ccd31fb10cfa1d317bc80a`, ramo codex/c1-frame-runtime-diagnostics-20261112. [Esito #3, OFF e limiti](../evidenze/COLLAUDI.md#cornice-c1-frame-entry-runtime-2026-11-12).

Perimetro: solo runner C1, suoi test e cinque documenti esistenti. Riprodurre in loopback il modello di ammissione asincrona interrotta da un goto concorrente; attendere invece la navigazione autonoma dell'app, mantenendo il budget iniziale e la guardia privata prima della Master. Aggiungere C1_FRAME_NOT_ENTERED e report v2 con fase/source/frame/tag/categoria host del primo errore, esclusivamente enum. Il modello locale non prova la causa produttiva; non modificare il logger per sostenere l'ipotesi.

Consegna autorizzata: verifiche locali, commit/push del ramo, PR in bozza e avviso per Claude. Elenco chiuso di 34 MD invariato. Nessun Frontend/cornice, workflow, Rules/Functions, versione, header, manifest/precache, credenziale o cloud modificato. Nessun token debug, self-hosted, retry o timeout ampliato. Stato DA_VERIFICARE, nessuna auto-approvazione. Merge e quarto giro restano distinti ordini personali dopo CI verde e revisione Claude; ON/dispatch/approvazione/OFF restano di Diego. Canary OFF. Le sezioni sotto sono incarichi e checkpoint precedenti.

<a id="cornice-c1-login-readiness-2026-11-12"></a>

## C1 — banco locale e PR del runner dopo NOT_READY, 12/11/2026

Diego autorizza il banco locale e poi una PR separata del runner, dopo la [revisione Claude della diagnosi](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/294#issuecomment-6821487581). Base master `25eb94fb571bb1ba8d235f77215b4eca51b141e4`, ramo codex/c1-login-readiness-20261112. La #294 è già integrata; [secondo giro BLOCKED e OFF](../evidenze/COLLAUDI.md#cornice-c1-runner-readiness-2026-11-12). Il GO della diagnosi non approva automaticamente il nuovo codice.

Perimetro: test RED del bootstrap ritardato con form reale e Auth inventata su loopback; attesa di body.revealed senza errori prima dell'unico submit; dialogo lingua reale gestito dal solo comando UI per utente esistente, senza scritture storage o reload del runner; codici chiusi distinti per login/route/risorsa/utente e dialogo non conforme. Guardia Resource Timing mantenuta. Budget iniziale unico di 30 secondi, anche per la verifica del token; errore precedente prevalente, OFF_REQUIRED e nessun retry. Test e documenti esistenti aggiornati, commit/bozza/avviso Claude autorizzati.

Nessun file Frontend/cornice o workflow, versione, Rules/Functions, header, manifest o precache modificato. Nessuna credenziale reale, ADC, operazione Firebase, token debug App Check o self-hosted. Canary OFF secondo Diego. **Terzo giro soltanto dopo PR, CI verde, revisione Claude e merge; merge e giro richiedono ciascuno il nuovo ordine personale di Diego.** La pubblicazione UI/caratteri #283 resta dopo C1. I checkpoint seguenti sono precedenti a questo incarico.

<a id="cornice-c1-auth-diagnostica-2026-11-12"></a>

## C1 — sottocodici diagnostici dopo il primo giro bloccato, 12/11/2026

Diego ordina una PR diagnostica dopo la [revisione Claude della ricevuta C1 #1](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/293#issuecomment-6819787795): sostituire il generico C1_AUTH_BLOCKED con sei sottocodici fissi, test locali e valutazione dell'opzione A (runner self-hosted sul PC con Chrome visibile). Base master `cd05b44e26792a70fe7f37e43be5172dfc75f81d`; ramo separato codex/c1-auth-diagnostics-20261112. La preparazione comprende commit, PR in bozza e avviso a Claude, non merge o nuova esecuzione.

Perimetro eseguibile: soltanto contratto dei codici C1, classificazione degli errori HTTP per host esatto, email non verificata/utente non pronto, stati e relativi test. Dopo il [GO Claude su 079c6ed2](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/294#issuecomment-6820120068), condizionato alla CI, Diego riporta e fa proseguire la raccomandazione: anche un 400 App Check deve mantenere la categoria, con quattro C1_HTTP_FAILURE_* per gli altri status almeno 400. I 401/403 restano Auth/BLOCKED, gli altri HTTP restano FAIL. Il nuovo delta richiede riesame Claude; il GO precedente non copre automaticamente il seguito. Nessun URL, identificativo o messaggio libero aggiunto al rapporto; prima anomalia e nessun retry conservati. Frontend/cornice, workflow, headless, credenziali, timeout, versione, Rules/Functions, header, manifest e precache restano invariati. L'opzione A è [solo valutata](../procedure/COLLAUDI.md#cornice-c1-self-hosted-valutazione-2026-11-12), senza installazione o registrazione di runner.

Il primo giro, autorizzato separatamente e approvato personalmente da Diego, è **SETUP BLOCKED**, nessun caso C1 completato; [ricevuta, OFF e limiti](../evidenze/COLLAUDI.md#cornice-c1-primo-giro-2026-11-12). Canary OFF confermato da Diego, nessuna rilettura amministrativa. **Nessun nuovo giro prima della revisione Claude di questa PR e di un nuovo ordine personale di Diego.** Nessun deploy o operazione Firebase. Le sezioni successive conservano i checkpoint precedenti.

<a id="cornice-c1-e2e-incarico-2026-11-12"></a>

## C1 — PR dedicata al workflow manuale, 12/11/2026

Diego autorizza la PR per rendere disponibile il workflow C1 e l'avviso a Claude. Base master `6dd80df1ee7be63550583b89bde6b326ad8122b5` dopo il merge ordinato della #292, con [GO sul codice 45f50a9e](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/292#issuecomment-6812002019) e CI verde. L'environment e i segreti sono stati configurati privatamente da Diego; [osservati soltanto nomi/presenza e protezioni UI](../evidenze/COLLAUDI.md#cornice-c1-workflow-config-2026-11-12), nessun valore letto da Codex.

Perimetro: spostamento del YAML revisionato in .github/workflows, rimozione della copia scripts/workflows, test del file installabile e aggiornamento dei Markdown esistenti pertinenti. Corpo eseguibile del workflow e adapter invariati; avvio esclusivamente workflow_dispatch. Test locali con fixture sintetiche e rete esterna bloccata, PR separata e nuovo GO/NO-GO di Claude sullo SHA candidato. **Nessun merge, dispatch o esecuzione produttiva, deploy, intervento Firebase, accesso ai valori dei segreti o modifica del canary. Canary OFF secondo Diego.** Dopo revisione/CI fermarsi prima di nuovi ordini personali. Nessun file della cornice o versione cambia.

Seguito di Diego nella stessa chat: **«approvo»** alla proposta AUTO + giro breve sui dispositivi. Registrare la [decisione sul metodo](DECISIONI.md#cornice-c1-auto-giro-breve-2026-11-12) nella #293, con raccordi a piano/matrice/stato. Questo seguito aggiunge DECISIONI ai sei MD già toccati e non cambia YAML, adapter o esiti. Matrice 19×4 come indice della copertura, nessuna conversione di emulazioni/NE/FAIL in PASS; residui fisici, fase personale e C2 restano aperti. Nessuna autorizzazione operativa aggiuntiva.

### Checkpoint #292 — preparazione precedente, conclusa con merge autorizzato

Diego autorizza una sola PR in bozza con piano E2E della matrice C1, solo QA2 con futuri segreti GitHub e mai account personali, e codice se verificabile localmente. Nessuna esecuzione in produzione, merge, deploy, operazione Firebase o cambio interruttore; canary OFF. Non attendere Claude fra i passi di preparazione locale: Claude rivede la consegna complessiva. In parallelo revisione readonly della #283, grafica e tipografia, con GO/NO-GO sulla PR; nessuna modifica UI di Codex.

Il [piano e adapter candidato](../procedure/COLLAUDI.md#cornice-c1-e2e-piano-2026-11-12) distingue codice, test locali e prove fisiche. Dopo il [GO Claude sul solo piano/prototipo f2ad012d](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/292#issuecomment-6810738784), Codex prosegue la preparazione già autorizzata: adapter QA2, proposta workflow non attiva, CI locale integrale e vincolo QA2 solo sintetica. Il nuovo codice richiede nuova revisione sullo SHA finale; nessuna autorità produttiva discende dal primo GO. Nessuna versione o cornice modificata. Avviso a Claude nella medesima bozza #292 e monitoraggio della revisione; produzione/merge restano riservati a un nuovo ordine di Diego.

Le ricevute #289 → #290 → #291 sono già unite nell'ordine autorizzato, master finale `8afadf8e80ff8b52e789530a6619698d7b4f7869`, [ricevuta GitHub](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/278#issuecomment-6809075057). Solo documenti, nessun rilascio. I checkpoint sottostanti precedono questi merge.

## C1 QA2 — D05-A Chrome, ricarica con nuovo sblocco e OFF — 11/11/2026

Diego chiede tutti i passi del prossimo test prima di iniziare. Riceve D05-A, limitato alla ricarica dell'intera cornice sulla pagina Account Personali: ON personale, sblocco iniziale, ricarica dal pulsante Chrome, un nuovo sblocco, copia DIAG e OFF. Conferma **stessa pagina e categoria dopo la ricarica, una sola Master dopo Ricarica, sempre app.html e Spento**. Il rapporto di 66 eventi conserva i 47 precedenti e comprende il PAGEHIDE intenzionale del padre seguito dal nuovo ingresso Account, senza altri blocchi/errori nel segmento. [Ricevuta e limiti](../evidenze/COLLAUDI.md#cornice-c1-d05a-ricarica-270-2026-11-11).

Si registra PASS del solo D05-A QA2/Chrome/1.2.270, non una misura diretta RAM o un PASS di tutto D05; altri sottocasi e ambienti restano da provare. Ultimo stato OFF secondo l'operatore; nessuna nuova accensione implicita o operazione amministrativa di Codex. Si estende la bozza #291 con questo seguito e nuovo avviso readonly a Claude sul nuovo head; il precedente GO 5ca66ce0 non viene riutilizzato per il nuovo delta. #289 e #290 restano invariate, nessun ordine di merge eseguito. Solo ricevute esistenti, nessun codice, timeout, test runtime nuovo/rieseguito, credenziale o deploy. I checkpoint sotto precedono D05-A.



## C1 QA2 — riprova continua D04 Chrome e OFF confermato — 11/11/2026

Diego conferma le tre destinazioni del giro precedente e chiede tutti i passi prima di iniziare, per ripetere la sequenza completa entro tre minuti senza attendere la chat fra i clic. Riceve preparazione, sette passi, copia DIAG e spegnimento finale; riferisce **sette passaggi corretti, nessun doppio salto, nessuna nuova Master durante i sette passaggi, sempre app.html e Spento**. Il rapporto di 47 eventi conserva i precedenti 34 e aggiunge un segmento pulito di un ingresso e nove uscite in 98,467 secondi, senza nuovi blocchi o errori. [Ricevuta e perimetro del PASS](../evidenze/COLLAUDI.md#cornice-c1-d04-continuita-270-2026-11-11).

Si registra il PASS del sottocaso continuita e dei tre comandi nel percorso effettivo, soltanto QA2/Chrome/1.2.270; D04 complessivo resta incompleto/LIMITE per i controlli non esercitati, senza trasferire PASS a altri ambienti, fase personale o C1 complessivo. Ultimo stato OFF confermato dall'operatore; nessuna nuova accensione implicita. Nuova ricevuta sul ramo codex/c1-d04-continuity-receipts-20261111, base 0dd3b123: si preservano #289 e #290 gia revisionate, senza ordine di merge eseguito. Solo quattro Markdown esistenti, bozza e avviso readonly a Claude; nessun runtime, timeout, credenziale, operazione amministrativa o deploy di Codex. Gli errori tecnici storici restano non attribuiti. I checkpoint sotto precedono questa riprova.



## C1 QA2 — D04 manuale su Chrome, ricevuta separata e OFF — 11/11/2026

Diego prosegue C1 e conferma Home QA2 pronta in Chrome. Fornisce la baseline DIAG OFF, conferma la nuova accensione personale e Home nella cornice; Codex guida senza controllare la finestra Chrome o inserire credenziali. Dopo il dubbio sulla scorciatoia da tastiera, il percorso viene preparato e i comandi vengono distinti tramite i pulsanti: Indietro Chrome → Area Privata, Avanti Chrome → Account Personali, freccia interna → Area Privata. Diego conferma sempre app.html, Master ricomparsa ritenendo trascorsi tre minuti, rapporto copiato e infine Si, spento e salvato. [Evidenze e limiti](../evidenze/COLLAUDI.md#cornice-c1-d04-chrome-270-2026-11-11).

D04 resta parziale/NE per blocco e nuovo ingresso nel segmento, senza attribuire una causa ai due errori tecnici precedenti. D02 conserva il PASS limitato; altri casi/ambienti e fase personale non chiusi. Ultimo stato OFF secondo l'operatore; nessuna nuova accensione implicita. Il seguito viene preparato su codex/c1-chrome-d04-receipts-20261111, base 02beeb1b, con ricevute nei Markdown esistenti e bozza per Claude: la #289 gia revisionata rimane ferma al suo SHA e attende ancora l'ordine esplicito di merge. Nessun codice, test runtime aggiuntivo, nuovo rilascio o operazione amministrativa di Codex; nessuna modifica del timeout per far passare il caso. I checkpoint sotto precedono questo seguito.



## C1 QA2 — D04 Chrome inconcluso, nuova prova integrata e OFF — 11/11/2026

Diego prosegue D03 con i sottocasi visivi, link QR, copia fittizia e annullamento senza salvataggio; confronto standalone e parita complessiva ancora aperti. In D04 riferisce Indietro corretto ma Avanti Chrome non selezionabile, poi precisa di non ricordare con certezza se Indietro fosse del browser o interno all'app. Dopo una prima prova ausiliaria nel browser integrato, ordina di rifare la prova con fai tu. La lettura Chrome nativa era bloccata dallo strumento prima di qualsiasi clic; l'ausilio non sostituisce quella colonna.

Per la nuova prova Diego conferma personalmente enabled=true e inserisce la Master iniziale soltanto nell'app. Codex esegue nel browser integrato la sequenza reale Home → avatar Profilo → Home → Privato → Account Personali → Back browser → Forward browser → Indietro interno: destinazioni corrette e nessuna ulteriore Master osservata. Solo navigazione e osservazione UI, senza inserire password, aprire record, modificare dati o compiere operazioni amministrative. Al termine Diego conferma personalmente enabled=false: **ultimo stato OFF riferito**, nessuna rilettura/scrittura amministrativa di Codex. Il rapporto OFF vuoto precedente non ricostruisce D04; nessuna revoca live dedotta. Nessun nuovo tentativo nativo o riaccensione implicita. D02 Chrome QA2 resta PASS nel proprio perimetro; D01/D03/D04 e gli altri casi/ambienti rimangono incompleti/NE. [Ricevuta canonica](../evidenze/COLLAUDI.md#cornice-c1-d03-d04-270-2026-11-11). Aggiornamento delle sole ricevute esistenti e avviso readonly a Claude su #289/#278; nessuna correzione codice, nuova versione, merge, deploy, grafica o sicurezza pubblicata. I checkpoint sotto precedono l'ultima conferma OFF.

## Ripresa C1 su QA2 dopo la 1.2.270 — 11/11/2026

Diego ordina «procedi» alla guida C1 e conferma la versione 1.2.270. Chiarito che il primo rapporto appartiene all'account personale, esce da quello e accede a QA2; baseline OFF/registro attivo e tre minuti, poi cambia personalmente solo enabled a true e conferma. Nessuna operazione Firebase/Google Cloud, login o sblocco di Codex. Rimangono fase 1 individuale, scadenza concordata invariata e spegnimento personale alla prima anomalia; nessuna estensione al conto personale o ad altri utenti.

Codex guida un caso alla volta e annota soltanto esiti riferiti/osservati: **D02 PASS QA2 / Chrome desktop Windows / 1.2.270**, da conferme esplicite di Diego e due rapporti con segmento append-only; il primo rapporto senza Archivio non e dichiarato sufficiente. Profilo → Contatti positivo come solo sottocaso D03; D01/D03 e i casi restanti non sono chiusi. [Ricevuta canonica](../evidenze/COLLAUDI.md#cornice-c1-d02-270-2026-11-11). Sono aggiornate le sole ricevute nei documenti esistenti e l'avviso readonly a Claude sulla PR in bozza #289 e sulla #278. Nessun merge/deploy, nuova grafica, modifica sicurezza/cornice o auto-approvazione. I mandati successivi sono checkpoint precedenti.

## Rilascio 1.2.270 concluso, delega limitata alla #1088 — 11/11/2026

Dopo il GO Claude sul candidato finale della #288, Diego autorizza merge in master e avvio del solo Hosting CI 1.2.270. La PR e unita nello SHA cb48b7196a3816a62dda05d11e11ff4ca7c51d26, albero identico al candidato revisionato. Con successivo ordine esplicito Diego delega a Codex anche Approve and deploy **per la sola run #1088**: clic eseguito e approvazione production confermata via API, senza bypass o modifica delle protezioni. Per i rilasci successivi resta la normale approvazione personale; nessuna delega generale.

Deploy e confronto pubblico indipendente riusciti; [ricevuta canonica](../evidenze/COLLAUDI.md#cornice-riprendi-pubblicazione-1-2-270) pubblicata sulla #288 e sulla #278 per Claude. Sono autorizzate le sole ricevute nei documenti esistenti, su ramo separato e in bozza per revisione: nessun nuovo Hosting necessario per i Markdown. **Singleton OFF secondo l'ultima conferma di Diego**, nessuna lettura/scrittura amministrativa Firebase/Google Cloud, attivazione o modifica claim. C1 resta sospeso/NE, nuova riaccensione soltanto su ordine personale; nessuna pubblicazione di grafica o sicurezza. I paragrafi successivi conservano i mandati preparatori.

<a id="cornice-riprendi-incarico-2026-11-11"></a>

## C1 — correzione scelta della schermata bloccata, 11/11/2026

Diego sceglie l'opzione 3: titolo Vault bloccata e collegamento Sblocca e riprendi. Nel perimetro gia autorizzato delle correzioni emerse da C1, Codex prepara il solo aggiornamento di testo/traduzioni, candidata 1.2.270 con versionamento canonico, controlli pertinenti, documenti esistenti e PR in bozza per Claude. Ripresa della route validata e ripiego negato conservati; nessuna modifica a broker, ammissione, crittografia, diagnostica, Ricerca, grafica sperimentale, workflow, Rules o Functions.

Base codice pubblicata 6b61eead; ramo codex/vault-frame-resume-copy-20261111 dalle ricevute C1 1350971d. Diego conferma personalmente enabled=false prima della consegna; nessuna operazione Firebase di Codex. D01/D02 restano sospesi/NE. Revisione Claude sul nuovo head e ordine personale prima di merge/rilascio CI; nessun nuovo deploy implicito. [Decisione](DECISIONI.md#cornice-riprendi-scelta-2026-11-11), [ricevuta](../evidenze/COLLAUDI.md#cornice-riprendi-fix-2026-11-11). Gli incarichi sotto conservano i checkpoint precedenti.

## Priorita C1, revisione UI e sicurezza separata — 11/11/2026

Diego ordina, nell'ordine: guida manuale C1 su QA2 come priorita assoluta; revisione in sola lettura del pilota Profilo #283 al commit 5e6bd39 con GO/NO-GO sulla PR; avvio della sicurezza su ramo separato, un punto alla volta e avviso a Claude per ciascun passo. Nessuna pubblicazione di grafica o sicurezza fino alla fine C1. I file della cornice sono modificabili soltanto per correzioni emerse da C1, mantenendo revisione Claude e approvazione personale prima di merge e deploy CI.

La revisione UI richiesta e pubblicata come [REVISIONE CODEX - NO-GO sul commit esatto](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/283#issuecomment-6789523626), distinta dagli head successivi e senza modificare il lavoro di Claude. Ramo sicurezza codex/security-followup-20261111 aperto da 6b61eead; primo inventario ancora in preparazione, nessuna correzione o pubblicazione da dichiarare.

C1 ripreso personalmente da Diego dopo logout/login OFF e attivazione DIAG; nuovo enabled=true confermato e rapporto ammesso su 1.2.269. Guida un caso alla volta, arresto con enabled=false alla prima anomalia, nessuna operazione Firebase/Google Cloud al suo posto. [Riscontri parziali, non certificazione C1](../evidenze/COLLAUDI.md#cornice-c1-ripresa-2026-11-11). Le sezioni OFF sotto conservano i checkpoint antecedenti alla riaccensione autorizzata.

<a id="cornice-dialogo-rilascio-2026-11-11"></a>

## Rilascio 1.2.269 concluso, singleton OFF — 11/11/2026

Diego ordina di segnare pronta la #286, unirla dopo il GO Claude sullo SHA f25ed120 e preparare il solo rilascio Hosting CI, riservando a sé Approve and deploy. PR unita in **6b61eead6dc6791eafea15038486020d22267ac4**, albero identico al candidato revisionato e ramo conservato. La run #1075, già avviata personalmente da Diego, usa master e scope hosting; nessun avvio duplicato di Codex. Diego conferma il clic finale, registrato anche via API, e il rilascio riesce. Manifest, file/hash e intestazioni online verificati; dopo guida manuale e Ctrl+R Diego conferma **v1.2.269** su Chrome QA2.

Sono preparate le sole ricevute nei documenti esistenti su ramo separato, per revisione prima dell'integrazione; nessun nuovo rilascio è necessario per i Markdown. [Ricevuta](../evidenze/COLLAUDI.md#cornice-dialogo-pubblicazione-1-2-269). **Il singleton resta OFF fino a un nuovo ordine personale.** Nessuna attivazione, operazione amministrativa Firebase, nuova grafica o chiusura C1 deriva dal rilascio o dalla verifica della versione. D01 e revoca live restano da provare; la revisione produttiva finale di Claude resta distinta dal GO del codice. Le sezioni successive sono la cronologia preparatoria.

<a id="cornice-dialogo-fix-incarico-2026-11-10"></a>

## Correzione dialogo della cornice — PR in bozza autorizzata, 10/11/2026

Diego ordina un ramo dedicato e una PR in bozza con correzione del dialogo coperto dall'iframe, test che rilevi il difetto senza correzione e rapporto completo copiato nella PR per Claude cloud. Verifiche richieste: dialogo sopra iframe, iframe inert durante apertura, focus confinato, header effettivi, manifest e precache. Sono autorizzati implementazione, test locali sintetici, manutenzione dei documenti esistenti, commit/push, apertura bozza e avviso al revisore. Nessuna modifica a workflow, Rules, Functions, dati, credenziali o policy canary; **singleton OFF**, nessun merge o deploy senza revisione e nuovo ordine personale.

Candidata **1.2.269**, base master 41c63006, ramo codex/vault-frame-unlock-modal-20261110; [PR #286 aperta in bozza](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/286), codice 9e9488b8, rapporto pubblicato e Claude avvisato. [Contratto del dialogo](../regole/INTERFACCIA.md#cornice-dialogo-ui-2026-11-10), [evidenze e limiti](../evidenze/COLLAUDI.md#cornice-dialogo-fix-2026-11-10). Il rapporto pubblico non contiene UID, credenziali o dati personali; le prove locali non certificano i quattro ambienti fisici. Nuovo GO Claude sulla PR prima del seguito; la grafica sperimentale resta distinta e rinviata. I paragrafi successivi conservano i passaggi antecedenti.

## Conduzione manuale C1 QA2 — 10/11/2026

Ultimo ordine diretto: dopo il GO Claude sul PRE-OFF Chrome Windows riportato da Diego, accensione eseguita **da Diego in console**, cambiando solo enabled; guida Codex al primo accesso con DIAG e alla matrice C1 un caso alla volta, con annotazione degli esiti. Alla prima anomalia la prima azione e enabled=false, operata personalmente, prima di approfondimenti o nuovi tentativi. Codex non esegue operazioni cloud, login, sblocco o prove fisiche al posto dell'utente. Nessun UID nei rapporti; niente commit/push/merge/deploy impliciti o nuovi MD.

[Scadenza esplicitamente confermata](DECISIONI.md#cornice-c1-scadenza-2026-11-10): 18/11/2026 alle 23:59 Europe/Rome, senza modificare expiresAt. Diego conferma ON e poi lo spegnimento personale enabled=false; nessuna scrittura o rilettura cloud indipendente di Codex. **D01 ON sospeso, non PASS:** stato DIAG ammesso non attesta chiave sbloccata. Il seguito illustrato con due richieste Master riguarda Home e Impostazioni standalone dopo OFF ed e atteso; doppio clic sul collegamento Home Page da chiarire separatamente. Rapporto OFF ricevuto: diniego al nuovo ingresso confermato, revoca live e D06 non chiusi. Nessuna riaccensione dal seguito, niente D02; approfondimento in sola lettura sul primo sblocco e sull'uscita verso Home. [Ricevuta corrente](../evidenze/COLLAUDI.md#cornice-c1-qa2-2026-11-10); le sezioni successive descrivono i mandati preparatori antecedenti.

## Opzione A e chiusura dei punti della #285 — sola preparazione, 10/11/2026

Ultimo ordine diretto: istruzioni console per SA dedicato/ruoli minimi, delega Token Creator sul solo SA, ADC impersonata senza chiave privata; verifica offline della compatibilità del runner e aggiornamento della #285; revoca documentata. Nessuna operazione su Firebase/Google Cloud. [Procedura completa](../regole/RILASCIO.md#cornice-adc-impersonata-2026-11-10). Il [GO sospeso Claude](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/285#issuecomment-6766818781) richiede nuova revisione sul commit aggiornato: nessun GO dedotto dalle prove locali.

Si prepara anche --remove prima del passaggio fase/C2, preservando gli altri claim. Sono autorizzati solo file locali, test sintetici, documenti esistenti, commit/push e avviso a Claude. Nessun SA/ruolo/ADC creato o modificato, nessun token richiesto o runner lanciato sul cloud, nessun merge. **UID non riportato neppure nel dry-run**: l'ultimo ordine supera l'eccezione precedente. QA2 candidata, singleton reale parziale/spento e finestra sette giorni da concordare rimangono da verificare/approvare. Le istruzioni non concedono permessi per eseguirle automaticamente.

<a id="cornice-claim-preparazione-2026-11-10"></a>

## Cornice — runner del claim e piano in due fasi, solo preparazione

Ordini diretti di Diego del 10/11/2026: preparare lo script una tantum del solo claim `vault_frame_canary=true`, preservare tutta la mappa corrente, sola prova senza scritture, rilettura dopo aggiornamento, pubblicazione per Claude e arresto. Aggiornamento successivo: prima account di prova già popolato (QA2 **candidata**, ammissibilità da confermare con il revisore), poi account personale; UID esplicito come input privato, non visibile nei rapporti per l'ultimo ordine. [Decisione e limiti](DECISIONI.md#cornice-canary-due-fasi-2026-11-10).

Ramo `codex/vault-frame-claim-preparation-20261110`, base master `28c97128716deb804385a084088a6f4367a5bcc1`, dopo GO Claude e merge autorizzato #284. Sono autorizzati runner/helper/test locali, normale manutenzione dei documenti esistenti, commit/push e PR collegata alla #278 per revisione. Nessuna esecuzione Firebase del runner (anche dry-run), login amministrativo, cambio di singleton/claim/utente, creazione QA, modifica workflow/Rules/Functions/runtime, merge, deploy o attivazione. Token e dati sensibili esclusi; nessun UID in chat, PR o rapporti, incluso dry-run. L'eccezione iniziale è superata.

Il documento reale è stato predisposto manualmente da Diego con quattro campi, `enabled=false` e UID personale, senza `expiresAt`: preparazione parziale verificata via UI, non autorizzazione o documento pronto per l'apply. UID non riportato. La scelta QA2 non lo cambia automaticamente; scadenza sette giorni da concordare prima dell'attivazione. Il nuovo runner deve distinguere lo staging incompleto e negare apply finché mancano precondizioni complete. [Procedura](../regole/RILASCIO.md#cornice-claim-runner-2026-11-10), [evidenze e lista C1](../evidenze/COLLAUDI.md#cornice-claim-candidato-2026-11-10). Consegna → revisione Claude → approvazioni separate dei passi reali. I checkpoint seguenti sono cronologia.

<a id="ui-claude-incarico-2026-11-10"></a>

## Revisione UI affidata a Claude — tappa 0

Con la scelta **«A»** Diego affida a Claude l'esecuzione della revisione UI e a Codex la revisione del suo lavoro; Codex resta esecutore unico della cornice (PR #278) e poi dei punti di sicurezza. Le due aree non si sovrappongono: Claude non modifica file della cornice, workflow, Rules, Functions o configurazioni cloud.

Tappa corrente: soltanto decisione e [contratto UI](../regole/INTERFACCIA.md#ui-tre-livelli-2026-11-10), sul ramo `claude/awesome-keller-kt4v9t` allineato a `fafd064a`. La tappa pilota (componenti + Profilo privato) inizia dopo l'integrazione della PR #278. Claude non incrementa la versione, non unisce e non pubblica; ogni documento condiviso riceve solo sezioni proprie datate. Nessun nuovo Markdown: elenco fermo a 34.

<a id="cornice-b35-modello-incarico-2026-11-10"></a>

## Cornice B3.5 — prescrizione sul modello HTTP, prima dell'attivazione

Ordine diretto di Diego del 10/11/2026 dopo il [GO B3.5 di Claude con prescrizione](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/278#issuecomment-6763989370): allineare modello degli header alla normalizzazione osservata in Hosting, aggiungere tre probe e pubblicare l'avviso di revisione sulla #278. La #278 è già unita: seguito separato sul ramo `codex/hosting-header-normalization-20261110`, base `79ebd9b8014c606ecdea9f6a4ce696e674d90c0a`; eventuale nuova PR collegata subito sulla #278.

Autorizzati soltanto script di verifica, test, documenti esistenti, commit/push e avviso. Nessun cambiamento al runtime pubblico, firebase.json, workflow, Rules, Functions, versione o dati; nessun merge, deploy, singleton, claim o attivazione. Nuovo GO Claude prima del seguito, poi ogni passo richiede l'approvazione personale di Diego. Durata canary scelta resta sette giorni; provisioning non eseguito da questa consegna. [Evidenze e limiti](../evidenze/COLLAUDI.md#cornice-b35-modello-2026-11-10). I checkpoint sotto sono cronologia, non istruzioni operative correnti.

<a id="cornice-b3-consegna-workflow-2026-11-10"></a>

## B3 — consegna del workflow, arresto dopo il singolo passo

Diego trasmette il [GO DIAG di Claude](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/278#issuecomment-6758777089) sul commit `2d53604ee0662e49389318c31288ef58cc999d82` e ordina di procedere un passo alla volta. Passo corrente: consegnare il file completo del workflow da caricare personalmente sul ramo della PR #278, con hash verificato. Dopo la consegna Codex si ferma e attende approvazione; nessuna applicazione del workflow, merge, dispatch o operazione Firebase da questo passo.

Decisioni di Diego: durata del canary **7 giorni**, distinta dalla conservazione DIAG; singleton creato da lui in console seguendo istruzioni successive; claim tramite script una tantum da preparare in un passo successivo e far rivedere a Claude prima di eseguirlo. Il Timestamp UTC effettivo sarà concordato vicino all'attivazione, senza far partire oggi la finestra. Nessuno script amministrativo eseguito o singleton creato ora. [Procedura e gate](../regole/RILASCIO.md#cornice-b3-piano-2026-11-10). I checkpoint seguenti conservano lo storico; prevale questo ordine limitato.

<a id="cornice-diag-incarico-2026-11-10"></a>

## DIAG prima di B3 — ordine di Diego, candidata da rivedere

Diego ordina il registro locale e la sezione Cornice sulla PR #278: default spento, allowlist chiusa e soli cinque campi non identificanti, 200 eventi/7 giorni, cancellazione su logout/cambio account, copia e cancellazione senza rete; contratti SICUREZZA/INTERFACCIA e rapporto per ogni FAIL C1. Sono autorizzati implementazione, test locali, documenti esistenti, commit/push sul medesimo ramo e avviso **PASSO DIAG COMMITTATO**, poi revisione Claude. Nessuna operazione Firebase, workflow, merge, provisioning o deploy.

Il [GO di Claude sul piano B3](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/278#issuecomment-6757843877), commit c79770f6, resta approvazione del solo piano; DIAG cambia i byte di Hosting e deve ricevere il proprio GO prima della prosecuzione B3 e della revisione dello SHA finale. Canale amministrativo, applicazione CI, durata/scadenza e approvazioni personali non sono decisi da questo passo. Non assumere 7 giorni di canary dalla proposta del revisore; i 7 giorni del journal sono un limite diverso.

Candidata sempre 1.2.268, produzione attestata 1.2.267. [Contratto dati](../regole/SICUREZZA.md#cornice-diag-sicurezza-2026-11-10), [UI e costo statico](../regole/INTERFACCIA.md#cornice-diag-ui-2026-11-10), [evidenze e lista C1](../evidenze/COLLAUDI.md#cornice-diag-verifiche-2026-11-10). La matrice aggiunge D19 DIAG: 19 casi/quattro ambienti, tutti NE. Nuova grafica e altri rilievi separati, 34 MD invariati; i checkpoint seguenti sono cronologia.

<a id="cornice-b3-preparazione-2026-11-10"></a>

## Cornice B3 — preparazione soltanto, in attesa di revisione

Diego trasmette il [GO D11 di Claude](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/278#issuecomment-6757406980) su `3820afe6be11fbdb1c1c724592232c5ad36e8503` e ordina: «prepara B3 e pubblica l’avviso; non eseguire nulla sul cloud prima della revisione di Claude e della mia approvazione». CI D11 #1049 verde, deploy saltato. Il mandato abilita solo pacchetto locale, test, documenti esistenti, commit/push sul ramo codex/vault-frame-lab-20261109 e avviso PASSO B3 COMMITTATO sulla #278. Non abilita merge, modifica del workflow attivo, workflow_dispatch, approvazioni production, letture/scritture Firebase o attivazione.

Il [piano canonico B3](../regole/RILASCIO.md#cornice-b3-piano-2026-11-10) propone scope CI fisso vault-frame-rules, solo Firestore Rules, poi distinta run Hosting sul medesimo SHA finale approvato. Un pianificatore non eseguibile genera il file completo della proposta in .codex-tmp; verificatore/test ne preparano il supporto, senza applicare la modifica al workflow. Provisioning privato dopo i deploy verificati: un solo UID confermato di Diego, singleton disabilitato, conservazione/verifica degli altri claim in finestra a scrittore unico, attivazione con precondizioni come ultimo passo. UID, canale amministrativo e scadenza UTC sono ancora da verificare/approvare, non scelti o scritti da B3. Nessuna nuova Function necessaria.

A fine passo: avviso con SHA completo/file/test/limiti e attesa del GO B3 di Claude sul pacchetto. Applicazione CI e successivo candidato finale richiedono ordine specifico, hash uguale alla proposta, nuovi check/revisione e approvazione personale prima di merge o Firebase. Produzione 1.2.267; candidata 1.2.268, permesso reale non predisposto da questo lavoro; C1 interamente NE, nuova grafica separata e MD fermi a 34. I checkpoint D11 e precedenti conservano la cronologia; prevale questo solo incarico preparatorio.

<a id="cornice-d11-2026-11-10"></a>

## Cornice D11 — notifiche corrette nella candidata, revisione richiesta

Diego trasmette il [GO B2 di Claude](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/278#issuecomment-6753602102) su `70180aaffba629d112d235d93dddd0344f7f2c75`, CI #1048 verde e deploy saltato, e autorizza la correzione D11 più le integrazioni della lista. Codex rimane unico esecutore sulla PR #278. Il nuovo intento FCM aggiorna soltanto il figlio della cornice pronta, dopo validazione e ammissione fresca; ACK correlato entro 1500 ms, altrimenti ripiego openWindow. Nessun nuovo sblocco, chiave o privilegio viene trasmesso dal worker. Finestra visibile/focalizzata preferita e percorso ordinario conservato in assenza di cornice.

La [lista C1](../evidenze/COLLAUDI.md#cornice-b2-lista-2026-11-09) aggiunge safe area verticale/orizzontale e version skew, con priorità PWA iPhone e Chrome desktop, poi Safari e Android. Tutti i 18 casi rimangono NE sui quattro ambienti; il version skew richiede un rilascio successivo. [Prove e limiti D11](../evidenze/COLLAUDI.md#cornice-d11-verifiche-2026-11-10): il fallback nativo di una PWA e l'aggiornamento effettivo del worker FCM sono da collaudare, distinti dalla continuità provata nel percorso ACK.

Il passo corrente termina con commit/push e avviso PASSO D11 COMMITTATO sulla #278, poi attende il GO di Claude sul nuovo SHA. **Nessun B3, merge, provisioning, UID/claim, modifica Rules/Functions/workflow o deploy** da questa correzione. Produzione 1.2.267, candidata ancora 1.2.268. Le sezioni B2/B1 sotto sono checkpoint storici superati dai rispettivi GO, non richieste di ripetere quei passi.

<a id="cornice-b2-2026-11-09"></a>

## Cornice B2 — lista fisica, in revisione

[GO B1 di Claude](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/278#issuecomment-6753223333) su `0d861eb093626b9e0828848fef80c83c1b0e3aee`, CI #1047 verde (3438 PASS/0 FAIL/10 skip), sblocca soltanto B2. Preparata la [lista fisica e matrice C1](../evidenze/COLLAUDI.md#cornice-b2-lista-2026-11-09), quattro ambienti e sedici casi, tutti NE. Comprende rinnovo token del pilota dopo provisioning approvato, dieci pagine, timeout scelto/background, Auth/PRF/App Check, media, push, cronologia/link/ricarica, allegati/azioni sensibili, logout da altra scheda e criteri di arresto.

Rilevato nella lettura per B2 un gap concreto: il worker push ricarica ancora il WindowClient invece di inoltrare un intento alla cornice pronta. Registrato come aperto, da correggere e rivedere prima della proposta B3; non viene rinviata al telefono la scoperta né attribuito un PASS. B2 modifica soltanto documenti e attende il proprio GO. Nessun B3, merge, provisioning, nuovo UID/claim, deploy o test fisico; produzione 1.2.267. Le sezioni B1 seguenti sono cronologia del candidato approvato, non un NO-GO ancora corrente su B1.

<a id="cornice-b1-2026-11-09"></a>

## Cornice B1 — permesso server e intestazioni, candidata in revisione

Il [GO A2 di Claude](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/278#issuecomment-6751236506) è verificato sul commit `455b41fc4f3bc86e0b9f9df48ccb9f5623309060`. La CI valida è [#1044](https://github.com/Diego-Stack-ai/App-Codici-Password/actions/runs/42695875669), conclusa con successo sullo stesso SHA; il numero #1043 nel commento del revisore è un riferimento impreciso, non una run A2 distinta. Claude dichiara inoltre rieseguiti 116 test della cornice. Diego trasmette il GO e ordina B1 sulla PR #278.

Perimetro B1: singleton server con coorte di un solo UID, senza UID personale nel repository e senza scrittura client; listener di revoca e letture server nei punti sensibili; Rules/test con emulatori; header selettivi e verifica HTTP/browser ufficiale. Si recepiscono le note A2 su uscite same-origin, fallback senza loop e anchor per route. La verifica fisica della cronologia e dei link nativi rimane in B2/C1. La candidata resta 1.2.268; produzione 1.2.267.

Sono autorizzati codice, test, contratti, commit/push e avviso PASSO B1 COMMITTATO sulla stessa PR. Nessun documento o flag reale viene scritto in produzione in B1: l'assegnazione privata dell'UID, il percorso CI ristretto per le Rules e il rilascio Hosting saranno preparati in B3 dopo GO B1/B2 e approvazione personale di Diego. Non occorre una nuova Function. Nessuna modifica ai workflow, Storage Rules, credenziali o dati Vault. MD fermi a 34, solo Codex esecutore. Nessuna attivazione produttiva discende dal valore compilato della candidata: senza singleton server valido e Rules distribuite la cornice è negata.


I checkpoint A2 seguenti precedono il GO del revisore: le loro indicazioni «soltanto A2» e «B1 vietata» sono storiche. Prevale il mandato B1 sopra, senza anticipare B2 o pubblicazione.

Revisione B1: Claude ha dato [NO-GO su e7c7c8d9](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/278#issuecomment-6752494603), confermato su 13fa2d45. La CI #1046 ha chiuso il difetto del verificatore redirect; rimaneva il costo della verifica per ogni utente/pagina. Il seguito riusa soltanto il token Auth già letto per saltare il routing quando manca la hint server del partecipante e nega subito offline; la hint non concede ammissione. B3 dovrà includere anche provisioning privato del solo claim Auth di Diego, preservando gli altri claim e con approvazione personale; nessuna operazione cloud anticipata. B1 rimane al gate: nuova CI e nuovo GO Claude sul commit corretto prima di B2.

<a id="cornice-a2-preparazione-2026-11-09"></a>

## Cornice A2 candidata in revisione — 09/11/2026

Claude ha dato il [GO ad A1](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/278#issuecomment-6747756706) sul commit `4f2bc0f812fa2f72c63a409d1aa5d3a120bcd136`. È autorizzata soltanto A2: integrazione reale pubblicabile ma spenta per tutti. Il ramo della PR #278 prepara la candidata **1.2.268**; produzione ancora **1.2.267**, nessun merge, deploy o attivazione della cornice.

Il candidato introduce app.html, broker/trasporto produttivi e raccordo al security manager canonico, distinzione fra pulizia del figlio e revoca globale, timer nel padre, protocollo e release vincolati, propagazione safe area e uscite top-level. L'ammissione è doppiamente negata: switch compilato false e adapter server che restituisce null. Nessun UID personale nel repository; nessuna modifica a Rules, Functions, workflow o intestazioni in A2. B1 resta vietata fino al GO A2 sulla PR.

**A2 implementata e verificata localmente per gruppi, in attesa del GO di Claude.** Raccordati i comandi sensibili censiti e le prove negative; regressioni e limiti sono nei [Collaudi](../evidenze/COLLAUDI.md#cornice-a2-preparazione-2026-11-09). La CI del nuovo SHA rimane una verifica distinta. Nessuna B1, merge o pubblicazione discende dai test locali: occorre il GO A2 sulla PR. Firebase/App Check, dispositivi fisici e comportamento dei permessi rimangono gate B1/B2/C1 distinti; nessuna prova sintetica diventa prova produttiva.

<a id="cornice-a1-incarico-2026-11-09"></a>

## Ordine corrente — cornice Vault A1–C2, 09/11/2026

Fonte: nuovo ordine diretto di Diego dopo l'allineamento della 1.2.267. Obiettivo: niente sblocco Vault a ogni cambio pagina, chiavi solo RAM, cornice attiva **solo per Diego** al termine dei gate. Nuova grafica e altri rilievi di sicurezza sono separati. La produzione attuale resta 1.2.267, senza cornice.

**Passo A1 originario, superato dagli avanzamenti sopra:** aggiornare VAULT, INTERFACCIA e DECISIONI con allowlist delle pagine, matrice selettiva degli header, camera/microfono/PRF, timer utente, background, history/direct link/push/download/stampa/logout/ricarica, limite same-origin/XSS, arresto e rollback. La preferenza background è confermata da Diego: stessa durata dell'inattività. Aggiornare soltanto gli altri documenti esistenti necessari a stato/roadmap/evidenze. Ramo `codex/vault-frame-lab-20261109`, PR #278; riallineamento a master della 1.2.267 conservando il laboratorio. Nessun A2 o cambiamento runtime nuovo in questo passo.

A2 seguirà soltanto il GO di A1: bridge reale nel boundary canonico e app.html pubblicabile ma spenti per default, ripiego invariato, test negativi e rispetto della preferenza. B1 seguirà il GO di A2: ammissione server solo UID Diego, Rules/test emulatore anonimo/estraneo/revocato e intestazioni effettive per ogni route. B2 prepara la lista per Chrome desktop, Android, Safari iPhone e PWA (dieci pagine, timer, background, logout, camera, voce, push, back/reload e download). B3 prepara merge e rilascio CI dopo i GO: Rules/Function solo se richieste da B1, poi Hosting, con approvazione personale di Diego e verifica manifest/hash. C1 raccoglie le prove fisiche eseguite da Diego, corregge solo gli esiti con lo stesso ciclo; C2 registra la chiusura in COLLAUDI/STATO e sulla PR. La matrice fisica completa è ora in C1 dopo il canary individuale B3, come nel nuovo ordine: la vecchia sequenza pre-attivazione è superata soltanto per Diego; nessuna estensione ad altri utenti o falsa attestazione dei test. Non dichiarare «CORNICE CHIUSA» prima di C2.

**Canale vincolante:** a ogni passo committato, commento sulla PR #278 con prefisso e campi prescritti nella [decisione](DECISIONI.md#cornice-ordine-2026-11-09). Claude è consultivo readonly e risponde sulla PR «REVISIONE CLAUDE – GO» oppure «NO-GO», con motivi; non passare al passo seguente senza GO sul candidato corrente. Nessun agente si attribuisce o pubblica al posto di Claude il GO. Una nuova PR, se necessaria, va collegata subito sulla #278. Merge/deploy anche dopo GO richiedono l'approvazione personale di Diego; le deleghe puntuali dei rilasci precedenti non si estendono a questo incarico. Solo CI, niente deploy dal PC; nessun nuovo MD oltre i 34, nessuna migrazione di dati Vault.

[Contratto Vault](../regole/VAULT.md#cornice-a1-2026-11-09), [contratto UI](../regole/INTERFACCIA.md#cornice-a1-ui-2026-11-09), [evidenze A1](../evidenze/COLLAUDI.md#cornice-a1-contratto-2026-11-09). Le sezioni seguenti conservano gli incarichi precedenti, non autorizzano di saltare i gate del nuovo ordine.


<a id="ui-overlap-followup-2026-11-09"></a>

## Segnalazioni visive residue dopo la 1.2.266 — 09/11/2026

**Esecuzione conclusa:** l’ordine «pubblica» porta alla 1.2.267, Hosting #1041/sorgente `1bcbef73`, dopo PR #280/#281, check verdi e contraddittorio statico di Claude. Diego approva personalmente la run; Codex verifica manifest e 341 file online. Il lavoro successivo qui autorizzato integra soltanto le ricevute nei documenti esistenti tramite PR/check e revisione readonly prima del merge, senza un altro Hosting. Cornice e controllo fisico iPhone conservano i gate separati. [Ricevuta](../evidenze/COLLAUDI.md#ui-overlap-followup-2026-11-09). I paragrafi seguenti conservano la cronologia preparatoria.

Diego ordina successivamente «pubblica»: è autorizzato il rilascio **1.2.267 solo Hosting CI**, dopo check e revisione del candidato, preservando l’approvazione production secondo i permessi già stabiliti. Non autorizza la cornice né certifica le prove fisiche rinviate. La PR #280 viene integrata in `f225d599`; il controllo post-merge #1038 fallisce nella preparazione geometrica di una fixture browser, prima del confronto pixel. Prima della distribuzione si stabilizza il solo test su ramo separato, senza alterare il codice applicativo; documenti e nuova revisione accompagnano la correzione. Nessun deploy della 1.2.267 è ancora attestato.

Diego mostra schermate di Profilo nelle sezioni Documenti e Indirizzi: titoli/azioni traspaiono nella fascia superiore e i metadati degli allegati invadono il cestino. Il lavoro corrente prepara una correzione mirata su ramo `codex/ui-overlap-followup-20261109`, base `02292799`, con soli dati sintetici. La 1.2.266 rimane online; la candidata è **1.2.267**, non pubblicata. La cornice della PR #278 resta un lavoro distinto e non viene modificata.

Perimetro: intestazione coprente delle sole pagine che importano profile-layout (Profilo e Dati azienda), conservando altezza, safe area, footer e scroller; metadati completi degli allegati Profilo su spazio separato dal comando Elimina e bersaglio tattile coerente; prove browser di compositing/reflow e bump canonico. Nessuna apertura della Vault, dei documenti o del Chrome personale di Diego, né uso di foto o dati reali nelle fixture o nel confronto con Claude. Nessuna modifica a workflow, Rules, Functions, Auth, dati, cifratura o operazioni di cancellazione.

Si prepara una PR separata con test e revisione consultiva di Claude sul diff prima di qualsiasi futuro merge. Nessun rilascio o approvazione production deriva dalla sola segnalazione o dai test: la delega della #1030 resta limitata a quella run. Il controllo fisico iPhone/Safari/PWA conserva il proprio gate. [Contratto](../regole/INTERFACCIA.md#profile-occlusion-followup-2026-11-09), [prove](../evidenze/COLLAUDI.md#ui-overlap-followup-2026-11-09).

## Delega puntuale e pubblicazione UI conclusa — 09/11/2026

Diego ordina direttamente «Approva e distribuisci» per la run Hosting #1030 già pronta, sorgente `193f4768`. La delega autorizza Codex a inviare questo singolo clic dall'interfaccia GitHub e sostituisce la precedente riserva personale soltanto per questa run. Non autorizza approvazioni future, modifiche alle protezioni, altre distribuzioni o attivazione della cornice. Commento e risposta API registrano la delega puntuale.

La 1.2.266 è distribuita e verificata: manifest e 341 hash identici al sorgente; scope solo hosting, backend saltato. Sono autorizzati aggiornamento e integrazione delle sole ricevute nei documenti esistenti tramite PR e relativi check, con revisione in sola lettura di Claude prima del merge. Nessun nuovo Hosting serve per i documenti. Il controllo fisico iPhone resta rinviato e non eseguito; la cornice è un laboratorio distinto, PR #278 in bozza, non una correzione già online. [Ricevuta e limiti](../evidenze/COLLAUDI.md#css-profilo-pubblicazione-1-2-266).

<a id="cornice-laboratorio-2026-11-09"></a>

## Priorità alla cornice persistente — 09/11/2026

Diego chiede «Partiamo dalla cornice» per evitare lo sblocco a ogni pagina. È avviata la preparazione isolata, disabilitata e sintetica in `codex/vault-frame-lab-20261109`, base `193f4768`: una cornice con iframe locale, policy e prove di sessione, senza collegare la Vault reale. Non è l'attivazione del canary di Diego. Il precedente ramo `codex/vault-frame-prototype`, privo di implementazione distinta, resta conservato; il laboratorio preesistente `persistent-vault-shell` è un'altra architettura e non viene adottato implicitamente.

Il mandato originario dell'Incarico 2 conserva tutti i gate prima dell'attivazione: flag verificato lato server e non scrivibile dall'utente; raccordo al security manager; revoca in entrambi i documenti, timer e nuova conferma per le operazioni sensibili; header mirati; Auth/App Check, PRF e scanner; parità e prove fisiche Chrome desktop/Android, Safari iPhone e PWA. La nota del revisore accetta S1 chiuso in produzione; la distinta prova reale fra due identità resta non attestata come riuscita. Preparare il laboratorio non trasforma questi limiti in PASS. [Piano e contratto](../regole/VAULT.md#cornice-lab-2026-11-09), [prove](../evidenze/COLLAUDI.md#cornice-lab-2026-11-09).

La chiave serializzata consegnata alle pagine legacy richiede una copia transitoria nella RAM del figlio: la cornice mantiene la continuità, non può essere descritta come l'unico documento che abbia mai il materiale. Nessuna persistenza è ammessa. Solo root scrive, revisori in sola lettura; nessuna modifica a pagine pubblicate, workflow, Rules, Functions, claim, utenti o dati. La consegna passa da PR separata e contraddittorio prima di qualsiasi merge; nessun rilascio o attivazione deriva dai test del laboratorio.

## Fase preparatoria del rilascio UI distinto — 09/11/2026

Fotografia antecedente alla delega e alla pubblicazione attestata sopra: Diego ordina «pubblica» per la 1.2.266 e rinvia il controllo visivo fisico, che resta non eseguito. Dopo check verdi sull'head `d648a5f7` e revisione statica finale valida di Claude, la PR #277 è unita in `193f4768ff67f047a0701a3c6fbc581308e04ded`, conservando i rami. Run Hosting #1030 avviata sul medesimo SHA, validazione completa riuscita, in attesa dell'approvazione personale di Diego. Non è ancora una pubblicazione verificata. Nessun deploy dal PC; scope solo hosting, master fermo al sorgente della run. Il lavoro cornice resta su un ramo distinto.

## Integrazioni richieste dal riesame CSS/Profilo — 09/11/2026

Diego riporta il parere di Claude sulla candidata locale, base `449c5832`: GO con riserve, non autorizzazione al merge. Il mandato comprende candidata **1.2.266** tramite bump canonico, contratto comune dell'altezza header e linguette di Profilo privato/Dati azienda, esclusione delle sole anteprime `ui-preview/` dalla precache tramite politica condivisa fra build e audit, test estesi e nome di progetto per il controllo CSS. Le anteprime restano pubbliche; nuova grafica e cornice Vault non vengono adottate. Nessuna modifica a workflow, Rules, Functions, Auth, dati o chiavi.

Sequenza: correzioni → PR separata → check obbligatori → nuova revisione di Claude sul diff della PR → controllo visivo di Diego su iPhone, chiaro/scuro e almeno due palette → merge → solo Hosting CI con approvazione personale di Diego → verifica produttiva di Claude. Le ombre e trasparenze ripristinate hanno effetto su più pagine: la prova desktop emulata non sostituisce il controllo fisico. Il browser test rispetta `CHROME_PATH`, usa Chromium Playwright se presente oppure Chrome installato, senza skip o installazioni silenziose. I gate della 1.2.265 restano distinti, inclusa la prova server non eseguita. Elenco MD invariato a 34.

## Prima candidata CSS/Profilo, precedente al riesame — 09/11/2026

Diego riporta i rilievi UI di Claude: dichiarazioni colore incomplete e sovrapposizioni nel Profilo durante lo scroll. La verifica e la candidata locale riguardano soltanto questi difetti dell'interfaccia esistente. L'adozione della quarta proposta grafica resta differita: il ramo originale Claude e i suoi due commit vengono conservati; le sole demo sono già online e non sostituiscono le pagine reali.

La candidata è isolata in `codex/ui-css-profile-fixes`, sulla base `449c5832`, senza nuova versione, commit applicativo o pubblicazione. Comprende recupero delle trasparenze dalla storia, formato coerente dei colori, controllo di regressione e correzione locale delle linguette del Profilo. Nessuna modifica a dati, Auth, Vault, Rules, Functions o workflow. Le prove locali non autorizzano merge o deploy; il contraddittorio di Claude sulla candidata è richiesto in sola lettura.

Diego richiama come obiettivo principale la cornice persistente `app.html`, che non è ancora implementata. La lista precedente che rimetteva in attesa la PR #271 e i deploy 1.2.265 è superata dalle ricevute: tali passaggi sono conclusi. Prima di dichiarare sbloccata l'attivazione della cornice vanno distinti S1 dichiarato chiuso, test condiviso reale ancora bloccato e criteri del mandato originario; nessuna prova non eseguita diventa PASS. Ordine aggiornato nel [PROGRAMMA](PROGRAMMA.md#priorita-cornice-e-correzioni-ui-2026-11-09).

## Esecuzione del rilascio delle prove grafiche — 09/11/2026

La PR #275 è integrata in `8790963858756d694e191a4c62fee02a9f1004dd`, conservando i due commit dimostrativi e tutti i rami precedenti. Dopo i tre check obbligatori verdi e il parere finale statico favorevole di Claude sul medesimo candidato `1d1fa16b`, Codex avvia soltanto Hosting #1024. Diego delega successivamente in chat il clic «Approve and deploy» per questa specifica run: Codex lo esegue e registra la delega nel commento di approvazione. L'eccezione riguarda esclusivamente questa run, non modifica le protezioni production né introduce un'autorizzazione generale ad approvare altri rilasci.

Hosting è pubblicato e verificato; le quattro prove sono accessibili separatamente dall'app, senza adottarne la grafica nelle 30 pagine canoniche. Versione applicativa sempre **1.2.265**, manifest di 341 file corrispondente al nuovo commit; 47 Functions e Rules immutate. Le ricevute documentali successive non richiedono un altro deploy. [Esiti e limiti](../evidenze/COLLAUDI.md#prove-grafiche-hosting-2026-11-09). La distinta chiusura produttiva dell'assistenza 2FA conserva i propri limiti e il riscontro finale di Claude ancora da completare.

<a id="pubblicazione-prove-grafiche-2026-11-09"></a>

## Pubblicazione isolata delle prove grafiche — 09/11/2026

Diego autorizza la pubblicazione delle tre direzioni Account («Rifinita», «Stile iPhone», «Scura sicura») e della distinta prova Profilo «Oggi/Proposta», ricavate esclusivamente dai bundle Claude `e5387777` e `b9432851`. I 17 file sono confinati in `Frontend/public/ui-preview/ui-prove/`, con il necessario aggiornamento della precache; i documenti arretrati e gli altri commit del ramo Claude non vengono importati. Dati inventati, modifiche in memoria, nessun accesso a Firebase o Vault; soltanto la preferenza del tema viene conservata localmente. Le proposte non sono adottate nell'interfaccia dell'app.

Le prove Account sono isolate nel commit `91084186`; il Profilo nel successivo `3f161bfd`. Ciascun commit include il proprio aggiornamento della precache, da ripristinare insieme alle risorse in caso di rollback. La registrazione del mandato è separata dai due commit dimostrativi. Solo Hosting, attraverso PR, check obbligatori, parere di Claude prima del merge e workflow CI con approvazione personale di Diego. Nessuna modifica a backend, Rules, workflow o dati reali. L'app **1.2.265**, sorgente `f2e810a7`, è già pubblicata; le prove sono ancora candidate e saranno dichiarate online soltanto dopo la verifica del relativo deploy. Le sezioni precedenti del recupero 2FA conservano la cronologia della preparazione, non lo stato corrente della produzione.

## Delega esplicita del solo commit workflow — 09/11/2026

Diego delega direttamente a Codex il passaggio del workflow già preparato e incollato nell'editor GitHub. Questa eccezione sostituisce la precedente riserva di commit personale **soltanto per quel file e per il contenuto approvato**; non estende accessi, permessi di pubblicazione o approvazioni production. Il testo nell'editor è confrontato per intero con l'impronta consegnata prima del commit, poi verificato nuovamente dal blob remoto.

Commit eseguito dal sito GitHub sul branch della PR #271: `3b6425aea9e0205b33f57eae82ba2b89dd7a9b0e`, successivo a `2af21c8c`, solo workflow. Nessuna modifica ulteriore al suo contenuto. I documenti vengono riallineati con un commit separato; seguono nuovi check sullo stesso head finale, uscita da bozza e revisione finale valida di Claude prima del merge. Restano obbligatorie le approvazioni personali di Diego per entrambi i futuri deploy CI. Nessun deploy dal PC; candidata 1.2.265, produzione ancora 1.2.264, elenco MD sempre 34. [Ricevuta](../evidenze/COLLAUDI.md#workflow-delegato-pr-271-2026-11-09).


## Integrazione richiesta dalla revisione valida della PR #271 — 08/11/2026

La nota di revisione fornita da Diego sul precedente head `3ff7d29f` è il riferimento valido per la chiusura: codice giudicato corretto, due integrazioni richieste prima del merge. I precedenti pareri locali di Claude Code restano consultivi e non sostituiscono questa approvazione finale. Sono autorizzati la sospensione della generazione dei codici nelle Impostazioni, compreso il percorso automatico, il testo di assistenza e i controlli linguistici, la guida e i test. Nessuna modifica alla funzione server di generazione o ai codici già salvati.

Candidata **1.2.265**, non pubblicata; produzione ancora **1.2.264**. Codex aggiorna sulla PR soltanto i due supporti del futuro percorso CI: planner e relativi test. Il workflow completo viene consegnato come file privato con SHA-256: **solo Diego lo committa dal sito GitHub sullo stesso branch**. Per mantenere verificabile il passaggio intermedio, i supporti riconoscono due contratti esatti e distinti, quello attuale e quello futuro approvato, senza variabili di bypass o nuove risorse selezionabili. Dopo il commit di Diego Codex confronta i byte e l'impronta e attende nuovamente i check verdi.

Sequenza di chiusura: integrazioni e supporti con check verdi → workflow committato da Diego e impronta coincidente → check verdi → uscita da bozza e revisione finale di Claude → merge autorizzato → rilascio CI della sola funzione dedicata con approvazione personale → Hosting con approvazione personale → riscontro produttivo di Claude. Fino al nuovo gate di revisione la PR resta in bozza. Nessuna modifica del workflow da parte degli agenti, nessun deploy dal PC, nessun dato Vault o Rules modificato. Elenco MD invariato a 34; dettagli del rilievo aperto soltanto nel rapporto privato.


## Revisione della preparazione 2FA e usabilità — 08/11/2026

La nota di revisione autorizzata da Diego conferma S1 chiuso in produzione nella 1.2.264. Il distinto test completo tra due identità resta documentato come bloccato, senza trasformarlo in un PASS. L'incarico corrente aggiorna la PR [#271](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/271), ribasata sul master corrente: assistenza manuale 2FA, risposte uniformi, limiti conservati e usabilità dei download. La PR resta **in bozza, non unita e non pubblicata**. La produzione rimane alla 1.2.264; nessuna nuova versione è dichiarata distribuita.

La consegna comprende una proposta privata del percorso CI futuro, da decidere con Diego: nessuna modifica applicata al workflow o ai selettori di distribuzione. Per ogni futura integrazione vale **PR → check verdi sullo stesso head → parere di Claude sul delta → merge → deploy CI → approvazione personale di Diego**. Nessun deploy dal PC, modifica Rules, chiavi, dati Vault o attivazione della cornice deriva da questo aggiornamento. Dettagli tecnici del rilievo aperto soltanto negli appunti locali esclusi da Git; elenco MD canonico sempre 34. La distinzione fra pareri locali e review formali precedenti è registrata nei [COLLAUDI](../evidenze/COLLAUDI.md#revisione-preparazione-2fa-2026-11-08).


## Integrazione del collaudo allegati — 08/11/2026

Esecuzione registrata: PR #273 integrata in `70b9618c`, run Hosting #1010 riuscita dopo l'approvazione personale di Diego; tutti i 324 file online e il completamento dei download sono verificati, con parere conclusivo consultivo di Claude. Le due fixture autorizzate e i relativi DPAPI sono eliminate. Rimane aperta la prova condivisa bloccata dall'attestazione: la cornice resta sospesa e nessun altro utente o dato reale viene coinvolto. La PR preparatoria #271 non è unita né pubblicata. Le ricevute finali vengono integrate con una PR soltanto documentale, senza ulteriore deploy.

Diego approva personalmente la pubblicazione Hosting della 1.2.263 e autorizza due nuovi utenti sintetici dedicati, con nuove Vault e DPAPI separati, da eliminare al termine delle prove. Sono esclusi QA2, dati e Vault esistenti; email e push restano spenti. Il test produttivo rileva un difetto di completamento dei download grandi, che viene corretto nel medesimo perimetro con un ramo separato e candidata 1.2.264: test dei byte effettivi, revisione indipendente, check obbligatori e nuovo rilascio solo Hosting soggetto all'approvazione personale. Nessun workflow, Rules o backend viene modificato. La distinta prova tra i due utenti resta bloccata dall'attestazione del secondo partecipante; nessun bypass e nessuna attivazione della cornice. [Evidenze](../evidenze/COLLAUDI.md#attachment-download-followup-1-2-264).

<a id="vault-frame-prerequisites-2026-11-08"></a>

## Prerequisiti e prototipo di continuità Vault — 08/11/2026

Diego richiede un prototipo di cornice persistente, riservato inizialmente al proprio account, per evitare lo sblocco della Vault a ogni cambio pagina conservando i vincoli di memoria, blocco e isolamento dell'utente. La precisazione successiva del revisore conferma che **il prototipo resta sospeso** fino alla pubblicazione e verifica indipendente di un distinto incarico preparatorio di sicurezza, con ricevuta dedicata nei COLLAUDI. La 1.2.262 corregge l'upload Storage: non attesta questo nuovo prerequisito.

Diego fornisce successivamente l'incarico preparatorio completo: irrobustire la gestione degli allegati, rimuovere la pagina pubblica di prova e preparare separatamente l'uniformazione delle risposte del recupero 2FA. L'inventario statico precede le modifiche e include tutti i percorsi di apertura, anteprima e download, compresi gli archivi portabili. I dettagli dei rilievi aperti e il rapporto tecnico restano in `.codex-tmp/`, esclusa da Git; i documenti pubblici riportano solo perimetro, dipendenze ed esiti generici. Codex è l'unico scrittore, con revisori consultivi in lettura.

Sono autorizzati due rami e PR separati. La PR allegati/pagina di prova passa i check `validate`, `docs` e `Gitleaks on changed commits`, riceve il parere di Claude e viene integrata prima del workflow dispatch; il rilascio è **solo Hosting**, nel workflow esistente e con approvazione personale di Diego. La PR del recupero 2FA resta **non unita e non pubblicata**, con check verdi e una proposta per il successivo rilascio CI. Nessuna modifica a workflow, Rules, chiavi o dati Vault; nessun deploy dal PC e nessuna Function pubblicata. Dependabot #268 viene aggiornata e trattata separatamente, con check verdi prima del proprio merge, senza includerla nella PR di questo rilascio. La chiusura richiede prove sintetiche in produzione, pagina di prova non più servita, ricevuta dedicata nei COLLAUDI e verifica finale di Claude.

Per la futura cornice restano da definire il contratto di disponibilità e revoca delle capacità, il perimetro delle route e l'interruttore controllato dal server. Prima dell'attivazione sono obbligatorie le prove richieste su Chrome desktop, Android Chrome, iPhone Safari e iPhone PWA reali; un profilo di emulazione non le sostituisce. L'eventuale rilascio sarà solo Hosting, tramite CI e dopo l'approvazione personale di Diego. Nessun deploy dal PC e nessuna estensione ad altri utenti discendono da questo incarico.

## Rilascio Storage 403 e documentazione 1.2.262 — 08/11/2026

Diego autorizza commit su un nuovo ramo `codex/`, push pubblico, PR e merge dopo i check `validate`, `docs` e `Gitleaks on changed commits`, quindi rilascio esclusivamente tramite il workflow GitHub esistente. È vietato `firebase deploy` dal PC: il login Firebase locale viene usato soltanto per le letture di verifica e i collaudi QA già delegati. La PR Dependabot **#268** resta separata, con ramo `dependabot/npm_and_yarn/multi-bbf9670a95` e head `59733f5fb3d55cf37e5171de3fa5a70118ae7b84` preservati. Dopo il rifiuto della pulizia da parte del controllo automatico, Diego sceglie esplicitamente **«Conserva i vecchi rami e pubblica»**: si conservano i rami locali e remoti `codex/complete-recovery`, `codex/release-1.2.261-receipts`, `codex/release-security-1.2.261`, il worktree `.codex-tmp/security-closure-20261107` e il suo ramo locale. Le corrispondenti segnalazioni del preflight sono registrate come preservazione esplicita, con archivio integrale e bundle verificati fuori OneDrive; il controllo mantiene il suo reale exit 1, senza filtri o modifiche. Qualunque anomalia aggiuntiva blocca il rilascio. Nessuna cancellazione è autorizzata da questa scelta.

La candidata comprende le Storage Rules e i test del diniego upload, gli aggiornamenti documentali e il bump canonico **1.2.262** con riesame del catalogo guida. Include inoltre l'isolamento del database emulato della suite purge-lock, che prima cancellava le fixture di profile-widgets eseguite in parallelo: non modifica Firestore Rules o runtime. Il workflow e i suoi script restano invariati. Lo scope necessario è **`recovery-prerequisites-disabled`**: seleziona Storage, Firestore Rules e 43 Functions fisse, con sorgente Functions/Firestore identico alla 1.2.261; gli aggiornamenti realmente eseguiti saranno distinti dalle risorse selezionate. Segue Hosting sul medesimo SHA di `master`. Ogni job `production` deve attendere la personale approvazione di Diego, dopo verifica dello SHA e delle modifiche a workflow/script/azioni. Gli agenti non approvano né aggirano l'ambiente.

Prima e dopo il backend si confrontano hash Rules e censimento/configurazioni Functions; dopo Hosting si verificano manifest e tutti gli asset pubblici. Il 403 non sarà dichiarato risolto prima dell'upload/download/cancellazione sintetici con l'identità QA delegata. Policy recovery `disabled`, coorte vuota e flag client falso restano vincolanti; nessuna migrazione, attivazione FULL o modifica a dati reali. L'eventuale logout locale Firebase dopo il rilascio resta una decisione successiva, non una revoca già eseguita. Evidenze e limiti nei [COLLAUDI](../evidenze/COLLAUDI.md#rilascio-storage-403-1-2-262).

Esecuzione conclusa: PR #269 integrata in `ef7cae863756ffa0ad97a2aff2cba8c8c290ab17`; backend `42496064235` e Hosting `42505080699` riusciti sullo stesso sorgente dopo approvazione personale di Diego. Hash Rules, 47 Functions, prova SDK QA con cleanup, manifest e tutti i 326 file pubblici sono verificati. Le ricevute finali sono aggiornate tramite una PR soltanto documentale, riutilizzando il ramo di rilascio e conservando gli altri riferimenti: non cambiano il sorgente distribuito e non richiedono un altro deploy. Dipendenze e PR #268 restano escluse; nessun'altra attività residua dell'app è dichiarata conclusa da questo lotto.

## Credenziali degli agenti e rimozione delle app inutilizzate — 08/11/2026

Decisione integrativa esplicita di Diego: **mantenere l'app GitHub Claude su tutti i repository**. La configurazione già verificata corrisponde alla scelta; non si applicano restrizioni alla lista dei repository né si rimuove l'app. Restano i permessi propri dell'installazione, separati dal PAT locale limitato.

Diego autorizza la creazione del PAT fine-grained **Agenti App-Codici-Password**, valido 90 giorni e limitato al solo repository omonimo, e la sostituzione delle credenziali locali di `gh` e Git. I permessi sono Contents e Pull requests in scrittura, Actions, Commit statuses e Metadata in lettura; gli altri permessi non sono concessi. Conferma successivamente la revoca remota delle vecchie autorizzazioni OAuth GitHub CLI e Git Credential Manager, conserva Claude e richiede la rimozione di Cursor e Google Labs Jules dalle installazioni e dalle autorizzazioni personali. Codex revoca queste ultime; Diego completa le due conferme native di disinstallazione non gestibili dall'automazione. La lettura finale verifica l'assenza di entrambe le app nelle due liste. Questo incarico non modifica workflow, applicazione o Firebase e non avvia pubblicazioni; i canali browser e GitHub Apps rimasti sono distinti dal PAT locale. [Ricevuta](../evidenze/COLLAUDI.md#credenziali-agenti-2026-11-08).

## Protezione production e rotazione dei segreti CI — 08/11/2026

Per il passo 4 Diego richiede l'abilitazione di Dependabot alerts e security updates, lasciando spenti i version updates. Sono autorizzate soltanto queste impostazioni: niente configurazione periodica, modifica di dipendenze, auto-merge o rilascio. Le eventuali PR di sicurezza restano soggette ai check obbligatori e al merge manuale; il deploy conserva l'approvazione di Diego. [Verifica](../evidenze/COLLAUDI.md#dependabot-2026-11-08).

Per il successivo passo 3 Diego corregge l'inventario: esiste già il ruleset attivo **Protezione master**, creato l'11/09/2026. Ordina di aggiungere soltanto i check obbligatori `docs` e `Gitleaks on changed commits`, selezionando GitHub Actions, senza cambiare le altre impostazioni o creare un duplicato. Al termine di quel passo la separazione degli accessi era ancora da definire; viene eseguita nel distinto passo 5 descritto sopra. Il solo aggiornamento del ruleset non crea token né modifica il collegamento GitHub di Codex. [Verifica](../evidenze/COLLAUDI.md#master-ruleset-2026-11-08).

Diego richiede di impedire il bypass amministratore dell'ambiente GitHub `production` e di migrare i segreti CI: revoca del vecchio accesso Google Firebase CLI, generazione di una nuova credenziale nello stesso account proprietario, salvataggio di `FIREBASE_TOKEN` nell'environment e successiva eliminazione dei due segreti repository indicati. È compreso il nuovo login locale necessario dopo la revoca. La chiave del service account su Google Cloud è esplicitamente rinviata a un inventario separato degli utilizzatori; nessuna sua disattivazione è autorizzata da questo passo. Il workflow resta invariato e nessun rilascio viene avviato per provare il token. Gli agenti devono lasciare a Diego l'approvazione del deploy e non inviarla con API o browser. Riscontri eseguiti nei [COLLAUDI](../evidenze/COLLAUDI.md#production-secrets-2026-11-08), procedura in [RILASCIO](../regole/RILASCIO.md#production-protection-2026-11-08).

## Diniego di upload allegati Account — 08/11/2026

Diego segnala un `403` nell'aggiunta di un allegato a un nuovo Account privato e conferma il diniego anche con un file di prova. Il lavoro corrente comprende diagnosi, correzione locale mirata e verifica con dati sintetici. Il file dei codici di recupero non viene aperto né caricato dagli agenti. Le letture cloud riguardano configurazioni e soli metadati dei lock; la riproduzione usa l'identità QA già delegata e byte casuali nel suo spazio. Entrambi gli upload QA sono respinti, senza creazione di oggetti. Nessuna pubblicazione delle nuove Rules discende da questo incarico: la candidata e i limiti sono registrati nei [COLLAUDI](../evidenze/COLLAUDI.md#upload-storage-403-2026-11-08).

## Pubblicazione delle correzioni di sicurezza 1.2.261 — 08/11/2026

Dopo il riepilogo delle cinque correzioni locali e dei limiti, Diego ordina «pubblica». Sono autorizzati nuovo versionamento, controlli completi, commit e push pubblico della candidata e della riconciliazione documentale già approvata, integrazione tramite GitHub con gate verdi e rilascio nel workflow esistente. Un solo esecutore conduce le scritture; i revisori restano consultivi in sola lettura.

Sequenza: scope backend `recovery-prerequisites-disabled` (43 Functions selezionate, Firestore Rules e Storage) e verifica, poi Hosting sul medesimo commit di `master`, con manifest e hash remoti verificati. Il nome dello scope indica i prerequisiti FULL mantenuti inerti: policy `disabled`, coorte vuota e flag client falso restano vincolanti. Nessun canary, drain, attivazione recovery, dato QA/reale, migrazione o modifica delle protezioni GitHub è autorizzato da questo rilascio.

Le nuove Rules rifiutano la creazione di ID invito legacy: schede/PWA precedenti devono aggiornarsi per nuove condivisioni; letture e risposte degli inviti esistenti restano compatibili. Backend+Rules precedono Hosting per evitare che il vecchio notificatore ignori i nuovi inviti v2. Un eventuale rollback conserva questi vincoli e non riapre il namespace vulnerabile.

Esecuzione conclusa: PR #266 integrata in `eab609be3a7e9a13514562724888ea73c7af2ece`; backend `42432143000` e Hosting `42433256107` riusciti sul medesimo sorgente. Verifica indipendente metadata/Rules/manifest/326 asset completata. Esiti in [COLLAUDI](../evidenze/COLLAUDI.md#pubblicazione-sicurezza-1-2-261) e [STATO](STATO.md#stato-corrente). Le ricevute documentali successive non sostituiscono lo SHA distribuito e non richiedono un altro deploy.

## Sicurezza e chiusura del ruolino di marcia — 07/11/2026

Il mandato successivo alla revisione documentale è chiudere i rilievi di sicurezza verificati, con Codex orchestratore e Claude consultivo, quindi riconciliare quanto resta per completare l'app. Le cinque correzioni riguardano namespace degli inviti, anteprima portabile, budget email comune, accesso alla cache tra UID e revoca delle capacità della Ricerca. Il codice di partenza è `5cedf8b41166d8520e80f08f44f8a94cb29cb4b6`; la candidata è sviluppata nel worktree isolato `codex/security-closure-20261107`, conservando tutto il delta documentale precedente.

Le prove e i limiti sono mantenuti in [AUDIT](../evidenze/AUDIT.md#sicurezza-candidata-2026-11-07) e [COLLAUDI](../evidenze/COLLAUDI.md#sicurezza-candidata-2026-11-07). Nessun commit, push o deploy discende da questa chiusura locale; nessuna attivazione recovery, migrazione o modifica cloud è eseguita. La richiesta ripetuta della Master Password resta da risolvere con la shell persistente e chiavi soltanto in RAM, preservando blocco, logout e isolamento dell'utente. L'ordine residuo è in [PROGRAMMA](PROGRAMMA.md#chiusura-e-priorita-2026-11-07).

Chiusura locale: rapporto dello scan finalizzato e correzioni riportate nella cartella principale dopo il controllo del delta preesistente e il confronto degli hash dei 57 file trasferiti. La revisione non aggiorna la produzione e non chiude i gate residui del ruolino di marcia.

<a id="revisione-documentale-2026-11-07"></a>

## Correzioni documentali e censimento di 34 Markdown — 07/11/2026

Dopo la rilettura dei 32 documenti approvati e il secondo parere consultivo di Claude Code, Diego ordina «procedi» alla proposta di correggere i disallineamenti e censire anche i due file tecnici del bootstrap token-saver. Sono autorizzati l'aggiornamento locale dei documenti esistenti, del manifest a 34 percorsi e del relativo conteggio nella mappa di provenienza, la verifica dei contratti contro decisioni e sorgente e l'esecuzione dei controlli documentali. Baseline, impronte e segmenti storici restano conservati; i chiarimenti di cronologia sono note datate, non nuovi risultati applicativi.

Gli esiti sono in [AUDIT](../evidenze/AUDIT.md#revisione-documentale-2026-11-07), l'avanzamento in [STATO](STATO.md#stato-corrente). Questo incarico non estende il perimetro a modifiche applicative, prove cloud, attivazione recovery, migrazioni, commit, push o deploy.

Diego richiede infine di chiudere questo lavoro di revisione e conferma Codex come orchestratore, con Claude come revisore delegato. La chiusura comprende il riscontro consultivo in sola lettura, la verifica finale di Codex e la registrazione dell'esito nei documenti esistenti; conserva il perimetro e le esclusioni sopra indicati. I pareri di Claude diventano evidenze soltanto per i file e le verifiche effettivamente coperti.

## Documentazione della procedura temporanea ECC — 07/11/2026

Diego chiede di recuperare dalla chat «Verifica ECC e i suoi strumenti» il controllo di sicurezza valutato e inserirlo negli MD esistenti, dichiarandone la validità limitata nel tempo. L'aggiornamento documenta una prova futura ECC/AgentShield e impone il riesame entro il 07/11/2027: da tale data questa edizione è obsoleta per uso operativo senza nuova revisione. Il confronto con gli strumenti disponibili va ripetuto prima dell'adozione, senza presumere una scelta migliore già nota. L'incarico corrente riguarda soltanto la documentazione e i suoi controlli; conserva il rinvio della prova fino alla chiusura della revisione di sicurezza in corso. Non avvia installazioni, hook, scansioni ECC, trasmissioni esterne, modifiche applicative o pubblicazioni. La sede operativa è la [procedura di collaudo](../procedure/COLLAUDI.md#controllo-sicurezza-ecc-temporaneo), con rinvio nel contratto Sicurezza e nello stato.

## Pubblicazione autorizzata 1.2.260 — 06/11/2026

Esecuzione conclusa: PR #263 e #264 integrate, backend **42250314439** e Hosting **42252368644** riusciti sullo stesso sorgente **`a392b9c80e006dcce50c724cad232020194500e2`**. Il confronto metadata/Rules e il manifest pubblico confermano il rilascio 1.2.260; il favicon è verificato con HTTP 200. Le ricevute vengono aggiornate separatamente senza alterare il sorgente distribuito. Restano esclusi attivazione recovery, drain/canary, QA2, migrazioni e chiusura F2/F3; gli esiti sono nei collaudi e nello stato corrente.

Dopo la presentazione della candidata identificata e dei risultati, Diego ordina «Pubblica». Sono autorizzati commit e push pubblico, integrazione con controlli GitHub e rilascio manuale nello stesso workflow dei soli prerequisiti recovery disabilitati (43 Functions, Firestore Rules e Storage Rules), seguiti da Hosting sul medesimo sorgente verificato. Policy server `disabled`, coorte vuota e flag client `false` restano vincolanti. Canary, scritture di recupero, creazione o wipe/rotazione QA2, migrazioni e attivazione F2/F3 restano esclusi. Si verificano esiti delle due run e manifest online, poi si aggiorna lo stato effettivo. I precedenti testi sull'attesa dell'autorizzazione descrivono la preparazione conclusa prima di questo ordine.

La PR #263 è integrata in `faef0091` con gate GitHub verdi. La prima run backend `42241548534` supera validazione e provider, poi si ferma sulla conferma CLI dei quattro retry già presenti nel codice approvato: `onInviteCreated`, `onScadenzaCreated`, `onScadenzaDeleted`, `onScadenzaUpdated`. La lettura successiva conferma 45 Functions e Rules precedenti invariati. La pubblicazione prosegue con il CLI ufficiale interattivo e una sola risposta vincolata all'avviso completo di quei quattro trigger; nessun `--force`, consenso generico o modifica dei retry per superare il gate. Qualunque altra domanda o seconda conferma interrompe. Prima dell'applicazione si verifica in sola lettura una cleanup policy artefatti già configurata, conservandone la durata. La correzione riguarda soltanto il percorso di rilascio; Functions, Rules e frontend restano quelli approvati. I retry possono produrre esecuzioni fatturate aggiuntive e non costituiscono una garanzia assoluta contro duplicati di invii esterni incerti.

## Collegamento produttivo recovery e preparazione del canary — 06/11/2026

Dopo la chiusura del lotto locale 1.2.260, Diego richiede «Procedi» sulla prosecuzione: collegamento produttivo, collaudo cloud e pubblicazione, seguiti dai lotti cache cifrata e conversione legacy. Il passaggio corrente prepara e verifica localmente adapter e wrapper callable, autenticazione/App Check, errori tipizzati, limiti delle richieste e delle risorse e piano di canary su un’identità sintetica dedicata. Il percorso resta disabilitato durante questa preparazione; un parametro URL, lo storage browser o una variabile d’ambiente non ne autorizzano l’attivazione. Si approfondiscono inoltre gli avvisi sui listener osservati nel banco.

Un solo esecutore modifica il checkout principale; gli investigatori indipendenti sono in sola lettura. Restano valide le prove e la copia identificata del lotto precedente; il delta successivo viene verificato e rendicontato separatamente. Prima di modificare Functions, Rules, configurazioni o dati cloud vengono presentati il codice concreto, gli esiti e il perimetro del canary per l’autorizzazione finale. Nessun wipe o rotazione della QA2, migrazione reale o chiusura F2/F3 deriva da questo ordine.

Preparazione realizzata: export produttivi inerti con policy server disabilitata/coorte vuota e UI spenta, errori callable ammessi, budget completi del trasporto e destinazioni SDK vincolate. La revisione indipendente ha individuato due lacune riprodotte e corrette; verifica integrale del delta conclusa con 3.107 passati, 0 falliti e 10 skip dichiarati. Il sorgente non documentale è rimasto identico durante la prova. `plan:recovery-canary` censisce/verifica senza I/O cloud i 43 export e le due Rules necessarie. Il workflow pubblicato resta Hosting-only; quello candidato aggiunge soltanto la scelta manuale fissa dei prerequisiti recovery disabilitati, con Hosting predefinito e gate finali 24/24. Nessuna esecuzione è stata avviata. Identità dedicata non selezionata né creata. Il futuro rollback dovrà conservare fence, writer protetti e operazioni incomplete, senza ripristino globale di vecchie Functions o cancellazione dei lock.

## Recovery completo e lotto successivo — 06/11/2026

Dopo il rilascio 1.2.259, Diego autorizza di proseguire con il recovery completo, prerequisito per cache cifrata e migrazione legacy, includendo la correzione del favicon. Alla domanda esplicita conferma «Sì, recupero completo con Recovery Key»: il nuovo formato deve consentire il recupero con file e Recovery Key anche senza la vecchia Master Password, scegliendone una nuova. Il materiale Vault resta soltanto nel contenitore cifrato e nella RAM client; non viene inviato in chiaro al server, inserito nel formato portabile o persistito nei piani di ripresa.

Il lotto prepara implementazione e prove locali/sintetiche: compatibilità v2 e ripristino ordinario, formato completo con identità di condivisione e allegati profilo, autorità server distinta con fence e ripresa verificata. In applicazione della richiesta di parallelizzare le attività, un solo esecutore modifica ciascun checkout verificato; formato client e blocco server procedono in worktree separati, mentre investigatori e revisore restano in sola lettura. Il ripristino generico di `settings/security` resta proibito. Prima di una distribuzione di Functions/Rules o di una prova con scritture cloud saranno presentati il delta e i risultati concreti; non vengono attivate migrazioni, cancellate cache/code o toccati dati reali da questo ordine.

Il raccordo recovery corrente riguarda esclusivamente la candidata locale: flag disabilitato, nuove callable non registrate e nessuna attivazione ricavabile da URL o storage browser. Un solo esecutore integra il checkout principale; i revisori operano in sola lettura. Il completamento comprende la corsa con un writer legittimo fra prima verifica del bersaglio vuoto e acquisizione del fence, con uscita dimostrabile dalla sola fase `checking` prima di qualsiasi scrittura recovery. Un’interruzione dopo l’ammissione delle scritture conserva invece blocco e ripresa. Gli esiti locali non autorizzano distribuzione, wipe o rotazione della Vault QA, migrazione reale o chiusura F2/F3.

## Verifica provider e prosecuzione del rilascio — 06/11/2026

Gli ordini di pubblicazione vengono eseguiti mantenendo la scansione completa della cronologia e il solo Hosting. La verifica aggiuntiva risolve il gate sullo stato attuale della credenziale storica: IAM con progetto esplicito restituisce account inesistente; entrambi gli endpoint pubblici Google dei certificati restituiscono 404, mentre un'identità valida di controllo restituisce 200 con certificati validi. Il riesame indipendente considera la chiave attualmente inutilizzabile secondo il provider; non viene dichiarata una revoca eseguita né ricostruito un evento storico non verificato. Questa prova tecnica sostituisce la sola conferma a memoria del proprietario richiesta nelle sezioni precedenti.

Sono riconosciuti esclusivamente i dodici fingerprint storici individuali già classificati. Nessuna eccezione per interi percorsi o regole e nessuna esclusione dei nuovi commit. Il rilascio manuale ricontrolla il provider prima dello scan e immediatamente prima del deploy; un errore o la ricomparsa dell'identità blocca la pubblicazione. Il riesame dei vecchi log e dell'eventuale abuso passato rimane aperto come attività separata, senza impedire questo aggiornamento Hosting verificato. Non sono autorizzate ulteriori modifiche cloud, uso della vecchia chiave o conversioni di dati.

## Checkpoint GitHub e rilascio del primo lotto — 06/11/2026

Diego richiede esplicitamente «pubblica, committa in GitHub le modifiche» e poi di proseguire con i lotti residui. Sono autorizzati commit, push, pull request, merge e avvio del workflow manuale del solo Hosting per la candidata 1.2.259 verificata. Il rilascio è parziale e conserva dichiarati il fallback italiano delle guide, i testi dinamici ancora da classificare, il recovery incompleto, la cache persistente e la migrazione legacy aperta. Il gate editoriale non richiede quindi di attendere il completamento di tutti i lotti. Resta da verificare la revoca/rotazione della credenziale privata storica e il controllo dei log; questo checkpoint non la dichiara avvenuta. Functions, Rules, indici, migrazioni e dati reali restano esclusi dalla pubblicazione corrente.

## Hardening mirato autorizzato — 06/11/2026

Diego approva con «procedi» il piano derivato dai cinque rilievi e la correzione del messaggio di verifica accesso. Il primo lotto locale comprende sessione Vault confinata alla RAM del documento, logout condiviso fra schede, Firebase Messaging locale e contrasto chiaro/scuro. È accettata la conseguenza temporanea dello sblocco a ogni nuova pagina o ricaricamento; la shell persistente completa resta il percorso successivo per ridurre questi gesti. Un solo esecutore modifica il workspace e i revisori indipendenti restano in sola lettura.

Cache cifrata e migrazione legacy restano lotti distinti: prima di convertire dati reali occorrono recovery completo provato, inventario delle dipendenze dal keyring, gestione dei dispositivi offline e fence dei vecchi writer. Questo incarico non attiva migrazioni, non cancella cache o code, non modifica dati reali e non supera per inferenza i gate cloud o la revoca della credenziale storica.

## Chiusura locale e gate finali — 05/11/2026

La candidata viene chiusa localmente come **1.2.259** con un solo percorso di pubblicazione: workflow GitHub manuale del solo Hosting, sorgente `master` pulito, manifest di rilascio verificabile e nessun deploy diretto dal PC. Le modifiche cloud, incluse revoca credenziali, backup/PITR, App Check, protezioni GitHub e migrazione del token di deploy, richiedono una verifica separata e un'autorizzazione esplicita.

Il rilascio resta bloccato da due gate che non possono essere dichiarati superati per inferenza: conferma della revoca della chiave privata storica e decisione consapevole sul perimetro editoriale delle guide multilingue. Le chiavi runtime dell'interfaccia sono complete nelle otto lingue; le guide restano italiane con fallback dichiarato e il debito letterale dinamico resta censito. A fine lavoro il riesame con Claude deve partire dagli stessi artefatti, numeri di test, diff e blocchi esterni, senza usare versioni dichiarate soltanto nei documenti.

## Albero completo dell'interfaccia per aiuti e video — 05/11/2026

Diego richiede che la mappa di sviluppo censisca l'intero albero osservabile dell'app, non soltanto file e import: pagine, controlli, listener e handler, navigazioni, popup e altre superfici dinamiche, traduzioni, passi della guida e percorsi ordinati. Questa topologia servirà come base verificabile per progettare i futuri video di aiuto, scegliere le scene e mantenere il collegamento fra ciascuna istruzione e il controllo reale mostrato all'utente.

Graphify resta uno strumento di sviluppo e non diventa una fonte runtime né un asset Hosting. La guida D0 conserva come autorità il catalogo versionato; il nuovo overlay tecnico deve invece poter essere rigenerato in modo deterministico, fallire se un flusso critico perde un nodo o una relazione e distinguere esplicitamente controlli operativi, controlli legacy inattivi e scenari che richiedono ancora una prova browser autenticata. Una copertura statica completa non equivale alla registrazione o al collaudo di tutti gli stati runtime.

La verifica linguistica richiesta attraversa la stessa topologia e controlla che ogni chiave UI sia presente, valorizzata e raggiungibile dal catalogo effettivamente caricato dalla pagina in tutte le otto lingue. L'esito locale è verde per **909 chiavi runtime uniche** su **31 pagine**, ma mantiene aperti e visibili il fallback italiano delle **185 chiavi guida** nelle altre sette lingue e il debito di testi letterali candidati. La mappa serve quindi a dare copertura e priorità alla revisione; non sostituisce la verifica visiva di popup, errori, menu e stati dipendenti dai dati.

L'ordine autorizza implementazione locale, rigenerazione Graphify, test e aggiornamento della documentazione. Non autorizza commit, push, deploy, registrazione di dati reali o conferma di operazioni distruttive.

## Perimetro del collaudo post-pubblicazione 1.2.257 — 05/11/2026

Il checkpoint comprende la verifica della release pubblicata e i successivi lotti sulla copia Hosting locale, con la sola identità sintetica QA2 e le sue fixture riconoscibili. I percorsi Regole/Scadenze, pagine private e pubbliche e componenti multilingua restano distinti dai gate fisici e App Check. L'ordine non autorizza una nuova pubblicazione.

I rapporti, le matrici, i debiti linguistici misurati, gli esiti di regressione e i limiti sono mantenuti nei [COLLAUDI](../evidenze/COLLAUDI.md); la successione di implementazione e distribuzione è in [STATO](STATO.md#stato-corrente). Riordino documentale del 07/11/2026: questo rinvio sostituisce le copie dei rapporti, senza cambiare autorizzazioni o risultati.

## Anteprime Home distinguibili per veicolo — 05/11/2026

Diego conferma che le card **Scadenze** e **Urgenze** della Home devono distinguere scadenze omonime, per esempio due **Revisione Moto**, mostrando anche il mezzo associato. Il renderer usa il riferimento `veicolo_modello` già conservato nella Scadenza e già condiviso dal modello di presentazione: il tipo resta il titolo e modello/targa formano il sottotitolo compatto. I record senza mezzo non mostrano un segnaposto né una riga vuota. L'intervento non modifica Scadenze reali, configurazioni o Rules.

L'ordine autorizza implementazione locale, test pertinenti, aggiornamento della guida D0, bump patch e riallineamento Graphify. Prima di pubblicare si completano precollaudo delle correzioni, collaudo residuo, bonifica tecnica, mappa Graphify, sistema degli aiuti, verifica dei collegamenti e controlli finali; commit, push e deploy restano subordinati ai gate verdi e a un ordine esplicito di pubblicazione.

Il primo incremento del sistema degli aiuti è incluso nella stessa candidata. Il comando **Mostra sulla pagina** usa i target verificati del catalogo e la mappa Graphify per presentare un passo alla volta; un controllo viene evidenziato soltanto se è unico, visibile, abilitato e ancora collegato al documento. In tutti gli altri casi la spiegazione resta testuale. Il tour non legge valori, non attiva controlli, non apre sezioni, non concede permessi e non conferma operazioni. Video e registrazioni restano un incremento editoriale successivo e facoltativo.

## Sorveglianza sicurezza app e PC — 03/11/2026

Diego approva l'estensione del perimetro dal solo servizio pubblico al PC Windows di sviluppo e conferma il controllo quotidiano alle 07:30 Europe/Rome. Il monitor deve usare l'inventario reale, verificare le notizie su fonti primarie, evitare duplicati e restare silenzioso senza azioni necessarie. Non può leggere dati Vault né installare aggiornamenti, modificare il repository o pubblicare senza un nuovo ordine.

Gli avvisi devono arrivare per e-mail e, in futuro, anche sul telefono tramite WhatsApp soltanto se sarà configurata un'integrazione Business ufficiale. Diego autorizza gli invii automatici dei soli avvisi di sicurezza a `boschettodiego@gmail.com`, senza dati della Vault o dati personali. L'automazione quotidiana è attiva; resta silenziosa quando non esistono novità applicabili.

## Collaudo visivo completo con utente sintetico — 03/11/2026

Diego autorizza l'uso dell'utente tecnico di prova per un collaudo end-to-end visivo, pagina per pagina, eseguito come un utente umano. Possono essere creati dati esclusivamente sintetici e inequivocabilmente fittizi in tutti i campi applicativi popolabili, inclusi i riferimenti necessari a esercitare collegamenti, Widget, Documenti, allegati, Account, Memorandum, Aziende, Scadenze e archivi. Le fixture devono essere riconoscibili, idempotenti o rimovibili e confinate all'utente QA; non devono usare identità, indirizzi, documenti, recapiti, credenziali o contenuti appartenenti a persone reali.

Diego conferma che `codex.qa2@appcodici-password.invalid` è delegato a ogni tipologia di collaudo applicativo. L'autorizzazione comprende creazione, modifica, collegamento, condivisione fra identità sintetiche, archiviazione, ripristino e cancellazione dei soli dati QA. Non autorizza il coinvolgimento di utenti o recapiti reali; l'eliminazione dell'identità QA2 o la rotazione della sua Master Password/chiave Vault richiedono comunque una conferma specifica, perché distruggerebbero il banco di prova e renderebbero illeggibili le fixture esistenti.

Il collaudo deve attraversare l'intero ciclo di vita osservabile: prima configurazione e Profilo; creazione, dettaglio, modifica, ricerca e collegamento; condivisione e revoca; archiviazione, ripristino ed eliminazione; apertura degli allegati; errori, stati vuoti, conferme e ritorno alla pagina chiamante. Ogni pagina viene controllata anche per layout, contrasto, overflow, focus, tastiera, messaggi, Console e richieste di rete. Le condivisioni vengono verificate da entrambi i lati: il banco crea o invia la richiesta sintetica, mentre Diego comunica l'evidenza dell'account ricevente quando l'altro lato non è disponibile al banco automatico.

La matrice comprende esplicitamente Account condivisi e Memorandum condivisi con allegati, Widget bancari legati al conto, Widget generici riutilizzabili e Credenziali comuni collegate a più Account. Per i Widget e per ogni altro contenuto scritto dall'utente, il cambio lingua non deve tradurre nome, etichetta o valore; cambiano soltanto i testi applicativi. Per l'Archivio portabile il visualizzatore, le istruzioni e le esportazioni tabellari devono seguire la lingua selezionata, mentre il JSON completo conserva le chiavi canoniche. Il Backup cifrato resta neutro rispetto alla lingua.

L'ordine operativo è vincolante: **prima** completare la matrice funzionale in italiano e correggere le regressioni; **poi** cambiare lingua e ripetere la verifica visiva di tutte le pagine, dei popup, dei menu, delle etichette, degli errori, dell'ARIA e dei contenuti dinamici in ogni lingua supportata. Graphify viene usato per censire pagine, pulsanti e percorsi, ma non sostituisce l'osservazione visiva. Le verifiche automatiche e gli screenshot sono evidenze complementari, non equivalenti a un esito fisico su iPhone/Safari, notifiche Push o lettore di schermo reale.

Questo ordine autorizza dati sintetici nel solo utente QA, aggiornamento della documentazione e il ciclo di collaudo descritto sopra, compresa la cancellazione delle sole fixture QA riconosciute e del relativo cleanup. Il vincolo non distruttivo tutela dati reali, identità QA2 e chiavi della Vault tecnica: non annulla il permesso di rimuovere i dati sintetici di prova. Non autorizza pubblicazione, modifica di utenti reali, invio a recapiti reali, uso di documenti validi, attivazione MFA, eliminazione dell'identità QA2, rotazione della Vault tecnica o modifiche a Functions, Rules e indici. Restano applicabili le esclusioni più restrittive dei lotti successivi; in particolare questo ordine storico non abilita il canary recovery su QA2.

Checkpoint operativo: inventario e matrice strutturale sono conclusi; **48/48** pagine/viewport private aprono correttamente. Graphify è stato rigenerato sull'intero codice pubblico (**216 file JavaScript, 2.231 nodi, 8.442 relazioni**) e il censimento copre tutti i **98 controlli ordinari** e i **4 controlli dinamici letterali** nei runner; nove controlli di registrazione, reset, MFA, Face ID, dispositivo ricordato e Push sono percorsi di sicurezza/dispositivo separati, non dati da lasciare popolati. Profilo, Azienda, Account privati/aziendali standard e bancari, Memorandum, Scadenze personali/aziendali/esterne, filtri, collegamenti e archivi sono popolati e riletti con dati sintetici. Una sola `QA Privato Standard` è attiva; il vecchio duplicato resta isolato nell'Archivio perché `purgeArchivedAccount` richiede App Check che il Chrome automatico non supera. Per lo stesso motivo upload Documento, Widget generico e Credenziale comune restano `BLOCKED`, senza bypass. Seguono la prova fisica di questi percorsi, i nove controlli sicurezza/dispositivo, il collaudo multilingua e gli aiuti editoriali. Nessun nuovo deploy è stato eseguito.

## Comandi rapidi Account dalla Home — 03/11/2026

Diego autorizza con **«rigenera e poi pubblica»** il rilascio patch `1.2.253`, il commit, il push su GitHub e il deploy del solo Firebase Hosting. Il pulsante viola del footer deve chiamarsi **Nuovo account privato** e aprire direttamente il relativo form. Il pulsante verde **Nuovo account azienda** deve mostrare un menu accessibile con le Aziende disponibili e aprire il form già associato all'Azienda scelta; se non esistono Aziende deve proporne la creazione. **Nuova Scadenza** resta invariato. Il menu **Archivio Account** dell'Area privata conserva il proprio significato di archivio/cestino recuperabile e non viene rimosso.

Graphify e il catalogo della Ricerca vengono rigenerati e verificati insieme all'incremento. La pubblicazione non comprende Functions, Rules, indici, migrazioni o modifiche ai dati reali.

## Chiusura AI.2 e consolidamento Ricerca — 03/11/2026

Diego dispone l'abbandono del progetto AI.2 nell'app. Tutte le analisi, le procedure, le prove WebLLM/WebGPU, Qwen e Motore locale Windows restano documentate in questi file come storico tecnico, ma sono dichiarate **chiuse e non operative**. Dal prodotto devono essere rimossi pacchetti LLM, download, installer o host Windows, impostazioni, diagnostica, permessi loopback, pulsanti generativi e riferimenti visibili ad AI.2 o Agente AI.

L'unica funzione mantenuta è la ricerca deterministica, chiamata semplicemente **Ricerca**. È disponibile nelle pagine private, accetta testo o dettatura e continua a usare i dati consentiti della Vault e la guida verificata dell'app. Con l'incremento autorizzato il motore usa la conoscenza ricavata con Graphify per indicizzare pagine, scopi, collegamenti, percorsi e controlli reali: riconosce sinonimi e piccoli errori e può indicare il pulsante o la sezione pertinente senza introdurre un modello generativo. Il vecchio video di presentazione viene rimosso. L'aiuto animato con frecce, evidenziazioni e passaggi contestuali resta un progetto successivo e separato, basato sulla stessa mappa.

L'ordine autorizza implementazione, rimozione degli artefatti AI.2, aggiornamento della documentazione e verifiche locali. Non autorizza da solo bump, commit, push o deploy.

## Pubblicazione fondazioni Motore locale AI.2 — 03/11/2026

Diego autorizza con **«pubblica»** il rilascio patch `1.2.251`, il commit e il push su GitHub e il deploy del solo Firebase Hosting. Il rilascio comprende il banco QA con utente tecnico sintetico, il ponte browser-loopback inattivo in assenza di associazione, il prototipo compilabile del motore Windows, il popup informativo e i controlli di firma, licenza e integrità destinati ai futuri artefatti. Non sono inclusi né pubblicati l'installer Windows, i binari `llama.cpp`, il modello Qwen3, Functions, Rules, indici, migrazioni o dati reali. La AI.2 WebLLM attualmente pubblicata resta il percorso effettivo finché il nuovo pacchetto non supera il collaudo finale.

## Collaudo autonomo e Motore locale AI.2 — 03/11/2026

Diego autorizza con **«procedi»** due incrementi locali distinti. Il primo crea un quinto utente Firebase esclusivamente tecnico, già verificato, marcato come sintetico e privo di collegamenti con utenti o dati reali. Password di accesso e Master Password restano obbligatorie e diverse; vengono conservate soltanto nel contenitore DPAPI dell'utente Windows e mai nel repository, nei log o nell'app. Il collaudo apre il percorso reale di login, sblocca la Vault tramite l'interfaccia, verifica la Home e chiude la sessione. La riconciliazione ordinaria non ruota la chiave della Vault tecnica; la rotazione resta un comando esplicito.

Il secondo incremento mantiene **Ricerca** deterministica nel browser e sostituisce progressivamente l'inferenza WebLLM di **Codex AI.2** con un **Motore locale AI.2** per Windows. Agente Codex resta l'interfaccia; il motore nativo esegue il modello sul PC e restituisce la risposta nello stesso popup. Il servizio deve ascoltare soltanto sull'interfaccia locale, accettare esclusivamente l'origine dell'app, richiedere associazione e token locale, non ricevere dati della Vault e verificare firma e integrità di installer e modello distribuiti dall'infrastruttura controllata dell'app. L'attuale WebLLM resta temporaneamente disponibile come percorso di confronto e riserva finché il motore nativo non supera i test A/B reali. Il testo informativo dell'installazione viene definito durante l'implementazione e potrà essere rifinito dopo il collaudo.

La selezione del modello deve essere compatibile con la distribuzione dell'app. Il Qwen2.5 3B già ospitato per WebLLM conserva la propria **Qwen Research License** e non è la base del nuovo pacchetto commerciale. Il piano nativo usa come candidata Qwen3 4B GGUF `Q4_K_M` con Apache 2.0; download, hash e installer restano bloccati finché gli artefatti finali non sono stati verificati. Il popup di installazione spiega requisiti, elaborazione locale, download dal server dell'app, permanenza della Ricerca e rimozione senza perdita dei dati.

Il piccolo host Windows può restare disponibile senza caricare il modello: `llama-server` e Qwen vengono avviati soltanto quando l'utente usa Codex AI.2. La sola Ricerca non occupa la memoria prevista per il modello. La distribuzione passa da un manifest immutabile con revisione Qwen fissata, licenze Apache incluse, firma Authenticode valida dell'installer, dimensioni e SHA-256 di ogni artefatto; il processo di staging si interrompe se uno di questi vincoli manca.

Questo ordine autorizza implementazione, documentazione, provisioning del solo utente sintetico e verifiche locali/autenticate. Non autorizza ancora bump, commit, push, deploy, pubblicazione dell'installer, modifiche a Functions o Rules, né accesso ad account reali.

## Stabilizzazione runtime e risposte di Codex AI.2 — 02/11/2026

Diego autorizza con **«pubblica»** il rilascio `1.2.250` della correzione emersa dal collaudo visivo della `1.2.249`. Sono autorizzati bump patch, commit, push, pull request, integrazione in `master` e workflow manuale del solo Firebase Hosting. La chiusura del popup non deve inviare un'interruzione al Worker quando la generazione è già terminata: soltanto una risposta realmente in corso può essere annullata. Il lease del runtime resta così riutilizzabile per trenta minuti nella stessa pagina e per lo stesso pacchetto; timeout, annullamento effettivo ed errori strutturali conservano invece il riciclo già previsto.

Codex AI.2 continua a non ricevere dati della Vault. Il contesto D0 comprende però anche le istruzioni verificate di massimo quattro pagine correlate pertinenti, non soltanto titolo e scopo. Il prompt tratta tali fatti come vincolanti, vieta di introdurre soglie o automatismi assenti e impone la lingua selezionata. L'interfaccia distingue l'inizializzazione del motore dall'elaborazione di una risposta. Functions, Firestore Rules, Storage Rules, indici, migrazioni, pacchetti del modello e dati reali restano esclusi dalla pubblicazione.

## Pubblicazione grafo di conoscenza Assistente — 02/11/2026

Diego ha autorizzato con **«pubblica»** il rilascio del grafo D0 condiviso già implementato e verificato. Sono autorizzati bump patch, commit, push, pull request, merge e workflow manuale del solo Firebase Hosting. Functions, Firestore Rules, Storage Rules, indici, migrazioni, pacchetti del modello e dati reali restano esclusi. La candidata è `1.2.249`; prima della consegna vanno ripetuti i gate pertinenti, il controllo documentale e la verifica dell’allineamento Git.

## Graphify e conoscenza condivisa delle pagine — 02/11/2026

Diego autorizza con **«procedi»** il raccordo fra la mappa tecnica del progetto e la conoscenza usata dall’Assistente. Graphify resta uno strumento di sviluppo per analizzare file, dipendenze e percorsi del codice: il suo grafo completo non viene distribuito al browser e non entra nei prompt. La sorgente runtime unica resta `documentation-catalog.json`, già classificata D0 e priva di dati della Vault.

Dal catalogo l’app deriva un grafo immutabile di pagine e percorsi. **Ricerca** usa questo grafo soltanto per domande operative o sulla pagina corrente, continuando a cercare Account e Scadenze con il motore deterministico separato. **Codex AI.2** riceve la guida della pagina corrente e al massimo quattro pagine correlate pertinenti, limitate a titolo, scopo e istruzioni D0 verificate; non riceve record, query string, valori dei moduli, selettori DOM, password o altri segreti. Graphify viene usato nei controlli di sviluppo per verificare che catalogo, controller, ricerca e servizio AI.2 restino collegati senza creare una seconda base di conoscenza.

La Home documenta anche i comandi rapidi **Nuovo Privato**, **Nuova Scadenza**, **Nuovo Account Azienda** e **Impostazioni**. L’incremento autorizza implementazione, documentazione e verifiche locali; non autorizza da solo bump, commit, push o deploy.

## Separazione definitiva fra Ricerca e Codex AI.2 — 01/11/2026

Diego ordina **«procedi»** dopo l'analisi di WebLLM Chat come riferimento tecnico. L'incremento locale elimina il routing ibrido: **Ricerca** resta il motore deterministico universale, mentre **Codex AI.2** usa realmente il modello generativo installato e non restituisce più una risposta preimpostata quando la ricerca trova risultati.

Le due modalità hanno cronologie visive separate. AI.2 riceve soltanto la guida verificata della pagina corrente e una cronologia effimera limitata; non riceve shortlist, record della Vault, password o altri segreti e non dispone di strumenti per aprire, modificare, archiviare o cancellare dati. La risposta del modello è testo conversazionale diretto. Richieste operative o riferite a contenuti personali devono essere rifiutate o rinviate esplicitamente a **Ricerca**, senza fingere di aver consultato la Vault.

Il runtime WebLLM continua a vivere in un Worker dedicato. Le generazioni sono serializzate e il runtime può rimanere caldo per trenta minuti nella stessa pagina e per lo stesso pacchetto. Una risposta vuota non lo invalida; un timeout o un annullamento ricicla invece il Worker dalla cache senza marcare il pacchetto come guasto, evitando il difetto noto di WebLLM 0.2.86 sul riuso dopo `interruptGenerate`. Gli errori fatali di GPU, WebGPU, Worker, WASM, inizializzazione o artefatti modello chiudono il runtime e ne registrano il fallimento. Il budget generativo è di 90 secondi con una protezione esterna di 105 secondi. Questo ordine autorizza implementazione, documentazione e verifiche locali; non autorizza da solo bump, commit, push o deploy.

La verifica sintetica resta confinata all'installazione o al comando esplicito **Verifica**. L'apertura ordinaria di Codex AI.2, già ammessa soltanto per un pacchetto installato e verificato, inizializza un runtime nuovo e usa come prima inferenza la domanda reale dell'utente: non premette un secondo smoke test che consumerebbe lo stesso tokenizer prima della conversazione. Il collaudo fisico di rilascio riproduce quindi due conversazioni consecutive non-streaming sul modello reale.

Il successivo ordine **«aggiorna GitHub e pubblica»** autorizza bump patch, commit e push su GitHub e distribuzione del solo Firebase Hosting dopo il superamento del probe fisico a due conversazioni e dei gate di rilascio. Functions, Firestore Rules, Storage Rules, indici, migrazioni, pacchetti modello e dati reali restano esclusi.

## Pubblicazione del gate runtime effettivo di Codex AI.2 — 01/11/2026

Il collaudo autenticato successivo all'installazione della `1.2.246` ha distinto la risposta deterministica della guida dal modello: il pulsante AI.2 compariva dopo la sola verifica del pacchetto, mentre una domanda realmente generativa restava su **Avvio motore locale…** fino al fallback `LOCAL_AI_RUNTIME_UNAVAILABLE`. Diego ordina **«procedi»** per sostituire le correzioni isolate con un gate unico e verificabile.

Installazione e hash del pacchetto restano necessari ma non certificano il runtime della sessione corrente. Prima di esporre **Codex AI.2**, l'app deve ottenere l'adattatore compatibile, inizializzare modello e Worker ed eseguire un'inferenza sintetica valida. Inizializzazione e smoke test hanno timeout separati, interrompono e chiudono il runtime e conservano soltanto codice e fase sicuri. Se uno qualsiasi dei gate fallisce, il pulsante AI.2 non viene creato, il dialogo mostra la diagnostica tecnica senza dati o prompt e **Ricerca** resta utilizzabile.

Il successivo ordine **«procedi e pubblica»** autorizza la candidata `1.2.247`, bump patch, commit, push, pull request, merge e workflow manuale del solo Firebase Hosting dopo il superamento della suite completa. Functions, Rules, indici, migrazioni, pacchetto del modello e dati reali restano esclusi.

## Pubblicazione della stabilizzazione AI.2 — 31/10/2026

Dopo l'integrazione della Ricerca universale `1.2.245`, Diego ordina **«procedi e pubblica»** per la correzione strutturale AI.2. Il rilascio deve conservare la Ricerca deterministica e aggiungere sopra di essa il percorso generativo senza dichiararlo attivo quando il runtime non è realmente pronto. La grammatica WebLLM che ha prodotto il difetto `GrammarMatcher instance already deleted` viene sostituita da estrazione e validazione applicativa dell'intento; Qwen resta privo di strumenti e di accesso diretto alla Vault.

La candidata `1.2.246` distingue installazione verificata, avvio, stato pronto ed errore; applica cancellazione e timeout, impedisce invii concorrenti e usa il modello soltanto per domande discorsive. Ricerca esplicita, selezione ordinale, saluto e spiegazione della pagina conservano il percorso deterministico rapido. Sono autorizzati bump patch, commit, push, pull request, merge e workflow manuale del solo Firebase Hosting dopo i gate verdi. Functions, Rules, indici, migrazioni e dati reali restano esclusi.

## Ricerca universale separata da Codex AI.2 — 30/10/2026

Diego autorizza con **«procedi con il punto 1»** il completamento e la pubblicazione della nuova **Ricerca** universale dell’Agente Codex, mantenendo separato il progetto futuro di AI.2. La Ricerca deve essere disponibile su PC e telefono, accettare testo o dettatura, tollerare sinonimi controllati e piccoli errori, mantenere il contesto delle richieste successive e consentire di scorrere tutti i risultati oltre il primo gruppo visibile. L’audio viene trasformato in testo dal servizio vocale disponibile e non viene registrato né conservato dall’app.

Il pulsante **Codex AI.2** deve comparire esclusivamente quando AI.2 è selezionata, il dispositivo supera il controllo di compatibilità e il pacchetto scelto risulta installato e verificato. AI.1, telefoni, pacchetto incompleto o errore del controllo non devono mostrare una falsa modalità generativa e non devono bloccare Ricerca. Il rilascio riguarda esclusivamente Firebase Hosting; sono esclusi nuovi pacchetti AI.2, Functions, Rules, indici, migrazioni e dati reali.

## Contrasto della rubrica nel compositore Scadenze — 29/10/2026

Diego segnala che **Seleziona dalla rubrica** apre un elenco bianco con voci anch'esse bianche, leggibili soltanto durante il passaggio del mouse. La correzione deve riguardare esclusivamente il contrasto delle opzioni native su Chrome ed Edge, senza cambiare contenuto, ordine, associazioni o dati dei destinatari. Il lavoro AI2 presente nella cartella principale resta separato e non deve entrare nel rilascio.

## Destinatari aziendali e nuova Regola dal compositore Scadenze — 29/10/2026

Diego autorizza con **«procediamo con queste due modifiche, e poi pubblichiamo»** l’aggiornamento del compositore Scadenze e il successivo rilascio del solo Firebase Hosting. Il contesto aziendale del destinatario deve essere scelto esplicitamente: non viene ricavato da trattini, etichette o nomi. Un’unica email può restare associata allo stesso contatto e a più aziende senza creare duplicati; se il contatto esiste già, l’app propone il collegamento all’azienda selezionata oppure l’uso limitato alla sola Scadenza.

Correzione concordata nello stesso incarico: nel menu **Seleziona dalla rubrica** ogni riga deve restare compatta e mostrare soltanto **Nome Cognome — e-mail**. L’azienda non fa parte dell’etichetta; serve internamente per ordinare prima i contatti effettivamente collegati e per proporre il collegamento quando necessario. In **Gestisci destinatari** l’utente deve poter vedere e scegliere i collegamenti reali alle aziende. La pagina di provenienza non deve associare automaticamente tutti i contatti all’azienda corrente; nessuna Scadenza esistente viene riscritta.

Accanto al selettore **Regola** viene aggiunto il comando **Nuova regola**. Il passaggio conserva la bozza, apre l’ambito corretto delle Regole scadenze e, dopo la creazione, ritorna al compositore selezionando la nuova regola. Il progetto AI2 è esplicitamente escluso da questo rilascio: resta sospeso e separato per successivi aggiornamenti. Sono esclusi anche Functions, Firestore Rules, Storage Rules, indici, migrazioni e modifiche ai dati reali.

## Cerca evoluta universale e AI.2 distinta — 27/10/2026

Diego decide di concentrare l'esperienza universale sulla modalità **Ricerca** deterministica, disponibile su PC e telefono e utilizzabile anche tramite dettatura vocale. La ricerca deve comprendere sinonimi controllati, piccoli errori, categorie, riferimenti e domande successive come «quella di Ester» o «apri quella della Hyundai», mantenendo risultati verificabili senza caricare un modello generativo. Quando esistono più corrispondenze del limite visibile, deve dichiarare il totale reale e indicare che sta mostrando soltanto i primi risultati. La dettatura produce testo nel campo: l'app non registra né conserva l'audio.

**Codex AI.2** resta un prodotto separato per PC compatibili: il corrispondente pulsante deve comparire soltanto quando il livello AI.2 è selezionato e il pacchetto installato ha superato la verifica. AI.1, il telefono o un errore del probe non devono mostrare una falsa modalità generativa e non devono mai impedire l'uso di Ricerca. Codex AI.2 comprende domande e può richiamare la stessa ricerca verificabile. La futura AI.2 unica destinata ai PC con almeno 32 GiB di RAM richiede ancora scelta del modello, manifest immutabile, licenza, hash, budget di memoria e collaudo fisico; questo incremento non sostituisce ancora i tre pacchetti esistenti e non autorizza download, bump di versione, commit, push o deploy.

## Autorizzazione al rilascio completo della candidata 1.2.240 — 26/10/2026

L'ordine umano **«Pubblica ed aggiorna GitHub»** autorizza bump patch, commit, push, pull request, merge e workflow manuale del solo Firebase Hosting per il contrasto comune di header/footer e il cestino nelle liste Scadenze attive e archiviate. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali restano esclusi.

## Cestino nelle Scadenze attive e archiviate — 26/10/2026

Diego richiede che il cestino sia disponibile con lo scorrimento verso sinistra sia nella lista delle Scadenze attive sia nel filtro **Archiviate**. Lo scorrimento verso destra continua ad archiviare o ripristinare; la cancellazione resta definitiva soltanto dopo conferma esplicita e non viene estesa alle Scadenze ricevute.

## Contrasto comune di header e footer — 26/10/2026

Diego richiede di aumentare del 15% il contrasto delle due fasce comuni per rendere più visibili le icone in tutte le pagine. L’intervento deve restare centralizzato in `core_fascie.css`, conservare la dissolvenza verso il contenuto e valere sia per tema chiaro sia per tema scuro, senza introdurre correzioni pagina per pagina.

## Autorizzazione al rilascio completo della candidata 1.2.239 — 26/10/2026

Il successivo ordine umano **«Pubblica tutto»** autorizza bump patch, commit, push, pull request, merge e workflow manuale del solo Firebase Hosting per la correzione AI.2 e gli aggiornamenti dell’Archivio portatile già compresi nella working tree. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali restano esclusi.

## Correzione conclusiva dell'avvio AI.2 — 26/10/2026

Dopo la rimozione, il nuovo download e la nuova verifica della taglia `power`, Diego autorizza con **«procedi e risolvi il problema»** l'analisi del percorso reale di inizializzazione. Il probe ha recuperato dal Worker `TypeError: Failed to execute 'add' on 'Cache': Request failed`: WebLLM richiedeva `tensor-cache.json`, assente nelle revisioni MLC distribuite, che contengono invece `ndarray-cache.json`.

Il runtime deve usare lo stesso nome in tutti i punti di caricamento, aggiornarsi tramite una nuova query di revisione senza riscaricare i pesi e classificare in modo sicuro anche gli errori serializzati come stringa. Il collaudo reale sul modello `light`, che condivide il runtime delle taglie superiori, deve raggiungere il completamento WebGPU; il workflow deve propagare hash e runtime aggiornati a `medium` e `power`. Questo ordine autorizza implementazione e verifiche locali, ma non costituisce da solo autorizzazione a commit, push, merge o deploy.

## Ordine umano nelle esportazioni dell’Archivio portatile — 26/10/2026

Diego autorizza con **«procedi»** l’allineamento di CSV, ODS e XLSX alla presentazione già usata dal visualizzatore dell’Archivio portatile. Nome Account e altri dati identificativi utili, credenziali, contatti, sito, codici e note devono precedere gli altri campi operativi; identificativi interni, ambito, proprietà, visibilità, condivisioni, revisioni, versioni e date tecniche devono essere raccolti in fondo alle colonne. I campi sconosciuti o futuri restano presenti e precedono i metadati tecnici. JSON resta integrale e invariato. L’intervento è locale: non autorizza da solo bump di versione, commit, push, merge o deploy.

Estensione approvata nello stesso giorno: nelle schede Account e Memorandum il visualizzatore deve trattare `type`, `isArchived`, `sharingCycle`, `isExplicitMemo`, `isBanking` e gli equivalenti stati interni come informazioni tecniche. I valori tecnici predefiniti `false` e `0` non devono essere mostrati, mentre un campo operativo `account` contenente un codice resta principale. La distinzione è limitata agli ambiti Account per non degradare campi `tipo` significativi di Documenti, Scadenze o altre sezioni. Tutti i valori rimangono nel contenitore cifrato, nel JSON completo e nelle esportazioni tecniche.

## Stabilizzazione strutturale AI.2 — 25/10/2026

Diego autorizza con **«Procedi»** la prima fase del progetto strutturale AI.2, dopo l'analisi estesa del runtime e della compatibilita browser. La correzione non deve inseguire un singolo messaggio di WebLLM: deve separare l'inferenza dall'interfaccia, accettare come compatibile soltanto un adattatore WebGPU realmente ottenuto, impedire che il Service Worker confonda pacchetti verificati e cache derivate, e considerare riuscita la verifica soltanto dopo un output JSON conforme al contratto.

Il runtime generativo viene quindi spostato in un **Web Worker dedicato** e riusato per cinque minuti fra aperture successive della chat, senza persistere conversazioni o dati della Vault. I pacchetti applicativi promossi dopo byte/SHA-256 restano la sola sorgente offline attendibile; le cache `webllm/config`, `webllm/model` e `webllm/wasm` sono derivate, vengono ripulite insieme dopo un artefatto non interpretabile e sono eliminate quando l'utente rimuove AI.2. Il Service Worker non le attraversa piu con una ricerca globale.

Chrome ed Edge desktop costituiscono il primo perimetro di collaudo fisico. Firefox e Safari possono accedere alla taglia leggera soltanto quando forniscono davvero un adattatore WebGPU e superano lo smoke test; l'assenza di `navigator.deviceMemory` non e da sola un'incompatibilita, ma impedisce di proporre automaticamente le taglie media e potente. Mobile conserva AI.1 e la ricerca deterministica come percorso supportato. Il successivo ordine **«commit, push e deploy procedi»** autorizza la candidata `1.2.238`, commit, push, pull request, merge e workflow manuale del solo Firebase Hosting dopo i gate verdi. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali restano esclusi; il modello reale installato deve essere collaudato dopo la pubblicazione.

## Widget generici e recupero cache AI.2 — 25/10/2026

L'ordine **«ok procedi e pubblica»** autorizza la candidata `1.2.237`, commit, push, pull request, merge e workflow manuale del solo Firebase Hosting. Il rilascio collega i Widget generici legacy al menu Account e introduce il cestino con le due scelte già concordate, senza valori nel profilo e senza migrazioni automatiche.

Durante il collaudo precedente alla pubblicazione, la taglia AI.2 `power` ha restituito `LOCAL_AI_MODEL_CONFIG_INVALID` con `SyntaxError`. Gli asset pubblici `mlc-chat-config.json`, `ndarray-cache.json` e manifest rispondono correttamente; la causa compatibile è una vecchia risposta HTML rimasta nella cache interna `webllm/config` dalle prime pubblicazioni incomplete. La factory elimina soltanto quella configurazione obsoleta dopo un `SyntaxError` e ripete una volta l'avvio, conservando pacchetto e pesi già installati. Gli avvisi Chrome su `powerPreference` e sull'handler di un'estensione non sono errori dell'app. Functions, Rules, indici, migrazioni e dati reali restano esclusi.

## Widget generici legacy nel menu Account — 25/10/2026

Diego conferma che i profili Widget `account` e `bank` restano due cataloghi distinti: i primi sono richiamabili dal menu a tendina generale dell'Account, i secondi soltanto nella sezione del conto bancario attivato. È autorizzato il solo raccordo dei Widget generici già esistenti al menu Account; struttura condivisa e flag di cifratura restano invariati.

Il raccordo proietta in memoria i Widget legacy generici privi di `profileId`, elimina i duplicati strutturali e non include mai quelli collegati a un `bankId`. Titoli, campi e impostazioni servono come modello, mentre valori e ciphertext non entrano nel menu. Non viene eseguita alcuna migrazione o riscrittura automatica dei record esistenti.

Il cestino di un Widget generico presenta due scelte dopo la conferma del nome: **Solo dall’account** conserva il profilo nel menu; **Account e lista** rimuove anche il profilo riutilizzabile, ma è disponibile soltanto quando non esistono altre istanze collegate. Il backend conserva il proprio controllo autoritativo sull'uso del profilo. Per un Widget legacy senza profilo, la prima scelta promuove soltanto la struttura a profilo quando si sta eliminando l'ultima istanza; la seconda non crea il profilo e il modello scompare insieme all'ultima istanza. I valori non entrano mai nel profilo.

## Consultazione completa dell'Archivio portatile — 25/10/2026

Diego autorizza l'evoluzione del visualizzatore senza cambiare il formato cifrato v2 né il flusso progressivo già collaudato per gli allegati grandi. Le schede mostrano prima i dati utili e raccolgono identificativi, revisioni, visibilità, condivisioni e altri metadati in **Informazioni tecniche**; i campi sconosciuti restano comunque conservati e visibili. Le date Firestore e ISO sono rese in formato leggibile.

Foto, video, audio, PDF e testo possono essere aperti direttamente su richiesta; il salvataggio singolo e **Salva tutti gli allegati** restano facoltativi e producono copie decifrate soltanto dopo un avviso esplicito. L'anteprima grande usa un file applicativo temporaneo isolato, revoca gli URL e rimuove i residui alla chiusura e alla successiva apertura. Il visualizzatore e `LEGGIMI.txt` dichiarano i limiti del browser e l'impossibilità di garantire una cancellazione fisica forense assoluta. Alle proiezioni JSON, CSV e ODS si aggiunge un vero XLSX nativo con fogli separati, filtri, colonne dimensionate, date leggibili e celle testuali. L'ordine successivo **«pubblichiamo tutto»** autorizza la candidata `1.2.236`, commit, push, pull request, merge e workflow manuale del solo Firebase Hosting insieme alla diagnostica AI.2; backend, Rules, indici, migrazioni e dati reali restano esclusi.

## Aggiornamento cache del runtime AI.2 — 25/10/2026

Il collaudo diretto successivo al deploy `1.2.234` conferma che il browser può ancora ricevere dalla cache locale la copia precedente di `web-llm.js`: la URL del runtime coincide con quella già salvata insieme al pacchetto AI.2 e il service worker privilegia correttamente la cache dei modelli. La correzione usa una revisione di URL per il solo runtime condiviso, conservando il pacchetto `power` da 935 MiB e i relativi pesi.

L'ordine **«pubblica»** resta l'autorizzazione esplicita per completare il rilascio della correzione emersa durante il collaudo: candidata `1.2.235`, bump patch, commit, push, pull request, merge e workflow manuale del solo Firebase Hosting. Sono esclusi Functions, Rules, indici, migrazioni e dati reali.

## Correzione inizializzazione AI.2 — 24/10/2026

Il controllo diretto nell'app sbloccata conferma che **Verifica** non esegue un semplice refresh: la taglia `power` installata raggiunge la fase `runtime-initialization` e termina con `LOCAL_AI_RUNTIME_INITIALIZATION_FAILED`, senza errori aggiuntivi nella Console. L'analisi del runtime individua la causa nella normalizzazione WebLLM: anche l'URL same-origin del pacchetto Hosting veniva trattato come repository Hugging Face e riceveva il suffisso inesistente `resolve/main/`.

Diego autorizza con **«procedi con le eventuali modifiche, la app è sbloccata e controlla direttamente»** la correzione locale e il collaudo autenticato in sola lettura. Il runtime generativo viene condiviso dalle tre taglie AI.2 e conserva invariati gli URL same-origin; il suffisso `resolve/main/` resta applicato soltanto a `huggingface.co`. I pesi già installati non vengono rimossi né riscaricati e Cerca/AI.1 restano disponibili.

Il successivo ordine **«pubblica»** autorizza la candidata `1.2.234`: bump patch, commit, push, pull request, merge e workflow manuale del solo Firebase Hosting. Functions, Rules, indici, migrazioni e dati reali restano esclusi; il collaudo finale del pacchetto reale avviene dopo il deploy.

## Archivio portatile con video a blocchi — 24/10/2026

Diego conferma come decisione di prodotto che l'Archivio portatile deve includere anche gli allegati cifrati a blocchi, compreso il video di circa 485 MB, dentro l'unico file dati cifrato esportato. Sono autorizzati l'estensione dell'inventario, la validazione del manifest, la decifratura progressiva e il raccordo al writer e al visualizzatore, con memoria limitata a pochi blocchi e senza ricostruire il file completo in JavaScript.

Il formato portabile resta v2, con catena AES-GCM, manifest e controllo fino a EOF. I limiti candidati sono 512 MiB per allegato, 1 GiB cumulativo e 1,5 GiB per il contenitore cifrato; per i file grandi il percorso supportato è il salvataggio diretto progressivo su browser desktop compatibile. Errori di inventario, manifest, dimensione o autenticazione devono fallire chiusi e rimuovere l'output parziale. Il successivo ordine **«Prosegui con commit push e pubblica»** autorizza l'integrazione nella candidata `1.2.233`, bump patch, commit, push, pull request, merge e workflow manuale del solo Firebase Hosting. Migrazioni, backend, Rules, indici e dati reali restano esclusi.

## Diagnostica persistente della verifica AI.2 — 24/10/2026

Il collaudo reale mostra che anche la taglia AI.2 `light`, dopo download e verifica di byte/SHA-256, resta nello stato **Installato · verifica richiesta**. La Console non espone l'eccezione perché il pannello sostituisce ogni errore del runtime con un messaggio generico; gli avvisi su `SharedArrayBuffer`, campi password e tempi degli handler non dimostrano la causa del fallimento AI.2.

Diego autorizza con **«procedi»** una correzione diagnostica locale. Il loader deve classificare le fasi preflight, controllo pacchetto/capacità, import, inizializzazione, smoke test e salvataggio della verifica; il pannello conserva per la sessione e mostra codice `LOCAL_AI_*` e fase, registrando in Console soltanto livello, taglia, codice, fase e tipo d'errore. Messaggi originali, stack, prompt e contenuti della Vault restano esclusi. La risposta visibile nel pannello **Chiedi** non certifica AI.2: finché il pacchetto non è verificato l'app conserva il fallback deterministico/AI.1.

Il successivo ordine **«Prosegui con commit push e pubblica»** autorizza l'integrazione nella candidata `1.2.233`, bump patch, commit, push, pull request, merge e workflow manuale del solo Firebase Hosting. Backend, Rules, indici, migrazioni e dati reali restano esclusi.

## Ripristino dell'installazione AI 2 — 23/10/2026

Il tentativo reale di installare AI 2 `power` è fallito dopo la conferma dell'utente. La verifica degli URL pubblici ha accertato che i percorsi dei pacchetti `medium` e `power` restituivano la pagina HTML di fallback: gli asset di grandi dimensioni sono esclusi da Git e il workflow Hosting non li materializzava prima del deploy.

Diego autorizza con **«si procedi»** la correzione e la pubblicazione. La candidata `1.2.232` aggiunge al solo job manuale di deploy il ripristino della cache, lo staging dalle revisioni fissate, l'audit byte/SHA-256, la verifica di coerenza del catalogo e il controllo HTTP degli asset effettivamente pubblicati. Il primo popolamento comporta circa 1,87 GB e può richiedere più tempo. Sono autorizzati bump patch, commit, push, PR, merge e workflow del solo Firebase Hosting; Functions, Rules, indici, migrazioni, installazioni automatiche sul dispositivo e dati reali restano esclusi.

## Scheda aziendale PDF compatta — 23/10/2026

Diego richiede di sostituire la presentazione dispersiva del PDF aziendale con un'anagrafica compatta ispirata al modello fornito, senza copiarne le richieste specifiche, i campi bancari, il timbro o la firma. L'intestazione usa il logo dell'azienda presente nell'app, la ragione sociale e un riepilogo dei dati selezionati; il corpo conserva esclusivamente i gruppi già autorizzati dall'utente.

Il caso aziendale ordinario deve rientrare in una sola pagina A4 attraverso righe compatte etichetta/valore. Testi eccezionalmente lunghi possono continuare su pagine successive senza essere tagliati. Password, PIN, note riservate, allegati, dati bancari e collegamenti Account restano esclusi.

L'ordine **«pubblica la modifica»** autorizza la release `1.2.230` del solo Firebase Hosting. La PR `#223` è stata unita nel merge commit `11d577c2`; il workflow manuale `39947698947` ha completato validazione e deploy. La verifica HTTP pubblica conferma versione e generatore aggiornati.

## Assistente locale operativo e proprietario delle Scadenze — 23/10/2026

Diego autorizza con **«procedi»** il completamento locale coordinato dei due livelli dell'Assistente. Il livello base amplia la ricerca deterministica su Account, aziende, documenti e Scadenze, riconoscendo domande naturali, sinonimi e piccoli errori di digitazione. L'AI locale avanzata non accede direttamente al Vault e non esegue operazioni: restituisce esclusivamente intenti tipizzati di spiegazione, ricerca, selezione o chiarimento, che vengono convalidati ed eseguiti dal motore deterministico dell'app.

L'archiviazione di un Account dall'Assistente richiede sempre una conferma esplicita, indipendentemente dal gesto laterale usato. Nel compositore delle Scadenze, quando il destinatario coincide con l'utente proprietario autenticato, il permesso di gestione è implicito e il controllo **Può gestire** non viene mostrato; per gli altri destinatari resta esplicito.

Gli ordini **«pubblica anche la modifica precedente»** e **«poi continua con AI»** autorizzano il rilascio coordinato `1.2.231`: bump patch, commit, push, pull request, merge e workflow manuale del solo Firebase Hosting. Functions, Rules, indici, migrazioni e dati reali restano esclusi.

## Spazi automatici nel compositore delle Scadenze — 23/10/2026

Il controllo delle Scadenze riconciliate ha individuato cinque messaggi di automezzi nei quali il raccordo `con targa` viene unito al modello senza spazio. Le altre configurazioni contengono già spazi manuali ai confini dei campi; una semplice aggiunta indiscriminata produrrebbe quindi spazi doppi.

Diego approva il piano che centralizza la correzione nel compositore: ogni frammento viene ripulito ai confini e unito con un solo spazio quando richiesto dal contesto, conservando apostrofi e punteggiatura senza separazioni improprie. La stessa funzione alimenta anteprima e testo usato dal form. I Documenti personali e le tre date moto già trascorse restano invariati.

L'ordine **«Procediamo con questo piano»** autorizza implementazione locale, aggiornamento dei contratti e test pertinenti. Il successivo ordine **«l'altro agente che doveva sistemare le scadenze e aggiornare le scadenze ha finito, si può pubblicare»** autorizza la release `1.2.229`: bump patch, commit, push, pull request, merge e deploy del solo Firebase Hosting. Functions, Rules, indici, migrazioni e ulteriori scritture sui dati reali restano esclusi.

## Testo completo delle nuove Scadenze senza ricomposizione legacy — 23/10/2026

Il collaudo reale della Scadenza **Olio motore** conferma che il nuovo form salva correttamente una frase completa, ma il Dettaglio e la Function e-mail la trattano ancora come il vecchio oggetto breve: aggiungono rispettivamente il prefisso storico e una seconda copia del riferimento veicolo. Il record reale non è corrotto e non richiede migrazione.

L'ordine **«sistemiamo il problema del testo email»** ha autorizzato la correzione e i test. Una Scadenza con `ruleId` e `ruleDomain`, oppure collegata a un Documento personale, usa ora `templateText` come messaggio finale; soltanto i record privi del collegamento strutturato conservano la composizione legacy. La stessa distinzione è applicata al Dettaglio, all'e-mail e alle notifiche Push, con test di regressione per testo completo, compatibilità legacy e dati malformati.

Il successivo ordine **«pubblica la modifica che controllo subito»**, ricevuto dopo aver dichiarato che la correzione richiede Hosting e Functions, autorizza la release `1.2.228` e il deploy coordinato del Frontend e delle sole Functions Scadenze `checkDeadlines`, `onScadenzaCreated` e `onScadenzaUpdated`. Rules, indici, migrazioni e dati reali non fanno parte dell'operazione.

Esito: la PR `#220` è stata unita nel merge commit `7c2d8ec9`; il workflow manuale `39908470577` ha completato validazione e deploy Hosting. La verifica HTTP pubblica conferma `1.2.228` e il modulo aggiornato. Il deploy separato delle tre Functions autorizzate si è concluso con successo; Rules, indici, migrazioni e dati reali non sono stati modificati.

## Riallineamento dello stato Push dopo una nuova registrazione — 22/10/2026

Il collaudo reale sul secondo telefono ha confermato che la nuova prova Push arriva dopo pochi secondi. L'analisi dei log e del record dispositivo ha però rilevato uno stato contraddittorio: dopo la sostituzione riuscita del token revocato il dispositivo tornava abilitato, ma conservava ancora `status: invalid` e `invalidatedAt` della registrazione precedente.

La candidata `1.2.227` rende atomico il recupero: ogni registrazione Push riuscita salva `enabled: true`, ripristina `status: active` e rimuove `invalidatedAt`. Non cambiano destinatari, permessi, Functions, Rules o dati delle Scadenze. Il cache-bust dedicato `push=20261022a` impedisce all'iPhone di riutilizzare il modulo precedente. L'ordine **«procedi che poi ricontrollo»** autorizza implementazione, verifiche e pubblicazione del solo Firebase Hosting necessaria al nuovo collaudo sui due telefoni; backend, Rules, indici, migrazioni e scritture manuali sui dati reali restano esclusi.

Durante lo stesso collaudo Diego segnala che il video da circa 485 MB scelto nel nuovo Memorandum **Impianto elettrico sottotetto casa** non compare tra gli allegati. La verifica autenticata in sola lettura conferma la sola foto JPEG da 6,09 MB e l'assenza sia del metadato video sia di blocchi orfani in Storage: il tentativo è stato respinto prima dell'upload oppure interrotto e compensato. La candidata riconosce quindi `.mov`, `.mp4`, `.m4v` e `.webm` anche quando iOS dichiara un MIME vuoto o generico; per i video grandi mostra un avanzamento persistente fino al 100%, mantiene acceso lo schermo quando il browser lo consente, avverte prima dell'uscita e distingue gli errori di rete, autorizzazione e interruzione. La pubblicazione già autorizzata resta un unico rilascio Hosting `1.2.227`; il nuovo tentativo sul file reale spetta a Diego dopo la verifica pubblica.

Esito locale: test mirati Allegati e lifecycle **34/34**, budget prestazionale su **30 pagine**, sintassi su **222 moduli**, riferimenti statici su **315 file**, CSS, fondamenta UI e `git diff --check` sono verdi; la suite integrale `npm test` è terminata con codice **0**, inclusi Functions/security, Firestore Rules, Storage Rules, Vault e tutti gli emulatori previsti.

## Video grandi nei Memorandum e traduzioni del nuovo form Scadenze — 22/10/2026

Diego chiede di poter conservare anche un video da circa 450 MB negli allegati dei Memorandum. L'implementazione locale mantiene invariati i file ordinari fino a 32 MiB e introduce, soltanto per i video, un limite di 512 MiB con cifratura e upload sequenziale in blocchi da 8 MiB. Firestore conserva un solo allegato logico e il manifest dei blocchi; Storage conserva esclusivamente i blocchi cifrati. La condivisione continua a distribuire una sola chiave-file cifrata per destinatario, mentre cancellazione manuale, purge dell'Account e backup cifrato devono coprire tutti i percorsi del manifest.

L'apertura usa un file temporaneo nel contenitore privato del browser e richiede il supporto OPFS; un browser privo di tale capacità mostra un errore esplicito senza tentare di caricare centinaia di megabyte nella memoria della pagina. Nella `1.2.226` l'Archivio portatile rifiutava in modo dichiarato i video a blocchi; la decisione del 24/10/2026 autorizza e sostituisce quel limite con ricomposizione progressiva autenticata. Il backup cifrato completo continua a includerli come oggetti separati e a ricostruirli tramite i metadati ripristinati.

Le schermate inviate da Diego mostrano inoltre chiavi `deadline_*` nel nuovo form Scadenze. La causa è il mancato caricamento del catalogo specializzato sulla route `aggiungi_scadenza.html`; la correzione include tale route nello stesso catalogo già usato da Regole scadenze e Configurazione automezzi.

L'ordine **«procediamo»** autorizza implementazione locale, documentazione e test. Il successivo ordine **«quando hai finito pubblica»** autorizza bump patch, commit, push, PR, merge e distribuzione del solo Firebase Hosting dopo i gate verdi. La modifica alla Function di purge viene versionata e collaudata ma resta esclusa dal deploy: finché non sarà autorizzata separatamente, una cancellazione definitiva dell'intero Account che contiene allegati a blocchi si interrompe in sicurezza senza rimuovere i metadati. Firestore Rules, Storage Rules, indici, migrazioni e dati reali restano esclusi.

Esito: la PR `#217` è stata unita nel merge commit `17942a2b`. Il gate automatico del `master` `39813538756` e il workflow manuale `39813684766` sono verdi; quest'ultimo ha pubblicato esclusivamente Firebase Hosting. La verifica HTTP pubblica senza cache conferma la versione `1.2.226`, il modulo per gli allegati video a blocchi e il catalogo italiano del form Scadenze. Functions, Rules, indici, migrazioni e dati reali sono rimasti esclusi.

## Tipo di scadenza come primo passo del nuovo form — 22/10/2026

Diego chiede che la creazione di una Scadenza inizi dalla scelta esplicita del tipo, usando gli stessi ambiti delle Regole scadenze. Il form non preseleziona più Automezzi e non sceglie automaticamente la prima regola o il primo riferimento: mostra anzitutto le linguette **Documenti personali**, **Automezzi**, **Casa e immobili**, **Salute**, **Sport e associazioni**, **Contratti e documenti**, **Utente–azienda** e **Documenti aziendali**; soltanto dopo la scelta espone **Regola** e **Riferimento**.

**Documenti personali** non apre una creazione generica: spiega che la Scadenza nasce dal Documento salvato nel Profilo e porta a **Profilo → Documenti**. Gli altri ambiti leggono esclusivamente le regole già configurate; un ambito senza regole mostra uno stato vuoto e il collegamento a **Regole scadenze**. La modifica di record esistenti e il flusso avviato dal Profilo continuano a preselezionare i collegamenti già noti.

L'ordine **«Procedi»** autorizza implementazione locale, documentazione e test. Il successivo ordine **«Pubblica»** autorizza la patch `1.2.225`, commit, push, PR, merge e distribuzione del solo Firebase Hosting dopo i gate verdi. Riconciliazioni, cancellazioni, scritture sui dati reali, Functions, Firestore Rules, Storage Rules, indici e migrazioni restano esclusi. Le modifiche CI già presenti nel ramo fanno parte dello stesso rilascio e mantengono il perimetro prudente già verificato.

Esito: la PR `#215` è stata unita nel merge commit `22d5b5c5`; il gate automatico `39802166170` e il workflow manuale `39803558242` sono verdi. Il workflow manuale ha pubblicato esclusivamente Firebase Hosting e la verifica HTTP pubblica conferma `1.2.225`, scelta esplicita del tipo e percorso Documenti personali. Nessuna Scadenza o regola reale è stata modificata e backend, Rules, indici e migrazioni sono rimasti esclusi.

## Semplificazione prudente dei controlli CI — 22/10/2026

Diego chiede di verificare le istruzioni Markdown prima di alleggerire la procedura e preferisce conservare un controllo in più piuttosto che introdurre rischi futuri. L'audit dei workflow ha confermato che una pull request composta soltanto dalla registrazione documentale della release `1.2.224` ha eseguito per otto minuti l'intera suite applicativa, oltre al workflow documentale dedicato; le release applicative eseguono invece controlli distinti sulla PR, sul `master` risultante e sulla candidata manuale esatta destinata al deploy.

L'intervento autorizzato è quindi limitato alle ridondanze documentali. Il job `validate` classifica in modo fail-safe le pull request: salta installazioni, Java, emulatori e `npm test` soltanto se ogni file modificato è Markdown o appartiene a `docs/`, mantenendo il proprio esito e delegando la verifica al workflow documentale. Qualunque cambiamento non documentale o ambiguo, ogni push applicativo su `master` e ogni avvio manuale di pubblicazione continuano a eseguire la suite completa. Il workflow documentale protetto resta invariato e continua a controllare sia i push sia le pull request: si conserva quindi un controllo breve in più, evitando soltanto la ripetizione della costosa suite applicativa.

Non cambiano autorizzazioni, vincoli dello SHA di `master`, controlli prima e dopo il deploy, perimetri Firebase o obbligo di documentare e collaudare le modifiche. Questo incarico non autorizza commit, push, PR, merge o deploy.

## Archivio autonomo delle Scadenze — 22/10/2026

Diego chiede di rinominare il filtro **Completate** in **Archiviate** e di separare definitivamente questo ciclo di vita dall’**Archivio Account** delle Impostazioni. Nella lista Scadenze, uno scorrimento verso destra archivia una Scadenza attiva; nella linguetta Archiviate lo stesso gesto la ripristina. Soltanto una Scadenza già archiviata può essere eliminata definitivamente, con scorrimento verso sinistra e conferma esplicita.

L’intervento conserva la raccolta canonica `users/{uid}/scadenze`: l’archiviazione aggiorna `completed` e il timestamp `completedAt`, il ripristino li annulla e la cancellazione continua a usare il percorso già protetto che rimuove anche gli eventuali allegati. Le copie ricevute restano in sola lettura e non acquisiscono gesti di mutazione. Nessuna Scadenza reale viene modificata durante il rilascio.

L’ordine **«procedi»**, seguito da **«poi pubblica»**, autorizza implementazione, test, bump patch, commit, push, PR, merge e distribuzione del solo Firebase Hosting dopo i gate verdi. Functions, Firestore Rules, Storage Rules, indici, migrazioni e scritture sui dati reali restano esclusi.

Esito: la release `1.2.224` è stata unita tramite PR `#213` nel merge commit `eca02aa6`. La suite locale integrale e i gate GitHub sono verdi; il workflow manuale `39769890177` ha ripetuto la validazione e pubblicato esclusivamente Firebase Hosting. La verifica HTTP pubblica conferma stato `200`, versione, filtro **Archiviate**, archiviazione/ripristino e cancellazione protetta. Nessuna Scadenza reale è stata modificata dal rilascio.

## Nuovo form unico delle Scadenze — 22/10/2026

Diego autorizza la costruzione locale del nuovo form di creazione e modifica delle Scadenze. Il form non usa più come interfaccia primaria i tre selettori storici Automezzi, Documenti e Generali: presenta un solo percorso **Ambito → Regola → Parametro**, legge preavviso, frequenza e testo dalla regola già configurata e lascia alla Scadenza data, intestatario o sorgente, destinatari e canali, nota e allegati. Il record conserva inoltre `ruleDomain`, `ruleId`, `ruleSourceId`, `ruleRouteKey`, `ruleSchemaVersion`, `ruleParameterId` e `ruleParameterLabel`; i record anteriori restano apribili mediante compatibilità per nome e dettaglio.

I Documenti personali usano lo stesso form ma vengono avviati dal Documento del Profilo: tipo, numero, intestatario, ente e data provengono dalla sorgente; la regola fornisce pianificazione e composizione del messaggio. Non è autorizzata in questa fase la cancellazione delle tre Scadenze personali esistenti, la loro ricreazione, la riconciliazione delle altre Scadenze o qualsiasi migrazione/scrittura massiva sui dati reali. Tali operazioni seguiranno soltanto dopo il collaudo del form.

La freccia del Dettaglio scadenza torna sempre alla lista canonica `scadenze.html`, senza seguire una cronologia che possa riportare alla Home.

Esito: la release `1.2.223` è stata unita tramite PR `#211` nel commit `c2482e2b`. Il workflow manuale `39752733091` ha ripetuto la suite completa e pubblicato esclusivamente Firebase Hosting; la verifica HTTP conferma versione, nuovo form e navigazione aggiornata. La cancellazione o ricreazione delle tre Scadenze personali e la riconciliazione delle Scadenze esistenti non fanno parte di questo rilascio. Functions, Rules, indici, migrazioni e dati reali sono rimasti esclusi.

## Riclassificazione delle regole nelle linguette operative — 22/10/2026

Diego chiede di spostare la regola **Comodato d’uso** da **Automezzi** a **Utente–azienda**, le regole del **Capannone** da **Casa e immobili** a **Documenti aziendali**, rinominare **Contratti e rapporti** in **Contratti e documenti** ed eliminare la linguetta **Documenti generici**. La verifica autenticata in sola lettura ha accertato che Documenti generici non contiene regole; esistono una regola Comodato d’uso nella configurazione Automezzi e due rate IMU Capannone nella configurazione Documenti.

Prima del rilascio Diego segnala inoltre che nella rubrica Destinatari le icone vengono lette come stato corrente ma rappresentano l’azione futura: il contatto attivo mostra l’omino barrato e quello disattivato la spunta. La correzione deve invertire soltanto le due icone, mantenendo invariati il valore `active`, il titolo operativo **Disattiva/Riattiva**, i filtri e i dati reali.

L’ordine **«procedi»** autorizza implementazione locale, documentazione, test pertinenti e riallineamento del grafo strutturale. Non autorizza ancora bump di versione, commit, push, PR, merge o deploy, né scritture, copie, cancellazioni o migrazioni sui dati reali. La riclassificazione deve quindi agire sulla proiezione funzionale: il documento fisico di ogni regola resta nella sorgente storica e viene aggiornato lì solo se l’utente preme **Salva**. Le Scadenze collegate non vengono modificate automaticamente.

Criteri di chiusura locale: sette linguette non personali con la stessa struttura visiva e operativa; nessuna linguetta generica; ricaduta sicura in **Contratti e documenti** per vecchie regole generiche o non classificate; Comodato d’uso in Utente–azienda con card veicolo conservate; Capannone in Documenti aziendali; sorgente fisica e conteggi delle Scadenze invariati; test completi e Graphify riallineato.

Diego esprime l’intenzione di ricreare successivamente tutte le proprie Scadenze e chiede se le regole potranno convergere in un contenitore unico. Questa è una fase successiva: non autorizza una migrazione implicita nella release corrente e non modifica la separazione obbligatoria delle copie ricevute. L’ordine successivo **«pubblica»** autorizza la patch `1.2.222`, commit, push, PR, merge e distribuzione del solo Firebase Hosting dopo i gate verdi. Functions, Firestore Rules, Storage Rules, indici, migrazioni e scritture sui dati reali restano esclusi.

Esito locale: requisiti implementati e candidata portata alla `1.2.222`; test mirati **18/18** e suite integrale `npm test` con codice **0**. Sono verdi anche documentazione **11/11**, guida **6/6**, i18n **14/14**, CSS, sintassi JavaScript, controllo versione e diff. Graphify principale è aggiornato sul merge `389dc47d` a **13.612 nodi**, **35.327 archi** e **913 comunità**. Nessun salvataggio sui dati reali è stato eseguito.

Esito di rilascio: commit `62653066`, PR `#209` e merge commit `389dc47d`. Il gate automatico `39739199567` ha verificato il `master` in 6m30s; il workflow manuale `39739980892` ha ripetuto la validazione in 14m35s e pubblicato il solo Firebase Hosting in 2m47s. Le verifiche HTTP pubbliche sono `200` e confermano versione, linguette, riclassificazioni e icone Destinatari. Il ramo applicativo è stato eliminato in locale e su GitHub. Backend, Rules, indici, migrazioni, configurazioni reali e Scadenze esistenti sono rimasti invariati.

## Note uniformi in Documenti personali e nelle linguette aziendali — 22/10/2026

Diego chiede di eliminare la grande card visiva che circonda i messaggi informativi di **Utente–azienda** e **Documenti aziendali**, mantenendo però i contenuti e l’indicazione di fase futura. Chiede inoltre di aggiungere a **Documenti personali** una frase di presentazione analoga alle note già presenti nelle linguette operative.

La candidata `1.2.221` usa quindi pannelli semanticamente accessibili ma visivamente neutri per le due aree aziendali e introduce in Documenti personali una nota autonoma che spiega il rapporto diretto con i Documenti del Profilo. Il perimetro non comprende modifiche a configurazioni, Scadenze, destinatari, Functions, Rules, indici, migrazioni o dati reali.

L’ordine **«fai la modifica e poi pubblica»** autorizza implementazione, documentazione, test, bump patch, commit, push, PR, merge e distribuzione del solo Firebase Hosting dopo i gate verdi. Graphify è stato interrogato prima dell’intervento; non viene rigenerato perché il lotto modifica soltanto HTML, CSS, testi e documentazione, senza struttura JavaScript, Functions, Rules, import, contratti dati, autenticazione, Vault, cifratura o flussi applicativi.

Esito: `npm test` è terminato con codice **0**; sono verdi anche hub **5/5**, guida **6/6**, documentazione **11/11**, i18n **14/14**, navigazione **179/179**, CSS, controllo versione e `git diff --check`. I **266** riferimenti agli asset sono allineati alla `1.2.221`. La PR `#207` è stata unita nel commit `ee37c19e`; il gate automatico `39712366772` e il workflow manuale `39714092635` sono verdi. Quest’ultimo ha pubblicato esclusivamente Firebase Hosting e la verifica HTTP pubblica conferma stato `200`, versione e marcatori aggiornati. Functions, Rules, indici, migrazioni e dati reali sono rimasti esclusi.

## Uniformità delle linguette operative e identità stabile delle regole — 22/10/2026

Diego chiede di applicare alle sei linguette operative di **Regole scadenze** una struttura visiva unica: il testo introduttivo diventa una nota autonoma, compatta e con carattere più piccolo; il grande riquadro che inglobava tutte le regole perde bordo, fondo e spaziatura; le card delle singole regole occupano direttamente il pannello. **Documenti personali** resta esclusa perché segue il collegamento diretto Profilo–Scadenza già stabilizzato.

Nell’editor contestuale tutte le regole operative seguono inoltre il modello Automezzi: una sola pianificazione a livello di regola, card interne espandibili e identificabili, e nessuna ripetizione di preavviso e frequenza dentro ogni card. Per i mezzi il titolo continua a derivare da modello e targa; per gli altri ambiti una nuova card parte come **Nuova configurazione**, espone **Nome configurazione** e aggiorna il proprio titolo durante la digitazione. Il salvataggio richiede tale nome e mantiene nei parametri la pianificazione della regola per compatibilità con i lettori esistenti.

La diversità fisica tra `deadlineConfig`, `deadlineConfigDocuments` e `generalConfig` non viene eliminata mediante una riscrittura implicita. Ogni regola nuova, e ogni regola storica salvata volontariamente nel nuovo editor, riceve invece un identificatore stabile, `domain` esplicito e `schemaVersion`; la sorgente originaria resta invariata. Il successivo cutover dovrà scegliere una sorgente canonica, trasferire e deduplicare le configurazioni con inventario e rollback, quindi collegare le Scadenze reali tramite `ruleId`. Fino ad allora il nome è soltanto una compatibilità di lettura e nessuna Scadenza reale viene aggiornata automaticamente.

Esito locale: requisiti visivi e comportamento comune sono implementati; il `domain` da salvare viene ricavato dalla regola caricata e non dal parametro URL. La suite completa `npm test` è verde con codice **0**, inclusi Functions e tutti gli scenari Firebase su emulatori; sono verdi anche `git diff --check`, i test mirati **33/33** e la navigazione **179/179**. Il grafo strutturale definitivo sul `master` pulito contiene **13.585 nodi**, **35.321 archi** e **893 comunità**.

Con l’ordine **«procedi con commit, push, aggiorna GitHub e pubblica»** del 22/10/2026 Diego autorizza il rilascio patch `1.2.220`: commit e push del ramo `codex/`, PR, merge in `master` e workflow manuale del solo Firebase Hosting dopo suite integrale, preflight e gate GitHub verdi. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali restano esclusi.

Esito di rilascio: commit `a45a7706` inviato sul ramo dedicato, PR `#204` unita nel merge commit `ef7600eb`, gate della PR e del `master` verdi. Il workflow manuale `39704981716` ha verificato il medesimo `master` e pubblicato il solo Firebase Hosting in 6m23s. Le verifiche HTTP pubbliche confermano stato `200`, versione `1.2.220`, struttura delle linguette, stile e moduli aggiornati. Il ramo applicativo locale e remoto è stato eliminato dopo il merge; nessun dato reale è stato letto o scritto.

## Correzione conservativa del Comodato e preflight Git — 21/10/2026

Diego chiede di verificare che il lavoro sulle regole Automezzi non abbia creato regole ulteriori rispetto a quelle già esistenti. Il collaudo autenticato in sola lettura della `1.2.218` conferma che non sono state create nuove regole né scritti dati: nell’editor della singola regola storica **Comodato d'uso** comparivano però, per una deduzione troppo ampia del testo legacy «dell'auto», tre card derivate — Land Rover, Hyundai e Peugeot — mentre l'associazione ricordata e attesa è la sola Land Rover. Il comando **Salva** non è stato eseguito. Le due configurazioni Comodato presenti nelle sorgenti storiche esistevano già prima della `1.2.218` e restano separate; anche Documenti personali resta invariato.

La correzione candidata `1.2.219` deve essere strettamente conservativa: un Comodato legacy privo di riferimenti strutturati mostra soltanto il primo mezzo compatibile già presente nel catalogo, senza estendersi automaticamente alle altre automobili. Se una configurazione è stata invece salvata con `emailObjects`, tutti e soli i mezzi associati esplicitamente restano visibili. Olio motore, Revisione Auto, Revisione Moto e Tagliando conservano il comportamento verificato nella `1.2.218`; nessuna regola, configurazione o Scadenza reale viene creata, modificata o cancellata automaticamente.

L'incarico comprende inoltre un preflight Git ripetibile prima di ogni rilascio. Il controllo deve bloccare checkout corrente sporco, base arretrata, commit non inviato, worktree secondari diversi dal checkout pulito di `master` e qualunque altro ramo locale o remoto, anche se già integrato. Il deploy resta consentito soltanto dallo SHA corrente di `master`. Dopo la conferma esplicita di Diego, i checkout storici con modifiche uniche sono stati preservati mediante sei commit snapshot e un bundle completo verificato; sono quindi stati rimossi 33 vecchi worktree, 104 rami locali e 27 rami remoti. Restano soltanto `master` e il ramo corrente, mentre la cartella `tmp` storica è stata conservata fuori dal repository per eventuale recupero.

Esito: la PR `#202` è stata unita in `master` nel commit `5abfa6b0` dopo tutti i gate verdi. Il workflow manuale `39603167116` ha validato lo stesso SHA in 8m01s e pubblicato esclusivamente Firebase Hosting in 46s. La verifica HTTP conferma la `1.2.219`; il collaudo autenticato in sola lettura mostra per Comodato d'uso la sola card Land Rover `GK910HB`, senza premere **Salva**. Il ramo applicativo è stato eliminato in locale e su GitHub e, dopo la registrazione documentale, resta soltanto `master`.

## Stesso metodo di Assicurazione e Bollo per le altre regole Automezzi — 21/10/2026

Diego chiede di verificare nell’app come sono state configurate **Assicurazione** e **Bollo** e di applicare lo stesso metodo a **Comodato d’uso**, **Olio motore**, **Revisione Auto**, **Revisione Moto** e **Tagliando**. Il controllo autenticato in sola lettura conferma una pianificazione unica e una card per mezzo: Assicurazione contiene cinque moto/auto e Bollo sei mezzi incluso il rimorchio, con raccordi del messaggio distinti per tipo di veicolo. Le altre regole hanno già i riferimenti corretti, salvo Olio motore che, essendo nato da un testo generico, proietta anche il rimorchio senza motore; usano ancora il testo neutro della compatibilità legacy.

L’intervento deve rendere la proiezione legacy coerente con il metodo verificato: Revisione Auto usa le tre auto, Revisione Moto le due moto, Tagliando e Olio motore i cinque mezzi a motore, Comodato d’uso le auto; articoli, raccordi e spazi sono generati in base alla regola e al tipo di mezzo. Una regola classificata Automezzi conserva lo stesso editor anche quando proviene da `generalConfig`, riusando in sola lettura il catalogo mezzi di `deadlineConfig` e salvando sempre nella sorgente originaria. Oggetti email già configurati, impostazioni reali e Scadenze esistenti non vengono riscritti automaticamente: la nuova struttura viene persistita soltanto con **Salva**.

Gli ordini **«allinea la cartella locale con GitHub e con la app»** e la successiva precisazione che GitHub deve seguire la cartella locale autorizzano implementazione, documenti, test, Graphify, commit, push, PR, merge e distribuzione del solo Firebase Hosting dopo i gate verdi. Il deploy non sostituisce commit e push. Functions, Firestore Rules, Storage Rules, indici, migrazioni e scritture automatiche sui dati reali restano esclusi.

Esito: test mirati **31/31**, suite integrale `npm test` con codice **0**, documentazione **11/11**, sintassi su **220 moduli**, controllo versione e diff verdi. Graphify principale è riallineato a **13.524 nodi, 35.311 archi e 846 comunità**. La PR `#200` è stata unita nel commit `d6e70d9d`; il workflow `39557338915` ha validato `master` in 7m33s e pubblicato il solo Hosting in 38s. Verifica HTTP e collaudo autenticato pubblico sono verdi; nessun comando **Salva** è stato eseguito.

Diego chiede inoltre di impedire che un futuro deploy verde lasci GitHub e la versione pubblicata su commit differenti. Il workflow manuale deve quindi accettare soltanto l’ultimo `master`, confrontare lo SHA remoto prima e dopo il deploy e registrare lo SHA pubblicato. La sincronizzazione di una cartella locale pulita resta un’operazione Git distinta; un checkout non pulito non viene mai sovrascritto automaticamente.

## Pianificazione unica e una card per mezzo nelle regole Automezzi — 20/10/2026

Diego precisa che una regola Automezzi, per esempio **Bollo**, deve possedere una sola pianificazione comune: preavviso e frequenza appartengono alla regola e non alle singole auto, moto o rimorchi. Nell’editor devono comparire tante card espandibili quanti sono i mezzi associati, identificate da modello e targa, senza raggruppamenti intermedi per tipologia. Ogni card contiene soltanto modello, targa, compositore email/Push e anteprima. Se occorre una pianificazione differente, l’utente crea una nuova regola distinta, per esempio **Bollo rimorchio**.

L’ordine **«procedi»** autorizza implementazione locale, test pertinenti, aggiornamento dei documenti e riallineamento Graphify. Le configurazioni storiche devono restare leggibili e non vengono riscritte prima di un salvataggio esplicito. La modifica delle regole non riallinea, cancella o ricrea le Scadenze reali: la riconciliazione sarà una fase successiva e separata. Il successivo ordine **«pubblica»** autorizza il bump patch `1.2.217`, commit, push, PR, merge e distribuzione del solo Firebase Hosting dopo i gate verdi. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali restano esclusi.

Esito: PR `#198` unita nel commit `bdb5948b`; workflow manuale `39486639294` verde con validazione completa in 7m51s e deploy del solo Hosting in 42s. La verifica HTTP pubblica restituisce `200`, conferma la `1.2.217`, una pianificazione per regola e le card autonome per mezzo. Backend, Rules, indici, migrazioni e Scadenze reali sono rimasti esclusi.

## Card Parametri per tutte le regole non personali — 20/10/2026

Diego chiede di estendere l’editor contestuale già introdotto per **Automezzi** a tutte le regole delle linguette non personali di **Regole scadenze**. Ogni configurazione interna deve diventare una card **Parametri** espandibile, con preavviso e frequenza affiancati al suo interno. Le configurazioni provenienti dalle vecchie **Regole generali** mantengono due soli elementi storici — tipo della scadenza e testo email/notifica — senza aggiungere il terzo riferimento; **Documenti personali** resta esclusa perché usa il collegamento diretto al Profilo.

L’ordine successivo **«pubblica»** autorizza il bump patch `1.2.216`, commit, push, PR, merge e pubblicazione del solo Firebase Hosting dopo i gate verdi. La riconciliazione dei record reali resta esclusa: cancellazione o ricreazione delle vecchie Scadenze, riallineamento dei destinatari e qualsiasi migrazione saranno una fase successiva separata, da affrontare soltanto dopo aver stabilizzato tutte le regole. Functions, Firestore Rules, Storage Rules e indici non fanno parte del rilascio.

Esito: PR `#196` unita nel commit `2958c64f`; workflow manuale `39474263554` verde con validazione completa in 8m09s e deploy del solo Hosting in 43s. La verifica HTTP pubblica conferma la `1.2.216` e le nuove configurazioni contestuali. Backend, Rules, indici, migrazioni e Scadenze reali sono rimasti esclusi.

## Parametri compatti nell’editor Automezzi — 20/10/2026

Diego chiede di semplificare le configurazioni delle regole nella linguetta **Automezzi**. Il titolo della regola sostituisce il campo ridondante **Nome configurazione**; **Oggetto della scadenza** non è più compilabile perché deriva dal nome della regola insieme a modello e targa. Preavviso e frequenza devono restare affiancati anche su mobile e confluire, insieme a modello, targa, compositore e anteprima, in una card chiamata **Parametri**.

Con l’ordine **«procedi e poi pubblica»** del 20/10/2026 Diego autorizza implementazione, bump patch `1.2.215`, commit, push, PR, merge e pubblicazione del solo Firebase Hosting dopo i gate verdi. La modifica non autorizza scritture sui record reali né deploy di Functions, Firestore Rules, Storage Rules, indici o migrazioni. Le strutture legacy restano leggibili e vengono persistite nel nuovo formato soltanto dopo un salvataggio esplicito dell’utente.

Esito: modello e hub **17/17**, documentazione **11/11**, i18n **14/14**, sintassi su **220 moduli**, CSS, shell offline con **309 risorse** e suite completa `npm test` con codice **0**, inclusi sicurezza, Functions, Rules, Storage, Vault e tutti gli emulatori. Graphify principale è riallineato a **13.492 nodi, 35.288 archi e 790 comunità**. La PR `#194` è stata unita nel commit `10149429`; il workflow `39429041671` ha validato in 6m25s e pubblicato il solo Hosting in 38s. Verifica HTTP e collaudo autenticato mobile a **393 × 852** sono verdi. Backend, Rules, indici, migrazioni e dati reali sono rimasti esclusi.

## Filtro regola e apertura card nella lista Scadenze — 20/10/2026

Diego chiede che il filtro ricevuto dalla pagina Regole tramite `?rule=` sia mostrato direttamente nel campo **Cerca scadenze**, senza un quinto chip nella riga dei filtri. Modificare o cancellare quel testo converte il vincolo esatto in una normale ricerca e rimuove `rule` dall’URL; cancellare tutto ripristina l’elenco non filtrato. Le card della lista devono mostrare una freccia verso destra per rendere evidente l’apertura del dettaglio.

L’intervento riguarda la candidata `1.2.214`, successiva alla `1.2.213` già pubblicata: nessuna modifica a record, configurazioni, destinatari, backend, Rules o dati reali. Con l’ordine esplicito **«procedi»** del 20/10/2026 Diego autorizza commit, push, PR, merge e distribuzione del solo Firebase Hosting dopo i gate verdi; Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali restano esclusi.

Esito: PR `#193` unita nel commit `c50ef87e`; workflow `39425358320` verde con validazione completa in 7m51s e pubblicazione del solo Hosting in 43s. La verifica HTTP pubblica conferma la `1.2.214`, il filtro nel campo ricerca e il chevron. La task esterna incorporata è stata archiviata. Backend, Rules, indici, migrazioni e dati reali sono rimasti esclusi.

## Compattazione delle card Documenti personali — 20/10/2026

Diego chiede di rimuovere dalla pagina **Regole invio scadenze** il badge «RICONCILIATE», eliminare il contenitore visivo esterno ridondante nella linguetta **Documenti personali** e rendere le card Documento espandibili mediante una freccia. L’intervento riguarda soltanto struttura e stile dell’interfaccia: dati dei Documenti, Scadenze collegate, destinatari e configurazioni restano invariati. La candidata è `1.2.213`.

La verifica locale è completata: test mirati **5/5**, i18n **14/14**, documentazione **11/11**, `git diff --check` e suite completa con codice **0**, inclusi sicurezza, Functions, Rules, Storage, Vault e tutti gli emulatori. La shell offline contiene **309 risorse** e Graphify principale è riallineato a **13.479 nodi, 35.340 archi e 786 comunità**. Con l’ordine esplicito **«pubblica»** Diego autorizza commit, push, PR, merge e distribuzione del solo Firebase Hosting della `1.2.213`; backend, Rules, indici, migrazioni e dati reali restano esclusi.

## Correzione dell’editor contestuale Automezzi — 20/10/2026

Il riscontro pubblico successivo alla `1.2.211` mostra chiavi tecniche al posto delle etichette italiane nell’editor di una regola Automezzi e la ripetizione di tutti i mezzi dentro ogni oggetto email storico. La correzione deve caricare il catalogo Regole scadenze anche su `configurazione_automezzi.html` e separare, senza scrivere dati reali, i riferimenti legacy quando il testo identifica chiaramente automobile, motociclo, rimorchio o camion. I testi generici devono restare conservativi e mantenere tutti i riferimenti finché l’utente non salva volontariamente la nuova struttura.

Il lavoro resta compreso nella riconciliazione già autorizzata e nella relativa autorizzazione alla pubblicazione dopo i gate verdi. La candidata è `1.2.212`; restano esclusi Functions, Rules, indici, migrazioni e dati reali.

Esito: PR `#189` unita nel commit `bfd6b878`; workflow manuale `39416691715` verde con validazione completa in 8m12s e pubblicazione del solo Hosting in 45s. La verifica HTTP pubblica conferma la `1.2.212` e gli asset corretti. Functions, Rules, indici, migrazioni e dati reali sono rimasti esclusi.

## Riconciliazione delle Scadenze storiche nelle nuove linguette — 20/10/2026

Diego autorizza la mappatura completa delle Scadenze che non nascono dai Documenti personali, la ricollocazione delle rispettive voci nelle nuove linguette di **Regole invio scadenze** e la verifica totale dei collegamenti. I record esistenti devono conservare data, preavviso, frequenza, destinatari, canali, note e allegati: il riordino non autorizza copie, riscritture, normalizzazioni o cancellazioni automatiche dei dati reali.

L'audit autenticato e in sola lettura ha controllato 37 record: 24 appartengono agli ambiti da riconciliare — 16 Automezzi, 6 Casa e immobili, 1 Salute e 1 Sport e associazioni — mentre 13 sono Documenti personali o residui familiari esclusi. Le due Patenti familiari indicate da Diego restano intatte. L'inventario delle configurazioni comprende 17 regole, 7 riferimenti/mezzi e 18 testi email; queste tre liste sono indipendenti e non devono essere accoppiate per indice.

La release `1.2.211` semplifica le linguette eliminando i riepiloghi duplicati di riferimenti, testi e Scadenze collegate. Ogni card di regola mostra soltanto pianificazione e conteggio: il conteggio apre il contenitore ufficiale **Scadenze** con un filtro visibile e removibile. Le tre card separate Automezzi, Documenti e Regole generali restano rimosse; Destinatari email resta una sezione condivisa. Le due configurazioni storiche **Comodato d'uso**, entrambe con **0 Scadenze**, restano separate e non vengono fuse; su richiesta dell'utente il relativo avviso generale non viene più mostrato.

Per **Automezzi**, ogni card dispone di apertura dell'editor contestuale, rinomina e cancellazione protetta; l'intera linguetta ha un solo comando **Nuova regola**. Rinomina ed eliminazione sono bloccate quando esistono Scadenze collegate, così nessun record reale perde il riferimento. L'editor mostra esclusivamente la regola selezionata e annida uno o più oggetti email, ciascuno con preavviso, frequenza, modelli e targhe in campi distinti e un compositore di testo. I token Oggetto, Modello e Targa non sono cancellabili, mentre tutti i segmenti linguistici e la punteggiatura sono modificabili e persistiti. Le liste storiche restano leggibili per compatibilità e vengono trasformate nel nuovo schema soltanto dopo un salvataggio esplicito dell'utente.

Il flusso dei Documenti personali corregge inoltre il **Codice fiscale**: la Scadenza usa il numero di serie del documento (`id_number`) quando disponibile, non il codice fiscale personale. L'apertura del Documento riallinea la Scadenza già collegata senza crearne una seconda. Nessuna scrittura sui dati reali viene eseguita durante implementazione e test.

Le Scadenze collegate ai Documenti personali restano governate dal flusso Profilo già pubblicato. Diego ha precisato che cancellerà personalmente le voci **Contratto** e **Comodato d'uso** ridondante e correggerà la regola FIV da 70 a 14 giorni dopo il lavoro; l'agente deve ricordarglielo alla consegna e non deve eseguire tali scritture.

Con gli ordini **«procedi e poi finita la verifica pubblica»** e **«quando hai controllato che tutto sia ok allora pubblica»** del 20/10/2026, Diego autorizza bump patch, commit, push, PR, merge e distribuzione del solo Firebase Hosting dopo tutti i gate verdi. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali restano esclusi. La pubblicazione non può precedere test pertinenti, `npm run test:docs`, suite completa, diff finale e riallineamento Graphify.

La verifica locale della `1.2.211` è completata: `npm test` ha codice **0**, i test mirati di hub, configurazione e Documenti personali sono verdi **32/32**, i **6** scenari browser della Guida sono verdi e `git diff --check` non rileva errori. La shell offline contiene **309 risorse**; i gate comprendono documentazione **11/11**, navigazione **170/170**, i18n **14/14**, Profilo **169/169**, sintassi su **220 moduli**, sicurezza, Functions, Rules, Storage, Vault e tutti gli emulatori. Graphify principale è riallineato a **13.451 nodi, 35.332 archi e 780 comunità**.

Esito: PR `#187` unita nel commit `6ff6c4ae`; workflow `39396442063` verde con validazione completa in 8m00s e distribuzione del solo Hosting in 50s. La verifica HTTP pubblica `200` conferma la `1.2.211` e i nuovi moduli. Functions, Rules, indici, migrazioni e dati reali sono rimasti esclusi.

Baseline precedente: la `1.2.210` è stata pubblicata dalla PR `#185`, commit `e84ac87a`, con workflow `39343048542` verde e solo Hosting. Tale esito documenta il punto di partenza ma non sostituisce i gate né l'esito operativo della candidata `1.2.211`.

## Revisione Account e Memorandum — 19/10/2026

Diego autorizza il secondo punto della scaletta: revisione coordinata dei quattro modi **Account**, **Account condiviso**, **Memorandum** e **Memorandum condiviso**, nei contesti privato e aziendale. Il controllo comprende creazione/modifica, liste e filtri, dettaglio, condivisione, allegati, note, dati finanziari, archiviazione e compatibilità dei record storici con i campi canonici `type` e `visibility`.

Le card della Lista aziende pubblicate nella `1.2.208` sono considerate completate e funzionanti e non devono essere riprogettate. Resta nella lista dei collaudi futuri la verifica che, dopo una condivisione o la conversione di tipo, i contatori delle quattro categorie spostino il singolo record nella categoria corretta senza duplicarlo e continuino a escludere gli archiviati.

Diego segnala inoltre che, aprendo la modifica di un Account privato o aziendale, una delle alternative appare durante il caricamento e poi scompare. Il contratto richiesto è unico per i quattro modi: dopo aver identificato il modo corrente, il modulo nasconde soltanto quello e rende disponibili le altre tre conversioni. Per un Account condiviso devono quindi comparire **Account**, **Memorandum** e **Memorandum condiviso**; la stessa regola simmetrica vale per gli altri modi.

Il perimetro iniziale autorizzava implementazione locale, test pertinenti, aggiornamento dei documenti e riallineamento Graphify per le modifiche strutturali. Con l'ordine esplicito **«Publica»** del 19/10/2026 Diego autorizza ora il bump patch `1.2.209`, commit, push, PR, merge e distribuzione del solo Firebase Hosting dopo i gate verdi. Functions, Firestore Rules, Storage Rules, indici, migrazioni, accessi a dati reali e invii reali restano esclusi.

Esito: PR `#183` unita nel commit `dc7d0955`; workflow `39259111507` verde con validazione completa in 6m38s e distribuzione del solo Hosting in 41s. La verifica pubblica HTTP `200` conferma la `1.2.209` sui moduli interessati. Functions, Rules, indici, migrazioni e dati reali sono rimasti esclusi.

Diego considera inoltre conclusa, salvo un ultimo controllo di coerenza, la parte del punto 3 relativa alle Scadenze generate dai Documenti personali e alla loro nuova sezione in Regole scadenze. La progettazione delle altre famiglie di Scadenze resta sospesa: IMU, casa, salute, contratti e casi periodici autonomi non devono essere forzati nella logica Documento del Profilo senza una decisione successiva.

## Card aziendali con accessi distinti per Account e Memorandum — 19/10/2026

Diego autorizza l'avvio del primo punto della scaletta successiva al ripristino delle Push: la revisione delle card nella Lista aziende. Ogni card deve mantenere separato l'accesso ai **Dati azienda** e rendere immediatamente disponibili quattro categorie reali: **Account**, **Condivisi**, **Memorandum** e **Memo condivisi**. Le categorie devono mostrare il numero dei record non archiviati e aprire la Lista Account dell'azienda già filtrata; il comando di aggiunta deve ereditare la categoria selezionata.

Il lavoro riusa i flag e il modello Account/Memorandum esistenti, senza introdurre nuove collezioni, migrazioni o scritture automatiche. I record archiviati non concorrono ai contatori. Il filtro resta modificabile nella pagina Account azienda e la rotta senza categoria continua a mostrare l'insieme completo per compatibilità.

Con l'ordine esplicito **«pubblica»** del 19/10/2026 Diego autorizza il bump patch `1.2.208`, commit, push, PR, merge e distribuzione del solo Firebase Hosting dopo i gate verdi. Backend, Functions, Firestore Rules, Storage Rules, indici, migrazioni e accessi ai dati reali restano esclusi. La prova della Push sul secondo telefono resta un collaudo fisico distinto e non blocca questo rilascio.

Esito: PR `#181` unita in `master` nel commit `eeb67bf7` dopo gate GitHub verdi. Il workflow manuale `39243406078` ha ripetuto la validazione in 6m34s e pubblicato esclusivamente Firebase Hosting in 44s. La verifica HTTP pubblica conferma la `1.2.208` e i nuovi percorsi Account/Condivisi/Memorandum/Memo condivisi. Backend, Rules, indici, migrazioni e dati reali sono rimasti esclusi.

## Recupero della prova Push dopo dispositivo già invalidato — 19/10/2026

Il collaudo reale della `1.2.206` conferma il caricamento del nuovo runtime (`push=20261018b`), ma mostra ancora la sequenza `DELETE` FCM `403` seguita dalla callable `sendDeadlinePushTest` con HTTP `400`. L'avviso prestazionale sul gestore `load` non è causale. Il caso residuo nasce quando la registrazione locale tenta il rinnovo mentre il record del dispositivo è già stato invalidato dal backend: il comando di prova partiva comunque e sapeva recuperare soltanto il motivo `push-token-invalid`, non la risposta **Notifiche non attive su questo dispositivo**.

La correzione candidata `1.2.207` verifica sul server il record del dispositivo prima della prova. Se token, stato o ambito Scadenze non sono validi, ricrea preventivamente una registrazione distinta conservando gli ambiti scelti. Se la callable invalida il token durante il primo invio oppure osserva ancora il dispositivo non attivo, il client esegue un solo rinnovo completo e un solo nuovo tentativo. Al termine la UI rilegge lo stato reale e riallinea interruttore, testo e visibilità del pulsante.

Con l'ordine esplicito **«Pubblica»** del 19/10/2026 Diego autorizza commit, push, PR, merge e distribuzione della `1.2.207` sul solo Firebase Hosting dopo i gate verdi. Functions, Rules, indici, migrazioni e dati reali restano esclusi.

Verifica locale: contratto di recupero **2/2**, `git diff --check` verde e suite completa `npm test` conclusa con codice **0**, inclusi i banchi Functions, Rules, Storage, Vault ed emulatori Firebase. Il collaudo della ricezione sul telefono resta una verifica successiva alla pubblicazione.

Esito: PR `#179` unita in `master` nel commit `1d91eee1` dopo gate GitHub verdi. Il workflow manuale `39221884870` ha ripetuto la validazione completa in 8m00s e ha pubblicato esclusivamente Firebase Hosting in 47s. La verifica pubblica HTTP `200` conferma la versione `1.2.207`, il cache-bust `push=20261019c`, il precontrollo della registrazione e il riallineamento UI. Functions, Rules, indici, migrazioni e dati reali sono rimasti esclusi; la ricezione fisica sul telefono resta da verificare.

## Ripristino del motore AI locale WebAssembly sotto CSP — 19/10/2026

Il collaudo del pacchetto ONNX locale ha rilevato che il browser interrompe `WebAssembly.instantiate()` perché la Content Security Policy pubblicata non autorizza la compilazione WebAssembly. Il runtime e gli artefatti restano locali e same-origin; non è necessario consentire valutazione dinamica di codice JavaScript.

La correzione locale aggiunge alla sola direttiva `script-src` la sorgente CSP specifica `'wasm-unsafe-eval'`, mantenendo vietata la sorgente generale `'unsafe-eval'`. I gate di rilascio e i test degli artefatti AI devono distinguere esplicitamente le due parole chiave, impedendo che una futura modifica allarghi il permesso agli `eval()` JavaScript.

La schermata AI.2 deve inoltre rendere realmente selezionabili le taglie Leggera, Media e Potente permesse dalla capacità rilevata, evidenziare la raccomandazione per il PC e usare manifest, dimensioni, installazione e verifica della taglia scelta. Il testo statico che dichiarava le taglie disponibili senza consentire la scelta non soddisfa il contratto. Quando **Attiva Agente AI** è spento, l'intero blocco **Livello Agente Codex** deve restare nascosto; l'attivazione lo mostra subito senza ricaricare la pagina e un errore di salvataggio ripristina coerentemente interruttore e pannello. Con l'ordine esplicito **«pubblica»** del 19/10/2026 Diego ha autorizzato bump patch `1.2.206`, commit, push, PR, merge e distribuzione del solo Firebase Hosting dopo i gate verdi.

Esito: PR `#177` unita nel commit `7ce91633`; validazione GitHub verde in 6m39s. Il workflow `39212436454` ha ripetuto i gate in 7m59s e pubblicato il solo Hosting in 45s. La verifica HTTP pubblica conferma `1.2.206`, recupero Push, selettore AI.2 e CSP WebAssembly mirata. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali sono rimasti esclusi.

## Secondo recupero della Push iPhone — rotazione della sottoscrizione — 18/10/2026

Il collaudo reale della `1.2.205` ha precisato la sequenza: il primo comando di prova ha ricevuto da FCM `messaging/registration-token-not-registered`, ha mostrato brevemente il messaggio di rinnovo e ha disattivato correttamente il record rifiutato; i tentativi successivi hanno restituito `[400]` perché il dispositivo risultava ormai inattivo. Anche dopo spegnimento e riattivazione, iOS/Firebase ha riutilizzato la medesima sottoscrizione e quindi lo stesso token non registrato.

La correzione locale deve forzare, soltanto dopo un rifiuto permanente confermato, una nuova registrazione del Service Worker con scope progressivo. In questo modo la Web Push subscription cambia realmente anche quando `unsubscribe()` su iOS restituisce gli stessi parametri; gli ambiti Scadenze e Inviti vengono conservati e il worker precedente viene revocato soltanto dopo la persistenza del nuovo token. Il test continua a ripetere la callable una sola volta. Il lavoro è incluso nella candidata `1.2.206` e nell'ordine esplicito **«pubblica»** del 19/10/2026. Sono autorizzati commit, push, PR, merge e distribuzione del solo Firebase Hosting dopo i gate verdi; backend, Rules, indici e dati reali restano esclusi.

## Ripristino della notifica Push di prova su iPhone — 18/10/2026

Il collaudo reale successivo alla `1.2.204` mostra entrambe le preferenze Push attive sull’iPhone, ma il comando **Invia notifica di prova su questo dispositivo** termina con `[500]`. I log della callable confermano autenticazione e App Check validi e identificano la causa nel rifiuto FCM `messaging/registration-token-not-registered`: non è una notifica interna dell’app e non è un errore dei due interruttori.

La correzione deve rendere il test coerente con gli invii ordinari: il backend invalida in modo condizionale soltanto il token effettivamente rifiutato, libera il limite del tentativo fallito e restituisce un motivo strutturato; il client associa esplicitamente il token al Service Worker, ricrea la registrazione conservando gli ambiti scelti e ripete l’invio una sola volta. Un errore temporaneo non deve disattivare il dispositivo e un token sostituito in parallelo non deve essere sovrascritto.

Il lotto è verificato localmente. Con l’ordine esplicito **«Pubblica»**, Diego autorizza il bump patch `1.2.205`, commit, push, PR, merge e distribuzione di Firebase Hosting e della sola callable `sendDeadlinePushTest` dopo i gate verdi. Rules, indici, migrazioni e modifiche ai dati reali restano esclusi.

Esito: la PR `#175` è stata integrata su `master` nel commit `0ae341c0` dopo i due gate documentali e la validazione completa GitHub, conclusa in 7m58s. Firebase Hosting ha pubblicato **343 file** e la sola callable `sendDeadlinePushTest` è stata aggiornata in `europe-west1`; la Function risulta attiva sulla revisione `senddeadlinepushtest-00023-mif`. La verifica HTTP pubblica conferma la versione `1.2.205`, il nuovo cache-bust Push, il motivo strutturato `push-token-invalid` e l’associazione esplicita al Service Worker. Rules, indici, migrazioni, altre Functions e dati reali sono rimasti esclusi. La ricezione effettiva sul telefono richiede il collaudo manuale dal pulsante di prova.

## Pubblicazione coordinata: Regole scadenze, Push mobile e correzioni correnti — 18/10/2026

Diego autorizza il completamento e la pubblicazione congiunta del lotto locale corrente. In **Regole scadenze → Documenti personali** i Documenti del Profilo devono apparire automaticamente, ma numero, ente, rilascio, allegati e campi personalizzati restano canonici nel Profilo e non vengono ripetuti. La linguetta mostra il riferimento minimo al Documento e rende modificabili tramite l’unico editor collegato soltanto i parametri ulteriori della Scadenza: pianificazione, testo dell’avviso, destinatari e canali, permesso di gestione e nota. La data resta condivisa con il Documento e ogni modifica dall’editor viene sincronizzata nello stesso flusso.

La navigazione delle nove linguette deve essere effettivamente inizializzata anche su `regole_scadenze.html`: la rotta specializzata precede il riconoscimento generico di `scadenze.html`. Solo la linguetta selezionata usa il fondo azzurro chiaro; tutte mantengono testo scuro nel tema chiaro e le altre hanno fondo trasparente. Il lotto comprende inoltre i comandi di copia dei dati finanziari, il recupero protetto della registrazione FCM mobile già diagnosticata come invalida, la modifica data/nota delle Scadenze collegate e il testo italiano del Passaporto.

L’ordine **«fai tutti gli aggiornamenti e poi pubblica la nuova versione»** autorizza bump patch, commit, push, PR, merge e distribuzione Firebase Hosting dopo i gate verdi. Le Functions verranno distribuite soltanto se il diff finale rispetto alla produzione contiene modifiche backend. Restano esclusi Firestore Rules, Storage Rules, indici, migrazioni e operazioni sui dati reali. La ricezione della Push di sistema sul telefono richiede infine l’apertura della nuova versione sul dispositivo, la rigenerazione del token e una prova reale distinta.

Esito: la PR `#173` è stata integrata su `master` nel commit `b48bb8fa` dopo gate GitHub verdi. Firebase Hosting ha pubblicato 343 file e la verifica HTTP pubblica conferma versione `1.2.204`, rotta corretta di Regole scadenze e modulo di recupero Push. Nessuna Function, Rule, indice, migrazione o dato reale è stato modificato o distribuito. La prova di ricezione della Push di sistema sul telefono resta distinta e richiede l’apertura della nuova versione sul dispositivo.

## Testo dei Documenti personali e diagnosi App Check — 18/10/2026

Diego richiede che la frase automatica del Passaporto sia grammaticalmente corretta: **«è in scadenza il passaporto»**. La correzione locale non antepone indiscriminatamente «il»: il modello usa forme localizzate distinte per Passaporto, Patente, Carta d’identità e Codice fiscale, conserva un testo realmente personalizzato e normalizza invece le vecchie proposte standard come «Il tuo passaporto».

I messaggi Chrome `recaptcha/api2/pat` con stato `401` e `Unrecognized feature: 'private-token'` provengono dal percorso Private State Token del widget Google reCAPTCHA usato da Firebase App Check. Da soli non provano un errore di App Check né una consegna Push fallita: la Push di sistema sul cellulare resta distinta dalle notifiche visualizzate dentro l’app e richiede il collaudo reale end-to-end dopo la pubblicazione della correzione FCM locale. Nessun nuovo commit, push, merge o deploy è autorizzato da questa precisazione.

## Copia dei dati finanziari, recupero Push mobile e modifica delle Scadenze collegate — 18/10/2026

Diego richiede tre correzioni coordinate. Nei dettagli degli account privati i comandi di copia dei campi bancari e delle carte devono restare attivi; la verifica deve inoltre escludere regressioni equivalenti negli account aziendali. La causa individuata nel dettaglio privato è la seconda inizializzazione generica dei pulsanti, che sostituiva il gestore specifico dei dati finanziari.

Il collaudo reale del nuovo Passaporto ha prodotto l'Email ma non la notifica sul cellulare. La diagnosi autorizzata e in sola lettura ha confermato che il trigger ha lavorato e che la Push del proprietario è stata accettata sul dispositivo desktop, mentre i token Android e iOS risultavano invalidi e disabilitati dal backend. L'app deve quindi conservare l'intenzione dell'utente e tentare in modo protetto la rigenerazione della registrazione FCM quando il permesso del browser è già concesso, senza riattivare dispositivi disabilitati volontariamente.

Su richiesta esplicita di Diego è stato eseguito un singolo tentativo FCM reale verso l'iPhone registrato, senza creare Scadenze e senza modificare record: il provider ha risposto `messaging/registration-token-not-registered`. Il risultato conferma che il vecchio token non può raggiungere il telefono; la prova utile richiede prima una nuova registrazione dal dispositivo mediante la correzione locale.

Per una Scadenza collegata a un Documento personale, data e nota integrativa devono essere modificabili sia dal Profilo sia dalla modalità Scadenze. La data rimane un solo dato condiviso: il salvataggio dalla Scadenza aggiorna nello stesso flusso anche la data del Documento collegato, evitando copie divergenti. La nota resta propria della Scadenza e non altera il Documento.

Il perimetro autorizza implementazione locale, verifiche pertinenti, diagnostica reale in sola lettura, documentazione e aggiornamento Graphify. Non autorizza una nuova versione, commit, push, merge o distribuzione: la produzione resta separata e attualmente espone la `1.2.203`.

## Invio immediato dopo modifica della data di Scadenza — 18/10/2026

Diego conferma il contratto storico degli avvisi: quando una Scadenza viene creata oppure la sua data viene modificata e i giorni mancanti sono minori o uguali al preavviso configurato, Email e Push devono essere tentate immediatamente al salvataggio, indipendentemente dall'orario. Il controllo giornaliero delle 09:00 resta responsabile degli invii successivi secondo frequenza e del recupero delle consegne non ancora effettuate; non sostituisce il primo tentativo immediato.

La correzione locale estende `onScadenzaUpdated`: dopo aver risolto gli avvisi della data precedente e azzerato i relativi marcatori, il trigger verifica data, stato, abilitazione e finestra di preavviso, quindi usa gli stessi canali della creazione per proprietario e destinatari. La modifica della data non deve produrre invii se la Scadenza è completata, disabilitata, scaduta, invalida o ancora fuori dalla finestra. Test sintetici dedicati coprono sia il tentativo immediato sia l'esclusione fuori finestra, senza usare dati reali.

La precisazione autorizza implementazione locale, verifiche pertinenti, documentazione e aggiornamento Graphify. Dopo la verifica locale Diego ordina **«Chiudi la task e pubblica»**: sono quindi autorizzati bump patch `1.2.203`, commit, push, PR, merge e distribuzione coordinata di Firebase Hosting e della Function modificata dopo gate verdi. Restano esclusi Firestore Rules, Storage Rules, indici, migrazioni e modifiche ai dati reali.

Esito: la PR `#171` è stata integrata su `master` nel commit `30c57ae6` dopo gate GitHub verdi. Firebase Hosting ha pubblicato 343 file e la sola Function `onScadenzaUpdated` è stata aggiornata con successo in `europe-west1`; la verifica HTTP pubblica conferma la versione `1.2.203`. Rules, indici, migrazioni e dati reali sono rimasti esclusi. La ricezione effettiva di Email e Push richiede il collaudo manuale dell'utente modificando nuovamente la data di una Scadenza dentro la finestra di preavviso.

## Chiusura del flusso Passaporto, allegati e Push — 18/10/2026

Diego richiede di chiudere le chat separate e pubblicare un unico lotto correttivo. Per un nuovo Documento personale il percorso deve essere ordinato: salvataggio del Documento, proposta facoltativa di aggiungere foto o file e, dopo il caricamento oppure dopo la scelta di proseguire senza allegato, configurazione della Scadenza. La frase proposta deve corrispondere semanticamente al tipo di Documento e non alla posizione nelle vecchie liste separate; in particolare un Passaporto non deve ricevere il testo dell'IMU. Nel dettaglio della Scadenza il numero va presentato come **Numero documento** e il testo salvato non deve essere ricomposto o duplicato.

Per le Push il marcatore di avvenuta notifica del proprietario può avanzare soltanto dopo almeno una consegna accettata: l'assenza di dispositivi attivi non equivale a invio riuscito. La Push di prova deve accettare il contratto corrente `notificationScopes[]`, continuando a tollerare il vecchio campo singolo, e deve rifiutare dispositivi senza token.

L'ordine **«chiudi le task e pubblica»** autorizza bump patch `1.2.202`, commit, push, PR, merge e distribuzione coordinata di Firebase Hosting e Functions dopo gate verdi. Restano esclusi Firestore Rules, Storage Rules, indici, migrazioni, accessi ai dati reali e invii reali di collaudo. Le due chat separate sono state archiviate; questo documento e STATO restano le fonti del lavoro consolidato.

Esito: la PR `#169` è stata integrata su `master` nel commit `fe9171a8` dopo gate GitHub verdi. Graphify è stato aggiornato; Firebase Hosting ha pubblicato 343 file e tutte le Functions Node.js 22 sono state aggiornate con successo in `europe-west1`. La verifica HTTP pubblica conferma la versione `1.2.202` e i nuovi moduli. Rules, indici, migrazioni e dati reali sono rimasti esclusi; Email, Push e resa su telefono richiedono il collaudo manuale dell'utente.

## Editor dedicato per le Scadenze dei Documenti personali — 17/10/2026

Diego richiede di sostituire, per Patente, Passaporto, Carta d’identità, Codice fiscale e gli altri Documenti personali, la composizione generica della Scadenza con una vista dedicata. Intestatario, tipo, numero o codice, ente di rilascio e Data di scadenza provengono dal Documento: vengono riepilogati separatamente e non sono selezionabili o modificabili nell’editor Scadenza. La data resta ISO nel contratto dati ma viene presentata secondo la lingua dell’app; in italiano deve apparire `GG/MM/AAAA` anche nei messaggi di conferma.

Il testo dell’email e della notifica viene proposto attraverso catalogo linguistico e testo configurato per il tipo di Documento, includendo quando disponibili numero e ente di rilascio; non è scelto dal menu generico ed è modificabile per la singola Scadenza. Restano configurabili preavviso, frequenza, destinatari, canali Email/Push, permesso di gestione, allegati e note. **Impostazioni → Regole scadenze → Documenti personali** proietta lo stesso testo e gli stessi parametri degli stessi record, senza duplicarli.

Il perimetro iniziale autorizzava implementazione locale, test pertinenti, documentazione e aggiornamento del grafo principale. Il 18/10/2026, dopo la consegna del candidato locale, Diego ordina esplicitamente **«Procedi e pubblica»**: sono quindi autorizzati bump patch `1.2.201`, commit, push, PR, merge e distribuzione coordinata di Firebase Hosting e Functions dopo gate verdi. Restano esclusi accesso o modifica dei dati reali, invii reali di collaudo, Firestore Rules, Storage Rules, indici e migrazioni.

Esito: la PR `#167` è stata integrata su `master` nel commit `43d9d238`; validazione locale e GitHub sono verdi. Il job automatico di deploy risultava saltato, quindi la distribuzione autorizzata è stata completata esplicitamente su Firebase Hosting e sulle Functions Node.js 22 in `europe-west1`. La verifica HTTP pubblica conferma la versione `1.2.201` e gli asset del nuovo editor. Rules, indici, migrazioni e dati reali sono rimasti esclusi; Email, Push e resa su telefono richiedono il collaudo manuale dell'utente.

## Correzione della configurazione Scadenza da Documento — 17/10/2026

Diego precisa che le due date del Documento hanno ruoli distinti: la Data di rilascio è informativa, mentre la Data di scadenza è già la data finale della Scadenza e non deve essere ricalcolata o riproposta come data modificabile. Il modulo deve quindi mostrarla in sola lettura e permettere di configurare soltanto preavviso, frequenza, nota e destinatari. Per ogni destinatario restano scelte indipendenti Email, Push e permesso **Può gestire**. La selezione deve usare la medesima rubrica di **Impostazioni → Destinatari email** e consentire di aprirla per aggiungere o modificare un contatto, tornando poi alla Scadenza senza perdere i dati del modulo.

Il perimetro corrente autorizza implementazione locale, prove sintetiche, aggiornamento dei documenti e del grafo principale. Dopo la consegna locale Diego ordina esplicitamente **«Pubblica»**: sono quindi autorizzati bump patch `1.2.200`, commit, push, PR, merge e distribuzione del solo Firebase Hosting dopo i gate verdi. Restano esclusi accesso all'account reale, invii Email/Push reali, Functions, Rules, indici, migrazioni e operazioni sui dati reali.

Esito: la PR `#165` è stata integrata su `master` nel commit `572ad57b`; i gate GitHub sono verdi e Firebase Hosting ha pubblicato 343 file. La verifica pubblica ha confermato la versione `1.2.200` e gli asset del nuovo flusso. Functions, Rules, indici, migrazioni e dati reali sono rimasti esclusi; la ricezione effettiva di Email e Push resta una prova manuale dell'utente.

## Scadenze definitive dai Documenti del Profilo — 17/10/2026

Diego conferma il flusso definitivo in **Profilo → Documenti**. **Configura scadenza** apre l'editor completo e, dopo la creazione, diventa **Apri scadenza del documento**. Il flusso crea una Scadenza attiva con preavviso, frequenza, destinatari/canali e nota, mantenendo il collegamento al Documento e i riferimenti agli allegati senza duplicare i file. Non deve essere offerto dalla scheda Documento un comando dedicato alla vecchia Scadenza.

In **Impostazioni → Regole scadenze → Documenti personali** il riepilogo viene mostrato direttamente dentro la linguetta, senza una sezione introduttiva intermedia. Ogni scheda ripropone i dati utili già presenti nel Profilo, i parametri della Scadenza e il comando coerente **Configura scadenza**/**Apri scadenza del documento**; resta una proiezione degli stessi record, non una seconda copia. Le configurazioni storiche più sotto e le Scadenze già esistenti restano valide finché l'utente non interviene esplicitamente.

Il collaudo operativo previsto dall'utente è sequenziale: prima un Passaporto fittizio con data di prova deve confermare Email e Push; poi verranno create le Scadenze definitive per Patente, Codice fiscale e Carta d'identità. Soltanto dopo tale verifica Diego eliminerà esplicitamente, una per una, le proprie tre vecchie Scadenze; quelle degli altri familiari restano attive. Nessuna cancellazione automatica, migrazione massiva per tipologia o accesso ai dati reali è autorizzato da questo incarico. Gli allegati collegati sono consultabili nell'app; allegarli materialmente all'email richiede un percorso sicuro distinto e non va presentato come disponibile.

Il perimetro iniziale comprendeva implementazione locale, test sintetici, aggiornamento dei documenti esistenti e del grafo principale dopo le modifiche strutturali. Dopo la consegna locale Diego ha ordinato esplicitamente «Pubblica»: sono quindi autorizzati bump `1.2.199`, commit, push, PR, merge e distribuzione coordinata di Firebase Hosting e Functions dopo gate verdi. Restano esclusi Firestore Rules, Storage Rules, indici, migrazioni e operazioni sui record reali.

Esito: la PR `#163` è stata integrata su `master` nel commit `5917cc93`; Hosting e Functions sono stati distribuiti con successo e verificati pubblicamente sulla versione `1.2.199`. Rules, indici, migrazioni e dati reali sono rimasti esclusi. Restano a Diego la prova reale del Passaporto con Email e Push e, solo dopo esito positivo, la cancellazione manuale delle proprie tre Scadenze precedenti. Gli allegati restano disponibili nell'app e non sono dichiarati allegati materiali delle email.

## Correzione locale — date del Passaporto e proposta Scadenza — 17/10/2026

Diego segnala che un nuovo Passaporto salvato in **Profilo → Documenti** non propone la creazione della Scadenza e che Data di rilascio e Data di scadenza non sono presentate come date. Dopo la verifica locale Diego ordina «Pubblica»: sono quindi autorizzati bump `1.2.198`, commit, push, PR, merge e distribuzione del solo Firebase Hosting dopo gate verdi. Restano esclusi accesso a dati reali, Functions, Rules e indici.

Il difetto confermato è nel motore modale condiviso: i campi dichiarati `date` vengono resi come testo. Una data italiana digitata liberamente viene quindi salvata ma non supera il contratto ISO del collegamento definitivo. La correzione deve rendere i due campi veri input data, recuperare in modo deterministico le date legacy `GG/MM/AAAA`, `GG.MM.AAAA` o `GG-MM-AAAA`, rifiutare date impossibili e conservare il requisito `AAAA-MM-GG` usato dal collegamento Scadenze.

Esito: la correzione è stata verificata, integrata con PR `#161` nel commit `8785abe9` e pubblicata come `1.2.198` sul solo Firebase Hosting. La verifica HTTP ha confermato versione, input data, normalizzatore e catalogo guida aggiornato; Functions, Rules, indici e dati reali sono rimasti esclusi.

## BONIFICA-LINGUE-02 — 17/10/2026

| Campo | Valore |
|---|---|
| Autorità | Diego: «procedi con la bonifica» dopo il rapporto i18n read-only della candidata 1.2.197 |
| Obiettivo | Eliminare chiavi tecniche e commistioni linguistiche visibili, completando prima l’italiano e i percorsi P0 di Impostazioni, Account, Scadenze e Archivio portabile |
| Primo lotto locale | Cataloghi italiano e inglese delle chiavi usate completi; fallback DOM non espone la chiave tecnica; colori di Impostazioni tradotti nelle otto lingue; catalogo italiano dell’Archivio ampliato e immagini Base64 presentate come anteprime |
| Criterio | Una lingua è dichiarabile completa soltanto con zero chiavi usate mancanti; nessun aumento di baseline o allowlist per occultare il debito |
| Dati utente | Nomi, note, valori, allegati e campi personalizzati restano invariati e non vengono tradotti |
| Distribuzione | Diego ha successivamente ordinato di sistemare gli errori e pubblicare; push e Hosting della 1.2.197 sono autorizzati soltanto dopo gate finali verdi e aggiornamento dello stato |

Esito: italiano e inglese hanno zero chiavi usate mancanti; le altre sei lingue restano dichiarate parziali. La release integrata comprende inoltre Regole scadenze, correzione mobile dei documenti Profilo, hotfix destinatari Push e correzione del visualizzatore Archivio trovata dal banco browser. Il catalogo italiano è separato dal bootstrap globale, precaricato offline e verificato senza aumentare la baseline; Profilo e Impostazioni rispettano così il budget statico. I gate finali sono verdi; ramo finale e Firebase Hosting sono stati pubblicati e la verifica HTTP della `1.2.197` è positiva. Il deploy conclusivo ha riguardato soltanto Hosting.


## Candidata 1.2.197 — AI locale, Scadenze documenti e Archivio portabile — 16/10/2026

Diego autorizza l'integrazione e la pubblicazione congiunta sul solo Firebase Hosting di tre lotti già sviluppati in worktree isolati. L'Assistente espone due prodotti: **AI.1 Locale**, che unisce ricerca deterministica e pacchetto semantico installabile, e **AI.2 Avanzata per PC**, con taglie `light`, `medium` e `power` selezionate da capability probe, quota e verifica runtime. Il modello non accede direttamente al Vault e i pacchetti same-origin non entrano nella shell offline.

Il pilot **Prova scadenze** conserva l'identità documento+campo e aggiunge alla copia sperimentale il numero del documento, il testo descrittivo e i riferimenti agli allegati DS-002 già esistenti, senza duplicare file. Invii Email e Push restano disattivati: la presenza dei riferimenti non costituisce invio degli allegati. Le Scadenze tradizionali non vengono migrate o sostituite e il marcatore **Prova scadenze** resta visibile per un ulteriore collaudo reale dell'utente.

Il visualizzatore dell'**Archivio portabile** usa una navigazione a tre colonne — sezione, elenco ricercabile, dettaglio — mostra etichette italiane comprensibili, filtra gli Account aziendali per azienda e rende gli allegati immagine visualizzabili o scaricabili senza esporre il Base64 come campo. JSON, CSV e ODS restano disponibili sotto **Esportazioni tecniche**. Il formato cifrato v2, i limiti e la distinzione dal backup non cambiano.

Il rilascio comprende codice client, asset AI ospitati su Firebase Hosting, test, versione e documentazione. Sono esclusi Functions, Rules, indici, dati reali, invii e migrazioni. Implementazione locale, commit, push, integrazione e distribuzione devono essere registrati separatamente; la candidata diventa pubblicata soltanto dopo gate locali, controlli remoti e verifica HTTP della versione `1.2.197`.

## Release 1.2.196 — «Prova scadenze» dai documenti del Profilo — 16/10/2026

Diego autorizza un pilot isolato che lascia invariati i record e i flussi delle Scadenze tradizionali. Dopo il salvataggio di un documento personale dotato del campo standard `expiry_date`, l'app propone — senza creare nulla prima della conferma — una Scadenza riconoscibile dal badge **Prova scadenze**. I tre documenti già presenti restano utilizzabili tramite il comando contestuale nella rispettiva card; non è autorizzato alcun accesso automatico ai dati reali durante sviluppo o test.

Il record pilot porta `sourceType`, `sourceDocumentId`, `sourceFieldId`, `sourceValueAtLink` ed `experimentTag: 'prova-scadenze'`; usa un ID deterministico per documento e campo e non include destinatari o allegati. Email, Push e altre consegne restano disattivate. Se la data cambia, l'aggiornamento richiede conferma; se il campo o il documento vengono rimossi, la data già salvata non viene sovrascritta e la Scadenza passa allo stato **da verificare**. Più pilot per la stessa identità bloccano ogni modifica. Le Scadenze tradizionali e i loro collegamenti preesistenti non vengono convertiti, migrati o riscritti: dopo conferma esplicita il pilot può affiancare una sola copia di prova, mantenendo intatto l'`expiryReference` reale. La promozione o eliminazione futura resta un flusso separato e non autorizzato in questo incarico.

Il perimetro comprende solo client, modello puro, integrazione Profilo/lista/dettaglio, shell offline, cataloghi i18n, test sintetici e documentazione già autorizzata. La `1.2.196` è stata integrata con PR `#157` e pubblicata sul solo Firebase Hosting dopo gate verdi e riconciliazione dell'Orchestratore; la verifica HTTP pubblica ha confermato versione e moduli pilot. Sono rimasti esclusi Rules, Functions, dati reali, invii e allegati email.

## Hotfix 1.2.195 — icone invio e microfono di Agente Codex — 16/10/2026

Diego autorizza una pubblicazione client strettamente limitata ai due comandi dinamici di Agente Codex che Chrome traduceva come testo visibile (`arrow_upward` e `mic`). Il costruttore DOM locale dell'Assistente deve applicare `notranslate` e `translate="no"` alle icone Material, mantenendo invariati etichette, funzioni, dati e gli altri lavori in corso.

Il perimetro comprende la correzione UI, il test anti-regressione, l'allineamento versione/cache a `1.2.195`, la documentazione obbligatoria, commit, push, integrazione e deploy del solo Firebase Hosting dopo gate verdi. Sono esclusi Lingue, nuova architettura AI, guida, Rules, Functions e dati reali.

Esito: implementazione integrata con PR `#155` e release `1.2.195` pubblicata sul solo Firebase Hosting il 16/10/2026 dopo suite GitHub completa verde e verifica HTTP pubblica. Rules, Functions e dati reali non sono stati distribuiti.

## Release 1.2.194 — pacchetti AI, ricerca scadenze e catalogo Archivio — 15/10/2026

Diego autorizza la correzione client dei difetti osservati dopo l'installazione locale di AI.2/AI.3: lo stato installato deve essere ricostruito dalla cache verificata anche quando il marcatore locale non sopravvive al refresh; una domanda naturale che identifica una scadenza per anno deve essere trattata come ricerca dei dati Vault e non richiedere la presenza delle parole colloquiali; il microfono deve poter inviare anche una domanda in modalità **Chiedi** e pronunciare la risposta asincrona dopo il rilascio della sessione audio.

Il perimetro comprende gestore pacchetti, UI Impostazioni/Assistente, motore deterministico, catalogo umano del visualizzatore Archivio portabile, test e documentazione. Sono esclusi Rules, Functions, dati reali e accesso diretto dei modelli al Vault. Il successivo ordine «Quando hai finito il ciclo di verifiche, pubblica tutto» autorizza commit, push e deploy del solo Hosting dopo i gate finali verdi.

Esito: implementazione integrata con PR `#153` e release `1.2.194` pubblicata sul solo Firebase Hosting il 15/10/2026 dopo suite GitHub `validate` verde e verifica HTTP post-deploy. Rules, Functions e dati reali non sono stati distribuiti.

## Hotfix Archivio portatile mobile — candidata 1.2.193 — 15/10/2026

Diego autorizza la correzione del dialogo iniziale dell'Archivio portatile segnalato sulla `1.2.192`: su iPhone devono essere sempre raggiungibili un comando **Annulla** e il comando **Avvia esportazione**, senza dover chiudere l'app. Il perimetro comprende esclusivamente UI client, accessibilità, versione, test e documentazione; non modifica formato dell'archivio, cifratura, Rules, Functions o dati reali.

La correzione deve preservare i vincoli esistenti per l'abilitazione di **Avvia esportazione**, permettere la chiusura prima della password e non lasciare listener o output parziali. La pubblicazione Hosting è coordinata dall'Orchestratore soltanto dopo test mirati, controlli di versione, documentazione e diff finale verdi.

## AI-LOCALE-A2-A3-01 — candidata 1.2.192 autorizzata al rilascio — 15/10/2026

Diego autorizza download, verifica, hosting e distribuzione Firebase degli artefatti AI.2/AI.3, accettando il relativo consumo di storage e banda. Il lotto viene riallineato sulla baseline `1.2.191` (`d5bb2beea85a14ec446bd6139ed0ec749045dcfa`). **A1** resta il motore deterministico e fallback universale; **A2** aggiunge ricerca semantica locale installabile/rimovibile; **A3** aggiunge generazione locale soltanto sui dispositivi che superano capability probe e benchmark.

Modelli, tokenizer e runtime devono provenire dalle revisioni immutabili censite, con licenza/NOTICE, dimensione e SHA-256 verificati. I pacchetti sono ospitati same-origin ma esclusi da shell, precache e download ordinario; installazione e rimozione richiedono consenso, mostrano peso/progresso, supportano annullamento e non lasciano staging parziali. Il modello non accede direttamente al Vault e non riceve D4: opera su envelope D0–D2 minimo e restituisce soltanto intenti JSON chiusi validati dal codice deterministico. Memoria solo in RAM e cancellata sui confini di sessione.

Il perimetro comprende lifecycle pacchetti, loader, capability/benchmark, UI in Impostazioni e Agente Codex, chiavi i18n compatibili con il lazy loading `1.2.191`, test negativi e documentazione. Sono esclusi Rules, Functions e dati reali. Diego ha autorizzato commit, push, PR, merge e deploy Hosting della candidata `1.2.192`; l'Orchestratore li esegue soltanto dopo revisione e gate verdi. A3 resta vincolata al capability probe e non viene forzata sui dispositivi non idonei.

## Gate i18n incrementale — candidata 1.2.191 su base 1.2.190 — 15/10/2026

Diego autorizza il nuovo lotto Lingue a consolidare prima di tutto inventario, contratto e controlli automatici, senza correggere ancora in massa i contenuti editoriali. Dopo il merge dell'Archivio `1.2.190` (`cee3929925a2bd4f30255906f3f358316ff049bf`), il lavoro viene riallineato non distruttivamente su quella base e prepara la candidata `1.2.191`, preservando Archivio e hotfix icone.

Il perimetro corrente comprende: inventario canonico dei testi UI statici e dinamici; parità delle chiavi per ogni lingua dichiarata completa; rilevazione di fallback, letterali, onboarding e componenti montati dopo il bootstrap; allowlist esplicita per dati utente, marchi e token non traducibili; matrice pagina per pagina; specifica delle prove round-trip, persistenza, auto-translate e resa CJK/Devanagari. Il primo gate usa una baseline esplicita del debito misurato sulla `1.2.190`: i valori possono diminuire ma non aumentare e non costituiscono una certificazione di completezza.

L'estensione esplicita del 15/10/2026 richiede la lettura completa, non a campione, di ogni HTML e di ogni JavaScript/CSS di `Frontend/public` che possa produrre o alterare testi UI. Il gate ripetibile `node scripts/audit-i18n-corpus.mjs` deve produrre fuori dai documenti normativi una matrice tracciabile con impronta del corpus, pagina, route/import, testo e attributo, chiave e copertura per lingua, sink dinamico, handler, mount successivo al bootstrap, selector, CSS `content`, rischio auto-translate e classificazione `confirmed`/`inferred`. La fotografia corrente comprende 278 file e non autorizza correzioni runtime, dichiarazioni di completezza, push o pubblicazione. Le piste statiche devono essere confermate nel sorgente e poi nel browser prima di diventare difetti chiusi; i file vendor e gli entry point autonomi (service worker/cataloghi caricati dinamicamente) non possono essere dichiarati codice morto soltanto perché non risultano raggiunti da import letterali.

Le pratiche ECC `browser-qa`, `e2e-testing` e `verification-loop` possono essere considerate come riferimento metodologico selettivo, ma non autorizzano installazione di ECC, esecuzione di codice remoto o sostituzione dei test locali verificabili. Functions, Rules e dati reali restano esclusi. Questo incarico i18n è ora storico: la candidata `1.2.191` è stata integrata nella baseline usata dal lotto AI.

**Difetto aperto Archivio 1.2.190:** nella schermata iniziale di **Esporta archivio portabile** il comando **Annulla** non è sufficientemente evidente. La correzione runtime non appartiene al presente incremento: il requisito verificabile impone in futuro due azioni distinte, **Avvia esportazione** e **Annulla**, con Annulla sempre disponibile prima dell'inserimento della password dedicata e durante preparazione/esportazione. L'annullamento deve chiudere la UI, interrompere il lavoro e non lasciare alcun file utilizzabile o parziale; il test UI deve coprire entrambe le fasi e la pulizia del sink.

## Archivio portabile — candidata 1.2.190 su base pubblicata 1.2.189 — 15/10/2026

Diego autorizza la chiusura e pubblicazione separata dell'Archivio portabile dopo l'hotfix icone `1.2.189`. Il worktree isolato preserva Lingue, prima configurazione e hotfix, integra soltanto i punti condivisi in Impostazioni, manifest offline, versione e gate, e prepara la candidata `1.2.190` senza modificare Rules, Functions o dati reali. Commit e push sulla PR Archivio sono autorizzati; merge e deploy restano coordinati dall'Orchestratore dopo diff finale e controlli verdi.

Il gate di sicurezza richiede che manifest, `entryCount`, terminatore e assenza di dati successivi siano verificati prima di mostrare contenuti; parser e viewer impongono gli stessi limiti fail-closed su file, linea, frame, voci, record e plaintext trattenuto. La creazione rifiuta password corte, comuni, ripetitive o decorate con pattern ripetuti, mentre la lettura resta compatibile con archivi storici. Il prerelease comprende unit test, browser reale, capacità sintetica, documentazione, offline, versione, hardening e riesame indipendente del diff.

## Hotfix icone Material Symbols — pubblicata 1.2.189 — 15/10/2026

Diego autorizza un hotfix client successivo alla `1.2.188`: la traduzione automatica di Chrome interpreta le ligature tecniche delle icone Material Symbols come testo e trasforma, per esempio, `manage_accounts`, `translate` ed `expand_more` in parole visibili sovrapposte. La correzione deve proteggere esclusivamente le icone tramite `notranslate` e `translate="no"`, compresi markup statico, template JavaScript ed elementi creati dal costruttore DOM condiviso. Il resto dell'interfaccia mantiene la normale i18n e non viene escluso dalla traduzione.

Il perimetro comprende audit automatico anti-regressione, bump `1.2.189`, documentazione e test completi. Sono esclusi Functions, Rules, dati reali e modifiche ai contenuti utente. Commit e push avvengono sul branch dedicato `codex/settings-icon-translation-hotfix-1.2.189`; merge, PR e deploy restano sotto il controllo dell'Orchestratore.

## Lingue e prima configurazione — pubblicata 1.2.188 — 15/10/2026

Diego incarica l'Orchestratore di riallineare il lotto Lingue e prima configurazione al merge pubblicato `6e7fb862` (`1.2.187`) nel worktree isolato, senza modificare il checkout principale. Il perimetro comprende: scelta lingua prima dell'identificazione, distinzione fra nuovo utente e utente già registrato, recupero della preferenza associata dopo login, cambio in Impostazioni, invito post-login alla prima configurazione, requisito minimo e opzioni facoltative, blocco delle pagine di inserimento finché il requisito minimo non è confermato e predisposizione di guida e Agente base alla lingua scelta.

La lingua è l'unico requisito obbligatorio di questa prima iterazione. Tema, area Azienda, Assistente base, notifiche, MFA, biometria e backup sono facoltativi. Titoli, note, credenziali e altri dati inseriti dall'utente non vengono tradotti. L'utente esistente può chiudere il primo selettore e autenticarsi; dopo l'accesso prevale la lingua valida del suo profilo. Il nuovo utente deve invece scegliere una lingua prima di registrarsi. La prima configurazione può essere rimandata per esplorare l'app, ma non per creare o modificare dati nelle pagine censite.

Il lotto conserva integralmente l'hotfix `1.2.187`: un solo aiuto `?` interno all'Agente nelle pagine private, esempi generici, prosecuzione del primo tocco microfono dopo il consenso e versionamento/cache coerenti. Diego autorizza la chiusura e pubblicazione coordinata come `1.2.188`; l'agente Lingue prepara versione, documentazione, diff e test, ma non esegue autonomamente commit, push, PR o deploy. Sono esclusi AI di secondo livello, pacchetti modello, Rules, Functions e dati reali. La consegna deve riportare copertura editoriale reale dei dizionari, fallback, test automatici, gate fisici su PC/iPhone/PWA e ogni residuo prima del rilascio.

## PORTABILITA-01 — incremento runtime finale candidato 1.2.190 — 14/10/2026

Diego autorizza la realizzazione locale del primo percorso **Esporta archivio portabile**, separato dal backup `.cpbackup`. Il comando deve essere visibile nelle Impostazioni, richiedere una scelta esplicita e una nuova verifica della Master Password, quindi creare un pacchetto locale in sola lettura protetto da una password dedicata. Dati e allegati vengono aperti soltanto in memoria e ricifrati nel contenitore; il pacchetto non è reimportabile come backup e non usa servizi di rete per la consultazione.

Questo incremento è sviluppato in una worktree isolata dalla revisione sicurezza concorrente. Il seguito autorizzato completa manifest e schema versionati, proiezione JSON integrale, ODS principale e CSV per ambito senza dipendere da un elenco chiuso di campi; nuovi campi e Widget devono quindi comparire automaticamente nelle proiezioni. Manifest e visualizzatore verificano dimensioni e SHA-256, mentre ODS e CSV non contengono formule o macro e neutralizzano la formula injection. Sono esclusi dati reali, importazione del `.cpbackup`, CRUD dell'archivio, XLSX, commit, push, merge e deploy. La consegna locale richiede test crittografici, di proiezione e UI, controlli statici/documentali e fixture; i collaudi in due programmi ODS, la matrice browser, i grandi archivi e la riconciliazione finale degli allegati restano gate separati, quindi questo incremento non equivale al completamento dell'intero progetto P1.

**Avanzamento locale:** il lotto è riallineato alla base pubblicata `1.2.189` (`09b1a2abb5a8e8b098c1e706493a143f1d1cdb0a`) come candidata `1.2.190`, preservando Lingue, prima configurazione e hotfix icone. Proiezione al massimo ammesso di 10.000 record, limiti allegati, inventario multi-ambito e relazioni multiple sono verificati con fixture. Il formato v2 sostituisce il monolite con chunk AES-GCM concatenati, manifest/footer autenticati e scrittura progressiva in una cartella che contiene `archivio.cpportable`, visualizzatore offline e istruzioni. Il visualizzatore non mostra dati prima di avere verificato catena, AEAD, digest, `entryCount`, manifest ed EOF; scarica allegati e proiezioni progressivamente quando File System Access è disponibile. Writer e lettori condividono limiti fail-closed su file, righe, frame, voci, record e plaintext trattenuto. La creazione richiede una password dedicata robusta di almeno 14 caratteri e rifiuta valori comuni, ripetitivi o decorazioni di pattern ripetuti, senza impedire l'apertura degli archivi storici. Annullamento, spazio insufficiente, ID duplicati, tamper, troncamento e dati dopo il terminatore sono fail-closed. Il fallback conserva soltanto ciphertext, è limitato a 12 MiB e non promette archivi grandi su mobile. Il probe sintetico aggiornato sulla candidata misura circa 296 MiB RSS per 1×32 MiB, 297 MiB per 2×32 MiB e 297 MiB per 8×32 MiB cumulativi, contro i precedenti 627/1.075 MiB; il test browser `file://` copre inoltre manifest incoerente, trailing data, troppe righe, linea e record oltre limite. Il gate ripetibile è `npm run test:portable-archive-prerelease`. Non sono disponibili un secondo programma ODS né dispositivi fisici: la seconda applicazione resta necessaria per dichiarare conclusa l'interoperabilità P1; i dispositivi fisici restano bloccanti per l'attivazione generale mobile ma non per un'eventuale anteprima desktop esplicitamente limitata. I finding confermati sono corretti e il riesame indipendente finale non ha rilevato residui nel perimetro verificato.

## Agente Codex unico: Cerca/Chiedi e continuità dei comandi — 14/10/2026

Diego autorizza la release successiva alla `1.2.185` come lotto solo client. L'Agente resta un unico dialogo e presenta due modalità: **Cerca**, che usa il motore deterministico locale esistente, e **Chiedi**, visibile ma dichiarata non ancora disponibile finché non verrà integrato e autorizzato il pacchetto AI locale avanzato. Il comando `?` nel titolo espone istruzioni ed esempi senza leggere il Vault. Il saluto iniziale viene rimosso.

Il riconoscimento deterministico accetta anche varianti vocali come `apre`, `aprire` e `portami`; una frase di apertura non compresa non deve cancellare l'ultimo elenco, così il comando successivo `apri il secondo` resta valido. Il comando generale **Aiuto su questa pagina** viene collocato nel footer delle pagine interne, con fallback nel contenuto per le pagine senza footer.

Diego autorizza modifica, commit, push, merge e deploy del solo Firebase Hosting. Sono esclusi AI avanzata reale, download di modelli, Functions, Rules, indici, dati reali, Archivio portabile, Lingue e revisione sicurezza. Criteri: test conversazione, guida, offline, accessibilità/statica, documentazione, versione e hardening verdi; grafo principale aggiornato; verifica HTTP della release. La UI non deve presentare **Chiedi** come funzionante prima della relativa implementazione.

## Hotfix 1.2.185 — lettura locale della risposta su iPhone — 14/10/2026

Diego segnala che nella `1.2.184` l'Assistente riconosce la domanda e mostra i risultati su iPhone, ma non pronuncia la risposta. L'intervento autorizzato corregge l'orchestrazione Web Speech su Safari/WebKit: la sintesi viene attivata nel gesto che avvia il microfono, la risposta attende il rilascio della sessione audio e non viene più preceduta da un `cancel()` capace di eliminare la frase appena accodata. La voce italiana del dispositivo viene preferita quando disponibile; l'assenza della sintesi degrada al testo visibile.

Prima della pubblicazione Diego autorizza inoltre l'aggiornamento dell'Assistente base deterministico: una richiesta successiva deve riusare l'ultimo elenco, comprendere numeri pronunciati da uno a dodici, aprire un risultato per posizione e distinguere l'apertura per nome esatto della scheda Azienda dal filtro dei suoi Account. Quando tutti i risultati appartengono già alla stessa Azienda il messaggio non deve proporre nuovamente di scegliere l'Azienda. L'AI locale avanzata resta esclusa.

Diego autorizza modifica, commit, push, merge e deploy del solo Firebase Hosting della `1.2.185`. Sono esclusi Functions, Rules, indici, dati reali, AI avanzata, Archivio portabile, Lingue e revisione sicurezza. Criteri: regressioni automatiche sulla sequenza iOS, test Assistente/Guida/offline/documentazione/versione/hardening verdi, controllo dell'assenza di dati personali o segreti e verifica HTTP della release. La prova automatica non sostituisce il collaudo finale su iPhone fisico.

## GUIDA-UTENTE-CONTESTUALE-01 — perimetro isolato — 14/10/2026

La delega esplicita del coordinatore della conversazione assegna al terzo agente la progettazione della documentazione per il nuovo utente, pagina per pagina e funzione per funzione: onboarding, aiuto in Impostazioni, guida contestuale, evidenziazione/walkthrough, utilità e costo dei video, multilingua, accessibilità, privacy e manutenzione per release. Il coordinatore ha confermato il primo nucleo D0 disaccoppiato: catalogo statico delle 30 schede, resolver puro senza Firebase/Vault, audit di route/target/chiavi e matrice nella GUIDA. Base del worktree isolato `guida-utente-contestuale`, HEAD detached: `b0a6b27dbb377a2fa0ebf8fec6eb4fc81a535cd8` (`1.2.180`); modifiche preesistenti assenti al controllo iniziale.

File previsti: catalogo/risolutore nuovi nel modulo Assistente, audit e test dedicati; soli Markdown canonici GUIDA, ASSISTENTE_APP, INCARICO_CORRENTE e STATO. Criteri: tutte le 30 route coperte una volta, testi statici con chiavi i18n, target verificati nel sorgente, fallback testuale e linguistico, percorsi senza azioni o dati personali, documentazione della successiva integrazione UI, test documentali e controlli pertinenti. Legacy censito come evidenza senza rimozioni.

Il seguito esplicito del coordinatore autorizza il primo gate di integrazione: rendere la guida raggiungibile senza Vault, collegare bootstrap/contesto canonico e shell offline, integrare i controlli nel package ed eseguire prove browser/tastiera/accessibilità pertinenti, sempre sulla base isolata 1.2.180. L'entry UI, la vista, le chiavi linguistiche, il CSS, i tre bootstrap, l'elenco offline generato e il banco browser rientrano in questo incremento. Preparare una patch revisionabile; non sovrapporsi a lingue o AI avanzata. Una scelta UX indispensabile richiede alternative concrete prima di procedere.

Il successivo ordine del coordinatore autorizza la riconciliazione del medesimo lotto con origin/master dopo 1.2.182, commit `3fd7c7e5aba0bd8870131cd0d0826c8bf779211f`, nel worktree isolato detached. La patch precedente resta recuperabile; si adattano soltanto i punti sovrapposti e si riesaminano le schede. I controlli includono regressioni, assenza di segreti/dati reali, test pertinenti e documentali. Per Graphify il coordinatore prescrive un indice secondario esterno isolato: il principale sarà aggiornato da lui dopo integrazione definitiva. I risultati correnti sono soltanto in STATO; non sono autorizzati commit, push, merge o deploy autonomi.

Un ulteriore ordine del coordinatore richiede il riallineamento del solo lotto su base pulita 1.2.183, `14c61754cc6fdee754b850e50ad27132f15afae7`, preservando entrambe le correzioni AI: presentazione delle card Scadenze e sintesi vocale dopo end del riconoscimento. Ripetere almeno guida, Assistente, budget Profilo, hardening e test documentali; restituire patch, base esatta, conflitti, risultati e lista dei file. La consegna non autorizza pubblicazione o operazioni Git autonome.

Diego ha autorizzato l'Orchestratore a verificare e pubblicare separatamente i lotti conclusi dagli agenti. Per la Guida l'Orchestratore applica la patch verificata a una base pulita `1.2.183`, esegue il bump `1.2.184`, aggiorna il grafo principale dopo l'integrazione e coordina commit, push, merge e deploy del solo Firebase Hosting se tutti i gate restano verdi. Functions, Rules, dati reali, Lingue, Archivio portabile e sicurezza restano esclusi da questo rilascio.

Restano esclusi: modifica dei testi legacy estranei alla Guida, dati reali, nuovo Markdown, installazione skill o modelli e qualsiasi backend. Stato ed evidenze della consegna sono in [STATO](STATO.md); architettura in [ASSISTENTE_APP](../sviluppo/ASSISTENTE_APP.md#catalogo-d0-e-risolutore-della-guida), matrice e gate nella [GUIDA](../utente/GUIDA.md#guida-pagina-per-pagina-e-aiuto-contestuale). Questo incarico non riattiva i lavori storici successivi.



## Correzione e pubblicazione ricerca Scadenze dell'Assistente — 14/10/2026

Diego segnala che una ricerca per targa, per esempio `FL790`, trova correttamente più Scadenze ma presenta card indistinguibili con il titolo generico «Scadenza». L'intervento autorizzato riallinea il risultato dell'Assistente al modello canonico delle card: tipo/categoria come titolo e, nel sottotitolo, intestatario, veicolo/targa e data quando disponibili. I campi storici italiani e quelli canonici inglesi restano entrambi ricercabili. Sul telefono una domanda riconosciuta mostra inoltre i risultati senza pronunciare la risposta: il flusso deve chiudere la sessione audio del riconoscimento prima di avviare la sintesi vocale.

Diego autorizza modifica, commit, push, merge e deploy del solo Firebase Hosting della release successiva alla `1.2.182`. Restano esclusi AI avanzata, Archivio portabile, Guida, Lingue, Functions, Rules e dati reali. Criteri di chiusura: prova di regressione su titolo, intestatario, targa e data; prova che la sintesi segua l'evento `end` del riconoscimento; test Assistente, Scadenze, documentazione, versione e controlli di rilascio verdi; verifica HTTP della versione pubblicata.
## Pubblicazione candidata 1.2.180 — cestino allegati Account — 13/10/2026

Diego segnala che il pulsante cestino negli allegati degli Account non funziona. La diagnosi locale individua nell'Account aziendale una regola CSS legacy globale che nasconde il dialogo canonico di conferma. L'intervento autorizzato rimuove soltanto quel residuo e aggiunge una regressione dedicata; Account privato, persistenza, cifratura, Functions, Rules e dati restano invariati. Diego autorizza commit, push, merge e pubblicazione della release `1.2.180`; il deploy è limitato al solo Hosting.

## Pubblicazione candidata 1.2.179 — gestione allegati nelle schede Documenti — 13/10/2026

Diego richiede che gli allegati già visibili nelle schede Profilo utente → Documenti possano essere gestiti senza duplicarli nel selettore sorgente. Le anteprime restano compatte e ricevono nome, peso, data e cestino; la cancellazione usa conferma e aggiorna la scheda. Il selettore **Scansiona tessera/carta / Camera / Galleria / Documento** resta dedicato all'aggiunta. Diego autorizza commit, push, merge e pubblicazione della release `1.2.179`; il deploy è limitato al solo Hosting. Functions, Rules, indici, migrazioni e dati reali restano esclusi.

## Pubblicazione candidata 1.2.178 — gestione allegati e schede Documenti del Profilo — 13/10/2026

Diego richiede che ciascun documento del Profilo sia un blocco completo: dati e note, allegati visibili, azioni Account e Scadenza; solo dopo inizia il documento successivo. Il gestore deve usare direttamente lo stesso componente sorgente degli Account, mostrare nome, peso, data e cestino per i file presenti ed eliminare il doppio popup. L'audit comprende la rimozione dei selettori Account legacy non più usati, la trasparenza sulla risoluzione finale Tessera/Carta e messaggi diagnostici più precisi per i permessi camera. Diego autorizza ora commit, push, merge e pubblicazione della release `1.2.178`. Il deploy è limitato all'Hosting: persistenza, cifratura, Functions, Rules, indici, migrazioni e dati reali non cambiano.

## Pubblicazione 1.2.177 conclusa — acquisizione Tessera/Carta ad alta risoluzione — 13/10/2026

Diego richiede che carte, patenti e documenti acquisiti come Tessera/Carta conservino i dettagli necessari alla lettura. Il riquadro `1012:638` resta soltanto l'anteprima e la guida geometrica: il file finale viene ora generato dai pixel della sorgente alla risoluzione del ritaglio, con richiesta ideale `4096×2160` alla fotocamera e qualità JPEG `0,98`. Anche l'editor Carta non forza più l'uscita `1012×638`: mantiene la risoluzione utile del ritaglio, con limite tecnico di 4096 px sul lato lungo per evitare esaurimenti di memoria sui dispositivi mobili. **Allega originale** continua a conservare i byte sorgente senza ricampionamento o compressione.

Perimetro autorizzato: modifica, commit, push, merge e deploy del solo Hosting della release `1.2.177`. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali sono esclusi perché cifratura, persistenza e limiti di upload non cambiano.

PR #134 unita in `master` (`260d03ba`) dopo documentazione e validazione completa verdi. Workflow di produzione `38315264096`: validazione verde in 7m14s e deploy del solo Hosting verde in 26s. Verifica remota HTTP `200` su home, scanner, editor e stile differito; versione `1.2.177`, richiesta camera 4096 e output a risoluzione sorgente presenti. Functions, Rules e dati non sono stati distribuiti o modificati.

## Pubblicazione 1.2.176 conclusa — fallback Tessera/Carta realmente condiviso — 12/10/2026

Diego autorizza correzione e pubblicazione del percorso Tessera/Carta. Account privati, Account aziendali e Documenti del Profilo usano ora lo stesso orchestratore: prima tenta la fotocamera integrata con guida ID-1, trascinamento e zoom limitato; se il browser o il dispositivo la rifiuta, descrive la causa e propone esplicitamente la fotocamera nativa. La foto ottenuta dal fallback non viene più caricata direttamente: passa nell’editor già impostato su **Carta**, così restano disponibili rettangolo ID-1, rilevamento/correzione degli angoli e regolazione manuale.

Perimetro autorizzato: commit, push, merge e deploy del solo Hosting della release `1.2.176`. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali sono esclusi perché persistenza e cifratura non cambiano.

PR #132 unita in `master` (`8b727fb7`). Workflow di produzione `38294794975` verde: validazione completa in 7m33s e deploy Hosting in 24s. Verifica HTTP positiva su home e nuovo orchestratore, entrambi `200`, versione `1.2.176` presente e policy `camera=(self)`. Functions, Rules e dati non sono stati distribuiti o modificati.

## Pubblicazione 1.2.175 conclusa — selettore allegati realmente condiviso — 12/10/2026

Diego autorizza implementazione e pubblicazione del selettore sorgente unico. Documenti del Profilo, Account privati e Account aziendali richiamano ora lo stesso componente **Seleziona sorgente**, con **Scansiona tessera/carta**, **Camera**, **Galleria** e **Documento**. La scelta Tessera/Carta continua nel motore camera guidato con riquadro ID-1 e conferma regolabile; il fallback alla camera nativa resta disponibile quando `getUserMedia` non può avviarsi, ma in quel fallback il browser non può sovrapporre la guida.

PR #130 unita in `master` (`83f70213`) dopo gate GitHub verdi; workflow di produzione `38285339424` verde e deploy del solo Hosting riuscito. Home, modulo condiviso e stile rispondono HTTP 200; la home contiene `1.2.175`. Functions, Firestore Rules, Storage Rules, indici, migrazioni e dati reali non sono stati modificati.

## Pubblicazione 1.2.174 conclusa — allegati unificati e Scadenze collegate — 12/10/2026

Diego autorizza l’unificazione del selettore allegati sul modello Account e la pubblicazione. Profilo utente → Documenti espone le stesse quattro sorgenti: **Scansiona tessera/carta**, **Scatta foto**, **Galleria** (immagini e video) e **Scegli documento**. Il limite è 32 MiB e il backend accetta la stessa famiglia di immagini, video e documenti prevista dagli Account.

Un campo Widget Account può essere di tipo **Data** e conservare il flag **Usa questa data come Scadenza**. Il comando prepara la Scadenza con riferimento all’Account. Quando la Scadenza nasce da un Account o da un Documento del Profilo, gli allegati già presenti sono collegati tramite il loro percorso cifrato, senza duplicare o ricomprimere i byte; l’eliminazione della Scadenza non elimina il file appartenente alla scheda origine.

Perimetro di pubblicazione autorizzato: commit, push, merge, Hosting e la sola callable `uploadProfileDocumentAttachment`, necessaria per l’allowlist e il limite aggiornati. Firestore Rules, Storage Rules, indici, migrazioni e dati reali restano esclusi.

PR #128 unita in `master` (`7705aa04`) dopo gate GitHub verdi. Deploy Hosting e aggiornamento della sola callable `uploadProfileDocumentAttachment` riusciti; la pagina Profilo pubblicata risponde HTTP 200 e contiene la versione `1.2.174`. Nessuna Rule, indice, migrazione o dato reale è stato modificato.

## Candidata 1.2.173 — azioni Account nell'Assistente Codex — 12/10/2026

I risultati Account dell'Assistente mostrano il logo/avatar quando presente, altrimenti un'icona neutra, e offrono **Archivia** direttamente nella scheda. L'azione usa il protocollo canonico dell'Archivio (il contenitore sicuro che funge da cestino), richiede conferma, applica i controlli di concorrenza e revoca delle condivisioni e rimuove il risultato dalla conversazione dopo il successo. La cancellazione definitiva resta disponibile soltanto dall'Archivio con la conferma già prevista.

## Hotfix candidata 1.2.172 — fallback fotocamera nativa — 12/10/2026

Dopo la correzione della policy, alcuni contesti dispositivo/PWA possono ancora rifiutare la camera integrata `getUserMedia`. Il comando Tessera/Carta dei Documenti del Profilo propone quindi, solo in caso di errore, un passaggio esplicito alla fotocamera nativa del telefono; il file risultante entra direttamente nel normale upload cifrato senza l'editor generale. Nessun cambiamento a cifratura, Functions, Rules o dati.

## Hotfix candidata 1.2.171 — policy fotocamera same-origin — 12/10/2026

Il collaudo reale della 1.2.170 ha rilevato che l'header Hosting `Permissions-Policy: camera=()` bloccava `getUserMedia` prima della richiesta di consenso. Su autorizzazione esplicita di Diego, la candidata limita l'abilitazione a `camera=(self)`: le sole pagine della stessa origine possono chiedere il permesso, mentre iframe/origini esterne, microfono e geolocalizzazione restano vietati. Nessun cambiamento a cifratura, Functions, Rules o dati.

## Pubblicazione 1.2.170 conclusa — scanner tessera nei Documenti del Profilo — 12/10/2026

Lo stesso flusso **Scansiona tessera/carta** già disponibile negli allegati Account è collegato agli allegati di Profilo utente → Documenti. La guida ID-1, la conferma con trascinamento e zoom limitato e l'uscita JPEG `1012×638` precedono il normale upload cifrato del documento; Scatta foto, Galleria/PDF, limiti, cifratura, callable e schema dati restano invariati. PR #122 unita in `master` (`219f9dc7`) dopo gate verdi; deploy del solo Hosting e verifiche HTTP 200 riusciti. Functions, Rules e dati reali sono rimasti invariati.

## Pubblicazione 1.2.169 conclusa — conferma Tessera/Carta regolabile — 12/10/2026

PR #120 unita in `master` al commit `ad06df59` dopo gate GitHub verdi. Dopo lo scatto non viene più aperto l'editor generale Foto libera/Carta: la stessa schermata mostra una conferma ID-1 con trascinamento, pinch e cursore, zoom limitato `0,93×–1,15×`, comandi **Ripeti foto** e **Usa foto**, quindi passa direttamente all'upload cifrato. Il ritaglio conserva un margine di acquisizione dell'8% e impedisce aree vuote. Deploy del solo Hosting riuscito; home, dettagli Account e modulo camera verificati HTTP 200 con versione `1.2.169`. Nessuna modifica a cifratura, schema dati, Functions, Rules o dati reali.

## Pubblicazione 1.2.168 conclusa — acquisizione guidata Tessera/Carta — 12/10/2026

PR #118 unita in `master` al commit `00297d21` dopo gate GitHub verdi. Il selettore degli allegati aggiunge **Scansiona tessera/carta**: la fotocamera posteriore viene mostrata dentro l'app con guida ID-1, lo scatto usa esattamente l'area della guida e apre l'editor direttamente in modalità Carta. Il rilevatore sulle immagini esistenti usa una soglia adattiva al rumore dello sfondo; restano disponibili correzione manuale degli angoli e allegato originale. Deploy del solo Hosting riuscito; home e dettagli Account privato/azienda verificati HTTP 200 con versione `1.2.168` e comando scanner presenti. Nessun OCR o dato reale; Functions e Rules non sono state modificate.

## Pubblicazione 1.2.167 conclusa — video nella galleria allegati e censimento Scadenze — 12/10/2026

PR #116 unita in `master` al commit `ba9cb84a` dopo gate GitHub verdi. Il filtro Galleria degli allegati Account privati e aziendali mostra immagini e video, allineato ai flussi Scadenze e Azienda già compatibili; la Fotocamera resta limitata alle immagini. Hosting `1.2.167` distribuito e verificato HTTP 200 sui due dettagli. Nel prossimo controllo degli allegati reali, ogni oggetto collegato a una Scadenza dovrà riportare anche il **nome leggibile della Scadenza**, oltre all'identificativo, così da rendere riconoscibile per esempio una scadenza assicurativa. Nessun dato reale è stato letto o modificato in questo rilascio.

## Pubblicazione 1.2.166 conclusa — allegati originali e limite 32 MiB — 12/10/2026

PR #114 unita in `master` al commit `db5e4e1d` dopo gate GitHub verdi. L'editor immagini offre due uscite esplicite: **Salva ritaglio** applica l'elaborazione scelta, mentre **Allega originale** conserva il file selezionato senza ricampionamento o compressione. Il limite generale per ogni allegato cifrato è **32 MiB** ed è allineato fra client, letture, condivisione, backup/ripristino, Functions e Storage Rules. Deploy riuscito per Hosting, Storage Rules e `manageBackupRestoreV2`; verifica HTTP 200 con versione e azioni presenti. Nessun dato reale è stato letto o modificato.

## Pubblicazione 1.2.164 conclusa — 12/10/2026

Il comando visibile **Abbandona** sulle card degli Account condivisi ricevuti è pubblicato. PR #111 unita in `master` (`d929601a`), gate GitHub verdi e Hosting `1.2.164` verificato HTTP 200 con modulo e stile aggiornati. Il comando richiama lo stesso flusso confermato già disponibile tramite gesto laterale e non elimina né modifica l'Account del proprietario. Functions, Rules e dati sono rimasti invariati.

## Pubblicazione 1.2.163 conclusa — 12/10/2026

Le quattro correzioni Account richieste da Diego sono pubblicate. PR #109 unita in `master` (`4aef788b`), gate GitHub verdi, Hosting `1.2.163` verificato HTTP 200 e callable `respondToInvitation` aggiornata con successo. Firestore Rules, Storage Rules e dati reali sono rimasti fuori perimetro e non sono stati modificati. L'incarico di pubblicazione è concluso.

## AUDIT-SKILL-01 — incarico documentale aperto 11/10/2026

Perimetro autorizzato: integrare nei Markdown esistenti il progetto di audit mediante skill per sicurezza, threat modeling, QA browser, controllo visivo, accessibilità e prestazioni. Questo passo non autorizza installazione o esecuzione delle skill, modifica del runtime, uso di account reali, scansioni produttive, correzioni automatiche, commit, push, merge o deploy.

Sequenza prevista: baseline e staging sintetico; verifica/installazione globale delle quattro skill ufficiali `security-best-practices`, `security-threat-model`, `playwright` e `screenshot`; audit statico read-only; threat model; test browser/visuali; Lighthouse, Core Web Vitals e WCAG; eventuale seconda opinione Codex Security. Browser Use e le skill di terze parti restano opzionali e subordinate a un audit specifico.

Prossimo gate: verificare che non vi siano lavori concorrenti aperti sullo stesso perimetro, fissare la baseline Git e approvare separatamente l'installazione delle sole quattro skill ufficiali. Nessun risultato tecnico può essere registrato prima della relativa esecuzione ed evidenza.

## PORTABILITA-ASSISTENTE-LINGUE-01 — pianificazione aperta 11/10/2026

Perimetro autorizzato in questo passo: riepilogare e formalizzare nei 31 MD esistenti i tre filoni futuri definiti da Diego. Il programma comprende Archivio portabile completo, Assistente specifico dell'app con base senza AI e AI locale facoltativa, quindi revisione multilingue finale. Restano esclusi implementazione runtime, download di modelli, AI cloud, modifiche dei dati, wrapper per store, bump, commit, push e deploy.

Consegna di questo passo: decisione, programma, stato e contratti specialistici coerenti; test documentali verdi. Il prossimo incarico tecnico dovrà scegliere un primo incremento limitato e i relativi criteri di prova senza assumere che l'intero programma sia già autorizzato all'implementazione.

## Release 1.2.158 pubblicata — M8 V2 attivo — 11/10/2026

La PR #102 è stata unita in `master` al commit `1712e4ff` dopo gate GitHub verdi (documentazione e validazione completa in 7m40s). Firebase Hosting ha pubblicato la versione `1.2.158`; verifica remota HTTP 200 con riferimento versione presente. La callable `manageBackupRestoreV2` è stata creata in `europe-west1`, runtime Node.js 22, stato `ACTIVE`, hash `419ec3ce5cd21e3581c665af9e98a3d1adc7588f`.

Stato operativo: PDF azienda ed editor immagini, M7, CPFE2, M8 corrente e M8 V2 riprendibile sono attivi. Il recupero MFA automatico selettivo resta **non attivabile per lockout totale** con le primitive ufficiali disponibili: rimane la policy sicura di assistenza manuale, senza full-replace e senza consumo del codice.

M8 V2 usa un piano persistente senza corpi dei record: il manifest lega proprietario, backup, ordine dei chunk, percorsi, versioni attese e digest; la ricostruzione richiede il backup originale e accetta soltanto il comando identico. Il client conserva un locator minimo, riconcilia ricevute attestate, riprende i chunk mancanti dopo la riselezione e rimuove il locator al completamento. Gate della release: pipeline locale completa verde; GitHub verde; Functions/security **462 totali, 453 pass, 9 skip dichiarati, 0 fail**; backup **112/112**; Firestore Emulator V2 **1/1**; sintassi **183 moduli**.

## Candidata 1.2.157: PDF azienda e preparazione immagini — 10/10/2026

Prima della pubblicazione richiesta, la scheda PDF aziendale è stata riprogettata con intestazione coordinata, schede a due colonne per i dati brevi e righe a larghezza piena/paginazione sicura per testi lunghi. Il rendering sintetico è stato verificato visivamente su tre pagine senza sovrapposizioni o testo troncato. Le immagini JPEG, PNG e WebP scelte da fotocamera o galleria passano ora da un editor condiviso con rotazione a 90°, ritaglio tattile a quattro angoli e ridimensionamento massimo a 2048 px; il collegamento copre Documenti del Profilo, allegati Account privati/aziendali e Scadenze. OCR e parser restano esclusi. Test mirati: PDF **33/33**, allegati/editor **56/56**, Vault shell **829/829**, Vault Emulator **21/21**, sintassi **182 moduli**, CSS, riferimenti statici e budget prestazionale verdi.

## Rollout M7 e CPFE2 — 10/10/2026

Su autorizzazione esplicita del proprietario, il blocco globale M7 e il writer CPFE2 sono stati rimossi nel codice candidato. M7 conserva conferma esplicita, ownership, revisione, fence globale, ricevuta idempotente, audit e controlli App Check; CPFE2 conserva dual-read legacy/CPFE2 e usa per le nuove cifrature PBKDF2-SHA256 a 600.000 iterazioni con AES-GCM-256. Il controllo end-to-end ha individuato e corretto i validatori Account ancora limitati al Base64 storico; Vault shell **829/829** e Vault Emulator **21/21** confermano ora la scrittura CPFE2 anche nel percorso di modifica Account. In quel checkpoint M8 V2 riprendibile e MFA selettivo non erano dichiarati attivi; lo stato corrente di M8 V2 è sostituito dal raccordo locale documentato sopra, mentre MFA richiede ancora un ID token valido di una sessione già autenticata e non può sbloccare in sicurezza un utente rimasto fuori dall'app.

## Pubblicazione 1.2.154 conclusa — 10/10/2026

PR #97 unita in `master` al commit `eb1380c0`; pipeline completa e documentazione verdi. Deploy Firebase riuscito per Hosting, Firestore Rules, Storage Rules e quattro callable Widget/allegati documenti. Controllo remoto HTTP 200 e asset `1.2.154` confermati. L'incarico di pubblicazione è concluso.

La configurazione di sicurezza resta invariata: M7 generale, M8 riprendibile, MFA automatico e writer CPFE2 non sono stati attivati. I prossimi passi non automatici sono canary M7/M8 su sole fixture, matrice dispositivi fisici, audit indipendente e privacy/legale. La migrazione dei widget legacy è una futura operazione dati separata e non è stata eseguita.

## Rollout controllato motori e gate Google Cloud — 10/10/2026

Diego richiede di procedere con l'attivazione controllata dei motori. La produzione corrente è `1.2.154`, PR #97, commit `eb1380c0`; l'automazione non può trasformare autonomamente i gate esterni in autorizzazioni di attivazione o operazioni cloud distruttive.

Il primo gate puntuale GCS reale per M7/M8 è superato: Google Cloud SDK 588.0.0, progetto originale, bucket applicativo e solo prefisso sintetico. Replacement concorrente preservata, generazione obsoleta respinta, generazione corrente eliminata e cleanup finale verificato. Il run ha anche corretto l'uso inefficace di `preconditionOpts` in `deleteStageGeneration`; test locali combinati 23/23. Purge M7 generale e restore M8 riprendibile restano hard-off fino al raccordo end-to-end e al canary applicativo. CPFE2 resta dual-read con writer legacy; MFA resta assistito/manuale.

Incremento completato: runner GCS fail-closed, autenticazione ADC, correzione dell'helper M8 e prova reale generation-pinned verde. Prossimo passo: integrare la stessa primitive corretta nel percorso end-to-end candidato, provare staging/retry/esito incerto con risorse sintetiche e soltanto dopo predisporre un canary allowlisted.

Checkpoint locale M8 successivo: pacchetto Functions backup **67/67**; laboratorio ripresa/staging/bridge **34 pass, 3 skip esterni dichiarati, 0 fail**. Il mock della cancellazione è stato riallineato al contratto SDK verificato sul bucket reale. Nessun export produttivo, deploy o dato reale; prossimo gate invariato: raccordo end-to-end sintetico dietro interlock hard-off e poi canary allowlisted.

Decisione ricevuta: introdurre il blocco globale M7. Primo incremento completato senza attivare il purge: contratto CAS `archivePurgeLocks/{uid}` backend-only, binding opaco e fence client applicato dalle Firestore Rules a scritture proprietario e inviti. Prove 5/5 sul contratto, 11/11 sul piano riferimenti, 78/78 Rules Emulator. Prossimo passo obbligatorio: censire e raccordare tutti gli Admin writer Functions allo stesso lock nella transazione; solo dopo integrare acquisizione/rilascio nel purge e provare le gare sintetiche. Fino ad allora M7 resta hard-off.

Raccordo Admin locale completato per gli entry point inventariati: bundle Account/Profilo, condivisione/allegati, offline/history/restore, inviti, widget/credenziali comuni e cancellazione contatto partecipano al fence transazionale. Il purge acquisisce e rilascia lo stesso lock atomicamente con ricevuta e audit. Regressione Functions/security **428 pass, 9 skip dichiarati, 0 fail**; Rules Emulator **78/78**. Il motore resta hard-off: servono ancora canary controllato e autorizzazione distinta per attivazione/deploy.

## CICLO-SICUREZZA-01 — attivo dal 10/10/2026

Diego richiede di sistemare e chiudere i residui reali emersi dalla revisione successiva a M7-M10. Il pacchetto locale è ora completato: CPFE2 dual-read fail-closed, raccordo Crea/Modifica Account, benchmark Chrome/Windows, M8 110/110, M7 puro 56/56 e Functions/security 415 pass su 424 con 9 skip dichiarati. Le scritture CPFE2, il restore riprendibile, il purge generale, il full-replace MFA e il withdraw selettivo restano hard-off. Non restano incrementi locali autorizzati che possano chiudere i gate esterni: matrice dispositivi fisici, GCS reale, audit indipendente e privacy/legale. Commit, push, merge, deploy e accessi produttivi restano permessi distinti.

## Nessun incarico M7-M10 attivo — chiusura 10/10/2026

Il ciclo M7-M10 originario è concluso; la pubblicazione applicativa successiva è `1.2.154`, `master` commit `eb1380c0`. Il rollout non autorizza uno sblocco indistinto: i motori safe-off restano disabilitati finché i gate elencati sopra non producono evidenze verificabili.

Tutte le sezioni successive sono incarichi e checkpoint storici conclusi o superati. Le espressioni «ripresa prioritaria», «prossimo incremento», «attiva» e «da verificare» contenute sotto non autorizzano nuova esecuzione e non descrivono lo stato corrente.

**Stabilizzazione salvataggio Account verificata — 09/10/2026:** PR #90 unita in `master` (`326b83a3`) e Firebase Hosting pubblicato in versione `1.2.150`. Il modulo lazy di salvataggio è versionato e i valori del form vengono congelati prima delle attese asincrone. Sul record sintetico di collaudo sono riusciti due salvataggi consecutivi distinti (`diagnosi B`, poi `diagnosi C`), entrambi riletti tramite conferma server dopo la navigazione `afterWrite=1`. Aggiunta anche una regressione locale che esegue realmente il callback della transazione e verifica due payload note distinti. Nessuna nuova modifica Functions, Rules o dati non sintetici.

**M8 collaudo Hosting concluso — 09/10/2026:** versione `1.2.145` distribuita sul solo Hosting e verificata nella sessione sintetica isolata. Il backup prima respinto ora produce anteprima integra (0 mancanti, 0 modificati, 1 profilo invariato); nessuna selezione disponibile e nessuna scrittura applicata. Confermata l'esclusione client di `settings/security` prima della callable con conservazione della sicurezza corrente. Restano fuori da questo collaudo il motore riprendibile hard-off e i gate esterni già documentati.

**M8 correzione di collaudo pronta — 09/10/2026:** il primo import cifrato sintetico ha raggiunto la callable ma è stato respinto perché `settings/security`, pur destinato all'esclusione, era ancora nel piano client. La candidata `1.2.145` lo autentica e conta, quindi lo esclude prima di anteprima e invio; la conferma conserva esplicitamente la sicurezza corrente. Gate locali verdi (backup 110/110, versione, riferimenti statici, sintassi, hardening). Prossimo passo autorizzato: deploy del solo Hosting e ripetizione del collaudo sintetico; l'applicazione finale richiede conferma distruttiva al momento dell'azione.

**M7 rollout sintetico verificato — 09/10/2026:** deploy mirato della sola `purgeArchivedAccount` con allowlist vincolata all'account sintetico di collaudo; suite Functions/security 424 totali, 415 pass, 9 skip dichiarati, zero fail. Nell'app pubblicata il record sintetico è stato creato, archiviato ed eliminato definitivamente dopo conferma dell'utente; DOM, schermata e messaggio finale attestano archivio vuoto, console pulita. Nessun dato reale coinvolto. Interlock invariato per tutti gli altri utenti; i rischi concorrenti impediscono ancora l'abilitazione generale.

## Stato: RIAPERTO PER COLLAUDO CONTROLLATO — 09/10/2026

Diego richiede di preparare l'abilitazione delle funzioni M7/M8/M10, usare l'app per le prove e produrre un report di analisi. Prima di qualunque prova con scritture va completato e verificato un export gestito dell'intero database Firestore. Le prove distruttive restano limitate a fixture, emulatori o dati sintetici; nessun interlock produttivo viene rimosso prima del backup e dei rispettivi gate.

**Backup preventivo COMPLETATO — 09/10/2026:** creato il bucket privato `appcodici-password-firestore-backup-eu-20261009` in multi-region `eu`, accesso uniforme, prevenzione accesso pubblico e soft-delete predefinito. Al solo service account Firestore `service-343696844738@gcp-sa-firestore.iam.gserviceaccount.com` è stato concesso `Storage Admin` sul bucket. Export completo riuscito nel percorso `pre-test-2026-10-09T15-10-09Z`: 551 documenti, 422,61 kB; avvio 17:14:43 e completamento 17:15:02 (Europe/Rome). Il prerequisito backup è superato; procedere con collaudi per fasi e dati sintetici, non con uno sblocco indistinto in produzione.

**Blocco backup 09/10/2026:** il tentativo verso `appcodici-password-nuova-transfer-20261006` è stato respinto perché il service account Firestore non ha accesso al bucket. Il tentativo verso `appcodici-password.firebasestorage.app` è stato respinto perché il bucket è `us-central1`, incompatibile con il database europeo. Nessun export è stato creato e nessun dato è stato modificato. Prove con scritture sospese finché non viene autorizzato un bucket europeo dedicato oppure il ruolo minimo necessario sul bucket europeo esistente.

## Stato: CHIUSO — 09/10/2026

Il ciclo M7–M10 è concluso come incarico tecnico/documentale corrente con la pubblicazione completa della versione `1.2.144` sul progetto originale. Non restano lavorazioni automatiche autorizzate da eseguire. Motori non dimostrati mantenuti disabilitati; gate esterni non eseguiti trasferiti a un futuro incarico esplicito. Lingue, AI ed Excel non fanno parte di questa chiusura.

**Checkpoint 09/10/2026 — full-replace MFA rimosso localmente.** La callable non contiene più `updateUser(...enrolledFactors:null)`, prenotazione/consumo del codice o revoca sessioni per il recupero automatico. Lint/sintassi e suite recovery verdi; quattro prove storiche sono mantenute skip come traccia del comportamento abbandonato. Prossimo gate distribuibile, solo su autorizzazione separata: commit/push e deploy della sola Function, poi verifica senza recuperi reali.

**Decisione Diego 09/10/2026 — MFA opzione 1.** Per blocco totale usare assistenza manuale; nessun full-replace automatico. Implementazione locale: la callable rifiuta ogni account con fattori MFA prima dell'accesso ai codici e prima di `updateUser`. Test mirato 11 pass/4 skip storici; suite Functions/security 422 totali, 413 pass, 9 skip complessivi, 0 fail. Rimozione selettiva con sessione valida resta laboratorio hard-off. Nessun deploy, commit, push o app di prova impliciti.

**BLOCCO 09/10/2026 — custom-token non utilizzabile per il recupero automatico.** Auth Emulator conferma che lo scambio ricrea un utente cancellato nella finestra finale, quindi il bridge server-only modellato 12/12 non supera il gate d'integrazione e resta materiale respinto/non runtime. Opzioni sicure residue: withdraw selettivo soltanto per una sessione utente già valida; altrimenti assistenza manuale verificata. Riabilitare il full-replace richiede accettazione esplicita del rischio concorrente.

**Checkpoint 09/10/2026 — ponte ID token server-only.** Il candidato non espone custom/ID/refresh token al client, ritira un solo enrollment e revoca la sessione anche dopo errore; regressione MFA laboratorio 12/12. È coerente con il supporto ufficiale (custom auth escluso da MFA), ma resta hard-off. Prossimo gate: banco Auth Emulator o staging isolato per scambio custom-token→ID-token e withdraw, senza account reali né app di prova.

**Checkpoint 09/10/2026 — flusso MFA selettivo composto.** Token→binding→withdraw singolo→rilettura→finalizzazione verificato 9/9, inclusa risposta persa e preservazione di un secondo Authenticator. Moduli non importati dal runtime. Blocco residuo: definire con prova ufficialmente supportata come il titolare bloccato ottiene l'ID token richiesto; non creare scorciatoie o token privilegiati prima di questa verifica.

**Checkpoint 09/10/2026 — grant MFA selettivo persistito.** Firestore Emulator 1/1: contesa CAS, mancato consumo mentre il fattore esiste, consumo dopo assenza e replay idempotente. Prossimo gate: collegare in un banco interamente sintetico verifica token, withdraw simulato, rilettura fattori e finalizzazione; runtime e app di prova restano invariati.

**Checkpoint 09/10/2026 — grant MFA selettivo.** Modello isolato lega UID, enrollment e codice per cinque minuti; autorizza solo token dello stesso UID e consuma il codice esclusivamente dopo aver osservato rimosso il fattore bersaglio. Suite combinata selective-withdraw/grant 6/6, runtime ancora scollegato. Prossimo incremento sicuro: persistenza Firestore CAS del grant e prova di replay/esito perso con fixture sintetiche; nessun accesso all'app di prova.

**Checkpoint 09/10/2026 — candidato MFA selettivo isolato.** Adapter laboratorio hard-off verso `accounts.mfaEnrollment:withdraw`, vincolato a un singolo enrollment ID e senza riscrittura della lista fattori; 3/3 prove sintetiche e nessun import da `functions/index.js`. Prossimo gate: progettare e provare una sessione di recupero breve che produca un ID token utente valido senza indebolire MFA; fino ad allora il percorso selettivo e quello full-replace restano disabilitati.

**Checkpoint 09/10/2026 — regressione Functions/security verde dopo recheck MFA.** `npm run test:functions-security`: 409 totali, 404 pass, 5 skip emulatori attesi, 0 fail; lint/sintassi verdi. La rilettura finale protegge dalle modifiche concorrenti già visibili prima di `updateUser`, ma l'assenza di un'operazione selettiva/CAS nell'Admin SDK lascia aperta la race finale. Residui M10 non sostituibili localmente: scelta tecnica/prodotto sul reset MFA selettivo, matrice browser/dispositivi, audit indipendente, verifica legale/privacy e controlli produttivi. Nessun motore è stato abilitato e nessun deploy è implicito.

**Checkpoint 09/10/2026 — executor documentale M7 composto.** Firestore emulato 1/1: target, stato e ricevuta atomici, replay idempotente. Prossimo incremento: executor per revision touch e pulizia riferimenti profilo sul medesimo protocollo, poi Storage resta separato per il gate GCS.

**Checkpoint 09/10/2026 — stato CAS M7 persistito.** Firestore emulato 1/1: un solo vincitore fra due transizioni concorrenti e revisioni fence/journal coerenti. Prossimo incremento: collegare un executor documentale sintetico a questo stato composto, conservando stop e ricevuta atomici; Storage remoto resta separato.

**Checkpoint 09/10/2026 — stato CAS M7 composto.** Fence esclusivo, stop slot e journal avanzano insieme; 4/4 prove su successo, stop e token/hash discordanti. Prossimo incremento: persistere questo stato in Firestore emulato e verificare contesa/retry, senza collegare alcuna delete live.

**Checkpoint 09/10/2026 — journal effetti M7.** Sequenza, identità degli effetti, ordine, stop parziale ed esito incerto verificati 4/4. Prossimo incremento: persistere journal e fence esclusivo come unico stato CAS prima di raccordare gli executor; interlock live e `destructiveAllowed:false` invariati.

**Checkpoint 09/10/2026 — sequenza bound M7 derivata.** Tutti i documenti versionati e gli oggetti generation-pinned sono classificati una sola volta; Account sempre ultimo, 6/6 prove composte. Prossimo incremento: raccordare questa sequenza al journal stop/ripresa e agli executor già isolati, ancora nel laboratorio e con interlock live attivo.

**Checkpoint 09/10/2026 — binding Firestore/Storage M7.** Il marker candidato viene creato solo dopo la rilettura transazionale di tutte le versioni documentali e lega l'hash delle generazioni; 4/4 prove, replay identico idempotente e anteprima obsoleta respinta. Prossimo incremento: derivare la sequenza completa soltanto da questo binding, mantenendo `destructiveAllowed:false` e interlock live.

**Checkpoint 09/10/2026 — inventario generazioni M7.** La proposta Storage read-only lega anteprima Firestore, path e generazioni esatte con un hash distinto; 3/3 prove sintetiche. Prossimo incremento: registrare il binding completo in una transazione che rivalida `expectedDocuments`, senza ancora eseguire effetti o rimuovere l'interlock.

**Checkpoint 09/10/2026 — baseline M7 65/65.** Verificati nuovamente interlock, inventario, fence/claim, stop-ripresa, riconciliazione e executor isolati. Prossimo incremento concreto: comporre la proposta completa dell'inventario con target documentali/Storage e sequenza bound, mantenendo il percorso live sospeso e senza usare l'emulatore Storage come prova di CAS DELETE.

**Checkpoint 09/10/2026 — nucleo locale M8 verde e mantenuto spento.** Regressione composta 105/105 su sorgente, dipendenze, piano/writer, staging/cleanup, helper e boundary. Non è una chiusura distribuita: end-to-end emulato, browser, GCS remoto e dispositivi restano gate. Proseguire ora sul primo residuo M7: fence di revisione e inventario riferimenti nel percorso candidato, lasciando il purge live sospeso.

**Checkpoint 09/10/2026 — adapter autenticato M8 isolato.** Il confine candidato verifica auth, owner e App Check, poi arresta ogni richiesta prima delle dipendenze: 4/4 prove e zero accessi. Non è importato o esportato da Functions. Prossimo incremento: comporre i servizi interni nel laboratorio/emulatore lasciando l'export assente e il reader shared chiuso.

**Checkpoint 09/10/2026 — confine runtime M8 hard-off.** Aggiunto un interlock senza override da richiesta o ambiente e verificata l'assenza di import/export in Functions: il candidato non è distribuibile né attivabile accidentalmente. Gate helper/interlock 20/20. Prossimo residuo M8: adapter runtime autenticato da collegare ancora dietro questo interlock e prova end-to-end emulata, senza aprire il reader shared.

**Checkpoint 09/10/2026 — cleanup stage M8 accettato localmente.** La cancellazione usa la generazione esatta autorizzata dal marker transazionale e una precondizione di generazione; non sceglie mai l'oggetto corrente. Evidenze: 34/34 laboratorio stage e 18/18 helper Functions, fixture sintetiche. Proseguire senza checkpoint intermedi con il confine runtime hard-off M8, quindi fence/cascate M7 e race MFA M10. Nessun commit, push o deploy dedotto da questo checkpoint.

**Checkpoint 09/10/2026 — M8 shared selezione/writer accettato localmente.** Completati selezione a chiusura transitiva dei gruppi dipendenti e fence/commit transazionale della terna condivisa con Account padre. Evidenze: 49/49 prove pure e 15/15 Firestore emulato, solo fixture sintetiche. Reader e runtime restano fail-closed; prossimo blocco M8 autorizzato: raccordo cleanup/generazioni Storage e definizione del confine di integrazione dietro flag spento. Nessun commit, push o deploy dedotto da questo checkpoint.

**Ripresa prioritaria M7/M8/M10, incarico Diego del 09/10/2026:** avanzare per primi i residui tecnici che sbloccano il seguito, aggiornando i documenti canonici con prove verificabili. Ordine corrente: (1) M8, chiudere i prerequisiti locali non distruttivi del ripristino; (2) M7, mantenere il purge interdetto finché fence di revisione e inventario riferimenti non sono integrate nel percorso live; (3) M10, conservare separati i gate esterni non sostituibili con prove locali. Confine fail-closed, raggruppamento atomico, fence server candidata e reciprocità del chunk shared sono completati nel laboratorio; il reader resta chiuso finché non siano verificate selezione coerente in presenza di collisioni e commit/writer su Firestore emulato. Solo fixture sintetiche; nessun deploy, commit, push, modifica Rules, dato reale o riattivazione del purge impliciti.

**Pubblicazione 1.2.143, autorizzazione Diego del 09/10/2026:** pubblicare sul solo Hosting le preferenze Push/Email per destinatario, l'esclusione del proprietario e la correzione della creazione Account/Memorandum che non deve attraversare la coda offline quando online. Nuove creazioni realmente offline restano non salvate nel modulo; nessuna eliminazione automatica delle copie offline già presenti. Eseguire gate pertinenti, commit, push, deploy e verifica remota. Functions, Rules, indici, migrazioni, purge e dati reali invariati.

**Condivisione Account, decisione Diego del 09/10/2026:** nei dettagli Account privato e aziendale mantenere soltanto una sezione `Condivisione` di sola lettura con il nome delle persone; non mostrare email o stato e non consentire modifica della tipologia, aggiunta, revoca o configurazione canali. Tutta la gestione resta nell’unico modulo Crea/Modifica Account. Versione candidata 1.2.142; commit, push e deploy Hosting autorizzati dopo gate pertinenti verdi. Nessuna modifica o attivazione implicita di purge M7, runtime candidato M8, Rules, migrazioni o dati reali; audit indipendente, privacy legale e prove su dispositivi restano gate esterni M10.

09/10/2026 — Diego autorizza la chiusura del pacchetto locale M7/M8/M10, il commit, il push e il deploy coordinato seguito da controllo visivo. Perimetro di rilascio applicabile alle modifiche effettivamente distribuibili: Hosting dell'app principale alla versione corrente 1.2.141 e sola callable `recoverMfaWithCode`; i modelli M7/M8 restano evidenze/laboratori locali finché non esistono scheduler, adapter e gate produttivi approvati. Purge distruttivo, Rules, indici, migrazioni e dati reali restano invariati. Audit indipendente, parere legale/privacy e prove fisiche non vengono dichiarati completati senza evidenza.

09/10/2026 — Diego autorizza il rilascio delle modifiche Account locali richieste finora. Perimetro: incremento a 1.2.140, commit, push e pubblicazione del solo Hosting dell'app principale; Functions, Rules, indici, migrazioni e dati restano invariati. Prima della pubblicazione va ripetuto il gate pertinente e il risultato remoto va verificato.

09/10/2026 — Diego autorizza l'applicazione del riepilogo delle correzioni alla condivisione: escludere il proprietario dalla lista destinatari, rimuovere l'iniziale ridondante dalla Gestione accessi, distanziare stato e cestino e rendere Accetta/Rifiuta coerenti con lo stile dell'app. Perimetro locale sui flussi privato e aziendale; nessun deploy implicito.

09/10/2026 — Diego richiede che la lista destinatari nella conversione Account/Memorandum condiviso non resti sempre aperta, ma diventi un menu a tendina con selezione multipla degli utenti. Perimetro locale UI condivisa dei dettagli privato e aziendale; nessun deploy implicito.

09/10/2026 — durante la prosecuzione M7/M8/M10 Diego segnala che, convertendo un Memorandum in Memorandum condiviso, l'invito e la notifica arrivano ma il dettaglio del proprietario continua a selezionare Memorandum. Autorizzata la verifica e correzione locale del flusso Account; nessun deploy implicito.

09/10/2026 — Diego richiede di riattivare il controllo di prosecuzione ogni due minuti e di applicare i residui di M7, M8 e M10. Attivata l'automazione sulla sola cartella originale `App-Codici-Password`; la vecchia app prova è esclusa. Perimetro autorizzato: sviluppo e prove locali incrementali sul ramo `codex/complete-m7-m8-m10`, aggiornamento dei 31 documenti canonici con evidenze verificabili. Restano esclusi senza autorizzazione distinta: deploy, merge, modifiche o cancellazioni di dati reali, riattivazione del purge distruttivo privo di prova sicura, recuperi MFA reali e attribuzione artificiale di audit indipendente, parere legale/privacy o collaudi fisici. I gate esterni vanno mantenuti aperti e separati dai residui tecnici.

08/10/2026 — Diego autorizza la pubblicazione delle card collegate al tema e delle tre nuove palette confrontabili Petrolio, Lavanda e Rosa polvere, mantenendo Blu, Verde, Rosso e Sabbia. Perimetro: incremento a 1.2.136, commit, push e deploy Hosting; Functions, Rules, indici e dati restano invariati.

08/10/2026 — Diego autorizza la pubblicazione della correzione dell’avviso globale per le modifiche offline degli Account privati. Il popup deve identificare l’Account interessato e permettere di aprirlo direttamente. Perimetro: incremento a 1.2.135, commit, push e deploy Hosting; Functions, Rules, indici e dati restano invariati.

08/10/2026 — Diego autorizza la pubblicazione delle quattro palette colore sull’app principale. Perimetro: incremento a 1.2.134, commit, push e deploy Hosting; Functions, Rules, indici e dati restano invariati.

08/10/2026 — Diego autorizza l’implementazione locale del selettore colore dell’app con quattro palette complete: Blu, Verde, Rosso e Sabbia. Ogni palette deve avere tonalità coordinate nelle modalità chiara e scura e sostituire i colori d’identità senza confondere errori, avvertimenti e conferme. Perimetro client/UI e test; nessun commit, push o deploy implicito.

08/10/2026 — Diego autorizza la pubblicazione della correzione M6 relativa alle modifiche Account offline. Perimetro: Hosting/app principale, versione 1.2.133; nessuna modifica o distribuzione di Functions, Rules, indici o dati. Il controllo deve restare event-driven, il conflitto di un altro Account non deve bloccare il form corrente e “Mantieni server” deve eliminare tutte le operazioni pendenti dello stesso record prima di confermare.

06/10/2026 — Diego conferma: scadenza esistente mantiene impostazioni attuali, non quelle vecchie del backup; scadenza cancellata recuperata visibile solo al proprietario. Supera la domanda pendente sotto. Nessuna riattivazione di destinatari/permessi dal backup.

06/10/2026 — nel raccordo M8 scadenze richiesta scelta indispensabile: mantenere destinatari/permessi attuali e recuperare privatamente le scadenze assenti, senza riattivare destinatari dal backup. Risposta non presunta. Sospeso solo collegamento restore scadenze, preparazione tecnica indipendente consentita; nessuna nuova campagna di ricerca difetti.

06/10/2026 — Diego conferma punto1: ripristino mantiene impostazioni di sicurezza attuali ed esclude quelle del backup con avviso esplicito. Autorizza poi punto2: modifiche e test esclusivamente locali di firestore.rules per impedire creazione Account sotto Azienda inesistente. Deroga circoscritta al precedente divieto; nessun deploy, storage.rules/manifest invariati, purge interlock attivo. Decisioni ricevute, non ancora chiusura delle implementazioni M8/3B.

06/10/2026 — estensione M8 al backup completo: chiesta scelta esplicita su mantenimento delle impostazioni di sicurezza attuali ed esclusione segnalata delle vecchie impostazioni del backup, oppure valutazione distinta del recupero su Vault nuovo. Nessuna risposta presunta; sospesa soltanto integrazione di questi ambiti. Non ampliare la whitelist del reader per aggirare il problema. Altri lavori locali restano autorizzati.

06/10/2026 — emersa prova concreta del limite 3B nelle Rules correnti: creazione Account sotto Azienda assente consentita. Chiesta a Diego autorizzazione distinta per eventuale modifica/test locali di firestore.rules; finché non risponde resta il divieto vigente. Non presumere consenso, non attivare cancellazione Azienda; proseguire lavori indipendenti. Evidenza di caratterizzazione in COLLAUDI, non correzione o chiusura.

05/10/2026 — Diego richiede prosecuzione autonoma fino alla chiusura verificata dei quattro blocchi e controllo ogni cinque minuti. Aggiornata e riattivata l'automazione esistente della chat: riprendere solo se fermo, non duplicare lavoro in corso, niente Harness/subagenti o nuove deroghe. I checkpoint non sono arresti; collaudo finale insieme e rilascio escluso. Inventario purge esteso ai documenti allegati con versioni esatte e path Storage verificati, ma nessuna cancellazione o completezza di Storage/grant/discendenti sconosciuti attestata. Proseguire dai residui, senza ripetere le prove dell'inventario.

05/10/2026 — inventario riferimenti purge letto ora da query transazionali limitate nel demo e collegato alla preparazione della fence, non a claim/delete. Include individuazione riferimenti nei profili privato/aziende, senza applicare cleanup. Non ripetere il solo inventario come integrazione globale: restano grant, cleanup effettivo, discendenti, Storage e stop/ripresa. Corretto inoltre restore allegato senza Account padre; verificare sempre padre nello stesso commit. Proseguono i quattro blocchi, nessuna riattivazione interlock o promozione; dettagli delle prove in COLLAUDI.

05/10/2026 — Diego ribadisce la richiesta di chiudere, non fermarsi ai checkpoint. Eseguiti in seguito overwrite selettivo M8 e raccordo embedded widget/vecchi-nuovi padri con prove HTTP/SDK. Proseguire residui effettivi, non chiedere altro procedi né trattare questi due incrementi come completamento. Sicurezza selettiva MFA, KDF, copertura purge/Storage, scope condivisi e verifica browser restano da risolvere o documentare come impedimenti reali, non da marcare completati.

05/10/2026 — ciclo bancario canonico create/delete implementato e verificato localmente, inclusi SDK concorrenza e HTTP; non ripartire dall'assenza dei comandi. Restano browser, dati legacy senza array/identità canonici e gli altri residui tecnici dei quattro blocchi. I comandi esistono nel bridge candidato, non nella build finale5001 come endpoint disponibile. Continuare senza reseed globale, conversioni implicite o riattivazione purge.

05/10/2026 — negativi staging/parzialità completati nel laboratorio (restore89/89); non ripetere questi casi come nuova integrazione. Proseguire sui residui dei quattro blocchi, mantenendo distinta la cancellazione dei metadati dai cleanup Storage e la modifica bancaria esistente da create/delete. Nessuna chiusura globale o riattivazione dell'interlock.

05/10/2026 — caso misto M8 «solo mancanti» implementato e verificato, non più da trattare come assenza totale di selezione. Restano overwrite esplicito, scope/riferimenti indiretti e altri residui tecnici dei quattro blocchi. Proseguire senza nuove conferme per attività autorizzate; nessun collaudo finale dichiarato, niente riattivazione purge/produzione o reseed del banco originario.

05/10/2026 — verifica composta M8 e fence documenti allegati conclusa nel perimetro demo; non ripetere questa prova come integrazione globale. Restano selezione/collisioni e scope indiretti, browser, purge completo e sicurezza/pulizia Storage. Build finale5001 non espone M8 bridge; non confondere artefatto verificato con servizio in esecuzione. Prosecuzione autonoma autorizzata, collaudo finale con Diego, divieti invariati.

05/10/2026 — seguito: sorgente/vista staging e comando cleanup piani scaduti collegati e provati; sei difetti di bozze editor riprodotti/corretti. Proseguire residui effettivi (browser, scope M8 ancora esclusi/collisioni, pulizia operativa, purge completo e sicurezza), senza ripetere i checkpoint come nuova chiusura. Nessun nuovo procedi richiesto; collaudo finale con Diego, nessuna promozione/rilascio o riattivazione interlock.

05/10/2026 — ingresso M8 e recupero create incerto implementati; staging server collegato e verificato con Storage locale. Non ripetere questi checkpoint come chiusura: proseguire client/UI allegati, cleanup e residui dei quattro blocchi. Banco5001 resta senza queste API; build non prova caricamento browser. Nessun nuovo procedi necessario, niente promozione app finale o riattivazione purge; mantenere distinte prove emulatore e GCS/dispositivi reali.

05/10/2026 — seguito: writer/editor conti e carte canonici aggiunto solo al bridge; non ripetere contesa bancaria come copertura globale. Raccordo browser, ulteriori comandi bancari/shared, ingresso M8, staging/cleanup, copertura purge e sicurezza/Storage restano lavori autorizzati. Correzione bozza Account standard inclusa nelle build successive. Non chiedere nuove conferme per queste attività; app finale e divieti invariati.

05/10/2026 — checkpoint intermedio unlink/M8 registrato in COLLAUDI. Non reiterare unlink o ricostruzione come chiusura globale: proseguire ingresso/creazione piano e prova UI sul bridge isolato, staging e gestione cleanup, insieme ai residui della matrice STATO. Banco5001 non implementa manageRestoreResume; vietato rappresentare il messaggio di indisponibilità come prova di ripristino. Nessun nuovo procedi richiesto, nessuna riattivazione purge o rilascio.

05/10/2026 — raccordo restore Account/fence collegato al bridge e provato SDK/HTTP. Continuare sui residui della matrice corrente in STATO: non reiterare contesa Account come chiusura globale del purge, non abilitare scope restore non coperti. L'interlock distruttivo resta attivo e l'app finale non viene promossa. Nessun altro procedi richiesto per sviluppo e verifiche locali già autorizzati.

05/10/2026 — checkpoint intermedio: shared update e widget bancari avanzati; non ripetere create/update/delete bancari come nuova copertura. Proseguire prova Alfa quando il banco è disponibile senza reseed implicito, verifica SDK sweep M8 e raccordi residui. Banco4188/emulatori attualmente spenti; proseguono verifiche indipendenti. Bozze editor ora copiate prima delle attese, da includere nella prossima build. Nessuna nuova decisione approvata, nessun completamento globale o riattivazione purge.

05/10/2026 — checkpoint intermedio M8: anti-rinnovo, cleanup puntuale metadati, riconciliazione staged e ripresa sequenziale verificati nel laboratorio. Proseguire confine autenticato/UI e pulizia pianificata, poi restanti blocchi autorizzati; nessun nuovo procedi necessario. Non esporre il commit interno privo di contesto piano come API di ripresa. Interlock, Rules, manifest e divieti di rilascio invariati.

05/10/2026 — Diego incarica di chiudere i quattro blocchi tecnici (recupero backup, purge sicuro, parità candidata, sicurezza/pulizia); il collaudo finale sarà svolto insieme. Questa autorizzazione non chiude i blocchi né abilita produzione/deploy/Rules. Continuare senza richieste ripetitive di procedi, registrando accettazione solo con prove pertinenti. Primo riesame ripresa: eliminare il piano scaduto non deve consentire a save di ricreare la medesima vecchia operazione con nuova scadenza; progettare protezione prima della pulizia fisica, senza estendere arbitrariamente retention o salvare contenuti.

05/10/2026 — completata riconciliazione read-only del piano con ricevute backend non-staged. Proseguire raccordo staged senza confondere i due domini e senza trasformare assenza ricevuta in permesso di scrittura; poi API/UI e pulizia fisica metadati scaduti. Suite ampliata4/4; nessuna chiusura globale.

05/10/2026 — M8-RP-01 manifest e persistenza demo verificati4/4. Prossimo raccordo: identità staging/ricevute, API autenticata e UI che richiede nuovamente il backup, poi pulizia fisica dei soli piani scaduti senza alterare ricevute o dati recuperati. Scadenza già rifiutata non significa retention completata. Nessuna chiusura globale; restano perimetro locale e divieti.

05/10/2026 — attuata prima parte delle decisioni M8: precisione timestamp rifiutata senza arrotondamento, verificata unit/SDK; resta prova browser del messaggio. Prossimo lavoro M8-RP-01: piano minimo server30 giorni e ripresa con nuova anteprima alla scadenza, senza contenuti/chiavi né estensione della retention delle ricevute/upload. Non riproporre decisioni già approvate o dichiarare chiuso M8 complessivo.

05/10/2026 — Diego conferma M8-RP-01/M8-TS-01 (vedi DECISIONI e BACKUP). Rimossa l'attesa delle due scelte; proseguire implementazione/prove locali del piano minimo e del rifiuto della precisione non rappresentabile, senza nuova richiesta di procedi. Non dichiarare implementato quanto soltanto deciso; restano interlock e divieti produzione/Rules/manifest/rilascio.

05/10/2026 — richiesta di proseguire fino alla chiusura dei lavori MD: regressioni ampliate e confini editor verificati, bundle candidato ora include numeri/bankId. Non ripetere suite verdi come avanzamento né chiudere documenti permanenti artificialmente. Prossimo sviluppo: parità comandi UI ancora mancanti e raccordo stop/ripresa; restano MFA-CONSUME, KDF-LEGACY, cleanup/Storage e prove reali dell'indice AUDIT. Quesiti M8-RP-01 (durata piano minimo) e M8-TS-01 (precisione non rappresentabile) presentati in chat, nessuna scelta applicata. Solo relativa persistenza/semantica sospesa; lavori indipendenti autorizzati proseguibili. Purge interlock e divieti invariati.

05/10/2026 — negativi editor numerici/retry coperti, correzione soltanto sorgente (non ancora bundle servito). Nel prossimo allineamento della candidata includere questa validazione; proseguire percorsi UI residui senza ripetere seed o dichiarare chiusura complessiva. Interlock purge invariato.

05/10/2026 — prova positiva browser update embedded generico conclusa (salvataggio, rilettura, lock bozza e nuovo sblocco). Non ripetere fixture o seed globale. Restano estensione/verifica dei comandi UI create/delete/shared/banking e raccordo stop/ripresa della barriera; mantenere distinzione Functions5001/bridge e interlock purge. Nessuna chiusura globale MD o autorizzazione al rilascio.

05/10/2026 — pagina aggiornata su richiesta, build realFunctions:true/persistent:false mantenuta. Prossimo passo fixture sintetica revisionata separata per prova positiva editor su Functions5001; preservare widget legacy senza revision e non dedurre protezione fence dal banco realFunctions. Non rieseguire seed globale né cambiare Rules. Nuovo pulsante e rifiuto legacy già osservati nel browser; proseguire salvataggio, rilettura e lock della bozza.

05/10/2026 — editor update embedded generici implementato nel sorgente candidata, test16/16. Prossimo passo verifica build isolata senza sovrascrivere bundle attivo e collaudo browser su banco controllato senza seed/Rules; poi estensione ai comandi UI restanti. Non confondere update generico con copertura create/delete/shared/banking. Continuare senza conferme ripetitive nel perimetro autorizzato, interlock e divieti invariati.

05/10/2026 — Diego richiede prosecuzione delle prove automatizzabili e dei residui MD senza conferme ripetitive, intervento solo per prove reali o decisioni indispensabili. Raccordo sessione/cifratura/HTTP widget verificato, non più da trattare come solo cifratore stub. Prossimo lavoro editor candidato con lettura revisionata e cancellazione bozze al lock, preservando metadati/campi non modificati; poi UI effettiva. Non dichiarare chiusura globale sulla base del conteggio test, né chiedere un altro procedi per attività già autorizzate. Restano interlock, 31 MD e divieti vigenti.

05/10/2026 — confine scrittura widget candidato preparato e verificato5/5; prossimo passo raccordarlo al cifratore della sessione corrente e al trasporto, poi editor/UI con pulizia delle bozze al lock. Non importare security-manager/client globali legacy nella candidata; niente fallback in chiaro. Piano retry opaco resta locale, risposta tardiva non implica rollback. Condivisioni, stop/ripresa e copertura globale ancora separati; invariati interlock e divieti.

05/10/2026 — regressione estesa conclusa, esiti in COLLAUDI. Rettifica del passo browser: candidata widget attualmente di sola consultazione, non avviare seed/riavvio presumendo che il reload abiliti editor assenti. Prossimo lavoro: confrontare contratti/editor esistenti e definire raccordo di scrittura nella candidata preservando sessione, cifratura, revisioni e ricevute prima delle prove UI. Non introdurre salvataggi in chiaro o aggirare barriera per ottenere verde. Stop/ripresa, Storage e copertura globale separati; interlock e divieti invariati.

05/10/2026 — trasporto HTTP del bridge corrente verificato con server temporaneo e utenti sintetici, senza riavvio del banco esistente. Prossimo passo allineamento controllato del servizio/browser4188 senza rieseguire seed o sostituire Rules, quindi prove UI; test HTTP separato non attesta pagina aggiornata. Stop/ripresa e copertura globale rimangono aperti, purge sospeso e nessun rilascio.

05/10/2026 — raccordo sorgente callable/bridge completato tramite factory condivisa reference-callables, senza VM nel runtime. Prossimo passo collaudo del trasporto demo con token sintetici, owner/origine/allowlist e risposte, verificando caricamento effettivo prima di attribuire prove alla UI; non interrompere indiscriminatamente emulatori o sessioni esistenti. Poi stop/ripresa e copertura residua. Interlock purge e divieti Rules/manifest/produzione/deploy invariati.

05/10/2026 — conclusa contesa dei cinque comandi widget/link privati/aziendali con claim nel raccordo isolato. Prossimo passo individuare il raccordo dei callable al servizio candidata senza estrazione VM nel runtime né duplicazione logica, preservando auth/owner/receipt; poi verifiche trasporto e stop/ripresa. Non riabilitare purge o dichiarare copertura UI dalle prove SDK; invariati divieti produzione/Rules/manifest/rilascio.

05/10/2026 — completati test ordinati update/delete widget e unlink nel raccordo isolato (venti scenari SDK). Prossimo passo contesa di questi writer con claim sul medesimo stato, poi raccordo al servizio candidata e stop/ripresa; non ripetere i casi ordinati come nuova copertura concorrente. Nessuna riattivazione purge, modifica Rules/manifest o distribuzione.

05/10/2026 — primo raccordo isolato callable completato per create widget/link condiviso privati e aziendali, SDK1/1. Prossimo passo coprire update/delete widget e unlink con lo stesso adattatore, poi contesa e collegamento al servizio candidata senza duplicare handler. Non confondere estrazione VM con endpoint HTTP o build UI caricata. Mantenere interlock purge, 31 MD e divieti Rules/manifest/produzione/rilascio.

04/10/2026 — completata contesa link/claim nel laboratorio. Prossimo passo raccordo isolato dei callable manageAccountWidget/manageSharedVaultData (backend separato dalla mappa bridge attuale), mantenendo auth/owner/receipt e il blocco purge. Non duplicare logica dei callable nel laboratorio né riabilitare cancellazione per provarli; nessuna modifica produzione/Rules/manifest.

04/10/2026 — completate prove SDK link precedente/nuovo, entrambe le sorgenti, suite3/3. Prossimo lavoro distinto: contesa link/claim e raccordo widget/condivisioni alla candidata; non ripetere test ordinati come nuova copertura. Restano interlock e divieti produzione/Rules/manifest.

04/10/2026 — conclusa verifica SDK standard/contesa; raccordato hook ai vecchi/nuovi Account nel writer profilo. Prossimo passo prove SDK collegamenti con stato condiviso, poi widget/condivisioni e stop/ripresa; non considerare fixture link come prova emulatore. Nessuna riattivazione purge o ricarica del servizio corrente attestata.

04/10/2026 — avviata integrazione candidata autorizzata: hook note/standard collegato al bridge locale, primo SDK note verificato. Prossimi passi SDK standard e contesa writer/claim, poi raccordo stop/ripresa e writer collegamenti; nuova chiave scope SHA256(Account path) va usata dal futuro coordinatore della candidata, non confusa con gli scope sintetici precedenti. Non riabilitare purge né attestare caricamento UI senza reload/verifica del servizio.

04/10/2026 — autorizzazione esplicita al blocco temporaneo recepita e implementata nel backend locale. Mantenere interlock attivo fino a integrazione e verifica del protocollo completo; non riabilitare il vecchio algoritmo perché i test storici passano. Prosegue lavoro in laboratorio, niente deploy/Rules/manifest. Decisione in DECISIONI, prove in COLLAUDI.

04/10/2026 — richiesta prove completata sul gruppo purge: errore commit, doppia ripresa e modifica concorrente verificati, regressione 73/73. Non reiterare queste prove come nuovo sviluppo; prossimo lavoro distinto è copertura dei writer/riferimenti applicativi e contratto ciclo successivo, senza confondere laboratorio con integrazione principale o chiusura PURGE-CAS.

04/10/2026 — raccordo di ripresa limitata implementato nel lab: create riferimento su documento unstarted/intatto, nuova verifica in transazione, nessuna release globale. Prossimo passo verificare errore di commit e contesa modifica-bersaglio/ripresa, prima di estendere ad altri writer; il duplicato è rifiutato e non dichiarato replay. Copertura app/Storage e ciclo purge successivo restano separati.

04/10/2026 — negativi riconciliazione verificati e conflitto applied/versione originale corretto. Prossimo lavoro: raccordo transazionale di ripresa, con nuova lettura delle prove e conservazione storico; non utilizzare il rapporto precedente come autorizzazione. Nessuna release introdotta in questo checkpoint, restano perimetro laboratorio e divieti vigenti.

04/10/2026 — ispezione post-stop coerente implementata e provata (fixture 1/1, SDK 5/5), senza mutazioni/release. Prossimo passo riesaminare i negativi ricevuta/stato e definire il raccordo transazionale dalla verifica alla ripresa conservando storia: il rapporto read-only non è token di autorizzazione e può diventare obsoleto. Nessun permesso di sblocco da assenza o timeout.

04/10/2026 — controllo nuova preparazione/riferimenti sintetici implementato e verificato SDK 5/5. Prossimo passo riconciliazione post-stop: distinguere esiti certi, pending/unknown e bersagli sopravvissuti senza azzerare storia né dedurre permesso di scrittura dalla sola assenza. Copertura applicativa dei riferimenti resta separata; invariati perimetro lab e divieti.

04/10/2026 — richiesta «tutte le prove» eseguita sul gruppo purge: 70/70 tecnici senza skip, con limiti e correzione fixture registrati in COLLAUDI. Rimane il prossimo lavoro di nuova preparazione/riferimenti e riconciliazione post-stop già indicato sotto; il verde delle caratterizzazioni non autorizza chiusura difetti o rilascio.

04/10/2026 — pre-claim sintetico concluso con suite SDK 4/4; non ripetere il raccordo già verificato. Prossimo passo verificare il contratto di nuova preparazione rispetto ai riferimenti persistiti e raccordare la ripresa post-stop alla riconciliazione degli esiti, senza cancellare storia o introdurre sblocco automatico. Restano laboratorio, 31 MD e nessuna modifica app principale/Rules/manifest/rilascio.

04/10/2026 — completato il raccordo post-claim richiesta riferimento→stop nel laboratorio, verificato SDK 3/3. Prossimo passo completare il percorso pre-claim con salvataggio atomico e invalidazione, poi raccordare la ripresa alla riconciliazione senza inventare release automatica. Il gate corrente restituisce saved:false e non conserva una coda. Restano perimetro laboratorio, 31 MD e divieti runtime principale/Rules/manifest/rilascio.

04/10/2026 — seguito autorizzato writer: helper collegamento Azienda e transazioni widget/link riesaminati; caratterizzazione dei riferimenti tardivi registrata. Correzione parametri immutabili nell'executor multipasso lab verificata con fixture e SDK. Prossimo passo comporre nel laboratorio il writer di riferimenti con lo stesso documento di coordinamento del purge e provare l'interleaving completo; non sostituire il protocollo con una rilettura finale dopo la delete. Restano perimetro candidato, 31 MD, decisioni M8 separate e nessuna integrazione principale/rilascio implicita.

04/10/2026 — seguito autorizzato: app locale già attiva identificata e percorsi base di sessione provati via UI senza riavviare emulatori; matrice writer/purge in AUDIT. Prossimo passo seguire helper/editor e riferimenti indiretti dei percorsi censiti, poi preparare le prove di conflitto nella candidata, distinguendo i writer syncRecords da Account. Prima di attribuire nuove prove UI alle ultime patch verificare l'allineamento della build servita. Restano vigenti perimetro laboratorio, decisioni M8 da precisare, 31 MD e divieti Git/rilascio/Rules base/manifest.

04/10/2026 — Diego autorizza la riconciliazione dei residui e, dove necessarie, prove sull'app di prova. Primo raccordo registrato in AUDIT, RICONCILIAZIONE-04-10: rimosse dalle pendenze correnti le decisioni già approvate e i 13 export già presenti. Verifiche puntuali in COLLAUDI; prossimo passo copertura writer/bersagli purge e identificazione del banco browser attivo prima di nuove prove integrate. Preparare alternative per i soli quesiti M8-RP-01/M8-TS-01 senza presumere risposte. Restano 31 MD, dati sintetici, app principale fuori da questa fase, nessun commit/merge/push/deploy o modifica Rules base/manifest. Questo incarico prosegue il programma, non riapre PURGE-SEQUENCE-03 già concluso nel suo perimetro.

04/10/2026 — PURGE-SEQUENCE-02 resta accettato solo nel perimetro di modello puro/laboratorio (9/9 Node 22). In PURGE-SEQUENCE-03 Diego ha confermato il riuso dello slot singolo `stop.effect` soltanto dopo aver registrato atomicamente l'esito `applied` nello storico `sequence.outcomes`; ogni esito precedente resta conservato, `pending`/`unknown` impediscono il riuso e `not-applied` arresta. Integrati compositore puro e executor Firestore esclusivamente sintetico: test modello 5/5; suite emulator 3/3 sul progetto demo e loopback 127.0.0.1:8080, inclusi due passi atomici nello stesso `labPurgeStates/{scopeId}`, storia persistente, token obsoleto, replay idempotente, ricreazione del bersaglio e stop dopo successo parziale. `npm run test:docs` superato: 31 Markdown ammessi, 607 collegamenti locali e suite governance 11/11. Harness ha restituito risposte troncate anche a richieste brevi; UI mostrava il testo incompleto e 8 s/2.095 token di “Produzione”, senza esporre finish_reason, budget distinti, stream grezzo o errori frontend: causa non determinata, relay non usato per questa implementazione. Nessuna integrazione runtime/app, Rules, Storage, policy di retention/TTL o release; il laboratorio non prova copertura dei writer, completezza del piano, autenticazione o ambiente distribuito.

Le voci PURGE-SEQUENCE successive sono checkpoint storici; in caso di divergenza prevale questo stato corrente e il bundle PURGE-SEQUENCE-03 non resta in attesa della decisione già confermata.

04/10/2026 — sequenza RAM5/5, aggiunti percorso completo e conflitto dopo successo. Prossimo passo contratto validazione snapshot da fonte server/CAS: nessuna hydration permissiva né deduzione esito da sola assenza. Harness sospeso; persistenza runtime e retention non decise.

04/10/2026 — modello multipasso RAM3/3: parziale conservato, stop/unknown bloccano avanzamento, piano/revisione controllati. Prossimo passo riesame modello e percorso completo, poi contratto snapshot persistente/CAS prima del wiring; WeakSet non è coordinamento distribuito. Harness sospeso, runtime invariato.

04/10/2026 — contratto multipasso candidato in INVENTARI: non azzerare effect perdendo storia, legare piano/indice, conservare conteggio parziale e arrestare su stop/conflitto/unknown. Prossimo passo modello puro sintetico, senza I/O o nuove decisioni retention; completezza albero e release restano separate. Harness sospeso.

04/10/2026 — negativi executor1/1 in fixture: host/project errati e ricevute alterate rifiutati prima accesso bersaglio. Prossimo passo contratto multipasso con piano completo e stop fra effetti, senza dedurre retention o copertura writer dal modello singolo. Harness sospeso, runtime invariato.

04/10/2026 — riesame PURGE-DOCUMENT-LAB in AUDIT, token mutabile corretto con regressione rossa poi SDK1/1 verde. Prossimo passo negativi ricevuta alterata/guardie ambiente, poi contratto multipasso; non integrazione runtime o nuova retention. Harness sospeso.

04/10/2026 — delete-prima-stop e risposta persa simulata dopo commit verificati nella suite lab1/1; riepilogo parziale e replay preserva ricreazione. Prossimo passo riesame consolidato receipt/isolamento e limiti prima di ampliare executor; non ripetere scenari già conclusi. Harness sospeso, nessuna integrazione runtime.

04/10/2026 — contesa stop/delete executor lab1/1: osservato stop vincente, documento conservato e ricevuta assente. Prossimo passo riesame receipt/isolamento e risposta persa dopo commit; ramo delete-prima-stop va provato deterministicamente, non dedotto dalla contesa. Harness sospeso, nessuna release/runtime.

04/10/2026 — errore server executor composto verificato1/1 ampliato: target/stato invariati, ricevuta assente. Prossimo passo contesa stop/commit e riesame receipt/isolamento; nessuna modifica runtime o release. Harness sospeso.

04/10/2026 — executor documentale lab1/1: stop/versione rifiutano, delete+stato+ricevuta atomici e replay conserva ricreazione. Prossimo passo contesa stop/commit ed errore server sul servizio composto, riesame isolamento/receipt; nessun wiring users/Storage o release. Harness sospeso.

04/10/2026 — prova SDK delete+esito atomici1/1 ampliata, incluso errore server senza cancellazione/ricevuta parziale. Contratto documentale in INVENTARI: singola transazione, distinto da Storage. Prossimo passo executor lab con barriera/stop e binding esito nello stesso commit; nessun registro runtime o retention nuova. Harness sospeso.

04/10/2026 — binding bersaglio→effetto composto col modello4/4: hash lega scope/operazione/revisione claim/path/versione. Prossimo passo executor solo lab documentale con transizione persistente e conflitto precondizione senza fallback; definire prima riconciliazione tra intent ed esito, niente sblocco da assenza. Harness sospeso; copertura globale writer/Storage aperta.

04/10/2026 — precondizione Firestore provata1/1 su documento sintetico demo: versioni modificata/ricreata conservate, solo versione esatta cancellata. Prossimo passo collegare piano e identità effetto al modello barriera/stop e provare conflitto senza fallback, prima di executor reale. Restano copertura writer/discendenti/riferimenti e Storage; Harness sospeso.

04/10/2026 — piano bersagli lab3/3, perimetro sintetico e versioni senza normalizzazione. Prossimo passo prova precondizioni su documenti demo isolati, includendo ricreazione e conflitto; non attivare delete users o Storage. Piano non scopre discendenti/riferimenti né autentica input. Harness sospeso.

04/10/2026 — verificati contratti SDK locali per lastUpdateTime/ifGenerationMatch; vincoli in INVENTARI. Prossimo passo piano bersagli sintetico con versioni esatte e perimetro, senza fallback distruttivi; poi prova isolata delle precondizioni. Non dedurre esito da 404/assenza, non copiare fallback retention audit. Harness sospeso; runtime invariato.

04/10/2026 — composizione pura barriera/stop3/3, token lega operazione e revisioni claim/stop; nessuna release. Prossimo passo versioni immutabili dei bersagli e contratto riconciliazione degli effetti, senza delete reale o integrazione writer. Esito tardivo richiede rilettura dello stato corrente, non va scartato come inesistente; Harness sospeso.

04/10/2026 — modello puro stop/effetto singolo verificato3/3: pending/unknown resta irrisolto dopo stop, esito applied resta parziale. Prossimo passo composizione con barriera e identità operazione/versioni, prima di qualsiasi I/O distruttivo. Nessun rilascio writer implicito da stopped, timeout o TTL; Harness sospeso e difetto runtime aperto.

04/10/2026 — contratto post-claim in INVENTARI: stop impedisce nuovi passi, pending/unknown non libera writer; esiti parziali riconciliati prima nuova verifica. Prossimo passo modello puro stop/effetto in volo, nessuna delete o timeout di sblocco; poi versioni oggetti/record. Harness sospeso, difetto runtime aperto.

04/10/2026 — contesa modello SDK1/1 con writer vincente. Prossimo passo contratto arresto post-claim ed effetti in volo: non assumere che rifiutare writer soddisfi1A, né che rileggere token annulli I/O già partito. Nessuna integrazione users/Rules; Harness sospeso.

04/10/2026 — prova barriera SDK1/1 ordinata, nessuna delete: writer conserva dato e claim obsoleto rifiutato. Prossimo passo contesa simultanea isolata e progettazione arresto post-confine/effetti parziali; non equiparare barriera modello a copertura tutti i writer. Harness sospeso.

04/10/2026 — purge-fence-model3/3, solo modello pre-distruttivo. Prossimo passo prova transazionale isolata writer→invalidazione→rifiuto claim obsoleto; poi progettare richiesta arresto post-confine/effetti parziali per1A. Non attivare blocco writer come soluzione completa né sblocchi a timeout. Harness sospeso.

04/10/2026 — purge riesaminato in INVENTARI: nuova lettura revision non basta, serve protocollo comune ai writer prima I/O e stato parziale esplicito. Prossimo passo modellare/provare in isolamento invalidazione pre-distruttiva da writer e rifiuto token obsoleto; non integrare users o Rules né dichiarare risolta KNOWN LIMIT. Harness sospeso.

04/10/2026 — fonti27/09 riesaminate:2A conferma resume,3A non autorizza retention del piano. Raccolto M8-RP-01, sospesa solo nuova persistenza in attesa contratto/durata; non reiterare N1-N4 già risolte. Prossimo lavoro indipendente: coordinamento purge prima del passo distruttivo, secondo1A; leggere candidato e prova di race già nota senza considerarla risolta. Harness sospeso.

04/10/2026 — bindOriginalRestorePlan e riepilogo3/3; prossimo passo definire recupero identità/piano senza inventare retention, cercando prima decisioni già esistenti. Completezza strutturale non attesta piano originale; persistenza non implementata. Proseguibili verifiche indipendenti purge. Harness sospeso.

04/10/2026 — restore-resume-summary2/2, solo classificazione interna di binding/ricevute forniti; non prova completezza del piano o provenienza server. Prossimo passo contratto piano originale completo e recupero identità, mantenendo separata conservazione ancora non decisa. Harness sospeso, nessuna persistenza nuova.

04/10/2026 — riesame resume in INVENTARI: binding include versioni originali, nuova preview non è replay; sette giorni non estesi a registri/ricevute. Prossimo passo indipendente riconciliazione pura di piano originale/esiti attestati, poi contratto persistenza prima del wiring. Nessun nuovo registro o retention scelti; Harness sospeso.

04/10/2026 — consolidamento commit in AUDIT e provenienza timestamp in M8-TS-01; nessuna scelta di conservazione applicata. Prossimo passo riprendere contratto resume persistente e coordinamento purge già autorizzati, leggendo decisioni vigenti prima di nuove modifiche. Non attivare candidato su users; Harness sospeso.

04/10/2026 — commit8/8 con limiti800KiB/7MiB in fixture; M8-TS-01 raccolto, nessuna decisione implicita. Prossimo passo verificare provenienza timestamp nell'export e consolidare candidato; poi riprendere contratti resume/purge autorizzati senza integrazione prematura. Harness sospeso.

04/10/2026 — tipizzati SDK caratterizzati1/1 dopo prima prova rossa: perdita sub-microsecondo esplicita in COLLAUDI, non correggere contratto conservazione implicitamente. Prossimo passo indipendente limiti byte; prima di decidere rifiuto/normalizzazione timestamp cercare decisioni esistenti e, se mancanti, raccogliere quesito. Harness sospeso.

04/10/2026 — commit lab7/7 con tipizzati e400/401 record sintetici. Prossimo passo serializzazione tipizzati SDK e verifica limiti byte prima del consolidamento circoscritto; non dichiarare grande transazione Firestore provata. Harness sospeso, integrazione app non avviata.

04/10/2026 — errore commit SDK emulato verificato: ALREADY_EXISTS indotto, nessun record/ricevuta parziale, suite1/1. Prossimo passo record tipizzati e limiti chunk, poi consolidare accettazione circoscritta; non confondere precondizione fallita con esito rete ignoto. Harness sospeso.

04/10/2026 — riesame commit lab in AUDIT, array stage sparso corretto8/8. Prossimo passo prova errore server atomico nel laboratorio e record tipizzati/limiti, preservando separazione app e ricevuta server-owned. ProjectId demo non basta a certificare trasporto emulato; test restano vincolati a host locale. Harness sospeso.

04/10/2026 — overwrite/collisioni SDK verificati1/1; prossimo passo riesame consolidato candidato commit (limiti input, autorità, ricevuta, atomicità errori), poi copertura residua prima di integrazione. Replay vecchio non annulla overwrite successivo. Harness sospeso; nessun rilascio.

04/10/2026 — commit lab5/5, matrice sintetica ampliata senza correzioni servizio. Prossimo passo overwrite/collisioni su Firestore e riesame del candidato (limiti input, autorità, ricevuta, errori atomici); errore accodamento nella fixture non equivale a rollback SDK. Harness sospeso.

04/10/2026 — commit/stage Firestore integrati nella suite1/1: concorrenza identica, stale-preview e replay dopo pubblicazione corrotta superati. Prossimo passo matrice overwrite/collisioni/errore prima commit e riesame candidato; non dichiarare copertura purge o ambiente distribuito. Harness sospeso.

04/10/2026 — restore-chunk-lab candidato2/2, scritture isolate e ricevuta collegata. Prossimo passo prove versioni/collisioni/rollback e integrazione Firestore+stage effettivo nel laboratorio; non accettare fixture come prova atomicità SDK. rewriteHash lega comando riscritto pre-preservazione autorità, non stato finale. Nessun endpoint autenticato o integrazione app; Harness sospeso.

04/10/2026 — verifyStagedChunkReceipt verificato nella suite3/3; prossimo passo invariato: servizio commit lab con validazione ingresso, mapping/CAS/autorità, digest riscrittura e persistenza atomica. Ricevuta deve provenire da namespace server, non input client; helper da solo non attesta origine. Harness sospeso.

04/10/2026 — restore-chunk-binding candidato2/2, dominio dedicato e ID restore/chunk separati. Prossimo passo collegare comando validato, mapping transazionale, CAS/autorità e ricevuta nel solo namespace lab; includere digest riscrittura server e replay senza rilettura stage. Non usare helper binding come validatore/autorizzazione. Harness sospeso.

04/10/2026 — concorrenza sul record lab con mapping condiviso verificata1/1, osservato retry SDK (3 callback/2 commit). Prossimo passo candidato commit/ricevuta nel solo laboratorio secondo contratto INVENTARI; mutazione concorrente descriptor e purge restano limiti distinti. Harness sospeso, nessuna integrazione app.

04/10/2026 — prova SDK Firestore del mapping condiviso superata1/1 (successo e pubblicazione corrotta senza scrittura). Non copre ancora conflitto concorrente/retry del mapping: prossimo passo questa verifica prima del commit lab con ricevuta. Solo namespace sintetici; Harness sospeso, app invariata.

04/10/2026 — mapping fattorizzato in resolveMappingInTransaction per condividere la transazione del chiamante; suite laboratorio19/19, conflitto descriptor impedisce scrittura candidata nella fixture. Prossimo passo prova Firestore emulata del read-set condiviso prima del commit lab. Fixture senza retry, nessuna garanzia distribuita/purge o integrazione app; Harness resta sospeso.

04/10/2026 — contratto commit candidato precisato in INVENTARI: separare ID operazione restore/chunk, binding completo e rivalidazione stage nello stesso read-set; replay attestato indipendente dai descriptor successivamente mancanti. Non implementato, non autorizza cleanup/purge o scritture users. Prossimo passo fattorizzare validazione mapping per transazione chiamante e provarne conflitti prima del commit lab. Harness sospeso.

04/10/2026 — conflitto due stage stessa sorgente verificato18/18, nessuna selezione implicita. Riesame commit/replay in INVENTARI: prossimo passo contratto transazionale mapping+binding ricevuta nel solo laboratorio, preservando replay attestato e senza dipendere da snapshot esterno. Nessuna modifica handler app; Harness sospeso.

04/10/2026 — resolveMapping candidato e prova rewrite→read stage17/17; prossimo passo conflitti stessa sorgente con stage distinti e progettazione rivalidazione dentro commit chunk, senza usare snapshot esterno come autorizzazione atomica. App invariata; Harness sospeso.

04/10/2026 — server same-origin ispezionato: startup contiene seed/Rules candidate, nessun riavvio effettuato. Ripresa indipendente: mapping attestato e prova rewrite→lettore stage, come precisato in INVENTARI; path-only possibile solo con risoluzione server e tabella verificata. Non modificare restoreBackupChunk/app finché pubblicazione atomica/resume/purge non sono definiti. Harness sospeso.

04/10/2026 — Auth emulato download verificato 1/1, App Check resta sintetico; primo teardown corretto e processo fallito interrotto. Prossimo passo riesame integrazione same-origin laboratorio senza alterare server attivo alla cieca, poi raccordo M8 complessivo. Non ripetere Auth come interamente simulato né dichiarare App Check reale. Harness sospeso.

04/10/2026 — topologia laboratorio ispezionata, dettagli INVENTARI: App Check è sintetico, non esiste evidenza di attestazione reale; download non montato sul server browser4188. Prossimo passo test indipendente Auth emulato con verifyIdToken Admin e App Check sintetico esplicitamente distinto, previa verifica endpoint locale disponibile. Nessun riavvio/configurazione/CORS modificati; Harness sospeso.

04/10/2026 — bundle lettori/download/export consolidato 75/75 e AUDIT, solo candidato. Prossimo passo verificare possibilità di collaudo Auth/App Check emulato e topologia laboratorio same-origin senza cambiare permessi/CORS o produzione; non ripetere helper come mancanti. Integrazione M8 chunk/resume/purge resta aperta. Harness sospeso, nessun invio.

04/10/2026 — AbortSignal client verificato 6/6 su read HTTP bloccata dopo byte parziale. Prossimo passo consolidare riesame bundle e collegamento signal della vista in prova; nessuna attivazione app, Firebase e same-origin browser restano gate aperti. Harness sospeso, nessun invio.

04/10/2026 — client ampliato 5/5 e catena HTTP reale in fixture 16/16. Prossimo passo riesame cancellazione immediata/AbortSignal e consolidamento bundle prima di qualsiasi integrazione app; controllo isActive dopo await non interrompe read che non termina. Harness sospeso, nessun invio, nessuna modifica CORS/produzione.

04/10/2026 — client download candidato applicato, prime 3/3 sintetiche. Prossimo passo riesame cleanup/revoca durante read pendente e risposta troncata, poi HTTP client→handler→stage; non attivare nel browser prima di origin/trasporto effettivi. Harness sospeso, nessun invio.

04/10/2026 — disconnessione HTTP locale durante read verificata, suite download 6/6; nessuna correzione runtime necessaria. Riprendere contratto/adapter client streaming con credenziali esplicite e origin vincolata, senza CORS implicito o attivazione app. Harness sospeso, nessun invio.

04/10/2026 — matrice download input/cleanup ampliata 5/5, dettaglio COLLAUDI. Prossimo passo adapter client candidato con limite streaming, metadati e revoca; prima verificare contratto fetch senza CORS o autenticazione implicita. Disconnessione TCP reale e Firebase effettivo restano limiti. Harness sospeso, nessun invio o attivazione.

04/10/2026 — integrazione HTTP→read stage in prova completata 16/16 con owner incrociato e generazione mancante. Prossimo passo matrice input/metodo/body e cleanup download, poi adapter client limitato e riesame; niente attivazione app. Harness sospeso, nessun invio.

04/10/2026 — corretto status HTTP del download candidato controllabile dall'errore provider: regressione rossa→verde, 3/3. Prossimo passo resta integrazione read stage e matrice negativa/cleanup; bundle non ancora accettato completo. Harness sospeso, nessun invio o attivazione app.

04/10/2026 — download candidato applicato con prime prove 2/2, dettagli COLLAUDI. Prossimo passo collegare handler a read stage nella fixture, ampliare body/metodo/owner/errore generazione e cleanup; non accettare bundle completo sulle sole due prove. Harness sospeso, nessun invio, nessun endpoint persistente avviato.

04/10/2026 — definito in INVENTARI contratto download HTTP candidato solo laboratorio, non implementato: identità dal verificatore, App Check, stageId, risposta binaria no-store, cleanup su fine/disconnessione e risultato tardivo. Prossimo passo implementazione isolata con prove HTTP e buffer, senza CORS/listener persistenti/export produzione né integrazione app. Harness sospeso, nessun invio. Restano revoca server e coordinamento purge aperti.

04/10/2026 — prova lettore con sessione candidata completata 32/32, vecchia vista non riattivata dopo lock/unlock stesso owner. Prossimo passo confine download autenticato solo laboratorio, ricavando UID dal verificatore e preservando generazione server; definire risposta binaria e cleanup prima di implementare. Harness sospeso, nessun invio, nessuna modifica app.

04/10/2026 — riesame interfacce M8-READERS completato in INVENTARI: sessione vista offre assertUnlocked/signal, ma read laboratorio è interno e non autenticato come endpoint. Prossimo passo prova con sessione candidata effettiva e successiva definizione confine download autenticato; vietato esporre read prendendo UID dal client o equiparare upload autenticato a download autenticato. Nessuna patch runtime/test nuovo in questo controllo. Harness sospeso.

04/10/2026 — output parziale export esistente coperto da prova errore sink, 20/20; runtime invariato, dettagli COLLAUDI. Prossimo passo definire raccordo candidato con sessione/trasporto autenticato e verificare interfacce prima dell'attivazione; non ripetere questa caratterizzazione come correzione. Harness sospeso, nessun invio.

04/10/2026 — raccordo export candidato→cifratura runtime verificato 6/6 in RAM; nessuna modifica app/crypto. Prossimo passo riesame confini sessione/trasporti e output parziale rispetto al servizio export esistente, prima di collegare il candidato. Harness resta sospeso senza invii. Non dichiarare M8 o backup completo conclusi.

04/10/2026 — consumo sequenziale export candidato verificato 5/5; prossimo passo riesame integrato del bundle lettori/export e raccordo al ciclo crittografico esistente in prova, senza app attiva o nuovo formato. Abort output parziale e sessione/trasporti reali ancora aperti. Nessun invio Harness, blocco invariato.

04/10/2026 — raccordo candidato collectStoragePaths→piano export verificato 3/3. Prossimo passo prova di consumo sequenziale del piano con lettori, controllo sessione e cancellazione buffer anche su errore append; non collegare export app prima dei trasporti reali e dell'intero protocollo. Generazione server-only, nessuna dedup di binding client dichiarata. Harness sospeso, nessun invio.

04/10/2026 — composizione lettori candidata verificata 15/15, incluso rifiuto generazione pubblicata assente senza fallback. Prossimo passo dedup export e raccordo con collectStoragePaths esistente, senza nuovi campi backup o attivazione app; trasporto/sessione reali restano aperti. Harness ancora sospeso, nessun invio.

04/10/2026 — classificatore/dispatcher candidato M8-READERS aggiunto e verificato 4/4, nessun fallback legacy per restoreObjects malformato o stage rifiutato. Nessun incarico Harness inviato; blocco invariato. Proseguire con composizione in prova dei lettori e dedup export, poi trasporto/sessione reali; non attivare app sulla sola base degli helper isolati. Dettagli COLLAUDI.

04/10/2026 — prova lettore→servizio laboratorio completata, suite 14/14 con epoca sintetica immutabile; nessun nuovo incarico Harness. Prossimo passo contratto/adattatore legacy separato e dedup riferimenti export, mantenendo app e formato backup invariati finché il protocollo completo non è verificato. Collegamento alla sessione app reale e trasporto autenticato restano da eseguire, non coperti dal test.

04/10/2026 — lavoro locale indipendente M8-READERS: adattatore isolato e test aggiunti, 4/4 sintetici; dettagli e limiti in STATO/COLLAUDI. Nessun invio Harness né aggiramento del blocco browser. Prossimo passo collegare in prova il trasporto al servizio laboratorio e a un'identità di sessione immutabile, prima di qualsiasi integrazione nei quattro consumatori; legacy/export restano aperti. Non trattare questo helper come integrazione app conclusa.

04/10/2026 — controllo browser respinto dall'auto-review: snapshot ampia di superficie non riconosciuta potrebbe includere vecchia chat privata vietata. Nessun aggiramento o incarico inviato. Serve riapertura identificabile della sola Codici & Password del04/10 per riprendere relay. Lavoro locale indipendente: contratto candidato M8-READERS da sviluppare con stageId risolto da autorità server, senza fidarsi di generation/path forniti dal client, nessun fallback latest nel namespace restoreObjects; adattatore legacy distinto, controlli di sessione dopo attese e dedup export con rifiuto binding discordanti. Non modifica ancora formato backup o comportamento app; richiede implementazione e prove prima attivazione.

04/10/2026 — tentativo recupero browser: elenco schede vuoto, nuova apertura3080 inizialmente mostra Codici & Password ma superficie cambia in Cablaggio DeepSeek/campo Scegli area di lavoro. Nessun messaggio inviato; bozza finita nel campo errato rimossa, nessuna selezione workspace o modifica permessi. Non considerare M8-READERS-01 avviato. Ripresa: ristabilire visibilmente la conversazione autorizzata prima dell'invio; contratto lettori resta da finalizzare sui quattro consumatori inventariati.

04/10/2026 — Harness ancora non accessibile via browser (timeout anche dopo diagnostica documentata), nessun incarico inviato. Analisi locale identifica quarto consumatore e perdita del binding generation in collectStoragePaths/export; dettaglio INVENTARI. Prossimo passo contratto candidato unico riferimenti/lettori inclusi allegati incorporati e export, legacy esplicito e nessun fallback latest per restoreObjects; consultazione Harness quando disponibile. Non attivare nuove reference nei record app. Nessuna nuova prova o patch runtime in questo controllo.

04/10/2026 — M8-LAB-01 consolidato in STATO/AUDIT con accettazione solo laboratorio. Tentativo di verifica Harness fallito per timeout del controllo browser; nessun nuovo incarico inviato. Ispezione locale conferma rewriteStorageData modifica solo storagePath e client esegue chunk prima upload: prossimo bundle deve definire mapping attestato con generazione e lettori compatibili, poi pubblicazione chunk integrata. Non sostituire automaticamente percorso nei record attivi né dichiarare M8 concluso. Riprendere consultazione solo dopo accesso Harness verificato; lavoro locale indipendente resta autorizzato.

04/10/2026 — M8-LAB-01 riesame rileva e corregge reclaim pubblicato che ricreava descriptor mancante come pending. Regressione prima rossa, poi suite 13/13; claim pubblicato ora percorre verifica transazionale replay, senza prepareStage. Nessun incarico Harness attivo. Prossimo passo consolidare candidato limitato e definire integrazione mapping/lettori/chunk client, senza attivare record app prima del protocollo completo. Rules/manifest invariati dal bundle.

04/10/2026 — M8-LAB-01 corretto drain duplicato su oversize: regressione prima 11/12 (due listener anziché uno), dopo guardia WeakSet 12/12. Test verifica azzeramento chunk raccolti, eccedente e successivi drenati, rimozione listener a fine stream e nessuna save. Nessun incarico Harness attivo. Prossimo passo riesame finale candidato e contratto integrazione app; Firestore concorrente già verificato, non ripeterlo come lavoro ancora mancante. Restano limiti Storage reale/App Check/Edge/purge e integrazione globale.

04/10/2026 — M8-LAB-01 Firestore locale verificato 1/1: due publish concorrenti producono una applicazione e un replay, nuova factory recupera risposta persa senza aggiornare i tre documenti, revisione errata e destinazione corrotta rifiutate; lettura generation-bound superata. Storage/verifier restano sintetici, non CAS GCS o App Check reale. Nessun incarico Harness attivo. Prossimo passo riesame finale del candidato e ulteriori bordi buffer/abort, poi contratto di integrazione app; non dichiarare M8 globale concluso. Nessuna modifica runtime in questo checkpoint.

04/10/2026 — M8-LAB-01 prove ampliate 11/11: generazione Storage cambiata rifiuta retry senza mutare piano, errore dopo save prima di markVerified recuperato senza seconda save, stream interrotto azzera chunk trattenuti e lascia revision1. Nessuna patch runtime aggiuntiva, nessun incarico Harness attivo. Prossimo passo Firestore emulato per pubblicazione/CAS concorrente e riesame confini; restano perdita risposta di pubblicazione e cleanup buffer esaustivo. Non dichiarare integrazione M8 o CAS Storage reale.

04/10/2026 — M8-LAB-01 seconda correzione ricevuta, nessun incarico Harness attivo. Applicata factory isolata restore-stage-lab.mjs con adattamenti Astra: owner richiesto senza default, digest piano legato all'identità, lettura transazionale dei tre documenti, timestamp/revision/readerContract attestati, scadenza pending distinta dal replay pubblicato, helper reale invariato. Suite nuova 8/8 dopo correzione fixture GET/connessione (primo giro 7/8 ECONNRESET). NON accettazione completa: prossimo passo ampliare prove concorrenza/CAS, interruzione HTTP e cancellazione buffer, perdita risposta e generazione cambiata; poi Firestore emulato e riesame. Nessuna integrazione client/app, listener persistente, export produzione o modifica Rules/manifest. Dettagli in COLLAUDI.

04/10/2026 — M8-LAB-01 correzione ricevuta e ancora respinta: ownership sovrascritta in claim, timestamp senza argomento, scadenza applicata anche al replay pubblicato, validazione piano/destinazione incompleta e fixture non attendibili. Nessun file M8 applicato. Rivalutazione high-assurance per rischio di autorizzazione/conservazione: inviata seconda e ultima correzione mirata nella stessa conversazione Harness; generazione confermata, unico incarico attivo. Alla ripresa leggere risposta completa e verificare personalmente con helper reale prima di qualsiasi accettazione. Non dichiarare test eseguiti o M8 risolto; se restano difetti, adattamento locale circoscritto e prove indipendenti, non ulteriori cicli indefiniti.

04/10/2026 — M8-LAB-01 proposta respinta integralmente, nessun file applicato. Firme stage/Firestore inventate e helper sostituito nei test; publish non legge/verifica destinazione e descriptor completo; piano/path/generation insufficientemente validati; HTTP non controlla content-type e non cancella buffer; test lab0/porta0/oversize/hex errati o placeholder. Unica richiesta correttiva consolidata inviata con firme reali, helper reale nei test, invarianti e controlli richiesti; generazione confermata, unico incarico attivo. Alla ripresa leggere risposta corretta, riesaminare prima di apply_patch; se ancora materialmente incompleta rivalutare perimetro senza cicli indefiniti o indebolimento protezioni.

04/10/2026 — M8-LAB-01 brief implementativo completo inviato, generazione confermata: unico incarico Harness attivo. Factory ESM sotto experiments/persistent-vault-shell, nessun auto-start/export Firebase/import index produzione; test HTTP loopback effimero con verifier sintetici dichiarati. Riusa stage helper invariato; piano lab prepared→verified→published separato dal descriptor pending/published, sourcePath conservato nel piano server, publish atomico CAS, lettore generation-bound. Nessun record app attivo, cleanup automatico o promessa resume app; expired pending segue helper. Alla ripresa leggere proposta completa, valutare contraddizioni e test prima di applicare con apply_patch; niente duplicazione. Nessun codice M8 ancora applicato.

04/10/2026 — M8-PURGE-PLAN-01 correzione ricevuta, nessun incarico attivo. Trasporto server accettabile come direzione, ma proposta non ancora eseguibile: claim deve conservare sourcePath per ricostruire input di uploadStage (descriptor attuale conserva solo sourceHash), stati staged incompatibili con verifyStageDescriptor attuale pending/published, gestione operazione attiva ancora da definire. Build verificata: build-emulator.mjs costruisce solo frontend; scripts/run-functions-emulator-local.mjs copia i JS top-level functions e package.json in .codex-tmp/functions-local, inclusa index.js, non sottocartelle. Proposta functions/lab non viene caricata e non basta a garantire endpoint solo laboratorio. Prossimo passo: definire entry fixture isolata fuori functions produzione e adattamento esplicito runner/test senza manifest; poi brief implementativo con sorgenti reali. Nessun endpoint o codice M8 applicato, no nuovo avvio/reset emulatori.

04/10/2026 — M8-PURGE-PLAN-01 proposta upload diretto client respinta: contrasta con BACKUP e restoreObjects server-only. Verificati lettori allegati privato/azienda e backup export: getBytes sul solo storagePath, nessun pin generation. Inviata unica correzione Harness per bundle candidato HTTP autenticato server→stage→pubblicazione namespace laboratorio→lettore generation-bound, senza record app attivi o indebolimento Rules. Generazione confermata, unico incarico attivo. Alla ripresa leggere correzione e verificare build/export laboratorio prima di implementare; nessuna patch M8 runtime applicata, nessuna attestazione integrazione app.

04/10/2026 — M8-PURGE-PLAN-01 seguito inviato con interfacce effettive stage/restore validator/receipt/client; generazione confermata, unico incarico attivo. Chiariti digest entry backup distinto da digest byte Storage, executionId e confirmedChunks solo RAM, necessità trasporto autenticato per 25MiB senza enorme JSON callable, mapping generation e lettori da verificare. Richiesto contratto candidato opt-in e gate di attivazione, non promessa d'integrazione intera. Alla ripresa leggere risposta senza duplicare; nessun codice M8 modificato.

04/10/2026 — M8-PURGE-PLAN-01 risposta ricevuta, nessun incarico attivo. Proposta: staging verificato prima della pubblicazione del blocco; non risolve PURGE-CAS. Riesame locale conferma stage candidato senza endpoint, upload server immutabile e digest su generazione; restoreBackupChunk pubblica in transazione senza stage; client effettivo in modules/settings/backup-import-service.js esegue prima tutti i chunk Firestore poi uploadBytes. validateRestoreChunk non trasporta descrittori stage. Prima di implementare occorre definire riscrittura riferimenti/lettori, trasporto autenticato e operazione persistente di resume; non basta invertire due cicli. Alla ripresa fornire a Harness sorgenti pertinenti già localizzati (stage, restore handler/validator, client settings e binding) per proposta concreta unica. Non accettare affermazione Harness che richieda cambiare Rules base: laboratorio usa compositori autorizzati; distribuzione resta fuori perimetro. Nessuna patch M8 applicata.

04/10/2026 — M8-PURGE-PLAN-01 avviato in Harness, generazione confermata, unico incarico attivo. Richiesto prossimo bundle verticale integrabile a partire da decisioni 1A/2A/2B/3A già approvate e inventario writer, senza pretendere che preflight o helper isolato chiuda la concorrenza. Vincoli esplicitati: Rules base/manifest intoccabili, compositori candidato soltanto, Storage generation non verificata nell'emulatore, no ampliamento prefissi purge senza ownership/riferimenti. Alla ripresa leggere risposta e fornire sorgenti minimi richiesti dopo verifica locale; nessun nuovo codice M8/PURGE applicato, non duplicare incarico.

04/10/2026 — WIDGET-RECEIPT-01 riesame finale concluso e consolidato in AUDIT/STATO, accettazione backend circoscritta. Aggiunta verifica appartenenza widget prima del replay, handler 7/7. Nessun incarico Harness attivo. Prossima ripresa: consultare PROGRAMMA e inventario M8/PURGE per selezionare il prossimo bundle indipendente, senza riaprire ricevute già concluse né considerare completata l'integrazione. Working tree contiene modifiche preesistenti anche alle Rules (diff rispetto HEAD non vuoto), non toccate dal bundle; preservarle, non ripristinarle. Tutti i divieti restano vigenti.

04/10/2026 — WIDGET-RECEIPT-01 matrice emulata completata 1/1 (ciclo privato/azienda, bankId, replay, collisioni payload/revisione/Account e legacy). Client callable compatibile, ma ogni invocazione UI crea un nuovo operationId: non dichiarare retry UI esattamente una volta. Nessun incarico Harness attivo. Prossimo passo: riesame finale diff del bundle e consolidamento AUDIT/STATO; poi riprendere programma indipendente aperto. Backend browser non ricaricato, HTTP/Edge non verificati; nessun rilascio.

04/10/2026 — WIDGET-RECEIPT-01 modulo e handler ampliati: digest payload/owner/identità/bankId omission-null, ricevute corrotte, getter non invocato, replay root prevalente su legacy senza scritture, collisioni payload/widget e Account assente preservato. Fixture owner aggiornata con dipendenza reale. Regressione backend non-emulatore 380/380; primo run 379/380 per confronto prototipi VM nella nuova asserzione immutabilità, risolto clonando entrambi i lati senza cambiare runtime. Nessun incarico Harness attivo. Restano matrice Firestore emulata create/update/delete, collisioni revisione/namespace e controllo consumatore client; bundle ancora non accettato integralmente.

04/10/2026 — WIDGET-RECEIPT-01 proposta ricevuta e adattata localmente: nuovo account-widget-receipt.js, digest completo commandDigest, root mutationResults con lettura legacy separata, controlli Account/widget preservati prima del replay. Conservato invalid-argument originale per validazione input (proposta lo cambiava impropriamente); innesto usa snapshot.data e firma reale revisionDecision. Test legacy con payload cambiato rosso prima, verde dopo; service+bank-handler 13/13. Nessun incarico Harness attivo. Bundle NON ancora accettato: completare test modulo, collisioni root/replay/namespace, fixture mutation-owner-handler nuova dipendenza, regressione e Firestore emulato prima del consolidamento. Nessuna Rules/manifest/produzione modificata.

04/10/2026 — WIDGET-RECEIPT-01 proposta implementativa richiesta a Harness, generazione ancora attiva all'ultima osservazione: unico incarico, non duplicare. Contratto circoscritto: modulo dedicato riusa canonicalJson esistente; digest dell'intero comando normalizzato; root mutationResults e legacy separata; legacy sola rifiutata; risultato esatto attestato. Conservare controlli Account esistente e appartenenza widget prima del replay, senza nuova semantica dopo rimozione Account. Nessuna patch ricevute applicata. Fixture da estendere: account-widget-bank-handler.test.js; il suo vecchio retry legacy positivo va sostituito con replay root attestato e negativo legacy, non semplicemente eliminato. Ripresa: leggere proposta, applicare dopo test rosso collisione e verificare bankId omission/null, namespace, replay e assenza scritture.

04/10/2026 — WIDGET-RECEIPT-01 analisi Harness ricevuta, nessun incarico attivo. Accettato e applicato solo irrigidimento delle revisioni widget: safeInteger positivo e minore del massimo, test rosso prima/verde 7/7 dopo. Binding ricevute ancora aperto, nessuna migrazione root applicata. Alla ripresa completare bundle con sorgenti mirate per Harness e test collisioni handler; conservare controlli Account/widget esistenti finché ordine del replay non verificato contro contratti. L'analisi Harness confonde archiviazione con assenza Account e segnala erroneamente replay widget assente come necessariamente fallito: non assumere queste affermazioni come evidenza.

04/10/2026 — WIDGET-RECEIPT-01: ispezione manageAccountWidget rileva ricevuta legacy vincolata soltanto a domain/widgetId/action, non all'intero comando; revisione non limitata a safeInteger. Inviata consultazione analitica Harness nella conversazione autorizzata, generazione confermata: unico incarico attivo. Nessuna patch runtime applicata. Alla ripresa leggere risposta, stabilire ordine dei controlli conservando politica Account/bankId, riprodurre collisioni prima della correzione; non duplicare consultazione. Scope previsto binding ricevute widget, non PURGE-CAS o modifica Rules.

04/10/2026 — consolidamento AUDIT/STATO completato per i bundle locali verificati, senza dichiarare concluso il programma. SHARED-RECEIPT-01 accettato nei percorsi testati; nessun incarico Harness attivo. Ripresa: individuare il prossimo bundle indipendente ancora aperto, controllando binding delle ricevute manageAccountWidget e contratti pertinenti prima di proporre correzioni; non ripetere bundle chiusi e non estendere automaticamente il perimetro. Restano invariati tutti i divieti di rilascio, produzione, Rules base e manifest.

04/10/2026 — SHARED-RECEIPT-01 confine root verificato SDK/Rules emulato 1/1, progetto separato: owner legge, client non crea/modifica/elimina, altro UID e anonimo non leggono. Client shared-vault-data-client usa risposta callable senza leggere operationResults, quindi nessun consumatore del vecchio percorso trovato nei moduli frontend cercati. Identificativi generati nuovi a ogni invocazione UI: replay del medesimo comando backend verificato, ripetizione manuale UI non equivale a replay e resta limite distinto. Nessun incarico Harness attivo. Bundle backend ricevute verificato nei percorsi testati; da consolidare in AUDIT/STATO con residui globali, nessun rilascio.

04/10/2026 — SHARED-RECEIPT-01 matrice Firestore emulata estesa al ciclo create/update/link/unlink/delete: tutte le azioni applicate con revisione attesa, replay identico e comando cambiato rifiutato senza variazioni; legacy-only non crea dati/root. Suite sempre 1/1 (scenari ampliati). Riesame locale rafforzato rifiuto expectedRevision null nel helper non-create; validatore handler già lo rifiutava. Test modulo 3/3, diff --check senza errori (avvisi CRLF del working tree). Nessun incarico Harness attivo. Restano riesame finale ricevute/Rules root ed eventuali consumatori client prima di accettare bundle completo.

04/10/2026 — SHARED-RECEIPT-01 verificati handler collisione widget/link/Account/order/revisione, replay immutabile, root valida prevalente su legacy e legacy-only/root non attestata senza scritture. 9/9 modulo+handler. Regressione backend 374/374 dopo aggiunta dipendenza receipt nella fixture VM owner (prima 373/374, non difetto runtime). Nessun incarico Harness attivo. Restano matrice emulata create/update/link/delete e riesame finale bundle; non dichiarare chiuso.

04/10/2026 — SHARED-RECEIPT-01 risposta corretta ricevuta e adattata (oggetti solo plain, nessuna proiezione payload). Modulo digest completo e verifica risultato esatto integrati in manageSharedVaultData con root mutationResults, legacy rifiutata se root assente; letture/indici preservati. 7/7 mirati modulo+unlink e replay unlink emulato 1/1 dopo migrazione. Nessun incarico Harness attivo. Bundle NON ancora accettato: restano test handler collisioni/legacy/root prevalente e create/update/link/delete, regressione backend e riesame diff. Nessun rilascio.

04/10/2026 — SHARED-RECEIPT-01 proposta respinta, unica richiesta correttiva inviata e generazione confermata. Difetti della proposta: rinormalizzazione inventata name/value elimina valueEnc/metadati/link.order dal digest; canonicalizzazione array non verifica accessor/proprietà; ricevuta non verifica revisione attesa esatta; path restituito array incompatibile store.doc. Richiesto digest dell'intero comando già normalizzato, descrittori rigorosi, risultato attestato esatto e innesto che preserva ordine snapshot. Nessuna parte della proposta applicata. Unico incarico attivo; attendere risposta corretta e riesaminare, non duplicare.

04/10/2026 — SHARED-RECEIPT-01 inviato, generazione confermata: unico incarico Harness attivo. Richiesta binding digest canonico del comando normalizzato+owner/domain/versione, ricevuta root mutationResults storicamente client-denied, lettura legacy separata senza spostare snapshot e rifiuto conservativo legacy non attestata. Root valida prevale; replay identico proietta risultato verificato, comando diverso rifiutato. Solo manageSharedVaultData, non modifica sharedVaultPaths per altri consumatori. Alla ripresa leggere proposta e verificare compatibilità test/handler prima di applicare. Nessuna patch runtime ancora per questo bundle.

04/10/2026 — SHARED-UNLINK-01 collaudo ampliato: 9/9 mirati (due aziende e shape invalide inclusi), Firestore emulato 1/1 con quattro scenari private/company × coppia valida/incoerente, replay identico senza variazioni. Dati condivisi e link altro Account preservati, orfano valido ammesso. Nessun incarico Harness attivo. Prossimo passo binding delle ricevute shared-vault: attuale verifica domain/sharedDataId/action non distingue link/widget o payload diversi con stesso operationId; non ancora corretto né collaudato come conflitto.

04/10/2026 — SHARED-UNLINK-01 ricevuto, difetto riprodotto con handler reale estratto e dipendenze sintetiche: coppia incoerente non rifiutata (test rosso). Applicato helper CommonJS senza sostituire export esistenti e collegato al ramo unlink: coppia/identità/kind verificati prima delle scritture. 7/7 mirati dopo correzione; orfano valido scollegabile e sharedVaultData/altri riferimenti preservati. Nessun incarico Harness attivo. Restano ampliamento malformed/due aziende, prova emulata e revisione separata binding receipt; non chiusura completa servizi condivisi/PURGE-CAS.

04/10/2026 — SHARED-UNLINK-01 inviato a Harness, generazione confermata, unico incarico attivo. Rilievo statico: unlink verifica sharedDataId di link/widget ma non coppia incrociata e identità Account. Richiesta patch conservativa CommonJS + test: verificare widgetId/linkId reciproci, kind shared-reference e namespace completo; non esigere Account esistente per riparare orfani, non cancellare dato condiviso. Ricevute replay non legate a link/widget da valutare separatamente, senza attribuire correzione. Regresso backend eseguito Node22 su functions/test/*.test.js esclusi emulator: 365/365, inclusi test di caratterizzazione, nessuna equivalenza con completamento. Alla ripresa leggere risposta SHARED-UNLINK-01 e applicare/verificare.

04/10/2026 — PURGE-COORDINATION-03 concluso: aggiunto controllo positivo emulato fresh/resume che supera preflight con riferimento di altro namespace e raggiunge lo stop Storage deliberato. Fresh scrive processing; resume conserva ricevuta; Account/riferimenti invariati, zero recursiveDelete. Suite emulata 1/1 ora dieci scenari, unitari pertinenti 15/15 comprendono casi misti. details.reason era già verificato; letture Firestore sono fuori catch helper, quindi nessun errore trasporto rimappato. Accettato solo bundle conservativo preflight, NON PURGE-CAS. Nessun incarico Harness attivo; prossimo lavoro coordinamento globale e integrazioni ancora aperte.

04/10/2026 — PURGE-COORDINATION-03 inviato, generazione confermata: riesame finale circoscritto del preflight applicato e delle otto combinazioni Firestore emulato, cercando omissioni materiali prima di chiudere questo solo bundle. Unico incarico Harness attivo; attendere risposta senza duplicare. Ricerca moduli non ha individuato un fence Account esistente riutilizzabile; coordinamento globale rimane da implementare. Nessuna ulteriore patch runtime in questo checkpoint.

04/10/2026 — completata prova Firestore emulata del preflight esterno: 1/1, otto combinazioni fresh/resume e namespace, nessun effetto distruttivo; dettagli COLLAUDI. Nessun incarico Harness attivo. Proseguire coordinamento globale writer/Storage e integrazione; non ripetere questo controllo come ancora mancante. Il preflight non risolve la gara dopo la transazione e non rende purge pronto al rilascio.

04/10/2026 — PURGE-COORDINATION-02 ricevuto e adattato: CommonJS/API HttpsError reali; helper limita validazione all'identità del riferimento, senza imporre nuovi requisiti schema/kind a dati estranei. Corretti anche test proposti da Harness che attendevano successo pur usando il target. Preflight integrato legge integralmente accountWidgets/sharedVaultLinks nella transazione e rifiuta target o identità ambigue prima di receipt processing/Storage/recursiveDelete, anche resume. 32/32 mirati con dipendenze sintetiche, inclusa caratterizzazione della gara ancora aperta (NON difetto risolto). Nessun incarico Harness attivo. Prossimo passo prova emulata del rifiuto e coordinamento globale writer/Storage; non dichiarare purge pronto.

04/10/2026 12:03 UTC — PURGE-COORDINATION-01 ricevuto e riesaminato. Non accettate inferenze non dimostrate su syncRecords né nuove semantiche receipt/fence come già implementabili. Inviato PURGE-COORDINATION-02, generazione confermata: patch conservativa preflight che rifiuti riferimenti accountWidgets/sharedVaultLinks presenti o ambigui prima di qualunque effetto distruttivo, letture complete in transazione, test identità e assenza effetti. Unico incarico attivo, solo chat. Non risolve la gara successiva al preflight e non autorizza purge globale. Alla ripresa acquisire patch, verificarla e applicarla solo con prove pertinenti; nessun codice modificato in questo passaggio.

04/10/2026 12:00 UTC — PURGE-COORDINATION-01 inviato e generazione confermata nella nuova conversazione Harness Codici & Password. Unico incarico attivo: riesame del contratto candidato fence/tombstone comune, writer Account e riferimenti esterni, restore e Storage generation; richiesta invarianti, interleaving, evidenze sorgente mancanti e misura conservativa locale. Solo analisi in chat, nessuna implementazione delegata o attivazione del protocollo. Alla ripresa leggere la risposta prima di inviare altro; non interrompere né duplicare. Rules base/manifest/produzione invariati. Il precedente checkpoint QA-04-10C del promemoria è storico, non incarico da ripetere.

04/10/2026 — controllo browser: apertura root http://127.0.0.1:4188 riuscita, pagina laboratorio/login visibile. Navigazione allo specifico percorso ?privateGate=1 invece nuovamente ERR_BLOCKED_BY_CLIENT: gate reale RAM14 NON verificato. Non aggirato blocco, non modificate protezioni/browser/porta, nessun accesso sintetico effettuato in questo passaggio. Composizione nuova ancora non installata nel laboratorio aperto. Proseguire attività locali indipendenti; distinguere accessibilità root da collaudo gate riuscito. Nessun incarico Harness attivo.

04/10/2026 — completato riesame circoscritto compositore: 5/5, incluse mutazioni OR true, riga commentata, condizione owner alterata, nona lista, collisione placeholder e inclusione di ogni campo degli otto elenchi di tutti i rami reali. Nessun ulteriore difetto rilevato; SDK 11/11 resta ultimo risultato. Nessun incarico Harness attivo. Prossimo passo configurazione/browser con composizione nuova (non ancora caricata in demo-vault-shell) e protocolli globali, non altri test duplicati del compositore.

04/10/2026 — RULES-INTEGRATION-03 riesame Harness concluso. Riprodotto difetto del nuovo compositore: doppia negazione identica nei rami non rifiutata. Corretto riconoscimento alla riga completa create/update owner con singola negazione e fine condizione immediata, senza altre espressioni. Test mutazione prima rosso poi verde, composizione 4/4 e SDK integrato 11/11. Nessun incarico Harness attivo. Completare test mutazione strutturali suggeriti e riesame finale, poi configurazione/browser e protocolli globali; Rules base invariate.

04/10/2026 — matrice SDK composizione comune comprende ora tutti i tredici handler Account/profilo con scenari mirati: 11/11 (10 sottoprove + contenitore). Aggiunti QR privato/azienda save/replay, conservazione dati e divieti client. Primo confronto profilo fallito per classi Timestamp Admin/client diverse; corretto confronto usando stesso SDK, nessun difetto runtime. Nessun incarico Harness attivo. Prossimo passo riesame unitario della matrice e configurazione browser, poi protocolli globali aperti: non confondere copertura di un percorso per handler con tutti i casi/HTTP/App Check/UI o completamento programma.

04/10/2026 — SDK integrato 10/10: contatti privati e aziendali creano email/replay conservando indirizzi, note e PEC esistente; azzeramenti client negati. Nessun incarico Harness attivo. Restano i due servizi QR nella matrice comune, poi verifica browser/HTTP e protocolli globali; nessuna nuova modifica runtime.

04/10/2026 — SDK integrato 9/9: indirizzi aziendali, sede e filiale salvate/replay, richiesta obsoleta rifiutata, PEC/QR/nota/civico e proprietà sconosciuta preservati; scritture client sede e altreSedi negate. Nessuna patch runtime aggiuntiva o incarico Harness attivo. Restano contatti privati/azienda e QR nella matrice comune, poi collaudo browser/protocolli globali.

04/10/2026 — SDK configurazione integrata 8/8: indirizzo privato aggiornato conservando utenze, poi utenza aggiornata conservando città, proprietà sconosciuta, password legacy e nota profilo. Entrambi i replay confermati e client userAddresses=[] negato. Nessun incarico Harness attivo. Restano indirizzi aziendali, contatti privati/azienda e QR nella matrice comune, oltre ai protocolli globali. Nessuna nuova patch runtime/UI.

04/10/2026 — composizione integrata SDK 7/7: servizio documenti salva numero/replay, preserva nota profilo e campo documento sconosciuto, nega client documenti=[] e rifiuta cancellazione con metadato allegato presente senza modificare profilo o creare ricevuta successo. Nessun incarico Harness attivo. Restano servizi contatti/indirizzi/utenze/QR nella configurazione comune e protocolli globali; nessuna nuova modifica runtime né UI.

04/10/2026 — creazione Account dal profilo privata/aziendale verificata nella composizione integrata: record, link/backlink, replay senza seconda revisione, password legacy conservata con trasferimento false e modifica client nome negata. Suite ampliata sempre 6/6. Primo tentativo fallito per fixture PEC con address anziché campo persistito email; corretto solo test. Nessun incarico Harness attivo, nessuna patch runtime o prova UI. Proseguire servizi restanti e protocolli globali.

04/10/2026 — suite composizione integrata 6/6: aggiunto handler profile-link con origine telefono privata e aziendale verso Account aziendale già modificato da standard/note. Riletti riferimenti avanti/inversi, replay confermato, campi nome/URL/nota preservati; client non può azzerare backlink. Nessun incarico Harness attivo, nessuna modifica runtime. Proseguire servizi restanti e protocolli aperti; questo scenario crea collegamenti, non collauda unlink/trasferimento durante purge.

04/10/2026 — stessa suite integrata 5/5 ampliata con servizio note Account nei due domini: salva/replay, conserva URL/nomeAccount e incrementa revisione condivisa; richiesta standard preparata prima della nota rifiutata REVISION_CONFLICT. Scrittura client note ancora negata. Nessuna patch runtime aggiuntiva o nuova prova browser. Nessun incarico Harness attivo. Proseguire servizi restanti e M8/PURGE, non reiterare standard/note come lavoro ancora da verificare in SDK.

04/10/2026 — composizione integrata SDK estesa al servizio testo profilo privato/azienda: salvataggio e replay, rifiuto REVISION_CONFLICT di richiesta costruita sulla versione precedente, conservazione dati estranei, divieti client note/deleteField/set sostitutivo superati. Suite 4 sottoprove + contenitore = 5/5 inclusivi dei precedenti scenari. Nessuna nuova patch runtime né prova HTTP/UI, Harness non ha incarichi attivi. Proseguire verifica altri servizi nella stessa configurazione e programma globale; non ripetere queste sole prove.

04/10/2026 — composizione integrata: confermati nell'emulatore anche rifiuto sostituzione completa che rimuove campi protetti, deleteField, hard-delete Account e batch misto; dopo batch negato nessuna scrittura di controllo applicata e Account identico. Suite ampliata ancora 4/4, non sommare ai precedenti. Nessuna modifica runtime aggiuntiva, nessun incarico Harness attivo. Proseguire altri servizi con configurazione comune; non confondere questi divieti client con coordinamento Admin purge ancora aperto.

04/10/2026 — composizione integrata: estesa prova SDK al vero handler Account standard con transazione Admin emulata nei due domini. Salvataggio URL, replay idempotente, rilettura client e conservazione campo originale superati; app context assente rifiutato. Suite ancora 4/4 (scenari ampliati, non nuovi quattro test). Prima run fallita per fixture nomeAccount in chiaro incompatibile col contratto; corretto seed sintetico, non runtime. Non è HTTP/App Check reale o UI. Nessun incarico Harness attivo; restano verifica degli altri servizi integrati, RAM14 UI e programma M8/PURGE.

04/10/2026 — RULES-INTEGRATION-02 applicato dopo riesame Harness: compositore integrato unisce per posizione otto deny-list dei rami documenti privati/indirizzi aziendali/campi Account, richiedendo struttura restante identica e contesto negato. Collegato al caricatore browser; base e manifest invariati. Composizione 4/4; SDK su demo-browser-rules-check 3 sottoprove + contenitore 4/4 (include i controlli standard precedenti, aggiunge otto update campi specifici negati e controlli positivi). Non installato sul progetto browser aperto, nessun collaudo UI nuovo. Nessun incarico Harness attivo. Prossimo passo verificare percorsi backend/browser con composizione integrata e proseguire M8/PURGE; l'unione non protegge automaticamente discendenti o cancellazione concorrente.

04/10/2026 — RULES-INTEGRATION-01 prova SDK conclusa: nuova suite firebase-browser-rule-composition esegue l'espressione del loader e installa le Rules soltanto nel progetto demo-browser-rules-check su loopback. Due sottoprove private/azienda + contenitore = 3/3: venti scritture standard create/update negate, controlli positivi create/update non protetti e lettura owner, lettura altro UID negata, valore originale preservato. Nessuna sostituzione Rules del progetto laboratorio aperto. Prossimo passo integrare gli altri compositori già approvati e verificarne insieme le concessioni; M8/PURGE e collaudo UI RAM14 restano aperti. Nessun incarico Harness attivo.

04/10/2026 — RULES-INTEGRATION-01 consultazione Harness conclusa e correzione mirata applicata: caricatore browser usa compositore Account standard al posto di note (che standard include). Test esegue l'espressione effettiva del loader in VM e verifica quattro liste create/update private/azienda: composizione 3/3. Primo run fallito per parser del test su liste Rules a quote singole, corretto il test. Non ancora ricaricate Rules nell'emulatore attivo né eseguita prova SDK della nuova catena. Prossimo passo prova negativa create/update e positiva owner con questa composizione, senza confondere suite separate e integrazione totale. Nessun incarico Harness attivo.

04/10/2026 — trovato disallineamento concreto nella configurazione Rules browser: carica note/link/testo/QR/allegati documento, non il compositore campi standard usato dalla suite dedicata. Non sommare i verdi delle suite come prova della configurazione integrata. Prossimo bundle: composizione locale unica dei confini già approvati, test delle concessioni sovrapposte e collegamento al caricatore; preservare Rules base/manifest e non reinstallare configurazioni parziali sul laboratorio attivo. Dettaglio INVENTARI, nessuna patch runtime o prova funzionale aggiuntiva in questo checkpoint.

04/10/2026 — M8 terzo passaggio: confermato writer profile-link sul vecchio Account anche archiviato; entry dei tredici servizi senza fence comune. Rules base e composizione link lette senza modifiche: esistono grant diretti/descendenti da includere nel protocollo candidato. Dettaglio in INVENTARI. Nessun incarico Harness attivo né nuova patch runtime/test funzionale. Prossimo passo: ricostruire la composizione Rules effettivamente caricata e coordinare guardia di tutti i writer con stage/ripristino/purge; non attivare una guardia isolata come soluzione completa.

04/10/2026 — M8 inventario secondo passaggio completato e registrato in INVENTARI: distinte letture repository/foto profilo/scadenze dai writer allegati, individuati callable indiretti e sorgenti del bundle generato. Nessun incarico Harness attivo, nessuna modifica runtime né test funzionale nuovo. Prossima lettura mirata: vault-account-entry e handler link/allegati, scope dei writer Account e Rules candidate per chiudere il perimetro fence senza dichiararlo già completo.

04/10/2026 — M8-01 riesame ricevuto, nessun incarico Harness attivo. Corretto contratto proposto (read-set Firestore, versioni/ricevute esistenti, fence preventivo persistente su errore). Inventario incrementale registrato in INVENTARI, NON chiuso: sei moduli frontend con upload diretti più scritture indirette da tracciare. Riscontro nuovo: stage restoreObjects incompatibile col validatore purge limitato al prefisso Account/attachments; non indebolire il validatore, integrare ownership/generazione/riferimenti prima dell'attivazione. Nessuna patch runtime M8 né nuova prova. Proseguire inventario dei writer indiretti e contratti stage/purge; RAM14 UI sempre pendente.

04/10/2026 — M8-01 prima analisi ricevuta, contratto NON accettato: inventa versione numerica/publication nei record e propone controllo purge post-delete insufficiente. Inviato riesame con estratti sanitizzati handler restore/purge e inventario preliminare dei riferimenti frontend. Riutilizzare expectedVersion/staleRestoreIndexes/ricevute reali; fence deve prevenire writer PRIMA delete e rimanere su esito incerto. Inventario writer non ancora chiuso, nessuna patch sicura attivabile. Attendere riesame dell'unico incarico; niente modifiche runtime M8 o Rules.

04/10/2026 — mentre UI RAM14 resta bloccata dal client, avviato unico incarico Harness M8-INTEGRATION-01: contratto coordinato pubblicazione riferimenti/stage/purge e richiesta estratti minimi prima patch. Letti helper stage/rewrite e autorità BACKUP; non attivare helper isolati né assumere CAS Storage verificato (emulatore ignora precondizione, limite noto). Attendere risposta; nessuna modifica M8 applicata o nuova prova in questo checkpoint. Non ripetere QA clearLegacyUnlock. Rimane collaudo UI RAM14 da recuperare senza aggirare blocchi.

04/10/2026 — build realFunctions aggiornata con fix login annullato; hash SHA256 asset gate identico al sorgente pubblico. Runner 17/17 con due nuove prove callback activatePrivateGate effettiva in VM: ordine dispose/caricamento/costruzione/navigate e revoca mentre script carica, secondo tentativo richiede reload. Non equivalgono a UI reale: apertura Chrome resta bloccata dal client; nessuna protezione modificata. Nessun incarico Harness attivo. Prossimo passo collaudo verticale reale quando canale disponibile, nel frattempo lavori indipendenti del programma.

04/10/2026 — corretto caso RAM14 login pendente seguito da Blocca/pagehide: la callback entry poteva ancora avviare il gate dopo signIn. Test esegue la callback effettiva in VM con dipendenze sintetiche, prima fallisce (mancato rifiuto), poi passa con snapshot activationEpoch prima dell'attesa. Il sorgente ora interrompe la continuazione obsoleta. Browser rimane non verificato; dist ancora precedente a questo fix. Nessun incarico Harness attivo; proseguire riesame/ricostruzione e collaudo UI quando accessibile.

04/10/2026 — RAM14 proposta ricevuta e adattata: percorso opt-in ?privateGate=1 nell'entry laboratorio, gate asset copiato invariato, vecchia sessione disposta prima del caricamento, adapter reale/sessione/admission costruiti dopo login, logout ricarica documento. Non copiati secondo observer/fallback begin né default sempre attivo proposti. Build realFunctions completata e regressione 811/811. UI NON verificata: vecchia scheda assente; apertura Chrome di 127.0.0.1:4188 bloccata dal client (ERR_BLOCKED_BY_CLIENT), nessuna protezione aggirata. Nessun incarico Harness pendente. Riprendere prova UI quando canale consente; riesaminare anche annullamento durante attivazione. Pubblico invariato, percorso candidato non certificato.

04/10/2026 — RAM14 inviato a Harness: integrazione verticale opt-in del gate pubblico invariato nel laboratorio. Ostacolo concreto: gate nasconde body e scade in 15s, mentre laboratorio login/shell condividono documento e Auth in memoria; non importarlo prima del login. Contratto candidato: login sintetico, caricamento gate locale invariato dopo accesso, costruzione adapter/sessione/admission, navigate iniziale per policy prima unlock; logout dispone e ricarica documento laboratorio, nessun reset gate o nuova persistenza. Default laboratorio preservato, pubblico non attivato. Attendere proposta/estratto richiesto senza duplicare incarico. SDK RAM13 ultimo risultato 20 sottoprove + contenitore = 21/21.

04/10/2026 — RAM13 prove aggiuntive SDK emulato: fallimento iniziale invalidate con throw null pulisce risorse, fallimento dopo unlock con throw undefined revoca contesto prima di onError e dispone una volta, dispose rientrante da notifica lock impedisce begin successivo. Nessuna modifica runtime aggiuntiva, nessun incarico Harness pendente. Prossimo passo collegamento ingresso/entry con gate effettivo e build/UI; questi test non coprono ogni callback artificiale rientrante possibile.

04/10/2026 — RAM13 riesame ricevuto e adattato nel wrapper Firebase candidato: unico observer avviato dopo core/bind, epoca iniziale esplicita, invalidate + lock prima fanout, eventi rientranti accodati, dispose terminale su errore e cleanup registrazione. Non copiati import inventato, placeholder test e cleanup incompleto della proposta. SDK/emulatori 17 sottoprove + contenitore = 18/18; verifica nuova di un solo begin iniziale e uno al passaggio B. Regressione laboratorio 811/811. Nessun incarico Harness pendente. Rimangono prove mirate delle eccezioni/rientranze del nuovo observer, collegamento private-gate-presentation all'entry e build/UI: non dichiarare migrazione pubblica conclusa.

04/10/2026 — RAM13 prima consegna ricevuta, NON applicata: invalidate throwing salta il blocco, fanout non protegge rientranze/unsubscribe, cleanup registrazione incompleto; test proposti non eseguibili così (routes assenti e contatori errati). Riesame consolidato inviato con estratti dei listener reali: un observer avviato dopo costruzione/bind, session.lock prima fanout, epoche e cleanup robusti, nessun begin dopo errore. Attendere risposta dell'unico incarico senza duplicarlo. Nessuna modifica runtime o nuova prova in questo checkpoint; ultima suite 811/811.

04/10/2026 — RAM13 inviato alla chat Harness autorizzata alle 12:48 locali, invio visibile. Richiesta integrazione concreta observer Auth condiviso nel wrapper Firebase: attualmente core e adapter hanno due subscription che invaliderebbero separatamente il ticket esplicito RAM12. Contratto: revoca fisica prima del nuovo beginIdentity, una emissione per epoca, cleanup/rientranze, compatibilità laboratorio; nessun reset del gate terminale. Attendere consegna senza duplicare. RAM12 regressione completa 811/811 e documentazione 11/11, 31 MD/606 link; nuovo adattatore ancora non collegato.

04/10/2026 — RAM12 consegna finale ricevuta e adattata da Astra: private-gate-presentation candidato con ticket detenuto, revoca esplicita, dispose permanente e ricontrolli di epoca dopo callback. Corrette nella proposta le rientranze della seconda lettura identità e la pulizia che poteva cancellare un begin più recente. 38/38 browser-session-boundary, inclusi quattro nuovi test contro private-auth-gate pubblico eseguito in VM con DOM sintetico. Nessun incarico Harness in corso. Adattatore NON ancora collegato al bootstrap pubblico: prossimo passo integrazione di ingresso shell e prima vista mantenendo block terminale/uscita documento. Nessuna modifica al gate pubblico, nessuna nuova prova browser reale.

04/10/2026 — RAM12 risposta ricevuta dopo timeout transitorio browser recuperato; proposta non applicata: active continuava ad accettare ticket dopo invalidate e dispose non permanente. Riesame implementativo inviato, generazione verificata: factory adapter gate esistente con UID/ticket detenuto, invalidazione e ricontrolli rientranti, beginIdentity esplicita, gate terminale invariato. Unico incarico attivo; raccogliere modulo/test e verificarlo contro private-auth-gate reale con DOM sintetico. Nessuna modifica pubblica o codice aggiuntivo in questo checkpoint.

04/10/2026 — RAM11 riesame ricevuto (DOM mostra risposta che AX non aggiornava), nessuna patch. Letti private-auth-gate integrale e flusso main protetto; RAM12 inviato con contratto/estratti selezionati, generazione verificata. Oggetto: adapter del gate reale alla shell, ticket stabile per epoca Auth, senza nuova authority né legacy overlay; valutare block irreversibile/logout che richiede uscita documento, non inventare reset. Unico incarico attivo; raccogliere risposta. Nessuna modifica pubblica o nuova prova runtime in questo checkpoint.

04/10/2026 — RAM11 prima analisi non accettata: propone gate aggiuntivo sopra persistenza legacy assumendo scelta shell irrisolta. Autorità VAULT §stato/26 conferma shell persistente RAM già approvata; riesame inviato e generazione verificata, richiesta dei soli estratti minimi per ingresso shell/prima vista reale. Non chiedere nuova approvazione shell, non integrare overlay legacy alternativo. Unico incarico attivo; raccogliere senza duplicare. Nessuna modifica runtime o test aggiuntivo in questo checkpoint.

04/10/2026 — RAM11 inviato nella chat Harness autorizzata, generazione verificata alle 12:34 locali: analisi del minimo bundle da laboratorio a bootstrap multipagina, con estratti mancanti richiesti anziché codice inventato. Evidenza locale: vault-session conserva ancora ciphertext e wrapping key in sessionStorage; security-manager è l'unico importatore save/restore. Non modificato pubblico né deciso cambio UX. Unico incarico attivo: raccogliere risposta, fornire soltanto estratti pertinenti e preservare gate. RAM08/RAM10 locale collaudato nei limiti già registrati; non ripetere clearLegacyUnlock o fixture mutation.

04/10/2026 — aggiunta prova teardown con invalidate/dispose admission throwing: chiave azzerata, cleanup Vault e unsubscribe comunque eseguiti, seconda dispose idempotente. 31/31 sessione. Prima esecuzione fallita per errore della fixture (memory-vault non espone dispose), corretto il solo test; non è un nuovo difetto runtime risolto. Build locale realFunctions aggiornata con fix auth-unavailable, nessun reload/prova UI aggiuntiva. Nessun incarico Harness pendente; proseguire riesame dell'integrazione e programma, 806/806 rimane ultima suite completa precedente al test aggiunto.

04/10/2026 — riesame lifecycle integrato: riprodotto errore getUser throwing durante check con Vault già aperto, che rimaneva aperto. synchronize ora revoca identità/revisione e blocca fisicamente prima di propagare errore. Regressione prima rossa poi verde, laboratorio 806/806. Browser dist non ricostruito dopo questa correzione (ultima UI è RAM08/RAM10 precedente). Nessun incarico Harness pendente. Proseguire riesame integrato e programma, non considerare chiusa migrazione pubblica; mutation 25/25 già verificata.

04/10/2026 — risolto fallimento fixture firebase-mutation: browser installa composizione candidate Rules, mentre vecchio seed usava client per record legacy. Solo quel seed ora usa Admin Firestore con guardie demo/loopback già obbligatorie; regole e asserzioni operative invariate. Ripetizione 24 sottoprove + contenitore = 25/25. Non è prova autorizzazione client-create né HTTP/App Check: handler originale invocato con .run. Superato il blocco del checkpoint precedente senza riavvio/reset laboratorio. Nessun incarico Harness pendente; proseguire riesame race/lifecycle dell'integrazione, non ripetere seed come ancora bloccato.

04/10/2026 — RAM08/RAM10 build locale completata e Chrome verificato: A accede ma Vault resta bloccato, prompt/sblocco porta alle tre card sintetiche, Blocca rimuove card, Esci disconnette e disabilita sblocco. Test firebase-session con SDK effettivo supera 16 sottoprove; admission di quel test resta fixture dichiarata, mentre UI usa FirebaseAdmission. firebase-mutation invece FALLISCE preparando la fixture (PERMISSION_DENIED regole locali L55/56): non certificato, verificare composizione/config dedicata senza indebolire Rules e senza interrompere/reset lab attivo. Nessun incarico Harness pendente. Prossimi passi riesame race/lifecycle integrati e ripetizione mutation nell'ambiente previsto; nessuna chiusura globale, Edge/distribuito non verificati.

04/10/2026 — RAM08/RAM10 collegamento applicato nei sorgenti candidati: admission obbligatoria in protected-session, controllo prima di unlock/navigate e dopo prompt, invalidazione su lock, latest-wins e cleanup; migrati wrapper Firebase, emulator-entry, demo e import fixture test esplicite. 803/803 regressione prima degli ultimi due test integrati, poi protected-session 29/29 (lock durante gate impedisce unlock fisico; navigate ultima vincente e rifiuto blocca). Sintassi wrapper/entry verificata. Nessun incarico Harness pendente. NON ancora ricostruito browser né eseguiti test Firebase emulati aggiornati: prossimi passi build locale, SDK/emulatori e UI; riesaminare lifecycle/reentrancy prima di accettazione definitiva. Non dichiarare conclusa integrazione pubblica o programma globale.

04/10/2026 — preparata fixture esplicita test-support/synthetic-admission per migrazione callsite RAM08, riusando ticket opachi local-presentation invece della proposta Harness che poteva riaccettare A/B/A. Due controlli aggiunti: ticket contraffatto/invalidazione/dispose e dispose rientrante dal lettore identità; protected-session 27/27. Solo test, nessun import runtime né finta verifica policy Firebase. Nessun incarico Harness pendente. Migrazione core/wrapper/entry/demo rimane NON applicata; prossimo passo è questa integrazione coordinata, non un'altra consultazione o verifica isolata.

04/10/2026 — RAM10 riesame ricevuto, nessun incarico Harness pendente. Applicato export requireEmulatorAppCheck che riusa l'istanza già inizializzata, con controllo origine e assenza istanza; 14/14 runner con SDK sintetico. Proposta restante da adattare: fixture può riaccettare ticket A dopo A/B/A senza invalidazione, demo confronta campi invece di identità del ticket, cleanup bind non coperto dal frammento. Non copiare questi difetti. Prossimo passo obbligatorio è migrazione coordinata RAM08/core + wrapper/entry/demo/test, senza altri moduli alternativi o riesami duplicati; non ancora implementata. Ultima suite completa eseguita 800/800 prima dell'aggiunta del nuovo test; nessuna prova browser nuova né produzione modificata.

04/10/2026 — RAM10 prima risposta ricevuta e non applicata: propone invalidate come sola riosservazione (perde revoca esplicita), helper test incompleto, riferimento App Check da verificare e conversione dello stato rete non booleano in offline. Riesame consolidato inviato e generazione verificata alle 12:16 locali: preservare invalidate forzato, distinguere callback Auth iniziale da transizioni, cleanup in finally, riusare istanza App Check inizializzata e fornire fixture test-only completa senza eliminare test crypto esistenti. Unico incarico attivo; raccogliere risposta senza duplicare. Nessuna modifica runtime in questo checkpoint, RAM08/core e migrazione chiamanti ancora da applicare insieme; ultima regressione codice resta 800/800, non certificazione integrazione.

04/10/2026 — RAM10 migrazione chiamanti inviato a Harness e generazione verificata: patch wrapper Firebase/entry/export App Check già inizializzato, lifecycle presentation e fixture test-only esplicite, senza default allow. Unico incarico attivo; raccogliere risposta senza duplicare. Core RAM08 resta da applicare insieme ai chiamanti; nessuna modifica codice in questo checkpoint e ultima regressione 800/800. Richiesto preservare prove race, adeguando solo le attese al nuovo avvio asincrono dell'unlock.

04/10/2026 — corretto bootstrap parziale protected-session: fallimento subscribeUser/synchronize chiude Vault e subscription già ottenuta con nested finally. Regressione subscribe prima rossa poi verde, 25/25 mirati e 800/800 laboratorio. Nessun incarico Harness pendente. RAM08 admission ancora non collegato; preservare questa pulizia nella migrazione coordinata.

04/10/2026 — composizione presentation + adapter Firebase + coordinator verificata con SDK/emulatori: ammissione online, ultima navigazione vincente e invalidazione dopo signOut effettivo. Vedere COLLAUDI. Nessun incarico Harness pendente; resta collegare questi moduli a protected-session e migrare tutti i consumatori, quindi UI. Non ripetere la composizione come mancante e non confonderla con integrazione RAM08 conclusa.

04/10/2026 — RAM09 ricevuto e adattato: local-presentation.mjs isolato, ticket opaco per UID, origine loopback esatta, verifica email corrente oltre all'argomento e invalidate esplicito per gli eventi identità. 34/34 mirati, 799/799 laboratorio. Nessun incarico Harness pendente. Prerequisiti RAM08 disponibili: gate/adapter/coordinator/presentation/seed; prossimo passo collegamento coordinato, non ulteriori moduli alternativi. Collegare invalidate agli eventi identità per evitare riuso dopo logout/login dello stesso UID non osservato dalle letture; nessuna prova browser di questo modulo ancora eseguita.

04/10/2026 — RAM09 inviato e generazione verificata nella chat Harness autorizzata: dipendenza presentation concreta per emulator-entry, ticket opaco stabile per UID e invalidato su logout/cambio UID/dispose, acceptIdentity con emailVerified stretta, confinamento origine 127.0.0.1:4188. Solo proposta/test in chat, nessun codice applicato ancora. Unico incarico attivo, raccogliere senza duplicare. È prerequisito callsite per migrazione RAM08, non alternativa alla policy Firebase né autorizzazione pubblica. Verificato che emulator-firebase inizializza già App Check sintetico; non dichiararlo reale.

04/10/2026 — teardown wrapper Firebase verificato anche con SDK/Auth/Firestore/crypto effettivi locali: dopo detach throwing Vault non più accessibile, unlock rifiutato, secondo dispose idempotente. Dettagli COLLAUDI; non riproporre questo collaudo come mancante. Resta integrare admission RAM08 con migrazione coordinata consumatori e prova browser; nessun incarico Harness pendente, nessuna autorizzazione nuova necessaria.

04/10/2026 — corretto teardown browser/Firebase: errore detach non impedisce session.dispose; detach tenta timer e tutte le rimozioni, propaga primo errore e disattiva subito callback. Regressione revoca prima rossa poi verde, 32/32 mirati e 797/797 laboratorio. Nessun incarico Harness pendente. Rimane migrazione RAM08 admission obbligatoria e consumatori, non ancora applicata; seed effettivo già verificato, non ripeterlo come mancante.

04/10/2026 — seed admission collaudato sugli emulatori già attivi senza riavvio/reset: A/B emailVerified true e policy 1, tutti gli altri campi profilo confrontati e preservati. Adapter Firebase con SDK effettivo supera online/server, offline/cache, ticket errato e dispose; App Check/presentation restano sintetici. Superato limite precedente del solo seed iniettato. Prossimo passo resta migrazione RAM08 sessione/consumatori e browser; nessun incarico Harness pendente. Nessun dato reale o produzione coinvolti.

04/10/2026 — seed admission predisposto in emulator-browser: helper emulator-admission-seed limita progetto/host esatti e verifica UID/email sintetici prima di impostare emailVerified e policy 1 con merge. SDK Admin riusato da Functions, app temporanea eliminata in finally. 13/13 mirati, 796/796 laboratorio e sintassi runner verificata; NON ancora eseguito il nuovo seed contro emulatori né riavviato il laboratorio. Prossimo passo collaudo reale locale seed e migrazione RAM08 coordinata. Nessun incarico Harness pendente, nessuna attivazione pubblica.

04/10/2026 — preparazione migrazione RAM08: verificato seed emulator-browser.mjs, utenti creati con createUserWithEmailAndPassword senza emailVerified e documento users senza passwordPolicyVersion. Prima del collegamento obbligatorio preparare esplicitamente queste condizioni SOLO per fixture demo-vault-shell negli emulatori; non introdurre gate sempre positivo in emulator-entry né modificare Rules. Runtime Firebase deve usare createFirebaseAdmission; demo crittografica e unit test devono dichiarare la propria autorità sintetica separatamente. Nessuna modifica seed o prova nuova eseguita in questa verifica. Nessun incarico Harness pendente; prossima implementazione resta migrazione coordinata sessione/consumatori/seed, non nuova revisione della pulizia legacy.

04/10/2026 — RAM08 riesame ricevuto, nessun incarico Harness pendente. Applicata soltanto correzione indipendente report(unlocked) throwing: blocca il tentativo corrente, con rosso/verde e 795/795 laboratorio. Migrazione admission NON applicata: ownerChanged nella proposta richiama getUser ma non verifica dopo il callback seq/epoch, e il return su cambio UID può ancora evitare synchronize. Astra deve adattare il controllo finale al coordinatore reale e migrare consumatori insieme; non avviare altra richiesta duplicata né dichiarare integrazione conclusa. Dettagli COLLAUDI.

04/10/2026 — RAM08 prima risposta valutata, integrazione NON applicata: doppio invalidate prima lock può impedire azzeramento su throw; navigate obsoleta ritorna senza sincronizzare UID; riesame consolidato inviato e generazione verificata. Non applicare parte A che ripropone coordinatore precedente. Separatamente corretto inoltro lock(reason) nel legacy-adapter con rosso/verde, 20/20 mirati. Un solo incarico RAM08 pendente; migrazione atomica ancora da fare.

04/10/2026 — RAM08 inviato in Harness nuova chat, generazione verificata. Richiesta patch delle sezioni protected-session per dipendenze admission obbligatorie, single-flight prima del gate, ricontrollo dopo prompt, sincronizzazione UID anche su rejection e nested finally per lock/dispose. Nessun codice RAM08 ancora applicato. Inventario consumatori verificato: demo app, firebase-session, factory test e test Firebase; migrare insieme senza default allow. Un solo incarico attivo, raccogliere e riesaminare prima di modificare. RAM07 resta isolato e 793/793 è l'ultima regressione codice, non evidenza di integrazione.

04/10/2026 — RAM07 riesame ricevuto, nessun incarico Harness pendente. Coordinatore isolato applicato con adattamenti Astra: errore identità corrente rifiutato, snapshot emessi verificati, callback rientranti ricontrollate, nessuna soppressione cleanup. 31/31 mirati e 793/793 laboratorio; dettagli COLLAUDI. NON ancora collegato a protected-session: prossimo passo migrazione coordinata dei consumatori, single-flight prima di begin, check prima di unlock/navigate e assertCurrent dopo prompt, invalidazione al lock salvo unlock-start e teardown nested finally. Cambio UID deve continuare a bloccare fisicamente la sessione; il coordinatore da solo scarta soltanto il risultato obsoleto. Nessuna prova browser aggiuntiva.

04/10/2026 — RAM07 prima risposta ricevuta e NON accettata: rejection admission in unlock e throw del controllo ticket dopo sblocco non bloccano conservativamente; safe sopprime errori di pulizia, rientranze non ricontrollate. Inviato unico riesame consolidato e generazione verificata: modulo coordinatore separato con snapshot/invalidazione/latest-wins, rifiuto corrente distinto da obsoleto e test differiti. Nessuna patch RAM07 applicata. Raccogliere risposta senza duplicare incarico; non dichiarare integrata la sessione.

04/10/2026 — RAM07 inviato nella nuova chat Harness e generazione verificata: coordinamento admission/sessione con ultimo navigate vincente, invalidazione al lock/logout/cambio UID, single-flight anche durante admission e ricontrollo ticket dopo prompt Vault. Solo proposta in chat, nessuna patch RAM07 applicata. Unico incarico attivo: raccogliere risposta senza duplicare, verificare trattamento di errori correnti/obsoleti e teardown, quindi migrare consumatori in modo coordinato. RAM06 resta isolato; nessuna nuova prova dichiarata.

04/10/2026 — RAM06 proposta Harness adattata e verificata: firebase-admission.mjs legge esclusivamente la versione policy del proprietario, separando server/cache e rifiutando snapshot malformati e cambio UID. 26/26 mirati, 788/788 laboratorio; dettagli e limiti in COLLAUDI. Nessun incarico Harness pendente. Prossimo passo resta collegamento admission alla sessione con invalidazione/latest-wins, migrazione coordinata dei consumatori e fixture verificate, poi prova UI. Adattatore ancora isolato; server browser non ricostruito, niente accettazione globale o bypass policy.

04/10/2026 — RAM05 riesame ricevuto, nessun incarico Harness pendente. Accettata e applicata soltanto guardia single-flight fisica unlock, con regressione rosso/verde e 784/784 laboratorio (COLLAUDI). Resto proposta NON applicato: navigate non ha ancora sequenza latest-wins, rejection/getTicket e teardown richiedono gestione conservativa; non rompere callsite rendendo gate obbligatorio senza migrazione coordinata. Prossimo passo integrare admission e adapter Firebase con migrazione esplicita dei consumatori/fixture, test delle gare e verifica UI; niente stub policy sempre positivo nel runtime. Server già aperto non ricostruito per questa patch.

04/10/2026 — RAM05 prima proposta riesaminata e NON applicata: stato unlocked duplicato, navigazione tardiva non vincolata all'invalidazione, rifiuto policy senza blocco della vista precedente, single-flight unlock non garantito e stub policy sempre positivo inadatto all'integrazione. Inviato riesame consolidato con contratti e firme reali; generazione verificata in corso. Raccogliere senza duplicare. Nessuna nuova regressione eseguita o correzione runtime dichiarata; migrazione dei callsite e adapter Firebase devono precedere qualunque dichiarazione di integrazione funzionante.

04/10/2026 — RAM-INTEGRATION-05 inviato nella nuova chat Harness; generazione in corso verificata, non duplicare o interrompere. Richiesta proposta di collegamento admission al ciclo protected-session: invalidazione su lock/logout/cambio UID/dispose, controllo dopo await prima di unlock/navigate, nessun bypass implicito o cablaggio pubblico. Astra ha verificato i callsite candidati e il seed: occorre migrazione esplicita dei consumatori e delle fixture, non presumere email/policy già conformi. Nessuna patch RAM05 applicata né nuovi test runtime dichiarati; raccogliere risposta e riesaminare contro sorgente completa prima di applicare. Pulizia legacy resta prima della sessione; Rules/manifest/produzione invariati.

04/10/2026 — RAM04 modulo puro applicato e testato isolatamente, 22/22 mirati strict; Harness concluso, nessun incarico pendente. Prossimo passo integrare adapter policy server/cache e invalidazione con sessione candidata, preservando gate UI e pulizia legacy iniziale; non collegare pubblico prima delle verifiche. Dettagli e limiti in COLLAUDI; modulo non ancora usato dal laboratorio/browser.

04/10/2026 — RAM04: analisi e prima factory ricevute, non applicate. Inviato riesame consolidato e generazione verificata: stato rete strettamente booleano, errori dipendenze fail-closed, versioni policy intere sicure, ricontrollo dopo callback sincroni/await e emailVerified finale. clearLegacyUnlock resta prima della sessione, respinto riordino proposto; nessuna nuova sessione per ogni unlock. Prossimo passo raccogliere modulo puro/test e verificare localmente; nessun cablaggio pubblico. Limite da preservare: presentation gate mostra body prima della policy, non equivale ad autorizzazione Vault/Rules. Un solo incarico attivo.

04/10/2026 — UI RAM03 verificata su Chrome locale (accesso/sblocco/blocco/annulla/logout), dettagli in COLLAUDI. Avviato RAM-INTEGRATION-04 in Harness nuova chat: contratto ingresso protetto per migrazione RAM, preservando reload online, emailVerified, privateAuthGate, passwordPolicyVersion e App Check prima di collegare bootstrap pubblico. Solo analisi/API/estratti mancanti richiesti, nessuna implementazione pubblica autorizzata da questa proposta. Generazione verificata; raccogliere risposta senza duplicarla. Laboratorio loopback attivo (sessione 31943), utente disconnesso.

04/10/2026 — RAM-INTEGRATION-03 applicato dopo riesame Harness e adattamento Astra: shell-commands.mjs collegato a emulator-entry, sei test aggiunti nella suite già registrata senza modificare manifest. 776/776 laboratorio, dettagli in COLLAUDI. Nessun incarico Harness pendente. Prossimo passo: verificare cablaggio effettivo nel laboratorio e proseguire bootstrap RAM globale; non dichiarare già eseguito il collaudo browser della nuova estrazione. Restano tutti i gate del programma e divieti produzione/rilascio.

04/10/2026 — RAM-INTEGRATION-03 inviato nella nuova chat Harness e generazione verificata: estrazione del cablaggio comandi login/unlock/lock/logout/route di emulator-entry in modulo iniettabile, con invalidazione delle continuazioni dopo lock/dispose, single-flight e rimozione listener. Solo proposta/test in chat, nessuna patch applicata ancora. Riesaminare ownership sessione e ripristino busy prima di integrare; non indebolire autenticazione né toccare app pubblica/Rules/manifest. Un solo incarico attivo, non duplicarlo.

04/10/2026 — RAM-INTEGRATION-02 concluso nel perimetro stop: proposta Harness adattata e verificata da Astra, 4 regressioni prima rosse poi verdi, 770/770 laboratorio. Nessun incarico Harness pendente. Proseguire estrazione/integrazione bootstrap RAM secondo programma; non ripetere QA legacy o dichiarare chiusa integrazione globale. Limiti precisi in COLLAUDI, in particolare pulizie stale concorrenti da non considerare certificate.

04/10/2026 — RAM-INTEGRATION-02: consegna recuperata ricaricando la UI inattiva, NON accettata: attendeva la pulizia e montava automaticamente la route, perdendo inoltre whitelist/default/API congelata. Inviato unico riesame consolidato nella nuova chat e verificata generazione attiva: nessun mount pendente o automatico, gestione thenable e reentrancy, preservazione contratti esistenti. Nessuna patch codice applicata, nessuna nuova prova dichiarata; raccogliere la risposta senza duplicare il lavoro e verificarla localmente prima dell'accettazione.

04/10/2026 — RAM-INTEGRATION-02 inviato, Running verificato in Harness nuova chat. Solo proposta in chat per gestire disposer Promise nel percorso stop: abort immediato sincrono, nessun nuovo mount durante pulizia pendente, nessuna ripartenza automatica, errore segnalato nel canale fatale, niente rejection non gestite o doppia pulizia. Preservare comportamento dei disposer sincroni e valutare reentrancy. Nessuna modifica codice ancora applicata a questo bundle; raccogliere e verificare proposta senza duplicare l'incarico.

04/10/2026 — RAM-INTEGRATION-01 consultazione conclusa: applicata solo attesa della pulizia asincrona di mount superato, preservato canale fatale. Wrapper e soppressione errori respinti. Rosso/verde e 766/766 in COLLAUDI. Nessun incarico Harness pendente. Prossimo controllo concreto: contratto disposer asincroni nel percorso stop sincrono, poi estrazione bootstrap; non dichiarare integrata l'app né ripetere QA legacy.

04/10/2026 — RAM-INTEGRATION-01: prima proposta wrapper ricevuta ma NON applicata, perché router.mjs gestisce già errori di montaggio. Riesame correttivo inviato e Running verificato: errore di cleanup restituito da mount obsoleto viene inoltrato all'onError globale che blocca la nuova sessione. Richiesti patch minima e test differiti sul router reale, preservando il blocco su errori correnti. Prima di accettare valutare anche il rischio di residui della vecchia vista: non sopprimere errori di pulizia indiscriminatamente per far passare un test. Nessun codice di questo bundle ancora modificato; un solo incarico Harness pendente.

04/10/2026 — RAM-INTEGRATION-01 inviato e stato Running verificato nella nuova chat Harness «Codici & Password»: proposta solo in chat di controller navigazione candidato (ultimo tentativo, errori asincroni, invalidazione al lock/cambio UID, dispose), nessun accesso a file o strumenti delegato. Astra deve raccogliere/riesaminare modulo e test, verificare l'interazione con router.mjs e onError/onState prima del collegamento ai tre eventi fire-and-forget di emulator-entry. Nessuna patch di questo bundle ancora applicata; non duplicare l'incarico né dichiarare integrata l'app. Login/unlock e sicurezza restano da preservare; Rules/manifest/produzione intatti.

04/10/2026 — seguito: nuova conversazione Harness «Codici & Password» operativa, QA-04-10C ricevuta e valutata, due prove aggiuntive 16/16 in COLLAUDI. Nessun incarico attivo pendente. Riprendere integrazione bootstrap/route RAM e protocolli aperti dal programma; la verifica della pulizia legacy è conclusa nel suo perimetro. Controllo ciclico ogni due minuti riattivato esplicitamente da Diego, senza ampliare autorizzazioni.

04/10/2026 — Diego riapre esplicitamente i lavori tecnici locali già concordati, mantenendo i divieti di rilascio e produzione. Primo checkpoint: rafforzata la pulizia delle quattro voci di sblocco legacy nella candidata RAM; errore su una rimozione non impedisce i tentativi sulle altre, ma continua a impedire l'avvio. Prove e limiti in COLLAUDI. Integrazione globale/M8/PURGE-CAS/MFA/KDF restano aperti; nessuna modifica a Rules base o manifest. Consultazione QA-04-10C non confermata: invio UI bloccato per rischio di accesso a contenuti privati estranei presenti nella sessione Harness; nessuna proposta DeepSeek utilizzata per questo checkpoint.

04/10/2026 — eseguito il perimetro puntuale seguente: compositori corretti e otto suite emulatore ricollaudate con esito positivo; audit statico, regressione laboratorio e confronto SHA256 dei file esclusi superati. Vedere COLLAUDI per numeri e limiti. Nessuna nuova approvazione generica necessaria per questa correzione, nessun permesso implicito di rilascio. Restano distinti i lavori complessivi e i collaudi Edge/ambiente reale; il laboratorio visivo non è stato riavviato.

04/10/2026 — autorizzazione successiva esplicita di Diego: correggere esclusivamente compositori Rules e controlli automatici del laboratorio locale, con dati sintetici; mantenere o rafforzare le protezioni. firestore.rules, storage.rules, manifest e produzione devono restare invariati; nessun commit/merge/push/deploy. Questa autorizzazione risolve il quesito del paragrafo seguente, senza estendere il perimetro al rilascio. Ripetere suite fallite, verificare impronte dei file esclusi e documentare esiti e residui in COLLAUDI.

04/10/2026 — seguito: prima del collaudo Edge occorre risolvere composizione degli overlay Rules aziendali e Storage allegati, attualmente rossi, e audit statico Storage. Il vincolo precedente «niente modifiche protezioni» resta rispettato: nessuna Rules o compositore cambiato in questa ripresa. Per procedere con queste correzioni serve chiarire il perimetro autorizzato sui soli compositori/audit di laboratorio, mantenendo intatti firestore.rules/storage.rules e i divieti di cancellazione. QA-04-10B conclusa, nessun incarico Harness in corso; vedere COLLAUDI.

04/10/2026 — Diego richiede di svolgere autonomamente le prove locali, usando Harness dove possibile, e lasciare per ultime le verifiche Edge da fare insieme. QA-04-10 consultazione conclusa; correzione seed privato verificata, non ancora applicata ai dati sintetici del server già aperto. Proseguire suite emulatore con avvii sequenziali, classificare audit statico Storage rosso senza indebolire protezioni, mantenere aperti i gate reali del programma. Esiti e limiti in COLLAUDI; invariati divieti di Git mutante, deploy e produzione.

28/09/2026 — completata prova browser autenticata dei tredici servizi locali su Chrome desktop/mobile simulato, inclusi cinque roundtrip aggiunti e percorso offline. Non ripetere come mancante questa verifica nel laboratorio. Proseguire migrazione bootstrap/sessione RAM dell'app, M8, PURGE-CAS, MFA sicuro e KDF secondo contratti; Edge fallisce prima di DevTools, gate separato. Nessuna chiusura globale dei sette punti, nessuna autorizzazione online aggiuntiva. Evidenze in COLLAUDI.

28/09/2026 — proseguire dal nuovo `scripts/run-functions-emulator-local.mjs --vault-browser`: configurazione locale diretta disponibile, senza fallback al ponte. Restano da aggiungere prove browser di salvataggio autenticato contro i servizi effettivi (lo scenario indirizzi monta fixture simulate), e risolvere avvio Edge terminato prima di DevTools. Chrome desktop/mobile verificati solo per scenario editor e rifiuti anonimi. Non confondere questa evidenza parziale con chiusura integrazione o sette punti.

28/09/2026 — completato il sottoinsieme export backend Account/profilo, 13/13, con 158 controlli HTTP locali. Non riproporre questi tre export come mancanti. Proseguire integrazione sessione RAM/schermate e M8/PURGE-CAS/KDF, collaudo complessivo; sette punti ancora aperti. MFA autorizzato soltanto in locale: prova custom-token dimostra ricreazione account cancellato, percorso non accettato né attivato. Occorre soluzione alla gara senza cancellazioni compensative di identità o deroga al vincolo conservativo. Evidenze in COLLAUDI; nessun rilascio o Git mutante.

28/09/2026 — contatti privati integrati nel backend locale: ora 10/13 export, HTTP 135 controlli superati, laboratorio 753/753. Proseguire contatti aziendali e indirizzi privati/aziendali, quindi integrazione globale e altri punti autorizzati. Autorizzazione locale MFA confermata; nessuna nuova conferma generica necessaria. Nessun deploy o Git mutante.

27/09/2026 — ricevuta autorizzazione esplicita alla sola progettazione e prova locale della sessione tecnica Firebase per recupero MFA, con dati sintetici e credenziali temporanee soltanto in memoria server. Vedere DECISIONI; nessuna attivazione online. Integrazione backend avanzata a nove export su tredici: aggiunti testo profilo, QR privato/azienda, documenti e utenze private; 129 controlli HTTP complessivi superati negli emulatori, non sommabili ai precedenti. Restano quattro export, integrazione globale e protocolli dei sette punti; non dichiarare completamento o App Check reale verificato.

27/09/2026 — seguito integrazione: aggiunti applyProfileLinkMutation e applyProfileAccountCreate ai veri export locali, ora 4/13. Collegamento/scollegamento e creazione con trasferimento legacy verificati con Auth/Firestore/Functions: 72 controlli HTTP complessivi, inclusi i 24 precedenti. Corretti perdita del link privato, sentinel delete dentro array e mancata rimozione della copia aziendale trasferita; nessuna rimozione senza scelta esplicita. Nove export e bootstrap globale ancora da integrare. Proseguire il programma di sette punti, senza considerare conclusi M8/PURGE-CAS/MFA/KDF o gate esterni. Evidenze in COLLAUDI; nessun deploy o Git mutante.

27/09/2026 — integrazione backend Account: esportate nel codice locale applyAccountNoteMutation e applyAccountStandardMutation con auth e App Check obbligatori, dipendenze incluse nel bundle Functions e errori depurati. 24 verifiche HTTP sugli export reali negli emulatori superate; non è attestazione App Check reale né migrazione delle schermate/Rules legacy. Inventario aggiornato: 2/13 export presenti, 11 ancora mancanti; VS-P0-01 e sessione multipagina aperti. Corrette inoltre ricevute e identità nella creazione candidata di Account dal profilo, con rosso/verde. Esiti in COLLAUDI. Proseguire le integrazioni restanti e i protocolli M8/PURGE-CAS/MFA, senza scambiare questo checkpoint per chiusura globale.

27/09/2026 — M8, preparazione Storage: namespace restoreObjects ora riservato al server nelle Rules locali; helper candidato uploadStage con digest e precondizione ifGenerationMatch:0, non esportato né collegato all'app. NON usare il caricamento client basato su resource == null: prova concorrente emulata fallita. Anche il probe Admin SDK ha dimostrato che l'emulatore installato ignora ifGenerationMatch:0; non considerare certificata la precondizione con questo laboratorio. Dettagli e prove in COLLAUDI. Restano trasporto autenticato, pubblicazione atomica, ripresa/lettori/purge coordinati e prova della precondizione su ambiente Storage separato autorizzato. Nessuna attivazione parziale o completamento globale.

27/09/2026 — protezione Aziende: il divieto temporaneo di hard-delete è ora applicato anche nelle Rules, escludendo il documento Azienda dal permesso generico ricorsivo. Emulatori Aziende 4/4 e Firestore 73/73. Non chiude 3B: anche l'azienda vuota resta non eliminabile fino al protocollo server coordinato con Account/allegati/ripristino. DeepSeek Harness consultabile ma invio disabilitato («Scegli l'area di lavoro»); nessun nuovo incarico inviato, nessun permesso cambiato. Proseguire gli altri lavori locali; evidenze in COLLAUDI.

Seguito R22: chiuso anche il controllo preventivo frontend dei tipi backup, prima di qualsiasi chunk inviato; 51/51 mirati e 107/107 backup. Non ripetere come mancante questa guardia. Prossimo lavoro resta integrazione M8 coordinata; i due nuovi helper non sono un ripristino operativo e non autorizzano attivazione parziale.

27/09/2026 — R22, lavoro ancora aperto: corretta nel decoder backend reale la conversione silenziosa di byte non validi e date normalizzate; prove rosso/verde, Functions 353/353 in COLLAUDI. Aggiunte due primitive candidate non collegate per prenotazione/verifica file e riscrittura controllata dei riferimenti. NON attivare lo staging da queste sole primitive: mancano Rules immutabili, pubblicazione atomica, ripresa/preview, lettori legacy e coordinamento purge/pulizia. R22 DeepSeek ricevuto e riesaminato da Astra; proposta non accettata integralmente. Proseguire integrazione M8 e gli altri lavori autorizzati; nessun completamento globale né nuova approvazione generica richiesta.

27/09/2026 — seguito R21: riesame correttivo DeepSeek ricevuto e consultazione conclusa; nessun incarico pendente. Non accettate come decisioni prodotto la sola cancellazione logica o la pulizia manuale proposta. Il protocollo comune resta da implementare. Aggiunta guardia allegati privi di storagePath valido: nessuna omissione silenziosa prima del purge, prove rosso/verde e regressione Functions 335/335. Non è chiusura della concorrenza purge/ripristino né del programma globale.

Checkpoint 27/09/2026 R21: applicate solo due guardie purge verificate (pianificabilità prima dei passi distruttivi, nessun unlink/successo se Account ricreato); 333/333 Functions e 5/5 emulatori in COLLAUDI. Non chiamarle soluzione PURGE-CAS: restano Storage/recursiveDelete fuori transazione. DeepSeek consultato Read Only, proposta iniziale respinta per inventario non chiuso, query errata, generation convertita a Number e lock incompleto; un riesame correttivo richiesto. Nessuna attivazione di marker o nuovo protocollo, nessuna modifica Rules. Proseguire dal protocollo comune, non ripetere la regressione già conclusa.

Checkpoint 27/09/2026: rivalidazione sorgente backup 105/105 e cinque banchi emulatori ripristino corretti/verificati; completata anche la coda della regressione da Vault ad Account standard, evidenze COLLAUDI. Non ripetere quella coda come ancora ineseguita. Proseguire protocolli M8/PURGE-CAS/MFA e integrazione globale; le caratterizzazioni verdi non chiudono i difetti. Recupero MFA obbligatorio confermato, nuova sessione tecnica server non approvata implicitamente dalla richiesta di spiegazioni. Nessun rilascio o Git mutante.

Checkpoint 27/09/2026: guardie MFA e input purge verificate, Functions 332/332; evidenze in COLLAUDI. Proseguire protocollo MFA con soli fattori originari e ripresa approvata, coordinamento M8/PURGE-CAS e integrazione globale. Non scambiare la caratterizzazione del codice consumato dopo errore Auth per correzione. Nessuna nuova approvazione generica necessaria; nessun rilascio.

27/09/2026 — Diego conferma alternativa 1 MFA: completare il recupero preservando i fattori aggiunti dopo l'avvio; nessuna accettazione del rischio concorrente, nessuna esclusione della funzione approvata. Non dichiararla pronta prima delle prove. Confermata ripresa di 15 minuti con nuova password; continuare i lavori indipendenti già autorizzati. Decisione registrata in DECISIONI, quesito risolto in M10; non è attestazione di correzione tecnica.

Checkpoint 27/09/2026 successivo a R17: ricevute syncRecords migrate nel solo codice al namespace root protetto, binding completo e CAS ripristino; 328/328 Functions e 4/4 emulatore, dettagli COLLAUDI. Nessuna migrazione dati. R17 chiusa senza falsa equivalenza fra read-back e precondizioni Storage; R18 consultazione DeepSeek sola lettura sulla primitiva Auth per MFA. Restano protocolli M8/PURGE-CAS/MFA e integrazione globale; non confondere ricevute syncRecords con completamento di quei protocolli. Nessun rilascio.

Checkpoint 27/09/2026 R15/R16: buffer allegati, owner recupero e integrazione PDF completati nel perimetro documentato in COLLAUDI; non ripetere il porting PDF come assente. R17 consultazione DeepSeek Read Only sul protocollo M8 conservativo stage/hash/create-if-absent e relativi conflitti con purge/upload; Astra solo writer/verificatore. Nessuna nuova decisione generale necessaria. Restano implementazione protocolli, sessione multipagina, prove integrate e riconciliazione; nessuna conclusione globale o rilascio.

Checkpoint 27/09/2026 D5/R13: completata localmente protezione autorità Account nel vero ripristino, preview e avvertenza UI; test in COLLAUDI. Risposta Diego ricevuta: massimo intervallo avvisi 30 giorni, registro sempre 30; validazione configurazioni e salvataggio applicata senza migrazione dei dati storici. Superata la precedente indicazione di scelta frequenza ancora pendente. Restano da completare i protocolli tecnici M8/PURGE-CAS/MFA e integrazione globale già autorizzati; nessuna chiusura globale e nessun rilascio.

Checkpoint 27/09/2026 successivo a R13: registro collegato ai sender e verificato (Functions 304/304), eccezione frequenze oltre 30 giorni isolata e non risolta con retention implicita. M8 buffer import/export corretti, 96/96 regressioni backup; staging/ripresa non implementati. Prossimo lavoro tecnico: protocollo M8 coordinato con percorsi Storage, CAS Firestore, ricevute root protette, lettori e writer concorrenti; non applicare la proposta di copia canonica prima del commit, né dichiarare risolto M8 dai test di caratterizzazione. Consultazione DeepSeek conclusa senza delega implementativa. Restano altri protocolli del programma unificato e gate; nessuna nuova approvazione generica necessaria e nessun rilascio autorizzato.

Checkpoint 27/09/2026 R12: repository/provider/SDK/ponte autenticato/Storage ora composti nella entry locale, prove in COLLAUDI. Superato il precedente prossimo passo R11/R12; non rieseguire come lavoro mancante. Picker browser resta non verificato per permesso estensione; altre prove proseguono. R13 attivo: integrare registro opaco destinatario/canale secondo decisione 4, evitando che successo parziale globale sopprima retry e che invii concorrenti siano conteggiati come esattamente-una-volta. DeepSeek solo chat Read Only, Astra writer/verificatore. MFA-RESUME analisi respinta per race Auth: protocollo sicuro ancora da completare, non chiedere di riapprovare la decisione 5. Restano protocolli conservazione/ripristino, integrazione multipagina e gate globali; nessun Git mutante o deploy.

Checkpoint 27/09/2026 R11/R12: protezione UI cancellazione Azienda verificata anche con conferma differita e cambi identità; non abilita eliminazione sicura lato server. Repository allegati candidato aggiunto e provato ma ancora non montato. Prossimo passo tecnico: trasporto SDK confinato, bridge autenticato upload/remove e Storage emulato, poi composizione provider nell'entry e verifica completa del percorso. Non usare mock o trusted client come sostituto dell'integrazione. Restano attivi tutti i protocolli del programma unificato sotto; nessun consenso ulteriore richiesto per lavori già autorizzati, nessuna chiusura globale.

**27/09/2026 — ordine unificato attivo:** completare autonomamente correzioni, integrazione e prove locali secondo le conferme 1A–5 in DECISIONI. M8 riaperto; non chiedere nuovamente approvazioni già date. Sequenza: protocolli di conservazione/concorrenza e ripristino; pulizie confinate, anti-duplicati e recupero MFA; collegamento della candidata Vault/backend/route; regressione e riconciliazione finale; consegna di app locale integrata per controlli di Diego, distinguendo emulatori e limiti esterni. Sequenza affinabile per dipendenze senza cambiare decisioni. Lingue/AI/Excel esclusi e rinviati. Solo dati sintetici; 31 MD invariati; nessun Git mutante o deploy. Decisioni organizzative/legali e verifiche distribuite/fisiche non si considerano approvate o superate da queste conferme. Checkpoint sotto storici.

Checkpoint 27/09/2026 R10-INTEGRATION-INVENTORY: inventario statico BLOCKED registrato in AUDIT, separato dai test verdi. Tredici callable candidate hanno soltanto il ponte locale; provider allegati ancora non composto nell'entry. Prossimo lavoro tecnico: integrazione confinata del provider allegati con repository/servizio della candidata, poi adattatori e parità route. Non copiare attestazione sintetica o promuovere la demo come bootstrap completo. Nessun nuovo consenso richiesto per questi lavori locali, nessun rilascio autorizzato.

Checkpoint 27/09/2026 R10-ATTACH-SELECTION: corrette e verificate sei regressioni nella source/view allegati candidata; laboratorio 749/749. Riesame DeepSeek concluso in sola chat, nessun incarico pendente. Riprendere composizione delle route e censimento gate: i servizi candidati non vanno trattati come handler produttivi già esportati. Non dichiarare conclusi bootstrap multipagina, VS-P0-01 o riconciliazione globale sulla base dei test del laboratorio.

Checkpoint 27/09/2026 R10-SESSION-LIFECYCLE: sessione candidata proprietaria di timer/listener; preparazione offline riconnessa solo per UID e sessione già attivati, revocata da clear. Accettazione locale e limiti in COLLAUDI. Nessun incarico DeepSeek pendente. Prossimo confine: composizione delle route candidate mancanti nel bootstrap e censimento dei gate; non attivare la candidata come sostituzione multipagina incompleta, né riaprire decisioni già approvate o i difetti appena corretti.

Checkpoint 27/09/2026 R10-BINARY-BRIDGE: completato collegamento allegati binari nel candidato RAM e verificato con Auth/Firestore emulati; evidenze in COLLAUDI, stato in STATO. Proseguire integrazione bootstrap e riconciliazione globale; non equiparare 736 test di laboratorio a chiusura dei gate. Restano sospese solo decisioni nuove su sicurezza/retention già raccolte; nessuna autorizzazione a commit, push o deploy.

> Revisione documentale: 23/09/2026. Base delle fonti: `2900ccc0bbd83997de8e50d260b1868f33bc5e38`.
> Indice e autorità: [LEGGIMI](../LEGGIMI.md). Stato verificato e limiti: [STATO](STATO.md).

## Stato esecutivo

**27/09/2026 — checkpoint R10-ATTACH-CANCEL:** completato il sottoinsieme locale di revoca e pulizia buffer della source allegati; laboratorio 732/732, limiti in COLLAUDI. Consultazione DeepSeek in sola chat conclusa, nessun incarico attivo. Non equivale a integrazione del candidato: proseguire collegamento bootstrap/route e censimento gate previsti sotto; non riaprire le correzioni già accettate né considerare chiuso VS-P0-01.

**27/09/2026 — ripresa tecnica RICONCILIAZIONE-10:** buffer delle anteprime candidate corretti con prove rosse/verdi, laboratorio 726/726; PURGE-CAS riprodotto soltanto con interleaving sintetico. Non sostituire il P0 con la vecchia demo real-lists-entry: integrazione reale candidata passa da firebase-session/emulator-entry e resta incompleta. Prossime attività: definire il collegamento delle route candidate al bootstrap senza persistenza legacy e completare il censimento dei gate; coordinamento purge/restore da progettare senza assumere decisioni M7/M8. Nessun nuovo consenso necessario per gli altri controlli locali autorizzati, nessun rilascio.

**27/09/2026 — seguito RICONCILIAZIONE-10:** archivio verificato anche nel browser isolato con backend sintetico (non E2E Firebase); history 110/110. Guardia degli allegati aziendali incorporati applicata e provata; dettagli in COLLAUDI/AUDIT. Recupero MFA con errore Auth riprodotto, non risolto: scelta di protocollo in M10. Proseguire sugli altri lavori indipendenti; riconciliazione complessiva e preparazione al rilascio non concluse.

**27/09/2026 — RICONCILIAZIONE-10 operativa:** registro in AUDIT e nuove evidenze in COLLAUDI. Guardie avatar e segnalazione errori archivio corrette localmente e provate; restano verifiche browser e altri rilievi del registro. Proseguire senza dichiarare conclusa la riconciliazione; preservare i limiti sulle decisioni di conservazione e sui gate esterni.

**27/09/2026 — ordine pre-finale aggiunto da Diego:** completare il programma documentato e svolgere la riconciliazione completa descritta in PROGRAMMA prima dei filoni lingue/AI/Excel. Censire anche i difetti confermati da test verdi, correggerli nel perimetro autorizzato e verificarne realmente la risoluzione; non segnare chiusi i gate senza evidenza. Prima consegna richiesta: inventario riconciliato in AUDIT e avanzamento attendibile, senza percentuale arbitraria. Il possibile rinvio delle tre funzionalità a dopo rilascio non è ancora una decisione definitiva né un'autorizzazione al rilascio.

**27/09/2026 — PREPARAZIONE-09 in corso:** ordine autonomo di Diego registrato in DECISIONI. Ambito: regressioni locali, correzioni autorizzate, distinzione fra difetti e decisioni prodotto. Ritentativi degli esiti incerti approvati; durata/metadati del nuovo registro anti-duplicati non approvati implicitamente. Correggere banchi obsoleti senza indebolire assert o budget. Conservare 31 MD e working tree. Nessun commit/merge/push/deploy; non dichiarare pronta la candidata prima dei gate. Budget del caricamento iniziale corretto e verificato automaticamente; restano prova browser del caricamento differito, contratto anti-duplicazione e gate esterni.

**Chiusura controlli locali richiesti — 26/09/2026, con rilievo:** completato il seguito autorizzato «procedi fino a fine controllo»: Node 22.16.0, test Functions 289/289, frontend/endpoint 28/28 e callable emulatori 6/6. Individuati tentativi duplicati sotto sovrapposizione nei canali destinatari push/email, riprodotti e documentati senza introdurre registri/retention o cambiare politiche. Non è accettazione anti-duplicazione né rilascio. Prossimo eventuale incarico: contratto esplicito per prenotazione degli invii, fallimenti ambigui e conservazione; non estendere automaticamente il registro N1. Evidenze/limiti in COLLAUDI; nessun intervento utente necessario per completare i controlli qui eseguiti.

**Prove residue NOTIFICHE-08 — completate localmente, 26/09/2026:** su richiesta di Diego estesa la copertura del recupero senza cambiare politiche/runtime. Functions 286/286; sei scenari callable negli emulatori superati e processi arrestati. Scheduler e sender provati insieme con orologio e servizi simulati, non consegna remota. Evidenze in COLLAUDI; restano fuori certificazione Node 22, provider/dispositivi reali e concorrenza distribuita. Nessun deploy o Git mutante.

**NOTIFICHE-08 retry totale — completato localmente, 26/09/2026:** applicata la regola confermata da Diego: zero invii accettati e almeno un errore FCM server-unavailable/internal-error non avanzano lastRecipientPushNotifiedAt; il controllo giornaliero esistente può ritentare mentre la scadenza è eleggibile. Successi parziali, token invalidi, assenza device, altri errori e canale email invariati. Nessun nuovo registro, timer, retry immediato o migrazione. Functions 283/283; esiti/limiti in COLLAUDI. Nessun deploy o dato reale; restano separati recupero selettivo dei parziali e collaudo di consegna reale.

**NOTIFICHE-08 calendario — implementato e verificato localmente, 26/09/2026:** dopo il «sì» di Diego (DECISIONI), helper Europe/Rome collegato ai sette percorsi degli avvisi: frequenza push, marcatori proprietario/destinatari/email, selezione push di prova, scheduler e creazione scadenza. Giorni date-only letterali, differenze civili senza DST, date invalide escluse. Proposta/revisione DeepSeek in Read Only consolidata da Astra, che applica e verifica. Nessuna migrazione di registrazioni, cambio destinatari/ritentativi o distribuzione. Restano separati retry, invii reali e validazione UTC del rinnovo ricevute; dettagli ed esiti in STATO/COLLAUDI. I checkpoint sotto sono storici.

**NOTIFICHE-08 — checkpoint in attesa di scelta calendario, 26/09/2026:** correzione minima dei due log interni email applicata e accettata localmente da Astra dopo test Functions 271/271 e revisione statica DeepSeek senza errori bloccanti. Documentazione 11/11, 31 MD e 606 collegamenti; diff-check senza errori. La proposta di calendario non è applicata; occorre scegliere il giorno di riferimento backend (raccomandato Europe/Rome) e riconoscere che i marcatori vecchi, privi di fuso, non sono ricostruibili con certezza. Non migrare dati né alterare retry in modo implicito. Invii parziali, tentativi nel giorno zero e registro per destinatario restano fuori dalla patch minima. Nessun rilascio; automazione resta in pausa.

**NOTIFICHE-08 — IN CORSO, 26/09/2026:** Diego autorizza con «procedi» l'approfondimento locale dei residui date e invii falliti. Contratto Astra: riprodurre differenze fra giorno di calendario, fuso del processo e marcatori; valutare correzioni minime senza cambiare destinatari, autorizzazioni, frequenze, giorno zero o introdurre migrazioni/registri/politiche retry e retention. DeepSeek propone in chat in Read Only; Astra applica e verifica con dati sintetici. Le scelte di prodotto non definite vanno distinte dai difetti tecnici, non risolte implicitamente. Conservare working tree e 31 MD; niente manifest/protezioni, dati reali, credenziali, Git mutante o deploy. Automazione precedente resta in pausa. Nessuna accettazione di questo nuovo bundle ancora registrata.

**COLLAUDO-07 — CONCLUSO nel perimetro di collaudo locale, 26/09/2026:** completate regressioni Functions, Rules Firestore/Storage, copertura simulata push/email/scheduler e sei scenari callable HTTP in emulatori isolati. Riprodotto e corretto escaping HTML delle email; prove e limiti in STATO/COLLAUDI. DeepSeek ha proposto e revisionato in sola lettura; Astra ha applicato, verificato e accettato questo bundle. Non è chiusura dei gate prodotto o rilascio, né certificazione di consegna reale, concorrenza distribuita o Node 22. Nessun intervento utente necessario per i collaudi qui completati. Nessun deploy, Git mutante, produzione, credenziale reale, nuova politica purge/backup, nuovo MD o modifica manifest/protezioni; automazione precedente resta in pausa.

**Estensione collaudo locale conclusa, 26/09/2026:** chiusi i residui autorizzati di accesso, apertura vault, navigazione/logout e visualizzazione mobile dei promemoria con pagine originali e soli emulatori. Esiti e limiti in STATO/COLLAUDI. Nessun rilascio o certificazione generalizzata di flussi non esercitati; automazione precedente resta in pausa.

**Estensione collaudo autorizzata, 26/09/2026:** Diego risponde «procedi» al passo di integrazione locale. Banco promemoria con Auth/Firestore emulatori e dati sintetici eseguito: 10/10 verifiche DOM, senza distribuzione o credenziali reali. Restano prova dell'app completa (bootstrap privato/vault inclusi) e controllo visuale/mobile; il banco modulare non le sostituisce. Nessuna riapertura di CORREZIONI-05 o autorizzazione a deploy.

### CONCLUSO NEL PERIMETRO LOCALE — PROMEMORIA-06

**Accettazione locale Astra, 26/09/2026:** completata correzione della proiezione dei promemoria e calendario Home/lista, con paginazione di 10 voci dopo deduplicazione, senza perdere i successivi. Verifiche e limiti in STATO e COLLAUDI. Nessuna modifica ai produttori backend, nessuna migrazione, commit o distribuzione. Il collaudo dei moduli nel browser usa servizi simulati, non certifica Firebase/push o app distribuita. Automazione precedente resta in pausa.

**Consolidamento tecnico Astra, 26/09:** sostituzione visibile tramite proiezione in lettura degli eventi esistenti per identità della scadenza; non occorre cancellare eventi storici né riusare gli ID di consegna push. Le proposte di record backend stabile non sono applicate: introdurrebbero interazioni ulteriori con risoluzione/rinnovo concorrenti. Produttori, storico persistito e politiche push/email restano invariati; selezione del promemoria corrente, calendario, aggiornamento della vista e isolamento della sessione sono il perimetro della correzione.

**Soglia confermata il 26/09/2026:** applicare la decisione in DECISIONI: «Scade oggi» per tutto il giorno di calendario; Urgenze soltanto dal giorno successivo, uniformando Home e lista. Ripresa dopo il chiarimento, senza ulteriori autorizzazioni per questa correzione locale.

**Autorizzazione Diego, 26/09/2026:** «procediamo anche con questo passaggio?» dopo conferma che la segnalazione promemoria era ancora aperta. Autorizzate verifica, correzioni e test locali sintetici; nessun dato reale, commit, merge, push o deploy. CORREZIONI-05 resta concluso, non ripetere la revisione generale.

**Contratto Astra:** un solo promemoria corrente per identità stabile della scadenza e destinatario/contesto, mai per solo nome. Nuovo avviso sostituisce quello precedente (esempio 21→14→7 giorni); ultimo resta visibile fino al passaggio della scadenza nelle Urgenze, senza presenza simultanea nelle due sezioni. Data e giorni devono riflettere la scadenza corrente e il tempo attuale. Scadenze diverse omonime restano distinte. La sostituzione riguarda esclusivamente il promemoria: vietato cancellare o modificare la scadenza originale come effetto della deduplicazione. Preservare confini UID, permessi delle scadenze ricevute, completamento/rinnovo e correzioni N1. Conservare le regole di calendario/fuso già contrattualizzate; segnalare conflitti invece di inventare nuove soglie.

**Esecuzione:** DeepSeek propone in chat patch concrete e test, canale Read Only invariato; Astra unico applicatore/verificatore. Ambito home/riepilogo/Urgenze, produttori `deadlineNotifications` e helper/test strettamente pertinenti, a partire da `functions/index.js` e moduli home/scadenze. Prima ricostruire identità e flussi reali; nessuna migrazione/bonifica di record produttivi o nuova politica email/push/retention. Test: successione 21/14/7, duplicati e eventi fuori ordine, modifica data, giorno di scadenza/Urgenze, omonimi, sorgente intatta, cambio utente e ricevute. Preservare working tree e 31 MD; niente nuovi MD, manifest/protezioni, purge/backup o versioni. Automazione precedente resta in pausa, non riattivata implicitamente.

### CONCLUSO NEL PERIMETRO LOCALE — CORREZIONI-05

**Accettazione Astra, 25/09/2026:** D3, D1, N1 e verifica di compatibilità C1 completati nel perimetro delle correzioni e prove locali autorizzate. Esiti e limiti in STATO e COLLAUDI; le voci seguenti conservano la sequenza storica dei contratti. Non è approvazione di rilascio o certificazione end-to-end: restano collaudi browser/dispositivi, combinazioni distribuite e gate prodotto purge/backup. Mettere in pausa la supervisione; nessun ulteriore incarico DeepSeek, commit, merge, push o deploy.

**CORREZIONI-05-C1 — contratto compatibilità locale, 25/09/2026:** dopo le prove N1, verificare in modo mirato copie client/backend miste per `expectedOwnerUid`, anteprima/ripristino e ricevuta/notifica N1. Conservare i confini UID e il comportamento fail-closed: mai rendere opzionale una prova di proprietario per far funzionare vecchie PWA, mai inferire una ricevuta da audit/email/UID client. DeepSeek prepara matrice con riferimenti di codice e test mancanti concreti; eventuale patch minima solo in chat, Astra applica/verifica. Distinguere incompatibilità sicura da regressione correggibile, vecchie accettazioni prive di ricevuta da nuove, Rules precedenti/correnti e client senza consumer N1. Non progettare un rilascio operativo né modificare versione, cache, manifest, protezioni, purge/backup, PDF o altri bundle. Nessuna revisione globale ripetuta, nessun servizio/dato reale; N1 e compatibilità non ancora accettati complessivamente.

**N1 visibilità, 25/09/2026:** riscontrato nel main il renderer notifiche senza chiamante. Per completare la notifica in-app già nel perimetro, assegnata a DeepSeek proposta client minima per sole revoche N1 (tipo e prefisso dedicati), lifecycle autenticazione/gate/cambio UID/logout/pagehide, un avviso per volta, conferma che modifica solo `read` dello stesso destinatario. Vietati auto-healing account, riattivazione notifiche storiche generiche, interventi sui promemoria scadenze, nuove politiche o manifest. Patch e test in chat; Astra applica/verifica, N1 resta aperto.

**N1 integrazione, ripresa 25/09/2026:** approvata da Diego la finestra anti-duplicati di 30 giorni (DECISIONI). Astra prepara il bundle backend/Rules/test in sola lettura per DeepSeek: ricevuta server atomica, compatibilità dei full-replace tramite sola rimozione consentita (mai creazione/alterazione client), notifica generica in-app solo su revoca verificata e registro atomico separato dalla notifica cancellabile; scarto degli eventi fuori finestra e pulizia limitata ai soli marcatori N1 scaduti. Nessuna modifica alle politiche generali di backup/purge o alla conservazione delle notifiche. Patch da applicare e verificare localmente, nessun deploy.

**Ultimo esito N1-PURE, 25/09/2026:** fondazione pura applicata da Astra, 8/8 test sintetici superati; DeepSeek ha terminato la consegna. Nessun collegamento al runtime. Prossimo passo: definire contratto integrazione e decisione conservazione/deduplicazione, senza considerare N1 risolto. Dettagli e limiti in STATO; il passo preparatorio seguente è storico.

**Passo corrente N1, 25/09/2026:** autorizzazione estesa ricevuta; DeepSeek prepara N1-PURE, patch in chat per validatore puro della ricevuta server e decisione conservativa di eleggibilità della revoca, con test sintetici. Ambito `functions/invite-acceptance-receipt.js` e relativo test, nessun collegamento runtime o scrittura persistente. Astra applica/verifica. Contratto di integrazione ancora aperto: full-replace dei vecchi client, fonte protetta, deduplicazione e conservazione; non introdurre implicitamente TTL o registro indefinito. I checkpoint di preparazione sotto sono precedenti a questa ripresa.

**Estensione autorizzata da Diego, 25/09/2026:** «autorizzo» alla progettazione, correzione e test locali del collegamento protetto lato server fra specifica istanza di invito e accettazione, necessario a N1. Astra definisce il contratto di sicurezza; DeepSeek resta consulente in sola lettura, Astra unico applicatore/verificatore. Nessuna autorizzazione a produzione, commit o deploy. Eventuali decisioni nuove sulla conservazione vanno sottoposte a Diego prima di implementarle. Ripresa N1 dalla progettazione del legame autorevole, senza assumere affidabili auditRef, guestUid o status modificabili dal client; compatibilità e vecchi inviti da trattare esplicitamente.

**Avanzamento 25/09/2026:** D3 e D1 accettati da Astra nel perimetro locale, con prove e limiti in STATO. N1 in preparazione: analisi mirata DeepSeek del confine di fiducia delle notifiche guest, senza patch prima della decisione Astra. Occorre una fonte server autorevole del destinatario e della revoca, non fidarsi automaticamente degli UID scritti dal client; valutare deduplicazione, reinvito ed eventi fuori ordine. Nessuna nuova email/push, decisione purge/backup o migrazione implicita. Poi compatibilità. Nessun via libera a integrazione o rilascio.

**CORREZIONI-05-D1 — contratto Astra:** il rendering delle condivisioni aziendali non deve scrivere il record. Rimuovere l'auto-healing di `renderGuests` che persiste un array in `sharedWith` a partire da una fotografia potenzialmente superata: nessuna sostituzione con altra scrittura dal rendering. La mappa canonica persistita resta invariata; array legacy possono essere letti per visualizzazione senza migrazione automatica. Non ricostruire ACL, grant, contatori o destinatari da dati UI/inviti letti prima di modifiche concorrenti. Conservare revoca transazionale e guardie sessione, non introdurre nuovi stati/protocolli di condivisione. Ambito: `dettaglio-azienda-sharing.js` e test locali pertinenti; helper soltanto se strettamente necessario. Test sintetici: zero scritture da rendering con inviti accettati/rifiutati, input non mutato, revoca/reinvito/cambio ciclo concorrenti non sovrascritti, sessione scaduta e sola lettura, regressioni revoca. Niente migrazione dati reali, Rules/Functions, formato crittografico, dipendenze, manifest o nuovi MD. DeepSeek propone patch in chat; Astra applica, verifica e accetta.

**Autorizzazione Diego, 25/09/2026:** «Autorizzo», riferito a correggere i problemi individuati e svolgere test locali con DeepSeek sotto supervisione Astra, senza commit, merge, push o deploy. Questa autorizzazione supera il precedente limite di sola revisione, non apre produzione o nuove funzionalità.

**Base e conservazione:** ramo integration/vault-shell-v127-security, HEAD 2900ccc0; working tree con riordino 71→31 e modifiche preesistenti a documentazione, package/script/test, da preservare. Nessun reset, stash, modifica delle protezioni, nuovo MD o variazione del manifest.

**Sequenza:** primo bundle D3, impedire qualsiasi salvataggio di un Account privato/aziendale dopo errore di decifratura dei campi, senza cifrare sentinelle o perdere il ciphertext originale; poi D1, formato canonico delle condivisioni con gestione della concorrenza; quindi notifiche backend e compatibilità client/backend, previa definizione del contratto da Astra. Questioni di prodotto non risolte su purge/backup restano gate, non decisioni implicite.

**CORREZIONI-05-D3:** DeepSeek prepara patch e test in chat tramite relay in sola lettura; Astra applica e verifica. Ambito: form_account_privato.js/form-privato-save.js e form_account_azienda.js/form-azienda-save.js nei rispettivi moduli Frontend, helper strettamente necessario e test locali dedicati sotto tests. Niente cambi crittografia/schema, Rules, Functions, versione, dipendenze, dati reali o servizi. Criteri: errore di un solo campo blocca tutte le scritture; impossibile aggirare il blocco ripremendo Salva; caricamento riuscito e creazione invariati; cambio UID/lock e percorso profileContactLinkDraft preservati; test sintetici negativi e regressioni. Letture: LEGGIMI, STATO, SICUREZZA, contratti pertinenti VAULT e PROFILO_E_ACCOUNT, evidenze D3 in AUDIT. Aggiornare solo documenti pertinenti esistenti dopo esito. Nessuna auto-approvazione; consegna DA_VERIFICARE.

### REVISIONE CONCLUSA — STABILIZZAZIONE-04; integrazione non approvata

**25/09/2026 07:47 Europe/Rome:** Astra accetta la consegna rettificata della revisione statica, non l'idoneità al rilascio. Esito e limiti registrati in AUDIT/STATO; restano modifiche/verifiche richieste, nessuna fase 3–5 avviata. Supervisione periodica da mettere in pausa come richiesto al completamento. Non riattivare DeepSeek per ripetere letture concluse. Implementazione e rilascio richiedono un successivo incarico; AI/vocale e revisione lingue restano rinviate. Le voci seguenti sono lo storico dei passi precedenti.

**Passo corrente, 24/09/2026 22:22 Europe/Rome:** relazione rettificata e proposta documentale DeepSeek consegnate; Astra ha registrato in AUDIT inventario, prove correnti/storiche, rischi statici e limiti, correggendo data e generalizzazione della copertura. Nessun worker attivo dopo consegna. Resta la verifica finale di accettazione della revisione da parte di Astra, senza integrazione o rilascio. Non ricominciare le letture già riconciliate né confondere i checkpoint storici con nuovi buchi. AI/vocale e successiva revisione finale lingue restano rinviate; nessuna modifica applicativa o operazione Git mutante.

**Passo corrente, 24/09/2026 21:55 Europe/Rome:** ricevute le consegne di lettura riconciliate per 87 test radice, 22 script e 37 file Functions (13 runtime, 24 test), inclusi gli intervalli prima mancanti. Sono evidenze di lettura, non nuove esecuzioni né accettazione complessiva. Frontend: 16 LETTO, 2 PARZIALE, 41 INCERTA su 59 nel rapporto corrente; DeepSeek osservato in generazione sul blocco di 11 moduli settings (backup, archivio, salute credenziali e impostazioni), con obbligo di completare intervalli e confronto MD. Restano riconciliazione globale e valutazione dei rilievi. Quattro osservazioni Functions su email HTML, concorrenza scadenze, recupero MFA e scansione utenti restano DA_VERIFICARE e risultano preesistenti secondo il confronto DeepSeek con base/master; non sono difetti nuovi accettati. Nessun commit, merge, push, deploy o intervento applicativo.

**Passo corrente, 24/09/2026 21:29 Europe/Rome:** ricostruite evidenze per path del laboratorio: completati 14 test senza evidenza e nove prepare con precedente output troncato, più buco 41–99 del test QR. Consegna 268 testi con evidenze e due font solo metadati; accettato avanzamento di lettura, non collaudo o chiusura globale. DeepSeek Running sulla riconciliazione dei 87 test radice e 22 script modificati, consultando soltanto le due sessioni progetto precedenti per recuperare comandi/range realmente stampati; primo gruppo operativo audit/runner residui. Nessuna esecuzione runner, emulatore, servizio o Git mutante. Functions/Frontend e inventario globale ancora da confrontare con 2A.

**Passo corrente, 24/09/2026 21:13 Europe/Rome:** sessione «Revisione persistent-vault-shell fase 1» ha consegnato letture per infrastruttura/sessioni/profilo/azienda/account-QR/allegati, ma copertura globale NON accettata. Astra ha ispezionato il comando d'inventario: assegnava LETTO per default a ogni testo, senza prova per path, e contava righe non vuote e font. Metodo respinto; successiva ricostruzione E1/E2 ancora contraddittoria con fascia DA_RISCONTRARE non enumerata. DeepSeek Running per estrarre i due elenchi espliciti, evidenze incerte e differenza reale, senza rilettura massiva. Nessuna chiusura dei 270 o revisione complessiva; tutti i gate applicativi precedenti restano aperti. Nessuna modifica applicativa o Git mutante.

**Passo corrente, 24/09/2026 20:50 Europe/Rome:** consegna recupero/importazione include ora README da blob HEAD; conteggi globali precedenti non accettati. Aperta sessione DeepSeek distinta con prompt iniziale «Revisione persistent-vault-shell STABILIZZAZIONE-04», sola lettura verificata e generazione attiva. Prima fase: infrastruttura/confini del laboratorio (entry, runner, build/serve, configurazioni, emulatori/SW e test pertinenti), inventario disgiunto dei 270 path e successivi bundle funzionali. Non eseguire i runner; verificare isolamento tramite sorgenti, senza certificazione da soli nomi host/progetto. Vecchia sessione «Collaudo runner e laboratori ramo» conclusa e non attiva. Test radice e inventario globale restano da riconciliare.

**Passo corrente, 24/09/2026 20:45 Europe/Rome:** DeepSeek consegna inventario dei 39 file offline-sync dichiarati integralmente letti, dopo completamenti richiesti; ritirato L1 perché il coordinatore fornisce l'adattatore `checkCurrent`. Avanzamento di lettura, non esecuzione dei banchi né certificazione isolamento/rollout. Running verificato sul bundle residuo `experiments/history-recovery` (2 file attesi) e `experiments/card-importer` (1 atteso), con checkpoint per futura sessione persistent-vault-shell. Restano test radice e riconciliazione globale; nessuna operazione Git mutante.

**Passo corrente, 24/09/2026 20:39 Europe/Rome:** rettifiche PDF ricevute; accettato avanzamento di lettura sorgenti, non collaudo, equivalenza vendor o rilascio. Astra ha riscontrato diff `company-profile-ui` e proiezione reader master: preservare getter offline e guardie owner/sessione nella futura integrazione separata dell'hook. DeepSeek Running sul bundle completo `experiments/offline-sync` modificato (39 file attesi da riconciliare via Git), sola lettura, contratto OFFLINE. Restano persistent-vault-shell, altri laboratori, test radice residui e inventario globale.

**Passo corrente, 24/09/2026 20:37 Europe/Rome:** prima consegna PDF parziale, non accettata. DeepSeek ripartito per leggere la licenza omessa, completare path e range e rettificare affermazioni non dimostrate su CSP/import same-origin, natura del vendor generato e conteggio asset. Distinguere aggiunta hook PDF da sostituzione dell'intero modulo che perderebbe le protezioni offline del ramo. Running verificato; nessuna integrazione o collaudo PDF eseguito.

**Passo corrente, 24/09/2026 20:34 Europe/Rome:** profilo consegnato con un falso rilievo respinto da Astra: il caricatore del test espone anche funzioni locali senza export. Verifica mirata `profile-contact-link.test.mjs` 65/65 passata; conteggio statico del rapporto non valido come casi eseguiti. Rettifica richiesta. DeepSeek ripartito sul bundle PDF master-only e innesti runtime/build/offline, senza integrazione; Running verificato. Laboratori e riconciliazione globale ancora aperti.

**Passo corrente, 24/09/2026 20:32 Europe/Rome:** ricevuta la consegna dei sei test offline; Astra ha riscontrato 1.233 righe complessive e le asserzioni di esclusione Worker/pagina, accettando avanzamento di lettura, non collaudo né chiusura globale. DeepSeek ha ritirato il rilievo `readBytes`. Assegnato il bundle profilo: `tests/profile-contact-link.test.mjs`, `tests/profile-model.test.mjs`, `tests/profile-lazy-editor.test.mjs`, con runtime pertinente `profile-model.js` e `profilo-ui.js` da individuare e leggere integralmente. Presa in carico Running verificata, sola lettura; PDF/laboratori e riconciliazione dell'inventario restano aperti.

**Passo corrente, 24/09/2026 20:27 Europe/Rome:** consegnati i nove test backup/cancellazione sotto; Astra ha riscontrato lunghezze e punti critici e richiesto una rettifica del falso allarme `readBytes`, senza approvazione generale o collaudo emulatore. DeepSeek ora Running sul bundle di sei test offline: `tests/offline-mutation-client.test.mjs`, `tests/offline-mutation-sync.test.mjs`, `tests/pilot-lease-worker.test.mjs`, `tests/private-account-offline-pilot.test.mjs`, `tests/mixed-current.test.mjs`, `tests/offline-profile-readiness.test.mjs`. Lettura integrale e mapping al contratto OFFLINE, helper separati, nessuna scrittura o servizio. Prossimi residui profili/PDF/laboratori; evidenze in AUDIT.

**Ordine più recente di Diego e ripresa 24/09/2026, 20:24 Europe/Rome:** continuare esclusivamente la revisione, senza commit, merge, push o deploy. Astra supervisiona DeepSeek ogni due minuti tramite il controllo periodico della chat corrente; se lavora non lo interrompe, se è fermo ne accerta il motivo e assegna la prosecuzione autorizzata. Interventi diretti Astra limitati a supervisione/verifica e blocchi realmente importanti non risolvibili da DeepSeek. Il limite Git non blocca la revisione. Le fasi 3–5 sotto restano prospettiche e non sono da eseguire in questa fase.

**Incarico ripreso e presa in carico verificata:** sessione browser «Collaudo runner e laboratori ramo», stato Running, sola lettura. Bundle residuo backup/cancellazione: lettura integrale di `tests/account-attachment-delete.emulator.test.mjs`, `tests/attachment-removal-residues.emulator.test.mjs`, `tests/avatar-change-residues.emulator.test.mjs`, `tests/company-hard-delete-residues.emulator.test.mjs`, `tests/interrupted-restore-orphan-refs.emulator.test.mjs`, `tests/restore-multiple-collisions.emulator.test.mjs`, `tests/restore-retry-new-session.emulator.test.mjs`, `tests/backup-restore-session.test.mjs`, `tests/backup-restore-ui.test.mjs`. Nove file, helper pertinenti separati dal conteggio; setup, fixture, teardown e asserzioni completi, confronto diff/contratti, esito per path e range letto. Nessuna esecuzione emulatori/rete o scrittura delegata. La consegna resta DA_VERIFICARE; poi riprendere i residui offline/profilo, PDF e laboratori senza dichiarare completato l'inventario globale.

**Autorizzazione:** Diego, 24/09/2026: «Procedi, hai ordine di portare all’obiettivo in modo autonomo», in risposta alla sequenza proposta: impronte, revisione codice, integrazione dei due commit PDF sul ramo secondario, prove della candidata, quindi master e deploy soltanto con esiti positivi e automazioni chiarite. Non occorre una nuova conferma per ogni normale passaggio in questo perimetro. Nuove funzioni AI/vocale/lingue restano escluse; nessuna nuova decisione prodotto, accesso ai dati reali o migrazione distruttiva implicita.

**Base:** ramo `integration/vault-shell-v127-security`, HEAD `2900ccc0bbd83997de8e50d260b1868f33bc5e38`; remoto master noto `4efda528b418d7cc15ad653ad179aaa55a2f396e`, da riverificare prima dell'integrazione. Preservare l'intero riordino locale 71→31 e gli altri cambiamenti già presenti. Il permesso dell'utente non supera limitazioni tecniche del filesystem o dei servizi.

**Responsabilità e canale:** skill Astra–DeepSeek, browser relay già autorizzato, senza router. DeepSeek propone analisi/patch in sola lettura, nessun subagente; Astra applica, verifica e decide. Nessun fallback a Sol. Solo i 31 MD esistenti per incarichi/stato/evidenze; manifest e controlli non devono essere indeboliti.

**Fasi ordinate e criteri di uscita:**

1. **Impronte — accettata nel perimetro canonico.** Tutte le 71 fonti/82 segmenti hanno OID e SHA-256 dei byte Git verificati; originali invariati. Cinque impronte storiche spiegate da newline misti nelle copie d'archivio, una di origine ancora indeterminata (roadmap profili), esplicitamente non certificata. Nuovo controllo separato e 7/7 test; evidenze in AUDIT. Nessuna fonte esclusa dal confronto contenuti.
2. **Revisione codice — ATTIVA.** Esaminare il risultato cumulativo di tutti i 435 commit e i due commit master-only rispetto ai contratti, con copertura riproducibile dei file e dei confini runtime/laboratorio; completare le parti non lette, non equiparare campioni a revisione completa. Esiti concreti per incompatibilità client/backend, purge/ripristino e conservazione PDF; nessuna riduzione delle protezioni per far passare le prove. DeepSeek in sola lettura su codice, test e diff pertinenti; Astra mantiene governance ed esecuzione locale delle verifiche. Nessuna patch applicativa prima della valutazione dei difetti e del relativo contratto.
3. **Candidata secondaria — subordinata a 2.** Correggere difetti accettati, integrare preservando PDF, asset, build e test, risolvere conflitti, riallineare versione e documentazione. Prima delle operazioni Git preservare il working tree e verificare i permessi tecnici; niente reset, scarti, stash o cancellazioni implicite.
4. **Collaudo — subordinato a 3.** Suite e prove sintetiche dell'insieme integrato, matrice versioni client/Functions/Rules/indici, rollout e rollback. Separare prove browser/emulatori da dispositivi fisici/produzione; non dichiarare svolte prove non accessibili.
5. **Master e distribuzione — condizionati.** Solo dopo accettazione della candidata, verifica dei gate richiesti e del comportamento reale delle automazioni. Mai confondere push, deploy Hosting, Functions e Rules. Stop con evidenze se mancano una decisione materiale, accesso necessario, verifica obbligatoria o permesso tecnico; non sostituire il processo con bypass.

**Bundle di revisione 2A/2B:** il confronto cumulativo merge-base→HEAD conta 578 file. 2A copre runtime pubblico, Functions, Rules/indici, configurazione e build, con test pertinenti e confronto dei due lati Git; 2B copre laboratorio e restante codice/test non coperti da 2A. Sono confini di attivazione distinti, non due approvazioni dell'intero ramo. Ogni file deve avere esito letto/parziale/non letto; la chiusura di 2 richiede la riconciliazione dell'intero inventario senza duplicazioni o parti implicitamente certificate.

**Checkpoint operativo 24/09:** 2A ha ricevuto due riesami mirati per falsi allarmi e rischio sicurezza; nessuna patch applicativa accettata e copertura complessiva ancora da riconciliare. Il primo rapporto 2B è respinto per copertura insufficiente e confusione fra HEAD e working tree. Il giro consolidato corrente è ristretto a 22 script, 87 test radice modificati, test Functions modificati (conteggio da Git), 19 file PDF master-only e relativi innesti; i 312 file `experiments` restano bundle successivo. Sessioni browser DeepSeek: «Revisione runtime e compatibilità STABILIZZAZIONE-04» e «Collaudo runner e laboratori ramo», entrambe in sola lettura. Verifiche Astra e rettifiche in AUDIT. Il filesystem della sessione concede sola lettura a `.git`: non tentare aggiramenti tramite altri strumenti; commit/merge richiedono un contesto con permessi adeguati. Le fasi 3–5 non sono avviate.

**Aggiornamenti:** INCARICO_CORRENTE, STATO, AUDIT/COLLAUDI, REGISTRO e contratti effettivamente influenzati. Per la fase 1 ammessi metadati in `scripts/docs-source-map.json` e verifiche tecniche dedicate se necessarie, senza nuovi MD né modifiche del manifest. Per le fasi successive il brief deve delimitare file e contratti prima della delega. Ogni fase consegnata da DeepSeek è DA_VERIFICARE; solo Astra accetta. Nessuna auto-approvazione o avvio di funzionalità rinviate.

**Esito del checkpoint:** anche il giro consolidato 2B resta incompleto e non accettato; le due sessioni DeepSeek hanno terminato, nessun worker attivo. Prossima ripresa: riconciliare l'inventario senza adottare i conteggi contraddittori dei rapporti e completare letture integrali test/PDF/laboratori. L'integrazione non può essere eseguita in questa sessione con `.git` in sola lettura; occorre un contesto con permessi adeguati, senza modificare o aggirare le protezioni correnti. Nessuna approvazione di fase 2, nessuna operazione delle fasi 3–5.

### Precedente confronto documentale

### CONCLUSO NEL PERIMETRO CONTENUTI — DOC-31-CONTENUTI-03

Diego autorizza il 24/09/2026 a proseguire fino al completamento del confronto dei contenuti dei 71 MD precedenti e dei 13 estratti riconciliati con i 31 MD attuali. DeepSeek esegue il confronto e propone eventuali patch nel canale browser; Astra applica e verifica. Base Git `2900ccc0`, working tree documentale successivo a DOC-31-CHIUSURA-02 da preservare.

**Criteri:** confrontare il testo, non soltanto segmenti e ancore; rendicontare tutte le sorgenti, deduplicazioni e correzioni editoriali; verificare requisiti/obiettivi/decisioni M0–M10 e AI/vocale/lingue senza promuovere proposte a decisioni. Ogni differenza sostanziale deve avere destinazione equivalente, motivazione storica verificabile o integrazione nei 31 MD. Nessuna omissione viene dichiarata risolta senza evidenza. La comparazione qui riguarda la conservazione dei risultati preesistenti, non una nuova indagine di mercato.

**Permessi e confini:** DeepSeek in sola lettura, nessun subagente; proposte di modifica solo nei 31 MD esistenti, nessuna nuova struttura o alterazione del manifest. Astra può applicare correzioni documentali e aggiornare stato/evidenze/storico. Nessun codice applicativo, commit/push/merge/deploy, dati reali, Firebase o nuove decisioni di prodotto. Consegna DA_VERIFICARE con copertura e differenze verificabili; accettazione soltanto Astra. L'incarico editoriale concluso sotto è storico e non concorrente.

**Consegna e accettazione Astra:** confronto dei contenuti concluso; proposta DeepSeek applicata con correzioni, tabella originaria ripristinata integralmente in PROGRAMMA. Verificate tutte le 71 sorgenti e 69 deduplicazioni; riconciliate le differenze editoriali. Evidenza e limiti in [AUDIT](../evidenze/AUDIT.md#conservazione-contenuti-24092026). Riutilizzata la precedente riconciliazione dei 13 estratti, senza dichiarare una nuova estrazione. Rimangono sei impronte della mappa non riprodotte, da chiarire prima di certificarne tutti gli hash; non sono sei testi esclusi dal confronto. Non svolta una nuova indagine di mercato. Nessun incarico applicativo avviato; integrazione e rilascio restano non approvati.

Verifica finale DOC-31-CONTENUTI-03: 31 MD, 604 collegamenti locali, 11/11 test documentali superati; controllo whitespace locale senza errori. Nessuna modifica alla struttura o al manifest.

### Precedente incarico editoriale

**DOC-31-CHIUSURA-02 — CHIUSO, accettazione editoriale Astra del 24/09/2026.** Diego ha incaricato DeepSeek dell'aggiornamento editoriale successivo alla revisione pre-integrazione. Sostituisce DOC-31-CHIUSURA-01 per questa consegna editoriale; i residui semantici e di analisi comparativa del precedente incarico restano aperti. Non è assegnato sviluppo applicativo e non vengono riattivate automazioni.

- **Assegnante e autorizzazione:** Diego, richiesta di portare a termine gli MD usando DeepSeek del 24/09/2026. DeepSeek prepara la patch tramite il canale browser autorizzato; Astra la applica e verifica. L'eccezione Sol riguardava soltanto la precedente revisione.
- **Ramo e base:** `integration/vault-shell-v127-security`, `HEAD 2900ccc0bbd83997de8e50d260b1868f33bc5e38`; il riordino non committato già presente costituisce la baseline di lavoro da preservare e revisionare, non lavoro estraneo da eliminare.
- **Obiettivo:** chiudere l'aggiornamento editoriale post-revisione, distinguendo esito documentale, residui semantici/comparativi e attività applicative non eseguite. Non dichiarare certificati integralmente i 435 commit né i 128 file frontend. Conservare la riconciliazione e la recuperabilità dei 13 estratti locali già documentate nello storico.
- **Esclusioni:** nessun codice applicativo, dati reali, Firebase, versione, D05 o nuovo gate M0–M10; nessuna nuova funzione prodotto.
- **File modificabili per questa consegna:** questo incarico, STATO, regole/RILASCIO e storico/REGISTRO. Esattamente 31 percorsi Markdown invariati; nessun nuovo file, nessuna modifica alle fonti storiche migrate o alle ancore esistenti.
- **Letture obbligatorie:** LEGGIMI, STATO, PROGRAMMA, DECISIONI, AUDIT, REGISTRO e manifest; consultare le fonti storiche dalla base Git soltanto per verifiche mirate.
- **Criteri:** 31 MD e collegamenti validi; test documentali e `git diff --check` delle modifiche locali verdi; nessun segreto; coerenza con l'esito Sol verificato da Astra in STATO; nessun limite cancellato, nessuna compatibilità o sequenza di rilascio presentata come garantita; distinzione fra deciso, implementato, verificato e distribuito.
- **Permessi Git e produzione:** modifiche autorizzate; commit, push, merge e deploy **non autorizzati** da questo incarico e restano decisioni separate.
- **Consegna:** proposta DeepSeek corretta in un ciclo di revisione, applicata con adattamenti editoriali da Astra e accettata nel solo perimetro di questo incarico. Verifica finale: 31 MD, 598 collegamenti locali, 11/11 test documentali; `git diff --check` delle modifiche locali senza errori. L'accettazione editoriale non chiude i residui semantici/comparativi né approva integrazione o rilascio.

**Residui del precedente DOC-31-CHIUSURA-01:** il confronto di conservazione 71→31 è ora rendicontato da DOC-31-CONTENUTI-03, non dalla sola mappa strutturale. Il riesame comparativo del 23/09 resta distinto da una nuova ricerca di mercato. I limiti delle impronte e della revisione applicativa restano espliciti in AUDIT e STATO; nessuna accettazione integrale dei 435 commit o del rilascio.

Solo questa sezione può abilitare un incarico. PRONTO nello storico, nei rapporti o nelle vecchie roadmap non è un comando. Un solo esecutore scrive nello stesso workspace; la fine del lavoro significa DA_VERIFICARE, mai auto-approvazione.

### Incarico operativo AI.2 — 26/10/2026

Diego ha autorizzato correzione, verifiche serie, commit, push e pubblicazione dell'AI.2 locale. L'intervento corregge il routing delle richieste senza ampliare i permessi dell'assistente: le domande sulla pagina corrente vengono ancorate alla guida verificata, le ricerche restano locali, le selezioni inventate vengono respinte e nessuna scrittura viene introdotta. La candidata è `1.2.241`; il rilascio è subordinato a suite completa verde, revisione del diff, allineamento GitHub e verifica successiva del sito pubblicato.

### Incarico pacchetto AI.2 desktop32 — 27/10/2026

Diego ha richiesto di progettare e collaudare il nuovo pacchetto. Il perimetro locale sostituisce le tre taglie con un solo Qwen2.5 7B quantizzato destinato ai PC con almeno 32 GB, senza introdurre azioni di scrittura. Sono richiesti manifest e hash reali, gate desktop/WebGPU/quota, conferma RAM esplicita, migrazione prudente delle vecchie selezioni, smoke test generativo e collaudo Chrome/Edge. Questo comando non autorizza commit, push o pubblicazione.

### Esito operativo autorizzato del 09/10/2026

Diego ha autorizzato commit, push e deploy selettivo dopo aver scelto l'opzione 1 per il recupero MFA. Eseguiti commit e push `b18d6c88` sul ramo `codex/complete-m7-m8-m10`; pubblicata esclusivamente `recoverMfaWithCode` sul progetto `appcodici-password`. Verifica remota: `ACTIVE`, `europe-west1`, Node.js 22, hash `44c5590082c851780a3e5b34745f726bbbe233ad`. Nessun deploy di Hosting, Rules, indici o altre funzioni; nessuna modifica all'app di prova o a dati reali. I laboratori M7/M8/M10 rimangono disabilitati finché non saranno superati i gate esterni documentati.

## Campi obbligatori del prossimo incarico

- ID univoco e stato; assegnante e autorizzazione verificabile.
- Ramo, base effettiva e verifica delle modifiche preesistenti.
- Obiettivo, esclusioni, file modificabili e documenti da leggere.
- Decisioni già applicabili e questioni ancora aperte.
- Criteri di accettazione e verifiche pertinenti.
- Aggiornamenti documentali richiesti (o motivo della non necessità).
- Permessi distinti: modifiche, commit, push, merge, deploy. Nessun permesso si deduce dal completamento.
- Consegna: modifiche, prove, limiti, residui e stato DA_VERIFICARE; revisione di Astra.

Non creare un nuovo MD per il prossimo incarico: aggiornare questo file e conservare il riepilogo concluso in storico/REGISTRO. Nessun incarico successivo parte automaticamente.
09/10/2026 — pubblicazione Hosting 1.2.143 completata dal commit `a93066c9` e verificata online; nessun deploy di Functions, Rules, indici o migrazioni e nessuna operazione su dati reali.
> Checkpoint 09/10/2026 — M7 `revision-touch`: executor collegato allo stato composto con CAS atomica, ricevuta persistita e replay idempotente; collaudo Firestore Emulator 1/1. Prossimo gate incompleto: cleanup dei riferimenti profilo, poi percorso Storage, sempre su dati sintetici e con motore reale disabilitato.
> Checkpoint 09/10/2026 — M7 `profile-cleanup`: binding del comando minimo nel piano, CAS sulla versione del profilo, patch selettiva, stato/ricevuta atomici e replay idempotente verificati (puri 2/2, Firestore Emulator 1/1). Prossimo gate incompleto: esecuzione Storage vincolata alla generation, mantenendo il motore reale disabilitato.
> Checkpoint 09/10/2026 — M7 Storage: precondizione sulla generation esatta e classificazione fail-closed degli errori verificate 2/2 con bucket sintetico. Prossimo gate: protocollo di riconciliazione per crash/esito ambiguo tra Storage e Firestore; nessuna cancellazione reale autorizzata.
> Checkpoint 09/10/2026 — M7 Storage reconciliation: verifica puntuale della generation dopo esito ambiguo e transizioni fail-closed validate 4/4. Prossimo gate: consentire un retry controllato quando la generation originale è confermata ancora presente, senza riaprire effetti successivi.
> Checkpoint 09/10/2026 — M7 Storage retry: nuova transizione CAS ammessa solo da `unknown`, con generation identica e nessun secondo I/O dopo completamento; suite composta 16/16. Prossimo gate: collaudo persistito Firestore del retry/riconciliazione e definizione del completamento dell'intera sequenza.
> Checkpoint 09/10/2026 — M7 retry persistito: Firestore Emulator 1/1, quattro revisioni monotone e stato `pending` durevole prima di ogni I/O sintetico. Prossimo gate: finalizzazione dell'intera sequenza soltanto quando tutti gli effetti risultano `applied`.
> Checkpoint 09/10/2026 — M7 finalizzazione: ricevuta `effects-applied` vincolata a operazione, claim e sequence hash verificata 1/1; pre-completamento respinto e replay idempotente. Prossimo gate: regressione composta completa M7 e inventario preciso dei residui prima di passare a M10.
> Checkpoint 09/10/2026 — regressione M7 locale: 56/56 pure e 24/24 emulatore sui rispettivi profili 8085, 8080 e Storage. La replacement generation è preservata anche sul banco che ignora il CAS DELETE grazie a guardia preventiva più precondizione invariata. Il nucleo M7 resta hard-off; i residui automatizzabili passano ora a M10, mentre GCS reale/rollout restano gate esterni.
> Checkpoint 09/10/2026 — M10 KDF-LEGACY: formato v2 esplicito e decoder duale provati 3/3; la conversione legacy è pianificata come replacement CAS, mai automatica in lettura. Prossimo gate tecnico: persistenza sintetica con concorrenza/interruzione e inventario dei chiamanti prima di qualsiasi integrazione nel runtime.
> Checkpoint 09/10/2026 — M10 KDF CAS: interruzione, concorrenza, preservazione campi e replay verificati su Firestore Emulator 1/1. Prossimo gate automatizzabile: inventariare tutti i chiamanti/formati che usano `encrypt`/`decrypt` e definire un confine di rollout fail-closed, senza sostituire ancora il formato runtime.
> Checkpoint 09/10/2026 — inventario KDF: 26/26 moduli writer/reader passano dal boundary `security-manager`, zero import raw esterni; controllo 1/1. Prossimo gate: progettare l'adapter dual-read/new-write dietro feature hard-off e provare che il default continui a produrre il formato legacy finché rollout e benchmark non sono approvati.
> Checkpoint 09/10/2026 — KDF rollout hard-off: default legacy-write e dual-read verificati 5/5; flag ambiente/chiamante non possono abilitarlo. Prossimo gate: benchmark riproducibile del costo 600k sui profili locali disponibili e budget espliciti, mantenendo separati i dispositivi fisici non verificati.
> Checkpoint 09/10/2026 — benchmark KDF Node locale: 100k decrypt mediana 10,92 ms; 600k encrypt/decrypt 63,20/62,85 ms su 7 campioni. Il costo locale è misurato, ma i budget browser/iPhone/Android/PC lenti restano gate fisici; new-write v2 resta hard-off.
> Checkpoint 09/10/2026 — regressione M10 locale: hardening statico verde, crypto runtime 13/13, KDF laboratorio 6/6 più CAS emulato 1/1. Il prossimo residuo tecnico è MFA-CONSUME; va rivalidato senza recuperi reali, preservando come blocco esplicito l'assenza di una rimozione TOTP selettiva concorrente.
> Checkpoint 09/10/2026 — MFA race narrowing: recheck dei fattori subito prima dell'update, nuovo caso concorrente fail-closed, 14/14 mirati e Firestore Emulator 2/2. Non dichiarare chiuso MFA-CONSUME: un enrollment nel gap finale read/update può ancora essere rimosso dal full-replace dell'Admin SDK; serve primitiva selettiva/CAS o modifica di prodotto esplicita.
> Checkpoint 10/10/2026 — M7 blocco globale: aggiunto il fence transazionale a recupero sync, restore backup, risposta inviti e servizio allegati condivisi; suite sintetica composta 63/63. Prossimo gate: completare l'inventario dei writer Admin che possono ricreare Account/riferimenti, senza acquisire ancora il lock nel purge e senza abilitare il motore.
> Checkpoint 10/10/2026 — M7 writer di riferimento: `manageAccountWidget` e `manageSharedVaultData` ora leggono il lock globale nella stessa transazione e falliscono prima delle letture di dominio; regressione 34/34. Proseguire con gli eventuali writer Admin Account/riferimenti residui; niente acquire/release o attivazione finché l'inventario non è completo.
> Checkpoint 10/10/2026 — M7 writer offline: recintati anche `applyPrivateAccountMutation` e `applyOfflineMutation`; contratto owner/lock 17/17 e regressione combinata 34/34. Continuare l'inventario Admin prima di collegare il lock al purge.
> Checkpoint 10/10/2026 — M7 acquire/release: lock globale acquisito atomisticamente con `processing`, mantenuto sui fallimenti, verificato e rilasciato con l'esito finale; retry vincolato allo stesso comando. Regressione sintetica 31/31. Prossimo gate: regressione composta completa e revisione dei residui prima di qualsiasi attivazione; motore hard-off.
> Checkpoint 10/10/2026 — regressione Functions completa: sintassi/lint verdi, 427 pass, 9 skip di profili emulatore separati, 0 fail. Prossimo gate locale: rieseguire Rules/emulatori pertinenti e audit documentale, poi censire con precisione i soli gate esterni; nessuna attivazione automatica.
> Checkpoint 10/10/2026 — Firestore Rules Emulator verde 78/78 sul blocco globale e sulla regressione completa. Prossimo gate locale: audit dei 31 MD e controllo finale delle differenze; i gate reali/esterni restano distinti.
> Checkpoint 10/10/2026 — audit documentale verde: 31 MD, 615 link, governance 11/11. Prossimo gate: revisione finale delle differenze e censimento dei gate esterni prima di proporre qualunque attivazione.
> Checkpoint release 10/10/2026 — candidata `1.2.152` pronta alla pubblicazione dopo la correzione del riuso sicuro del lock globale e il riallineamento dei banchi Rules. Tutti i controlli attraversati sono verdi; ultimi gate mirati: QR 2/2, allegati documento 9/9, collegamenti profilo 2/2, note 1/1, Account standard 1/1. Nessun motore distruttivo viene abilitato da questa release.
> Checkpoint 10/10/2026 — Diagnostica App E Motori: l'opzione locale «Misura velocità app» è stata estesa con una sonda esplicita, non distruttiva e priva di contenuti Vault. Il pannello distingue controlli runtime reali (rete, autenticazione, Web Crypto, IndexedDB, Service Worker, localStorage e file applicazione same-origin) dallo stato dichiarato della release per M7, M8, CPFE2 e MFA; un motore hard-off non viene presentato come guasto né come certificato. Report copiabile aggregato, nessuna callable distruttiva. Prove locali: diagnostica 3/3, sintassi 181 moduli, riferimenti 256 file, CSS, budget 30 pagine e shell 29 pagine verdi. Canary produttivo sintetico concluso dopo propagazione IAM: firma diretta riuscita, App Check pass, M7 pass e M8 pass (Firestore, Storage e replay idempotente); cleanup finale eseguito e `roles/iam.serviceAccountTokenCreator` revocato dal progetto. Nessun dato reale usato o modificato.
