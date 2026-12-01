# Decisioni

<a id="profilo-scheda-pdf-2026-11-30"></a>

## 30/11/2026 — Profilo: Scheda PDF separata dalla Tessera, come quella aziendale

Fonte: Diego, chat del 30/11/2026 («uguale all'azienda»).
- **Linguetta propria:** «Scheda PDF», accanto a «Tessera digitale», con lo stesso schema della scheda aziendale: titolo, descrizione, «Dati da includere», Prepara, Scarica e Condividi nello stile delle azioni aziendali, anteprima dei dati inclusi e stato.
- **Selezione indipendente dalla Tessera:** sette gruppi. Partono scelti nome e nascita, telefoni, email, indirizzi e campi personalizzati; codice fiscale e foto (che richiede internet) restano esclusi finché l'utente non li spunta. Restano sempre fuori campi cifrati, segreti, password, PIN e allegati.
- **Ciclo di vita come l'azienda:** cambiare la selezione o la linguetta cancella il PDF preparato. Restano invariati il blocco della Vault, il logout, la regola «solo Condividi» sul telefono e il ripiego su Scarica se la condivisione fallisce.
- **Cornice della Vault:** `profileTab=pdf-summary` ammesso anche per `profilo_privato`, come già per `dati_azienda`.

<a id="busta-vault-a1-2026-12-01"></a>

## 01/12/2026 — Secret Key, PR-A1: forma della busta lato server

Fonte: decisioni di Diego D1–D5 nella issue #373 (commenti 7273390268 e 7277454416); scelte tecniche di Claude Code da sottoporre al riesame Codex.

1. **Registrazione (D1):** `registerVaultAuth` richiede login recente (5 minuti) e secondo fattore TOTP nel token; registra solo l'impronta della busta che il client ha appena aperto e rifiuta una seconda chiave diversa (`ALREADY_REGISTERED`).
2. **Storico (D2):** leggibile solo con `readVaultEnvelopeHistory`, con login recente, secondo fattore e voce nel registro; l'impronta `authHash` non viene mai restituita.
3. **Modifiche:** sostituzione e ripristino richiedono `vaultAuthKey` (di cui il server conserva solo lo SHA-256) e la generazione attesa; il ripristino richiede la prova anche per la versione scelta.
   Il motivo `secret-key` resta disabilitato (`SECRET_KEY_MIGRATION_DISABLED`): `rotate()` archivierebbe le buste Master, contro D3 (riesame Codex 7302801987).
4. **Transizione:** la busta corrente resta copiata in `users/{uid}/settings/security`, così le versioni attuali dell'app continuano ad aprire la Vault fino alle Rules della PR-A2.
5. **Pubblicazione:** le sei callable sono escluse dal censimento delle Functions pubblicabili; serviranno uno scope dedicato e un ordine separato.
6. **Recupero del titolare (D5), opzione C scelta da Diego in chat il 01/12/2026:** oggi non esiste un riferimento autenticato e indipendente che dimostri che `authKey` derivi dalla chiave della busta (analisi nella #389, commento 7303080066). Una registrazione con chiave diversa diventa **contestata**: da quel momento le modifiche alla busta sono respinte (`REGISTRATION_CONTESTED`), mai l'apertura. La annulla solo `resolveVaultAuthContest`, con login recente, TOTP e un codice di recupero MFA fra quelli che esistevano alla registrazione (copia delle impronte salvata dal server); il codice usato viene consumato anche per il recupero MFA. La busta registrata resta anche come **busta di recupero** (`vaultEnvelopes/{uid}/anchor/owner`), fuori dallo storico: né la rotazione né una sostituzione la toccano, cambia solo quando il titolare annulla una contestazione (riesame Codex 7304447482).
7. **Limite accettato da Diego in chat il 01/12/2026:** se chi ha già sessione e TOTP rigenera i codici di recupero *prima* di registrare la propria chiave, il titolare non può annullare la contestazione; conserva comunque l'apertura dei dati con la Master dalla busta di recupero. Non si aggiunge un fattore indipendente: andrebbe creato da una sessione dell'app e non coprirebbe lo stesso caso. Lavoro successivo, in una PR separata: avviso via email al titolare quando vengono rigenerati i codici di recupero e quando una registrazione viene contestata.

<a id="secret-key-revoca-busta-2026-11-29"></a>

## 29/11/2026 — Secret Key: revoca e busta, decisioni di progetto

Fonte: Diego in chat, sul progetto di Claude per PR-B e PR-A (issue #373, commenti 7260145442 e 7260509193).

1. **Esclusioni dalla revoca globale:** `cryptoPublicKeys`, `vaultFramePolicy`, Storage `app-media`, `vaultRecoveryLocks` e la callable `recoverMfaWithCode`. `revokeAllSessions` resta richiamabile e idempotente.
2. **Impronta della Vault (`authHash`) per gli utenti esistenti:** registrazione prima di attivare le Rules della nuova busta, solo con autenticazione appena fatta, automatica al primo sblocco dopo il rilascio, con evento di audit. Le Rules si attivano solo quando il censimento conferma la registrazione di tutti gli account attivi.
3. **Storico della busta:** ultime 5 versioni, ripristino solo con prova di possesso.
4. **Ordine:** prima la PR-B (revoca), poi la PR-A (busta), ciascuna con mandato, collaudo e pubblicazione separati.

<a id="rilascio-1301-decisione-2026-11-30"></a>

## 30/11/2026 — rilascio Hosting 1.2.301 con Tessera PDF su iPhone e pulizia al logout

Fonte: Diego, autorizzazione in chat riportata da Codex nella PR #382 (commento 7270650307) e conferma a Claude Code in chat del 30/11. Un solo rilascio **Hosting** 1.2.301 per la #382 e la #383, già in `master` a `8e467bf1`. Rules e Functions non cambiano; la #384 (revoca globale) segue un rilascio a tappe separato. La prova su Safari iPhone resta distinta dal rilascio. [Mandato](INCARICO_CORRENTE.md#rilascio-1301-incarico-2026-11-30).

<a id="tessera-pdf-pulsanti-2026-11-29"></a>

## 29/11/2026 — Tessera PDF: sul telefono solo Condividi

Fonte: Diego in chat, dopo la prova fisica su iPhone della 1.2.300. Sul telefono che condivide file si mostra solo **Condividi PDF**: il menu nativo offre anche «Salva su File», mentre Scarica salvava senza indicare dove. Dove la condivisione di file manca resta **Scarica PDF**, che torna disponibile anche se la condivisione rifiuta il file preparato. Sul PC restano entrambi. Aggiorna il requisito della #379 «download sempre disponibile»: resta sempre un modo per ottenere il file. Attuazione nella PR #382.

<a id="logout-cache-firestore-2026-11-29"></a>

## 29/11/2026 — Logout: la cache Firestore dell'origine si conserva

Fonte: Diego in chat, sulle opzioni della PR #383 (PR-C, issue #373). Si sceglie l'**opzione A**: il logout esplicito rimuove il materiale di sblocco locale dell'account che esce, ma conserva la cache Firestore dell'origine e la coda offline cifrata. Nessuna scrittura pendente persa, nessun effetto su altri account o schede; sul dispositivo restano solo record già letti in forma cifrata. Restano da verificare che il documento `settings/security` non entri nella cache persistente e che la cache contenga solo valori cifrati. Scartate per ora: B (cancellazione condizionata, rischio sulle scritture pendenti di altri account) e C (nessuna persistenza, perdita dell'offline).

<a id="rilascio-1300-decisione-2026-11-28"></a>

## 28/11/2026 — rilascio ordinario congiunto di PDF Tessera e Censimento formati Vault

Fonte: Diego, commenti del 28/11/2026 sulla PR #380 e conferma in chat. Dopo il riesame Codex favorevole su `25bf42fc` e la verifica di `e81639dd` (anteprima senza ambiente `production`), si procede con **un solo rilascio ordinario 1.2.300** che comprende il PDF della Tessera digitale e il Censimento formati Vault già presente in `master`. Scelta sul collaudo fisico: l'anteprima con credenziale propria è **sospesa**; il job non riceve la credenziale di produzione, che resta al solo workflow di rilascio. La prova su Safari iPhone resta aperta e distinta dal rilascio. Nessuna migrazione e nessuna esecuzione del censimento su dati reali. [Mandato](INCARICO_CORRENTE.md#rilascio-1300-incarico-2026-11-28), [stato](STATO.md#rilascio-1300-stato-2026-11-28).

<a id="censimento-vault-2026-11-27"></a>

## Vault — censimento, migrazione e Secret Key (issue #373)

Decisioni di Diego del 27/11/2026, comunicate nella issue #373 dopo la proposta di Claude e la revisione Codex.

| ID | Decisione | Stato |
|---|---|---|
| D1 | Censimento dall'app in sola lettura, con i vincoli della revisione Codex: annullamento a blocco, logout e cambio utente, rapporto locale di soli conteggi, collaudo su dati sintetici | Fase 1 in preparazione |
| D2 | Esther e l'account di prova si possono cancellare e ricreare quando servirà; l'account di prova resta per i collaudi della fase 1 | Approvata |
| D3 | Solo la Vault di Diego contiene dati reali. Prima di migrarla: archivio portabile scaricato da Diego, suo GO e prova di ripristino isolata su record, allegati e condivisioni. Conversione o rifiuto dei vecchi backup: ancora aperta | Parzialmente aperta |
| D4 | Obiettivo di 650.000 iterazioni PBKDF2-SHA256 per busta e verificatore nella fase di migrazione | Approvata, non implementata |
| D5 | Prima il progetto della Secret Key; l'eventuale password unica si valuta in un rilascio separato | Approvata |
| D6 | Le decisioni approvate si registrano in DECISIONI e nella baseline `regole/SICUREZZA` | Approvata |

D4 e D5 sono obiettivi: la baseline in `regole/SICUREZZA` cambia solo quando un rilascio li implementa. Il GO operativo copre soltanto la fase 1 ([incarico](INCARICO_CORRENTE.md#censimento-vault-2026-11-27)). Migrazione, ritiro del lettore a 100.000 iterazioni e della chiave legacy, e Secret Key restano subordinati a progetto rivisto, prove e nuovi ordini. Rilievo tecnico collegato: allegati e identità di condivisione derivano la propria chiave dall'intera stringa del keyring, quindi togliere `legacyKey` senza ri-avvolgerli li renderebbe illeggibili ([audit](../evidenze/AUDIT.md#confronto-1password-2026-11-27)).

<a id="scadenze-campi-eliminazione-2026-11-26"></a>

## Scadenze — scelta informata su eliminazione e Master

Diego viene informato che Archivia imposta completed e consente Ripristina, mentre Elimina cancella definitivamente documento/allegati noti e il backend ripulisce copie ricevute; non esiste un passaggio da Elimina a un cestino Scadenze. Alla scelta fra archiviazione recuperabile e cancellazione definitiva con sola conferma risponde «Eliminazione definitiva con sola conferma, senza Master Password». La conferma deve dichiarare la definitività; nessuno sblocco automatico biometrico al posto della decisione esplicita. La Vault iniziale resta obbligatoria e corrente. Eccezione solo Scadenze, non estesa ad Account, backup, export, condivisioni o cambio Master. [Contratto](../regole/VAULT.md#scadenze-campi-eliminazione-2026-11-26).

<a id="rilascio-1297-pubblico-2026-11-25"></a>

## Rilascio 297 eseguito — superfici e mappa, prova fisica distinta

Eseguito il [mandato 297](INCARICO_CORRENTE.md#rilascio-1297-2026-11-25) con PR #362, due nuovi GO sulla testa finale, CI concordi e Hosting #1294 protetto. Codex ha svolto l'approvazione production nell'ordine già esplicito di pubblicazione; nessuna modifica a permessi o protezioni. [Ricevuta pubblica e limiti](../evidenze/COLLAUDI.md#rilascio-1297-pubblico-2026-11-25). Ricevuta documentale distinta dal sorgente Hosting, senza nuova versione/deploy. Osservazione delle superfici sul telefono ancora da acquisire; policy del blocco e residui invariati.

<a id="rilascio-1296-pubblico-2026-11-24"></a>

## Rilascio 296 eseguito, prova fisica distinta — 24/11/2026

Eseguito il [mandato 296](INCARICO_CORRENTE.md#rilascio-1296-2026-11-24) con PR #360, due GO sulla testa finale, CI concordi e Hosting #1290 protetto approvato da Diego. [Verifica pubblica e limiti](../evidenze/COLLAUDI.md#rilascio-1296-pubblico-2026-11-24). Codex ha mantenuto orchestrazione e scrittura; il contributo Claude resta il precedente riesame locale in sola lettura. La ricevuta documentale non comporta nuova versione o pubblicazione. Il verde automatico non chiude F41 sul telefono; blocco e altri residui restano invariati.

<a id="rilascio-1296-2026-11-24"></a>

## Rilasciare la correzione locale verificata con Claude — 24/11/2026

Diego autorizza il rilascio della nuova versione dopo la consegna locale. [Mandato 296 e gate](INCARICO_CORRENTE.md#rilascio-1296-2026-11-24). Codex resta orchestratore e unico scrittore, Claude supporto in lettura; nuova confezione e nuovi GO sulla testa finale, senza dedurre dal vecchio GO locale la pubblicabilità della 296. Restano distinti il miglioramento provato del caricatore e il difetto visivo iPhone non isolato; blocco e altri residui invariati.

<a id="logout-avvio-locale-2026-11-24"></a>

## F41 — supporto Claude, controllo finale Codex e routing locale

Diego chiede a Codex di rimanere orchestratore e farsi aiutare da Claude per i problemi riscontrati. [Mandato](INCARICO_CORRENTE.md#logout-295-claude-locale-2026-11-24). Claude Code contribuisce in sola lettura; Codex decide/applica e verifica la patch. Scelta tecnica circoscritta: in un documento nuovo il logout esplicito prevale sulla presentazione dello stub OFF e ferma il bootstrap, senza attivare la cornice o cambiare blocco/chiavi/lease. Nessun intervento owner/popstate fondato su una causa non dimostrata e nessuna promessa di eliminare immagini native mediante il solo JS. [Evidenze locali](../evidenze/COLLAUDI.md#logout-avvio-locale-2026-11-24); nessuna nuova pubblicazione autorizzata da un verde automatico.

<a id="rilascio-1295-pubblico-2026-11-24"></a>

## Esecuzione dell'ordine 295 — 24/11/2026

[Ordine congiunto](#rilascio-1295-2026-11-23) eseguito: PR #358, Hosting #1286 e verifica pubblica conclusi per 1.2.295. [Ricevuta](../evidenze/COLLAUDI.md#rilascio-1295-pubblico-2026-11-24). Aggiornamento documentale successivo senza nuovo Hosting, poi ricollaudo fisico dei tre correttivi; gli altri limiti e residui restano invariati.

<a id="rilascio-1295-2026-11-23"></a>

## Autorizzare il rilascio raggruppato295 — 23/11/2026

Diego autorizza PR, merge, deploy e nuova versione per Regole, Annulla e logout, con MD/GitHub e successivo ricollaudo sul cellulare. Superato il solo precedente vincolo di mantenere locale questo lotto; il perimetro non comprende gli altri rilievi o nuovi test invasivi. [Mandato e gate](INCARICO_CORRENTE.md#rilascio-1295-2026-11-23).

<a id="logout-cronologia-locale-2026-11-23"></a>

## Includere il ritorno dopo logout nel lotto locale — 23/11/2026

Dopo F41, Diego autorizza «Procedi» alla proposta di aggiungere il correttivo locale senza pubblicare. Il chiarimento precedente distingue il ritorno dopo Esci dalle impostazioni di inattività: Accedi deve restare la destinazione sicura, senza ripresentare una Home utilizzabile o rimanere su bianco. [Mandato](INCARICO_CORRENTE.md#logout-cronologia-locale-2026-11-23). Si interviene sul guard di presentazione e sui ripristini; cleanup del logout in corso e scelta finale del padre restano obbligatori. [Implementazione e limiti](../evidenze/COLLAUDI.md#logout-cronologia-locale-2026-11-23). Il verde locale non chiude F41 sull'iPhone e non autorizza una pubblicazione.

<a id="annulla-scadenza-lotto-locale-2026-11-21"></a>

## Includere Annulla nel lotto locale — 21/11/2026

Diego ordina di correggere Annulla di Nuova Scadenza insieme alle modifiche locali Regole, senza pubblicare per ora, poi continuare soltanto le prove fisiche non già superate. Ritorno alla lista/filtro d'origine con lo stesso contratto della freccia, pulizia delle bozze e fallback del modulo in modifica conservati; nessuna modifica del blocco. [Mandato](INCARICO_CORRENTE.md#annulla-scadenza-lotto-locale-2026-11-21). Un test locale verde non anticipa il ricollaudo fisico294, né autorizza un rilascio.

<a id="regole-avvio-memoria-locale-2026-11-21"></a>

## Ultima linguetta Regole e avvio senza selezione provvisoria — 21/11/2026

Diego accetta il ritorno finale della294 e segnala il lampeggio Personali→tab d'origine, anche da Destinatari email. Alla domanda sul lotto risponde «Sì, anche l'ultima linguetta»: primo ingresso senza preferenza su Personali; se lascia Salute, al rientro ritrova Salute. Attuazione locale per UID e dispositivo, separata dai dati delle regole; [mandato](INCARICO_CORRENTE.md#regole-avvio-memoria-locale-2026-11-21). Non si introduce un reset a ogni ingresso o una preferenza remota. Il confronto precedente che separava la memoria dal solo flash è superato da questo chiarimento, non dall'ordine di rilascio294 già eseguito.

La scelta esplicita nella URL prevale sulla memoria, così un ritorno verificato mantiene la propria origine anche se un'altra finestra cambia preferenza. Storage assente, cancellato, negato o invalido conserva il fallback Personali; il solo dominio ricordato non contiene dati di regole. Attuazione e test restano locali fino a un successivo ordine di rilascio.

<a id="regole-tab-1294-2026-11-21"></a>

## Correggere il ritorno alla linguetta scelta — 21/11/2026

Diego ordina il correttivo, nuova versione, PR/merge/Hosting e MD/GitHub; poi ricollaudo dal cellulare. La sezione scelta resta nella navigazione locale, senza nuove preferenze o modifiche al blocco della Vault. [Mandato](INCARICO_CORRENTE.md#regole-tab-1294-2026-11-21).

<a id="destinatari-ritorni-1293-2026-11-21"></a>

## Correggere entrambi i ritorni da Destinatari — 21/11/2026

Diego ordina la correzione della freccia e del comando Torna al modulo precedente, PR/merge/deploy con nuova versione, MD/GitHub e successivo ricollaudo dal cellulare. [Mandato](INCARICO_CORRENTE.md#destinatari-ritorni-1293-2026-11-21). Il percorso deve conservare modulo, bozza e lista filtrata senza rientrare in Destinatari né saltare alla Home. Blocco, lease, inattività, chiavi e lotti Claude conservano il perimetro esistente.

<a id="nuova-scadenza-filtro-1292-pubblico-2026-11-21"></a>

## Rilascio292 eseguito; ricollaudo distinto —21/11/2026

L'ordine di Diego è eseguito con PR #352, due GO sulla testa finale e [Hosting verificato](../evidenze/COLLAUDI.md#nuova-scadenza-filtro-1292-pubblico-2026-11-21). La correzione riguarda il ritorno dal modulo Nuova Scadenza e mantiene il comportamento del blocco. La stabilizzazione dell'attesa QR è soltanto del test. Il rilascio non integra le proposte Claude e non certifica C1/C2 o il telefono: ricollaudo successivo e distinto.

<a id="nuova-scadenza-filtro-1292-2026-11-21"></a>

## Pubblicazione del filtro Nuova Scadenza —21/11/2026

Fonte: ordine esplicito di Diego per PR, merge e deploy, nuova versione e MD/GitHub, poi ripresa del collaudo dal cellulare. [Mandato](INCARICO_CORRENTE.md#nuova-scadenza-filtro-1292-2026-11-21). Autorizzata1.2.292 sul solo produttore + che conserva la cronologia della cornice. Blocco e autorità Vault invariati; due nuovi GO e gate di rilascio sul candidato confezionato. La consegna documenti/lingue/prodotto a Claude rimane distinta; nessuna sua proposta integrata da questo ordine.

<a id="rilascio-1291-pubblico-2026-11-20"></a>

## Pubblicazione291 attuata; blocco conservato

Ordine di pubblicazione eseguito per il solo cleanup consegnato. [Ricevuta](../evidenze/COLLAUDI.md#rilascio-1291-pubblico-2026-11-20). Confezione, riesami, CI e distribuzione verificati; comportamento del blocco, lease e inattività conservati secondo la scelta già registrata. Nessuna causa fisica o autorizzazione ad altri lotti dedotta.

<a id="cleanup-tardivo-1291-2026-11-20"></a>

## Pubblicare il correttivo; blocco conservato —20/11/2026

Fonte: nuovo ordine esplicito di Diego di pubblicare con nuova versione e aggiornare MD/GitHub, lasciando invariato il comportamento del blocco. [Mandato](INCARICO_CORRENTE.md#cleanup-tardivo-1291-2026-11-20). Autorizzata 1.2.291 soltanto per il cleanup tardivo già dimostrato, con nuovi GO sulla confezione, gate PR/master/Hosting e verifica pubblica. La scelta sul blocco già registrata resta valida; nessuna modifica di lease, timer, revoca o altre autorità. Ricollaudo fisico distinto dai test.

<a id="blocco-confermato-cleanup-locale-2026-11-20"></a>

## Blocco confermato; correggere il cleanup tardivo —20/11/2026

Fonte: Diego ordina di sistemare gli errori e conferma «per quanto riguarda il blocco va bene così», dopo la spiegazione dei due limiti. Conservati inattività selezionata a12ore e permesso server finito di5minuti, senza polling di rinnovo durante la sospensione; un permesso scaduto può richiedere un nuovo sblocco. [Contratto della cornice](../regole/VAULT.md#cornice-ordinaria-vault-2026-11-14).

Il correttivo locale riguarda soltanto il cleanup di richieste superate: non cambia questi limiti, non riapre sessioni revocate e non attesta la causa fisica del blocco durante uso attivo. [Prove](../evidenze/COLLAUDI.md#frame-cleanup-tardivo-locale-2026-11-20). Nessun nuovo ordine di pubblicazione dedotto dalla correzione.


<a id="rilascio-1290-pubblico-2026-11-20-decisione"></a>

## Filtri manuali290 — ordine attuato

L'ordine «pubblica» è eseguito per il solo correttivo consegnato. [Ricevuta](../evidenze/COLLAUDI.md#rilascio-1290-pubblico-2026-11-20). Confezione, riesami, CI e pubblicazione verificati; il ricollaudo sul dispositivo resta distinto. Nessuna estensione ad altri lotti o operazioni amministrative.

<a id="filtri-scadenze-1290-2026-11-20-decisione"></a>

## Pubblicare i filtri manuali —20/11/2026

Fonte: nuovo ordine di Diego «pubblica» dopo il correttivo locale. Autorizzati1.2.290, PR/merge/Hosting e ricevuta MD/GitHub, con due nuovi GO sul contenuto confezionato. [Mandato](INCARICO_CORRENTE.md#filtri-scadenze-1290-2026-11-20-incarico). La selezione resta nella voce corrente tramite replaceState; solo archiviate estende l'enum URL. Il testo libero dopo ricreazione e il rilievo visivo iniziale restano separati. Test locali, pubblicazione e ricollaudo nativo non sono equivalenti.


<a id="rilascio-1289-pubblico-2026-11-20-decisione"></a>

## Back Scadenze289 — ordine attuato

L'ordine «Pubblica» è eseguito per il solo correttivo approvato. [Ricevuta](../evidenze/COLLAUDI.md#rilascio-1289-pubblico-2026-11-20). Confezione, riesami, CI e pubblicazione verificati; il ricollaudo sul dispositivo resta distinto. Nessuna estensione ad altri lotti o operazioni amministrative.

<a id="scadenze-indietro-1289-2026-11-20-decisione"></a>

## Pubblicare il correttivo Back Scadenze —20/11/2026

Fonte: ordine esplicito di Diego «Pubblica» dopo la consegna locale. Autorizzati confezione1.2.289, PR/merge/solo Hosting e ricevuta MD/GitHub, con controlli e due nuovi riesami sul contenuto finale. [Mandato](INCARICO_CORRENTE.md#scadenze-indietro-1289-2026-11-20-incarico). Conservare il filtro del contenitore canonico e il clic unico della card senza ampliare autorità Auth/Vault. Produzione e ricollaudo fisico si attestano soltanto dopo le rispettive verifiche; i GO della patch locale non sostituiscono quelli della confezione.

<a id="rilascio-1288-pubblico-2026-11-20-decisione"></a>

## Layout e Back288 — ordine attuato

Il layout approvato e il ritorno aziendale sono distribuiti nella1.2.288 dopo i controlli previsti. [Ricevuta](../evidenze/COLLAUDI.md#rilascio-1288-pubblico-2026-11-20). La ripresa autorizzata è eseguita; approvazione dell'anteprima, verifiche sintetiche, pubblicazione e successivo ricollaudo fisico restano distinti. Nessuna estensione ad altri lotti o operazioni amministrative.

<a id="rilascio-1288-integrato-2026-11-20-decisione"></a>

## Layout approvato — ordine di integrazione e rilascio

Dopo «Ok così era come prima e vanno bene», Diego ordina «Ok aggiorna la pagina e poi pubblichiamo»: integrare le card quadrate nella candidata288 e riprendere PR/merge/Hosting con i gate invariati. [Mandato](INCARICO_CORRENTE.md#rilascio-1288-integrato-2026-11-20-incarico). Superata la pausa per questo contenuto; nuova testa e nuovi GO/CI, senza trasferire l'approvazione dell'anteprima a un PASS fisico della produzione.

<a id="area-privata-quadrata-approvata-2026-11-20"></a>

## Card quadrate — anteprima approvata, pubblicazione sospesa

Diego conferma «Ok così era come prima e vanno bene» dopo l'anteprima locale: approvato il layout quadrato delle quattro card dell'Area Privata sul telefono, con badge, icone e testi correnti. [Candidato e prove](../evidenze/COLLAUDI.md#area-privata-quadrata-locale-2026-11-20). La conferma riguarda il layout mostrato; la precedente pausa della pubblicazione resta valida e non risultano nuovi ordini di commit/push, integrazione, merge o deploy. Nessun nuovo PASS fisico della produzione dedotto.

<a id="azienda-indietro-1288-2026-11-20-decisione"></a>

## Indietro aziendale — ordine di pubblicazione

Il nuovo «Pubblica» autorizza la candidata1.2.288 con PR/merge/Hosting e MD/GitHub, superando il precedente limite locale per il correttivo consegnato. [Mandato e gate](INCARICO_CORRENTE.md#azienda-indietro-1288-2026-11-20-incarico). Destinazioni distinte, produttori coordinati e precedente esatto verificato; nessuna deroga alle autorità Auth/Vault o estensione grafica. Il ricollaudo fisico resta successivo alla verifica del rilascio.

<a id="profilo-indietro-1287-pubblico-2026-11-19-decisione"></a>

## Mandato tecnico 287 eseguito

Pubblicata e verificata 1.2.287 dal sorgente `08b19165e1124e958ca2d01189153c10fdb3904a`, sourceDirty=false. PR #342, due GO sulla testa finale e CI PR/master/Hosting concordi; scope solo Hosting e protezioni conservate. [Ricevuta](../evidenze/COLLAUDI.md#profilo-indietro-1287-pubblico-2026-11-19). Nessuna nuova certificazione dei dispositivi o chiusura degli audit completi; proposta grafica separata. L'ordine di correzione, PR/merge e pubblicazione è attuato; riscontri sintetici e fisici restano distinti. Nessuna estensione ai residui grafici o ai servizi amministrativi.

<a id="profilo-indietro-1287-decisione-2026-11-19"></a>

## Indietro — mandato di correzione e pubblicazione

Autorizzato il correttivo con nuova versione287, PR/merge/Hosting e aggiornamento degli MD esistenti/GitHub; [perimetro](INCARICO_CORRENTE.md#profilo-indietro-1287-incarico-2026-11-19). Un solo gestore applicativo, cronologia del padre verificata o fallback gerarchico interno; nessun Back nativo da richieste framed rifiutate. Nessuna deroga Auth/Vault o estensione al candidato grafico separato. I riscontri manuali dettagliati restano nella copia locale del registro.

<a id="ripresa-contatori-1286-pubblico-2026-11-19-decisione"></a>

## Ordine di pubblicazione dei due correttivi eseguito

Attuato l'ordine di Diego con nuova versione 1.2.286, PR #340, riesami indipendenti e CI sullo stesso candidato, merge atteso e Hosting protetto, poi verifica pubblica integrale. [Ricevuta](../evidenze/COLLAUDI.md#ripresa-contatori-1286-pubblico-2026-11-19). Rotellina e contatori distribuiti; riscontro fisico successivo, distinto dalle prove sintetiche. Nessuna estensione agli altri lotti o agli strumenti amministrativi.


<a id="ripresa-contatori-1286-2026-11-19-decisione"></a>

## Ripresa e contatori — ordine di pubblicazione 1.2.286

Diego approva il rilascio con nuova versione dei due correttivi già preparati: attesa visibile fino alla richiesta Vault/passkey e quattro contatori dell’Area Privata con lo stesso badge Aziende. Il nuovo ordine comprende PR, merge, deploy Hosting e manutenzione MD/GitHub; supera il precedente limite locale per questo perimetro. [Prove e limiti](../evidenze/COLLAUDI.md#ripresa-contatori-1286-2026-11-19). Le osservazioni telefoniche della285 e i test sintetici della286 restano distinti; la guida manuale riprende dopo la verifica pubblica.


## Attesa dello sblocco — feedback richiesto, 19/11/2026

Diego chiede una rotellina dopo «Sblocca e riprendi», perché la richiesta Vault/passkey impiega alcuni secondi a comparire. Il feedback deve coprire anche la ricarica e la verifica prima della richiesta, conservando il flusso di accesso. [Implementazione locale e limiti](../evidenze/COLLAUDI.md#cornice-attesa-sblocco-2026-11-19). Nessuna misura della latenza o scelta sulla sua causa deriva da questa segnalazione.

<a id="contatori-ui-aziende-decisione-2026-11-19"></a>

## 19/11/2026 — contatori privati con la UI Aziende

Dopo la nuova foto dei piccoli riquadri colorati in Area Privata, Diego risponde «stessa ui di aziende». Riferimento: i quattro contatori delle tipologie Account nella lista Le mie aziende. Riutilizzare quel badge arrotondato, fondo tenue della palette principale e testo leggibile in entrambe le grafiche; conservare dati e collegamenti. [Evidenze e candidato locale](../evidenze/COLLAUDI.md#contatori-area-privata-telefono-2026-11-19). I risultati sul logout e i giri aziendali della cornice restano distinti dalla modifica grafica.

<a id="logout-mobile-1285-pubblico-2026-11-19-decisione"></a>

## Logout mobile — ordine eseguito e limiti conservati

Attuato l'ordine di Diego: correttivo 1.2.285 tramite PR #337, riesami e gate verdi, Hosting protetto e verifica pubblica integrale. [Ricevuta](../evidenze/COLLAUDI.md#logout-mobile-1285-pubblico-2026-11-19). Autorizzazione e disponibilità ordinaria della cornice conservate, nessuna scrittura backend/policy o modifica MFA. La pubblicazione da sola non attestava un PASS sul telefono; il successivo [riscontro esplicito TEL285-F09](../evidenze/COLLAUDI.md#logout-mobile-1285-telefono-2026-11-19) consente la chiusura della sola issue #336 nel contesto provato, conservando il FAIL 284 e gli altri casi aperti. Registrazione documentale senza altro Hosting.

<a id="logout-mobile-1285-decisione-2026-11-19"></a>

## 19/11/2026 — correggere e pubblicare il logout mobile

Dopo foto e ripetizione del blocco su «Verifica accesso in corso…» in uscita dalla PWA iPhone, Diego ordina correzione, verifica, PR, merge e deploy con nuova versione, MD e GitHub aggiornati; il collaudo riprende dopo il rilascio. Il [mandato285](INCARICO_CORRENTE.md#logout-mobile-1285-incarico-2026-11-19) supera il precedente limite di sola osservazione per questo difetto. I sette riscontri positivi e il timeout12ore restano registrati nel loro perimetro; nessuna autorizzazione a cambiare policy, backend o MFA e nessun PASS fisico dedotto dal banco sintetico.

<a id="urgenze-home-1284-pubblico-2026-11-19-decisione"></a>

## Urgenze Home — ordine del18/11 eseguito

Attuata l'eccezione approvata da Diego per le sole icone Urgenze e la pubblicazione1.2.284: #334, gate verdi sul sorgente d4f09597b41ff86fe069b036aaed95f2b7f3f821, production manuale di Diego dopo HTTP403 del collegamento automatico, verifica pubblica integrale PASS. [Ricevuta](../evidenze/COLLAUDI.md#urgenze-home-1284-pubblico-2026-11-19). Registrata la conferma successiva di Diego sulle icone rosse nel telefono aggiornato alla284, con limiti espliciti del contesto riferito. Restano gli altri collaudi; nessun ampliamento dei permessi o degli altri lotti.

<a id="urgenze-home-1284-decisione-2026-11-18"></a>

## 18/11/2026 — eccezione rossa delle icone Urgenze Home

Su riscontro fisico di Diego e successivo ordine esplicito, triangolo e glifi delle righe nella sola card Urgenze della Home usano lo stesso rosso funzionale leggibile delle card interne: #A61B1B Chiaro / #FECACA Scuro, in tutti i sette temi e in entrambe le grafiche. Questa scelta supera per quei glifi la precedente assegnazione alla palette; sfondi, badge, altre card e identità ordinarie restano nella livrea. Non si ricolora la generale card Scadenze.

Autorizzati nuova versione 1.2.284, PR/merge/Hosting con gate e aggiornamento dei registri esistenti. [Mandato](INCARICO_CORRENTE.md#urgenze-home-1284-incarico-2026-11-18), [contratto UI](../regole/INTERFACCIA.md#urgenze-home-1284-ui-2026-11-18).

<a id="rilascio-1283-pubblico-decisione-2026-11-18"></a>

## 18/11/2026 — pubblicazione283 autorizzata eseguita

Attuati il comando «Pubblica» e la conferma «fatto» di Diego: #332, gate verdi sul sorgente5d51f9f5, approvazione manuale production nella #1218 e verifica pubblica integrale PASS. [Ricevuta](../evidenze/COLLAUDI.md#rilascio-1283-pubblico-2026-11-18). Conservate parità del comando contatto, nuova PRF per backup-export e alternativa Master completa, senza chiave cached come prova recente. Nessun cambiamento di policy o degli altri scopi sensibili; la ricevuta non amplia l'incarico e non chiude prove fisiche o altri lotti.


<a id="rilascio-1283-decisione-2026-11-18"></a>

## 18/11/2026 — pubblicare la parità e la conferma biometrica dei contatti

Fonte diretta: Diego, «Pubblica». Autorizzata la pubblicazione1.2.283 dello stesso correttivo locale consegnato: entry uniforme privata/azienda e nuova PRF quando configurata nello scopo backup-export, senza usare la chiave in RAM come prova. Master verificata e gesto nativo finale conservati. [Mandato e gate](INCARICO_CORRENTE.md#rilascio-1283-incarico-2026-11-18). Gli altri lotti e Claude restano separati.


<a id="rilascio-1282-pubblico-decisione-2026-11-18"></a>

## 18/11/2026 — pubblicazione autorizzata eseguita

Eseguiti il comando «pubblica» del 17/11 e la conferma del 18/11: #330, gate verdi, approvazione production manuale di Diego nella #1212 e verifica pubblica completa PASS. [Ricevuta](../evidenze/COLLAUDI.md#rilascio-1282-pubblico-2026-11-18). Conservata la scelta del contatto: alternative native effettive, menu solo con due funzioni, unico salvataggio browser in loro assenza. Questo seguito aggiorna evidenze e stato; non riapre scelte grafiche o incarichi di sicurezza.


<a id="rilascio-1282-decisione-2026-11-17"></a>

## 17/11/2026 — pubblicare il correttivo contatto

Fonte diretta: Diego, «pubblica». Autorizzata la pubblicazione1.2.282 dello stesso correttivo già preparato: niente alternativa Download con funzioni native; un solo Salva file contatto senza funzioni native; Altre opzioni solo con due funzioni native disponibili. Il divieto di pubblicazione nel checkpoint locale sotto è superato soltanto da questo ordine. Gesto, proof, revoche, colori e ingresso conservati; [mandato](INCARICO_CORRENTE.md#rilascio-1282-incarico-2026-11-17).


<a id="contatto-opzioni-decisione-2026-11-17"></a>

## 17/11/2026 — Scarica file non è un’alternativa aggiuntiva

Fonte diretta: Diego trova ridondante Scarica file sul telefono, dove Condividi o salva consente già Salva in File, e ne chiede l’eliminazione come opzione. Criterio implementativo: mostrare Share/Save solo secondo capacità effettive; Altre opzioni soltanto quando sono presenti entrambe. Download standard rimane solo il meccanismo interno dell’unica primaria Salva file contatto in assenza di tutte le capacità native, senza promettere una destinazione scelta dall’app o importazione. Un errore non aggiunge opzioni né avvia altre azioni. [Mandato locale](INCARICO_CORRENTE.md#contatto-opzioni-incarico-2026-11-17).


<a id="rilascio-1281-decisione-eseguita-2026-11-17"></a>

## Esecuzione della scelta ingresso/contatti —1.2.281

La [scelta autorizzata](#ingresso-contatti-1281-decisione-2026-11-17) è distribuita con #328/6b77e6d6 e Hosting#1208, dopo GO indipendenti e CI sulla testa completa. Verifica pubblica PASS; [ricevuta](../evidenze/COLLAUDI.md#rilascio-1281-verifiche-2026-11-17). Nessuna nuova scelta di palette o deroga ai gate. Restano distinti esecuzione, prova sintetica e valutazione fisica di Diego.


<a id="ingresso-contatti-1281-decisione-2026-11-17"></a>

## Ingresso e contatti — ordine 17/11/2026

Fonte diretta: «Implementa anche il flusso dell’ingresso e poi controllo dal cellulare». Il seguito include la semplificazione proposta dei contatti e la presentazione dell’ingresso, da rendere disponibili con nuova versione secondo il [mandato](INCARICO_CORRENTE.md#ingresso-contatti-1281-2026-11-17). Account e Vault restano distinti; invariati ammissione, lease e timeout. Una UI finale contatto conserva prova fresca consumata una volta e click nativo successivo trusted. Le foto attestano l’ordine, non durata o causa interna. Valutazione fisica dopo pubblicazione.


<a id="vcard-1280-decisione-2026-11-17"></a>

## vCard e QR nella stessa 1.2.280 — 17/11/2026

**Esecuzione conclusa il17/11:** #326 unita in **d4e20c29**, CI#1198/#1199 e Hosting#1200 SUCCESS; verifica pubblica367hash/41profili/3probe PASS. [Ricevuta completa](../evidenze/COLLAUDI.md#rilascio-1280-completo-verifiche-2026-11-17). I paragrafi successivi conservano l’ordine e il checkpoint iniziale, superati da questa ricevuta; nessun ampliamento dei permessi.

Diego richiede nomi riconoscibili per privato e azienda, usando rispettivamente nome/cognome e ragione sociale: `contatto-Nome-Cognome.vcf` e `contatto-azienda-Nome-Ditta.vcf`. Nome visibile prima del comando e nel risultato, identico fra file scaricato/condiviso e nome suggerito al sistema; caratteri compatibili e fallback generico se manca il titolare. La procedura deve offrire scelta della destinazione nativa dove disponibile, condivisione quando ammessa e download esplicito con istruzioni negli altri casi. Annullamento/errore non avviano un'esportazione alternativa automatica; il download avviato non viene dichiarato già salvato e Web Share non attesta una cartella.

Lo zoom della Tessera azienda è esplicito e sempre disponibile, con la selezione locale corrente anche prima del salvataggio. Riutilizzare il modale della testata e mantenere il QR nero su superficie chiara, indipendente dalla livrea. L'ordine «pubblichiamo tutto… sulla versione280» include questi correttivi insieme alla grafica già unita, con nuova revisione e CI della candidata completa. La candidata parziale non è pubblicata; [mandato e gate](INCARICO_CORRENTE.md#vcard-1280-incarico-2026-11-17).

<a id="rilascio-1280-decisione-2026-11-17"></a>

## Applicare e pubblicare RG-02/RG-03 in tutte le palette — 17/11/2026

Diego approva la [proposta confrontata](../evidenze/COLLAUDI.md#rg02-proposta-verifiche-2026-11-17) e ordina PR, merge e deploy con nuova versione e aggiornamento MD/GitHub. Il rosso locale dell'elenco Scadenze è **#A61B1B in Chiaro / #FECACA in Scuro**, per tutti e sette i temi e nelle due grafiche; riguarda icona/data scadute, mantenendo superfici, bordi e danger globale. «Più accentuato» significa qui maggiore contrasto dei dettagli, non ingrandimento, ombre o aumento dell'area rossa.

Approvate scrittura originale degli intestatari nelle card, rimozione della capitalizzazione/spaziatura forzata nel Profilo e cinque etichette italiane selezionate; font, dimensioni, pesi, valori personali, codici, date e QR restano preservati. Impostazioni è già normalizzata; modali e logout non mostrati nel confronto non vengono modificati. [Mandato](INCARICO_CORRENTE.md#rilascio-1280-incarico-2026-11-17), [contratto](../regole/INTERFACCIA.md#rg02-rg03-ui-2026-11-17), [percorso di rilascio](../regole/RILASCIO.md#rilascio-1280-2026-11-17). L'approvazione estetica non certifica un collaudo fisico.

<a id="scaletta-chiusura-decisione-2026-11-17"></a>

## Riordinare la chiusura senza ripetere il lavoro pubblicato — 17/11/2026

Diego approva il confronto della scaletta di Claude con le fonti correnti e ordina l'aggiornamento degli MD e di GitHub, prima dei residui grafici. La [scaletta principale](PROGRAMMA.md#scaletta-chiusura-2026-11-17) distingue: giro #313 già distribuito e residui a vista; collaudi della cornice già ordinaria; sicurezza/recupero; prodotto residuo; maturità; PentAGI non attivo. Le 492 occorrenze ripetute non diventano 492 viste ancora da aprire, né i test sintetici diventano prove fisiche.

Conservati monitor quotidiano già registrato attivo, retention Archivio già decisa, supporto 2FA esistente e limiti del futuro piano commerciale. Nessuna nuova scelta di colore/rosso o tipografia è dedotta dall'ordine di aggiornamento; la valutazione di Diego resta nel [primo lotto grafico](PROGRAMMA.md#residui-grafici-2026-11-17). [Mandato](INCARICO_CORRENTE.md#scaletta-chiusura-incarico-2026-11-17).

<a id="rilascio-1279-decisione-2026-11-16"></a>

## Pubblicare il correttivo delle identità Scadenze — 16/11/2026

Applicazione conclusa il **17/11**: candidata **2099a651**, [#322](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/322) unita in **9cbf2d42**, CI #1189 e master #1190 verdi, [Hosting #1191 SUCCESS](https://github.com/Diego-Stack-ai/App-Codici-Password/actions/runs/43975431125). Approvazione production delegata eseguita con protezioni conservate; verifica pubblica completa e indipendente PASS. [Ricevuta](../evidenze/COLLAUDI.md#rilascio-1279-verifiche-2026-11-16). Nessuna modifica di policy/backend o dei limiti fisici; la chiusura documentale non richiede un nuovo Hosting.

Fonte diretta: Diego autorizza PR, merge e deploy con nuova versione e aggiornamento MD/GitHub del correttivo mostrato. Il precedente limite alla sola consegna locale è superato per la **1.2.279**, con [procedura](../regole/RILASCIO.md#rilascio-1279-2026-11-16), GO indipendente, CI completa e production protetto. La delega di approvazione già espressa nella sessione rimane operativa per lo stesso scope Hosting.

La correzione applica alle singole icone Home/elenco gli abbinamenti già approvati: Classica primaria, Nuova companion +15%; nessun nuovo abbinamento, ridisegno dei glifi o modifica del rosso semantico. Il limite preesistente di contrasto rosso è registrato separatamente. Nessuna modifica Auth/Vault/cornice/policy/backend. [Mandato](INCARICO_CORRENTE.md#rilascio-1279-incarico-2026-11-16), [esiti](../evidenze/COLLAUDI.md#rilascio-1279-verifiche-2026-11-16).

<a id="rilascio-1278-decisione-2026-11-16"></a>

## Pubblicare base comune e livree nella 1.2.278 — 16/11/2026

Applicazione conclusa: #320 unita, sorgente pubblicata **a02c76a7**, [Hosting #1187 SUCCESS](https://github.com/Diego-Stack-ai/App-Codici-Password/actions/runs/43950718707) e verifica pubblica completa PASS. La [ricevuta](../evidenze/COLLAUDI.md#rilascio-1278-verifiche-2026-11-16) distingue candidata, merge, CI e osservazioni pubbliche. Approvazione production delegata eseguita con protezioni conservate; nessuna policy o backend modificati.

Fonte: ordine diretto di Diego «procedi con il deploy ed aggiorna gli md e github», successivo alla consegna locale verificata. Autorizzata la sequenza GitHub e Hosting dell'[incarico](INCARICO_CORRENTE.md#rilascio-1278-incarico-2026-11-16), senza saltare riesame del pacchetto, CI o gate production. Entrambe le varianti mantengono la base evoluta e le tre decorazioni; solo Nuova usa bicolore e card +15%. Cornice e faro invariati. La decisione supera il precedente limite alla sola consegna locale, senza attivare policy o backend. Esiti nello [stato](STATO.md#rilascio-1278-stato-2026-11-16) e nella [ricevuta](../evidenze/COLLAUDI.md#rilascio-1278-verifiche-2026-11-16).

<a id="livree-comuni-decisione-2026-11-16"></a>

## 16/11/2026 — stessa base evoluta, Classica monocolore e Nuova bicolore

Fonte: ordine diretto di Diego dopo il confronto delle sette livree e la correzione dell'anteprima del footer Home, che deve comprendere Ricerca, Nuovo account privato, Nuova scadenza, Nuovo account azienda e Impostazioni. Classica include tutta l'evoluzione dell'app; il selettore non riporta più alla vecchia disposizione o alla gestione sempre visibile. Entrambe usano la base evoluta, iconcine nel titolo, filigrana piccola in fondo e filigrana sullo sfondo. Faro, materiali, dati e confini di sicurezza restano invariati.

**Solo Nuova** usa il colore principale più l'abbinamento approvato (Blu/Rame, Verde/Oro, Rosso/Petrolio grigio, Sabbia/Blu ardesia, Petrolio/Terracotta, Lavanda/Salvia, Rosa polvere/Blu polvere) e il colore delle icone delle card più intenso del 15%. L'ultima domanda di Diego e il «procedi» confermano espressamente questo limite; superata la sintesi precedente che attribuiva il 15% a entrambe. Il 15% è saturazione cromatica relativa, con tinta e luminosità HSL conservate e verifica del contrasto; non ingrandimento dei controlli. I simboli bianchi dei pulsanti pieni restano leggibili sul riempimento abbinato.

Autorizzata implementazione e verifica locale con produttori reali e dati sintetici; [perimetro](INCARICO_CORRENTE.md#livree-comuni-incarico-2026-11-16), [contratto](../regole/INTERFACCIA.md#livree-comuni-ui-2026-11-16). Nessun ordine di nuova versione, commit/push, PR, merge o pubblicazione. La ricevuta di produzione 1.2.277 sottostante rimane distinta.

<a id="rilascio-1277-decisione-2026-11-16"></a>

## 16/11/2026 — pubblicare il giro completo dei temi e il seguito Codex

Applicazione completata: candidata **630aed9f** e #318 revisionate con CI verde, master **8d28c7b5** pubblicato nella **1.2.277**, Hosting #1182 e verifica pubblica completa PASS. Approvazione production eseguita da Codex secondo la delega conservata; [ricevuta](../evidenze/COLLAUDI.md#rilascio-1277-verifiche-2026-11-16). Nessun nuovo ordine è dedotto da questa annotazione.

Dopo il chiarimento che la 1.2.276 pubblica gli undici correttivi iniziali mentre la #318 contiene il giro successivo Claude/Codex, Diego ordina: **«Okay, ora gente, facciamo l'aggiornamento con GitHub e prima facciamo anche il deploy.»** Codex comunica la sequenza operativa: confezionamento **1.2.277**, CI e revisione sulla candidata effettiva, unione della #318, workflow manuale del solo **Hosting**, approvazione production delegata e verifica pubblica. L'ordine abilita il rilascio del seguito già verificato, senza cambiare i gate o richiedere di nuovo la delega production conservata in questa chat. [Incarico](INCARICO_CORRENTE.md#rilascio-1277-incarico-2026-11-16).

La cornice ordinaria, attivata con la 1.2.275 e conservata nella .276, viene conservata anche in questo rilascio; il vecchio pilot/canary è ritirato. Nessuna scrittura policy, Rules, Function, Storage, Auth, claim o IAM. Le prove sintetiche non diventano attestazioni di dispositivi fisici o servizi reali.

<a id="giro-temi-313-decisione-2026-11-15"></a>

## 15/11/2026 — giro completo dei temi: regole sui colori e sui caratteri

Fonte: Diego a Claude in chat, incarico [#313](https://github.com/Diego-Stack-ai/App-Codici-Password/issues/313). Claude esegue l'intero lavoro fino al codice; Codex rivede. Regole: **tutto in tema, anche Scadenze e Urgenze in Home**; niente ambra (avvisi, pulsanti rotondi); **rosso solo sul comando che cancella o fa uscire** (cestino, elimina, «Esci dall'account»), mentre il popup di conferma e i pulsanti Sì/No seguono la palette; scorrimento rosso/verde degli elenchi invariato; data e calendario rossi delle scadenze scadute restano fino alla valutazione a vista di Diego; **esiti ed errori restano colorati** (errori, requisiti password, robustezza, diagnostica, anteprima backup); zona di lettura del QR scura su chiaro, casella del flag in tema. Il giro comprende anche i caratteri. Supera, per Scadenze/Urgenze e avviso destinatario, i gruppi Funzione del registro del 14/11.

<a id="temi-rilascio-1276-decisione-2026-11-15"></a>

## 15/11/2026 — pubblicare gli undici correttivi, seguito Claude separato

Diego autorizza esplicitamente PR, merge e deploy degli undici correttivi con una nuova versione e conferma che il secondo lavoro di Claude prosegue separatamente. Candidata **1.2.276**, solo Hosting dopo revisione e CI, con delega production già concessa e protezioni conservate. La [#313](https://github.com/Diego-Stack-ai/App-Codici-Password/issues/313) non è un gate aggiuntivo di questo rilascio. L'[incarico](INCARICO_CORRENTE.md#temi-rilascio-1276-incarico-2026-11-15) conserva disponibilità ordinaria della cornice e limiti delle prove fisiche; nessuna riattivazione policy o modifica backend.


<a id="cornice-ordinaria-1275-decisione-2026-11-14"></a>

## 14/11/2026 — correzione degli effetti e cornice ordinaria per tutti

Dopo la relazione sulla Classica 1.2.274, Diego chiede di applicare la modifica, aggiornare GitHub e Claude e pubblicare anche senza il GO di Claude; alla domanda sul perimetro risponde **«Anche cornice per tutti gli utenti»**. Codex esegue UI e cornice nella candidata 1.2.275, mantenendo CI e protezione production e senza attestazioni fisiche non osservate. L'[incarico](INCARICO_CORRENTE.md#cornice-ordinaria-1275-incarico-2026-11-14) distingue disponibilità ordinaria, lease server personale, inattività e distribuzione con attivazione finale. L'ordine supera la sola preparazione C2 e il precedente OFF come esito finale, non le protezioni della Vault.

<a id="rilascio-ui-1274-decisione-2026-11-14"></a>

## 14/11/2026 — rilascio 1.2.274 e destinazione ordinaria della cornice

Diego ordina **«merge e deploy»** dopo il [GO tecnico Codex su c93cb4d](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/308#issuecomment-6883698758). La CI dello stesso SHA e interamente verde; la #308 e unita in master **a288023ca1287daa29f4c637160e6762404af090**. L'ordine comprende il confezionamento canonico 1.2.274, commit/push/PR, revisione e integrazione della candidata, workflow manuale del solo Hosting e verifica pubblica. Codex esegue il confezionamento operativo; la UI di Claude resta identica dopo normalizzazione delle sole versioni. L'[incarico](INCARICO_CORRENTE.md#rilascio-ui-1274-incarico-2026-11-14) conserva CI, revisione e protezione production senza bypass.

Rilascio completato: confezionamento #309 revisionato su 8dab73d4, master finale **51ff1673b0ebddc0e2bdc52443a21d146d2835d3**, [Hosting #1163](https://github.com/Diego-Stack-ai/App-Codici-Password/actions/runs/43640799691) e verifica pubblica riusciti. L'approvazione production è stata eseguita da Codex nella sessione GitHub Diego-Stack-ai su delega esplicita di Diego a cliccare, già data in questa chat e conservata nell'ordine «merge e deploy». Nessuna modifica ai permessi o alle protezioni. [Ricevuta](../evidenze/COLLAUDI.md#rilascio-ui-1274-verifiche-2026-11-14).

Diego chiarisce il successivo obiettivo: cornice ordinaria per **tutti gli utenti e tutta l'area privata**, indipendentemente dal numero di utenti, per non reinserire la Master Password a ogni cambio pagina. Chrome su PC e telefono (Android e iPhone) identificano i primi ambienti di collaudo, senza blocchi user-agent; la destinazione non resta limitata al pilot personale o QA2. Isolamento per UID, chiavi in RAM, inattività, logout e revoca restano protezioni da conservare.

Questa destinazione non attesta i gate mancanti né attiva il vecchio singleton. Canary **OFF secondo Diego**; C1 residua, revoca live, fase personale/C2, altri ambienti e D18 restano aperti. Nessuna nuova prova su account, Rules, Functions, Storage, claim o singleton è stata eseguita durante il rilascio. [Percorso preparato](PROGRAMMA.md#rilascio-ui-1274-programma-2026-11-14), [stato](STATO.md#rilascio-ui-1274-stato-2026-11-14).

<a id="materiali-classica-entrambe-grafiche-2026-11-14"></a>

## 14/11/2026 — materiali Classica e colori corretti in entrambe le grafiche

Fonte: ordine di Diego trasmesso da Codex sulla [#308](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/308#issuecomment-6881634027) e confermato a Claude in chat («procedi»): effetti della Classica (vetro, sfocatura, ombre, movimento) con le sette palette, le correzioni cromatiche e i ruoli attuali dei pulsanti, in **entrambe** le grafiche; header del Profilo di nuovo trasparente. Supera il limite «sola Nuova / Classica invariata» e le superfici piene «Rifinita». Scelta tecnica dichiarata: in Classica il segno `data-ui-revision` diventa `classica` invece di sparire, così colori, ruoli e materiali sono condivisi mentre Modifica/Fine, filigrane e tipografia delle etichette restano della Nuova; la preferenza salvata (`ui_graphics`) e i flussi non cambiano. Eccezione motivata: le schede a scorrimento degli elenchi restano piene perché coprono le azioni sottostanti. Nessun merge, versione o deploy da questa decisione.

<a id="mappa-visiva-rilascio-1273-2026-11-14"></a>

## 14/11/2026 — merge della #305 e versione 1.2.273

Fonte: dopo il [GO di Codex sulla #305](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/305#issuecomment-6874586559), Diego ordina **«procedi con merge e versione 1.2.273»**. La #305 si unisce con i check richiesti verdi sul suo SHA; la 1.2.273 confeziona la stessa UI cambiando solo il numero di versione e la versione rivista del catalogo aiuti. Il deploy Hosting resta un passo distinto con il clic di Diego su production. Canary **OFF secondo Diego**.

<a id="colori-intensita-rilascio-2026-11-13"></a>

## 13/11/2026 — intensità dei colori graduale e rilascio 1.2.272

Fonte: dopo il GO di Claude e la CI verde della #302, Diego sceglie **«Proviamo così, saliamo poco alla volta»**, poi ordina **«Procedi»** e **«Fai anche deploy»**. Si conserva l'intensità attuale dei colori approvati, senza un aumento ulteriore in questo rilascio. Le variazioni future si valutano progressivamente con il [registro degli abbinamenti e i test](../regole/INTERFACCIA.md#ui-color-contract-2026-11-13).

La #302, head `d65871aa`, è integrata in master **`0ffc0a3947f5131409053e2d0885cc904e57cfef`**; la #283 è chiusa come confluita. Il [GO di Claude](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/302#issuecomment-6865151130) riguarda quel candidato, non approva automaticamente il confezionamento della nuova versione. È autorizzato il rilascio **1.2.272 solo Hosting CI**, dopo GO sul candidato finale e check verdi; il clic di approvazione dell'ambiente production resta personale di Diego. Canary **OFF secondo Diego**. Nessuna prova QA2, attivazione, Rules, Functions o operazione cloud ulteriore è autorizzata da questa decisione. [Incarico e gate](INCARICO_CORRENTE.md#rilascio-ui-1272-incarico-2026-11-13).

<a id="cornice-c1-recaptcha-eccezione-2026-11-12"></a>

## 12/11/2026 — C1 strada A: eccezione reCAPTCHA del solo runner

Fonte: dopo la [revisione Claude della ricevuta #5](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/297#issuecomment-6832293781), Diego autorizza esplicitamente la strada A, PR del solo runner con eccezione stretta e registrata, banco RED → GREEN e negativi; **nessun giro senza suo ordine**. Cambia il criterio d'arresto del runner, non le protezioni dell'app o il contratto Auth/App Check.

Solo la congiunzione console error, argomenti JS effettivamente assenti, origine Google con sottocategoria reCAPTCHA chiusa e kind OTHER può diventare non fatale e deve essere contata nel rapporto. L'implementazione restringe ancora la deroga a tag OTHER, testo leggibile/non vuoto e assenza di indicatori di risorsa/sicurezza. App/console con argomenti, pageerror, CSP/CORS/Permissions-Policy riconosciuti o con marcatori espliciti, HTTP almeno 400 anche App Check/Identity/Firestore, requestfailed e dialoghi/popup restano soggetti ai fatal preesistenti. Niente retry o attese aggiuntive; guardia privata prima della Master invariata.

Il predicato non prova che un messaggio sia nativo o innocuo. Il percorso esatto del giro #5 è sconosciuto: non è dimostrato che la deroga lo copra. Varianti di sicurezza prive anche dei marcatori riconosciuti possono restare OTHER: rischio residuo della scelta, non attestazione di innocuità. Il contatore chiuso rende la deroga visibile; nessun testo, URL o identificativo esportato. [Contratto candidato](../regole/SICUREZZA.md#cornice-c1-recaptcha-eccezione-2026-11-12), [banco e ricevute](../evidenze/COLLAUDI.md#cornice-c1-recaptcha-eccezione-2026-11-12).

Canary OFF; nessun merge, sesto giro o deploy autorizzato dalla scelta. La nuova PR richiede CI e revisione Claude sul candidato esatto; UI/caratteri restano dopo C1. Le decisioni sotto conservano i gate già approvati.

<a id="cornice-c1-auto-giro-breve-2026-11-12"></a>

## 12/11/2026 — C1 con prove automatiche e giro breve sui dispositivi

Fonte: nella chat Diego risponde **«approvo»** alla proposta esplicita «test automatici + giro breve sui dispositivi», dopo il chiarimento che fino a questa decisione valeva la matrice 19×4 per fase. Approva il metodo combinato: prove automatiche QA2 nel perimetro revisionato, accompagnate da un giro breve su ciascun ambiente reale e dalle prove applicabili che richiedono hardware/browser/sistema operativo effettivi. I controlli già coperti da evidenze automatiche valide e pertinenti non richiedono una ripetizione manuale integrale; il residuo fisico rimane esplicito e valutato per ciascun ambiente.

**La matrice D01–D19 × quattro ambienti per fase resta l'indice della copertura**, con fonti e risultati tracciati: AUTO, sottocasi realmente esercitati e riscontro fisico conservano ambiente/versione/limiti propri. Le emulazioni Android/iPhone restano aggiuntive e non attribuiscono PASS alle colonne dei dispositivi. Il giro breve non elimina requisiti o trasforma NE/LIMITE/FAIL in PASS; i casi parziali richiedono evidenze sufficienti prima della chiusura. D02 Configurazione documenti rimane NE senza il vero link UI. Questa decisione cambia il metodo di collaudo, non assegna nuovi esiti.

Il runner continua a usare solo QA2 con dati inventati. La fase personale resta fuori dai runner e dai segreti GitHub, con preflight, ordini e ricevute proprie; nessun trasferimento dei PASS QA2. Restano le prove reali applicabili, D15 con spegnimento personale di Diego, D18 NE fino al secondo rilascio approvato e C2. **Nessun merge, dispatch, accensione, cambio cloud o pubblicazione è autorizzato dall'approvazione del criterio**; GO sullo SHA e ordini operativi restano separati. Canary OFF secondo Diego.

[Metodo e residuo fisico](../procedure/COLLAUDI.md#cornice-c1-e2e-piano-2026-11-12), [matrici ed esiti](../evidenze/COLLAUDI.md#cornice-b2-lista-2026-11-09). La #293 riceve la decisione nella stessa revisione del workflow; codice e YAML restano invariati rispetto al checkpoint 3310a702.

<a id="cornice-riprendi-scelta-2026-11-11"></a>

## 11/11/2026 — schermata comune «Vault bloccata» / «Sblocca e riprendi»

Durante C1 Diego rileva che la vista comune dice Privato e Home Page anche quando il clic riapre Impostazioni o un'altra destinazione precedente. Tra ritorno sempre a Home, etichetta con nome della destinazione e azione generica, sceglie esplicitamente la terza: **Vault bloccata** come titolo, **Sblocca e riprendi** come collegamento. Nessuna promessa di ritorno sempre alla Home o aggiunta del nome della pagina nel testo.

La correzione riguarda le etichette della cornice nelle otto lingue supportate e conserva il percorso di ripresa gia validato. Se il montaggio e negato, resta il ripiego standalone sicuro esistente verso Home: il testo generico non concede ammissione o chiavi e non garantisce la vecchia destinazione quando il pilota non e ammesso. [Contratto](../regole/INTERFACCIA.md#cornice-riprendi-ui-2026-11-11). Candidata 1.2.270 da rivedere, non pubblicata; produzione 1.2.269. Diego conferma personalmente enabled=false; C1 sospeso. Nessun ordine di merge/deploy o modifica di altri rilievi.

<a id="cornice-c1-scadenza-2026-11-10"></a>

## 10/11/2026 — canary QA2, scadenza fissa e arresto delle prove fisiche

Diego riporta il GO di Claude sul PRE-OFF Chrome Windows, consiglia di ripeterlo negli altri ambienti e ordina l'accensione personale del solo campo enabled. Prima del salvataggio Codex segnala che la data gia predisposta supera sette giorni dall'accensione odierna; Diego sceglie esplicitamente **mantenere il 18/11/2026 alle 23:59 Europe/Rome (22:59 UTC)**. Questa scelta sostituisce per questa finestra la durata nominale di sette giorni; nessuna proroga implicita o cambio di destinatario. La fase personale resta distinta.

Diego modifica il cloud personalmente; Codex guida primo accesso e C1 un caso alla volta e registra solo esiti riferiti o realmente osservati. Alla prima anomalia la prima azione operativa e riportare enabled a false in console, poi raccogliere la diagnostica e sospendere il seguito. Nessun UID, credenziale o contenuto Vault nei rapporti; nessun deploy, merge o modifica applicativa discende dal collaudo. [Esiti e limiti](../evidenze/COLLAUDI.md#cornice-c1-qa2-2026-11-10).

<a id="cornice-adc-decisione-2026-11-10"></a>

## 10/11/2026 — scelta opzione A, credenziale impersonata e revoca del claim

Diego sceglie SA dedicato senza chiave privata JSON; preparazione e revisione soltanto. Due ruoli custom separati, Auth get/update e GET Firestore condizionato al database default; Token Creator al solo SA. Le limitazioni effettive sono dichiarate: IAM non vincola singolo utente/claim o documento, il runner sì. L'ADC conserva un refresh token sorgente: non equivale a separare i privilegi del PC se il principale sorgente è Owner. [Procedura, limiti e revoca](../regole/RILASCIO.md#cornice-adc-impersonata-2026-11-10).

Credenziale costruita dal solo JSON validato in RAM; nessuna seconda scoperta ADC da SDK, header quota o percorso alternativo. Auth SDK e REST singleton/scrittura usano lo stesso token impersonato. Rimozione idempotente del solo claim con singleton OFF/binding invariato prima del cambio fase e prima della revoca IAM; ammette scadenza passata o assente. Nessuna attivazione o scrittura reale da questa consegna. **L'ultimo ordine vieta UID in ogni rapporto, anche dry-run**, superando la precedente eccezione; input --uid rimane esplicito e privato. Scadenza sette giorni e ogni passo reale richiedono accordo/approvazione separati; #285 attende nuovo GO Claude.

<a id="cornice-canary-due-fasi-2026-11-10"></a>

## 10/11/2026 — canary prima sintetico, poi personale; runner soltanto da revisionare

Diego cambia il piano: **fase 1 su account di prova ammesso, fase 2 sul proprio account**. Dopo la ricognizione delle esclusioni chiede di riusare l'account già creato e popolato con dati inventati: **QA2 è la candidata della fase 1, da confermare con Claude**, non un nuovo utente da creare. Le ricevute escludono QA2 dai precedenti lotti recovery/S1 ma non documentano un divieto globale per qualunque test della cornice; non usare quelle deleghe storiche come approvazione automatica del nuovo canary. QA1 resta storico e le fixture temporanee S1 risultano eliminate. Identità attuale, ammissibilità Auth/policy e approvazione del candidato vanno confermate prima di qualunque prova cloud o cambio del singleton.

Un solo `vaultFramePolicy/current`: durante fase 1 dovrà riferirsi all'UID sintetico verificato; prima della fase 2 spegnimento, verifica della revoca, rimozione del claim precedente a binding invariato e solo dopo cambio al solo UID personale con distinta revisione/approvazione. Nessuna abilitazione simultanea, nuova coorte o uso di dati reali nella fase 1. Le [due matrici C1](../evidenze/COLLAUDI.md#cornice-b2-lista-2026-11-09) hanno esiti indipendenti; nessun PASS trasferito da una fase all'altra. Questo ordine supera soltanto il precedente vincolo «primo canary esclusivamente Diego», non i gate o la protezione dei dati.

Lo script una tantum deve ricevere `--uid` e fase espliciti, senza account QA predefinito. L'ordine iniziale chiedeva UID nel dry-run; l'ultimo ordine lo supera: UID solo come input privato esplicito, nessun identificativo nei rapporti, nemmeno nella sola prova. Tutti gli altri claim restano preservati e non stampati; nessun token, e-mail o eccezione SDK libera. Dry-run predefinito, riletture e ricevuta privata cifrata prima dell'unica scrittura; nessuna promessa di atomicità Auth. Il mandato attuale autorizza soltanto preparazione/test locali/documenti/commit/push/PR e avviso a Claude. **Non eseguire il runner su Firebase**, nemmeno in dry-run, né creare utenti o cambiare singleton/claim. Dopo la consegna arresto per GO Claude e ulteriore approvazione personale. Scadenza dei sette giorni da concordare vicino all'attivazione; nessuna data provvisoria, estensione o ripartenza automatica della finestra per il cambio fase.

<a id="ui-tre-livelli-decisione-2026-11-10"></a>

## 10/11/2026 — Revisione UI a tre livelli e ripartizione Claude/Codex

Dopo l'analisi visiva, le quattro prove grafiche isolate (`/ui-preview/ui-prove/`) e il confronto «Oggi/Proposta» del Profilo, Diego dichiara che la quarta prova lo convince e chiede di applicarne il principio a tutta l'app. Alla scelta sulla ripartizione del lavoro risponde **«A»**: **Claude esegue la revisione UI**, Codex conclude la cornice e poi i punti di sicurezza aperti; ciascuno rivede l'altro con lo stesso ciclo avviso → GO/NO-GO, senza auto-approvazione.

La decisione adotta il principio della quarta prova e, come aspetto visivo, la direzione **«Rifinita»**: identità attuale resa più calma (vetro solo sulle barre, card piene, contrasto più alto nel tema chiaro), guidata dalla palette scelta dall'utente. Restano tema automatico e **tutte e sette le palette** (blu, verde, rosso, sabbia, petrolio, lavanda, rosa antico), in chiaro e in scuro; Diego ha visionato l'anteprima Rifinita nelle sette palette prima della scelta. Per le filigrane Diego sceglie **«B + C»**: simbolo della pagina come piccola icona accanto al titolo nell'intestazione, più filigrana discreta in un angolo, mai sotto il contenuto. Le regole sono nel [contratto UI a tre livelli](../regole/INTERFACCIA.md#ui-tre-livelli-2026-11-10). La regola «un componente condiviso nasce con almeno due utilizzi reali» resta valida: i componenti nascono insieme al primo pilota (Profilo privato), non come libreria inutilizzata.

Stato: decisione e contratto registrati sul ramo `claude/awesome-keller-kt4v9t`, allineato alla candidata cornice 1.2.268. Nessuna pagina applicativa modificata; il codice della tappa pilota attende l'integrazione della PR #278 per non sovrapporsi alla cornice. Nessun merge, versione o deploy deriva da questa decisione.

## 10/11/2026 — prescrizione B3.5 dopo il GO Hosting

Diego trasmette il [GO condizionato di Claude](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/278#issuecomment-6763989370) e autorizza correzione del solo modello/test/documenti prima dell'attivazione. Gli header della risposta seguono la normalizzazione limitata di caratteri non riservati osservata su Hosting per file esistenti; l'ammissione JavaScript della cornice rimane rigorosa sui nomi canonici e rifiuta le varianti di nome codificate verificate dai probe. Le eccezioni conservative del modello non sono una nuova attestazione universale del comportamento Hosting. Nessuna modifica a runtime/configurazione o ridistribuzione; tre probe aggiuntivi separati dal manifest già pubblicato. [Contratto](../regole/INTERFACCIA.md#cornice-b1-header-2026-11-09), [evidenze e storico del confronto](../evidenze/COLLAUDI.md#cornice-b35-modello-2026-11-10). Prima del provisioning occorrono nuova revisione Claude e approvazione personale del singolo passo; canary sette giorni invariato.

## 10/11/2026 — B3 per singoli passi e canary di sette giorni

Dopo il [GO DIAG](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/278#issuecomment-6758777089), Diego sceglie esplicitamente **7 giorni di canary**, distinti dai 7 giorni massimi del journal. Il Timestamp UTC non è assegnato oggi: verrà concordato all'attivazione, senza rinnovi automatici. Diego carica il workflow e crea personalmente il singleton in console; Codex preparerà in un passo successivo uno script claim una tantum, da sottoporre a Claude prima dell'esecuzione. Il passo attuale termina con la consegna del workflow completo e hash, poi arresto e attesa di approvazione. Nessuna operazione cloud autorizzata da questa consegna. [Mandato](INCARICO_CORRENTE.md#cornice-b3-consegna-workflow-2026-11-10), [procedura](../regole/RILASCIO.md#cornice-b3-piano-2026-11-10). Questa decisione supera la precedente proposta non approvata di 24 ore.

<a id="cornice-diag-decisione-2026-11-10"></a>

## 10/11/2026 — DIAG prima della prosecuzione B3

Diego ordina un registro diagnostico locale volontario per C1 e valutazione dell'app, con sezione Cornice, default off, allowlist chiusa, nessun dato identificante/Vault o invio remoto, massimo 200 eventi/7 giorni, eliminazione su logout/cambio account, copia e cancellazione. Aggiornare contratti e lista: ogni FAIL deve avere il rapporto copiato. Consegna sulla #278 mediante avviso PASSO DIAG COMMITTATO e revisione Claude, poi B3. Nessuna operazione Firebase o deploy autorizzata.

Scelta implementativa candidata: sessionStorage della singola scheda, identità soltanto in RAM e revisione non identificante del fence nel consenso; il worker non persiste. Disattivazione elimina, Cancella ruota la generazione mantenendo il consenso. Registro distinto dalle metriche prestazioni esistenti. Specifica e limiti sono in [SICUREZZA](../regole/SICUREZZA.md#cornice-diag-sicurezza-2026-11-10); nuovo costo statico dichiarato in [INTERFACCIA](../regole/INTERFACCIA.md#cornice-diag-ui-2026-11-10), soggetto al revisore. Non è scelta della durata canary né approvazione dei successivi passi cloud.

<a id="cornice-b3-decisione-2026-11-10"></a>

## 10/11/2026 — B3 da preparare, cloud fermo

Diego trasmette il [GO D11 di Claude](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/278#issuecomment-6757406980) sul commit `3820afe6be11fbdb1c1c724592232c5ad36e8503` e autorizza preparazione e avviso B3 sulla #278. Revisione Claude del pacchetto e approvazione personale di Diego precedono ogni esecuzione Firebase; nessuna delega implicita per workflow, merge o deploy. Proposta scelta per la revisione: sole Rules Firestore con scope CI fisso distinto dal recovery ampio, poi Hosting sullo stesso SHA e provisioning privato del solo pilota dopo le verifiche. Nessuna nuova Function o migrazione Vault.

Il file completo della CI viene soltanto generato localmente e vincolato da SHA-256; workflow attivo invariato. Canale amministrativo, UID e scadenza UTC rimangono da concordare dopo revisione, non assegnati. La durata di 24 ore è una proposta, non una decisione acquisita. Auth e Firestore non sono una transazione: evitare writer concorrenti, verificare i claim conservati e usare precondizioni sul singleton. [Piano, gate e rollback canonici](../regole/RILASCIO.md#cornice-b3-piano-2026-11-10). L'abilitazione non equivale a collaudo C1/C2; nessun nuovo documento oltre i 34.

<a id="cornice-d11-decisione-2026-11-10"></a>

## 10/11/2026 — D11 dopo GO B2, prima della proposta B3

Diego trasmette il [GO B2 di Claude](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/278#issuecomment-6753602102) e ordina la correzione notifiche con le integrazioni della lista. Si adotta l'intento dal worker FCM alla cornice pronta, confermato tramite porta/nonce/path entro 1500 ms: il padre verifica sorgente attiva registrata, allowlist e stato corrente, quindi naviga il figlio senza sblocco implicito. Senza conferma si usa openWindow; mai navigate diretto sulla cornice. È una correzione candidata da rivedere, non un'attivazione. Il fallback nativo può riusare una PWA e richiede il collaudo distinto riportato nel contratto UI.

Safe area verticale/orizzontale e version skew entrano nella lista C1, senza risultati precompilati; priorità PWA iPhone e Chrome desktop. Restano gate GO sul nuovo SHA, approvazione personale B3, CI soltanto e 34 MD. Questo passo non autorizza provisioning, nuove Rules/Functions/workflow, merge o deploy.

<a id="cornice-b1-decisione-2026-11-09"></a>

## 09/11/2026 — B1 dopo GO A2, senza attivazione produttiva

Diego trasmette il [GO Claude A2](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/278#issuecomment-6751236506) sul commit `455b41fc4f3bc86e0b9f9df48ccb9f5623309060` e ordina B1. Si usa un singleton fuori dal sottoalbero delle preferenze modificabili dagli utenti: un solo destinatario server, nessuna scrittura client o UID personale nel codice. Ascolto continuo con metadati e verifiche server fresche ai confini sensibili; richieste pendenti prima del background non possono soddisfare la ripresa. Il compilato candidato può instradare nella cornice solo dopo consenso server; il documento reale assente conserva il diniego. Nessuna nuova Function, chiave o migrazione Vault.

La configurazione selettiva degli header è per route e non per utente. In B1 si prova il codice con SDK/emulatori e browser sintetico; provisioning privato e rilascio CI delle Rules/Hosting sono rinviati a B3 dopo i GO previsti e approvazione personale. Il vecchio scope CI che comprende più backend non viene usato per distribuire soltanto questa Rules. Nessuna modifica workflow da questo passo; nessun deploy dal PC. Questa decisione aggiorna i checkpoint A2 preparatori seguenti, preservandone la provenienza.

Contraddittorio B1: Claude rileva che la pre-verifica su ogni pagina aggiunge ritardo anche ai non partecipanti; NO-GO mantenuto dopo CI verde. Correzione scelta: riutilizzare l'indicazione server negativa già disponibile nel token Auth canonico, senza richiesta ulteriore e senza cache positiva. Solo la hint booleana true per UID corrente permette di tentare il routing; singleton/Rules restano unica autorità, offline nessun tentativo. Il provisioning privato B3 dovrà proporre il solo claim del pilota preservando gli altri; nessuna mutazione Auth ora. Il consumo locale del marker precede il filtro, evitando residui anche senza hint. Costo statico dichiarato e gate di revisione in [Interfaccia B1](../regole/INTERFACCIA.md#cornice-b1-header-2026-11-09).

<a id="cornice-ordine-2026-11-09"></a>

## 09/11/2026 — ordine cornice A1–C2, revisione sulla PR e timer

Diego ordina di chiudere e pubblicare la cornice persistente attiva soltanto per il proprio account. Sicurezza aperta fuori perimetro e nuova grafica seguiranno separatamente. Codex è unico esecutore; Claude revisore consultivo readonly sulla PR #278, senza modifica di file/commit/cloud. La lavorazione continua sulla #278; un'eventuale nuova PR va collegata subito con commento sulla #278.

A fine di ogni passo l'avviso sulla #278 deve iniziare «PASSO <A1/A2/B1/…> COMMITTATO – ramo: … – commit: <SHA completo> – file toccati: … – test eseguiti ed esito: … – limiti/cosa non è fatto: … – in attesa di revisione Claude». Solo una risposta sulla PR «REVISIONE CLAUDE – GO» riferibile al passo/commit sblocca il passo seguente; NO-GO richiede correzione e nuovo avviso. I pareri CLI dei laboratori precedenti non sostituiscono questo nuovo gate. Merge e deploy richiedono inoltre l'approvazione personale di Diego: nessuna delega implicita e nessun deploy dal PC. MD fermi a 34.

Sequenza autorizzata: A1 contratto nei tre documenti canonici → A2 integrazione reale pubblicabile ma spenta → B1 flag server soltanto UID Diego, Rules/emulatori e header selettivi → B2 lista prove dispositivi → B3 preparazione merge e CI, eventuale Rules/Function strettamente richiesta da B1 poi Hosting → C1 prove personali e correzioni con lo stesso ciclo → C2 ricevute e avviso «CORNICE CHIUSA». L'ordine aggiorna la precedente sola preparazione sintetica. B2 prepara la lista e C1 esegue le prove dopo l'attivazione individuale B3: questa nuova sequenza sostituisce, soltanto per il canary Diego, il precedente vincolo di completare tutta la matrice fisica prima di attivarlo. Restano obbligatori i test automatizzati precedenti, GO, approvazione personale e rollback; nessuna prova mancante è dichiarata superata e non è autorizzata l'attivazione per altri utenti.

Alla domanda sul tempo in background Diego sceglie esplicitamente **«Usa lo stesso tempo dell'inattività»**. Entrambi derivano dalla preferenza `lock_timeout`, non dal default fisso del laboratorio. Scadenze, copie RAM e confine same-origin sono nel [contratto Vault A1](../regole/VAULT.md#cornice-a1-2026-11-09); intestazioni, permessi e transizioni in [Interfaccia A1](../regole/INTERFACCIA.md#cornice-a1-ui-2026-11-09). La matrice specifica che gli header statici sono per route e per tutti i visitatori: il flag server individuale governa l'abilitazione e il broker, non gli header.

Aggiornamento: A1 ha ricevuto il [GO di Claude sul commit 4f2bc0f8](https://github.com/Diego-Stack-ai/App-Codici-Password/pull/278#issuecomment-6747756706). È quindi in preparazione A2 reale ma spenta; nessun GO A2, attivazione o pubblicazione della cornice. Il raccordo aggiunge conferme sensibili e pulizia delle continuazioni; costo statico circoscritto e limiti sono dichiarati in [Interfaccia](../regole/INTERFACCIA.md#cornice-a2-ui-2026-11-09), da valutare nella revisione del candidato.


## 07/11/2026 — riconciliazione del manifest Markdown

Diego risponde «procedi» alla proposta di correggere i disallineamenti documentali e censire **34 Markdown**: i 32 già approvati e i due file tecnici `AGENTS.md` e `.agents/skills/token-saver/SKILL.md`, creati dal bootstrap token-saver richiesto. I documenti precedenti conservano funzione e autorità; le due istruzioni tecniche sono sottoposte agli stessi controlli. Nessun file o cartella viene escluso per ottenere il passaggio dell'audit. La mappa delle 71 fonti storiche conserva baseline, segmenti e impronte originali; il numero dei documenti ammessi viene riallineato al manifest, senza inventare provenienze per i file nuovi.

L'ordine riguarda la manutenzione documentale locale e le relative verifiche. Il perimetro esecutivo è nell'[incarico corrente](INCARICO_CORRENTE.md#revisione-documentale-2026-11-07); le evidenze della revisione sono in [AUDIT](../evidenze/AUDIT.md#revisione-documentale-2026-11-07).

## 06/11/2026 — recovery completo con Recovery Key

Diego risponde «Sì, recupero completo con Recovery Key» alla domanda che esplicita il recupero della Vault tramite file e Recovery Key anche senza la vecchia Master Password, scegliendone poi una nuova. Chi possiede entrambi può quindi recuperare il materiale della Vault. Il nuovo profilo completo conserva questo materiale soltanto nella capsula cifrata del file e nella RAM client; non lo invia in chiaro al server né lo inserisce nell'archivio portabile o nei piani di ripresa.

Il recupero resta vincolato allo stesso proprietario autenticato. Il formato v2 ordinario rimane compatibile e non acquisisce implicitamente questa proprietà. L'implementazione e le prove locali sono autorizzate; distribuzione backend/Rules, recupero con scritture cloud, migrazione legacy e rotazione della Vault QA richiedono i rispettivi gate già indicati nell'incarico. Questa decisione non dichiara il percorso completo implementato o distribuito.

## 03/11/2026 — monitoraggio sicurezza dell'app e del PC

La sorveglianza finale comprende sia l'app pubblica sia il PC Windows usato per sviluppo e rilascio. Il controllo viene eseguito ogni giorno alle 07:30 Europe/Rome, resta silenzioso quando non esistono novità applicabili e non applica automaticamente patch, commit o deploy. Gli allarmi richiedono conferma su fonti primarie, correlazione con le versioni realmente usate e indicazione di una misura concreta.

Il recapito approvato è `boschettodiego@gmail.com`; l'autorizzazione riguarda esclusivamente avvisi di sicurezza senza dati della Vault o dati personali. WhatsApp è ammesso soltanto tramite canale Business ufficiale. Non si installano automazioni fragili sul profilo WhatsApp personale. Il monitor non accede alla Vault o a segreti dell'utente.

## 03/11/2026 — collaudo QA, contenuti utente e archivi multilingua

Il collaudo pre-finale usa l'utente tecnico sintetico per popolare e verificare visivamente tutti i campi applicativi consentiti. Account condivisi e Memorandum condivisi richiedono due evidenze distinte: stato del mittente QA e stato del destinatario. La sola creazione dell'invito non dimostra ricezione, accettazione, permessi, allegati o revoca; quando il destinatario è l'utente di Diego, il suo riscontro viene registrato come prova umana separata.

I Widget restano distinti fra Widget bancari legati al conto o all'Account bancario e Widget generici riutilizzabili negli Account. Nomi, etichette e valori creati dall'utente sono contenuto utente e non vengono tradotti cambiando lingua; vengono tradotti soltanto comandi, conferme, errori e testi dell'interfaccia. Lo stesso principio vale per note, descrizioni e altri valori inseriti dall'utente. Le Credenziali comuni devono essere collaudate per cifratura, collegamento multiplo, aggiornamento, scollegamento, mascheramento, copia, archiviazione, condivisione autorizzata ed eliminazione senza esposizione nella Ricerca o nei log.

L'Archivio portabile è una copia destinata alla consultazione umana: si apre nella lingua scelta dall'utente, include il selettore delle lingue supportate e traduce visualizzatore, istruzioni, errori, avvisi, intestazioni e nomi dei fogli. I contenuti utente restano invariati. JSON e identificatori tecnici mantengono chiavi canoniche stabili; CSV, ODS e XLSX usano intestazioni nella lingua selezionata per l'esportazione. Il Backup cifrato resta invece un formato tecnico indipendente dalla lingua: si traducono soltanto interfaccia, messaggi e procedura di ripristino, non il contenuto del contenitore.

## 03/11/2026 — AI.2 abbandonata, resta solo Ricerca

La funzione generativa AI.2 è rimossa dall'app. Le prove con WebLLM/WebGPU, Qwen e il prototipo di Motore locale Windows restano nello storico documentale, ma non vengono più distribuite né esposte agli utenti. Non devono rimanere download LLM, eseguibili, impostazioni AI, pulsanti AI.2, diagnostica dedicata, permessi loopback o dipendenze di pubblicazione.

La funzione mantenuta si chiama **Ricerca**: è deterministica, locale, utilizzabile con testo o dettatura e non pretende di essere un'intelligenza artificiale. Graphify fornisce la mappa tecnica usata per ampliare comprensione delle parole, collegamenti fra pagine, percorsi e conoscenza dei controlli reali. Il precedente video di presentazione viene eliminato; la futura guida interattiva con evidenziazioni e frecce riuserà questa base ma sarà progettata e collaudata separatamente.

## 03/11/2026 — collaudo sintetico e AI.2 nativa

I rilasci vengono verificati con un utente tecnico dedicato e dati esclusivamente fittizi. L'utente conserva tutte le protezioni del prodotto, incluse password di accesso, Master Password e cifratura della Vault; non esiste una modalità senza Master Password o una porta di servizio. Le credenziali automatiche sono protette dal profilo Windows tramite DPAPI e non vengono condivise con il codice o con gli utenti reali.

Codex AI.2 mantiene l'interfaccia web ma separa il calcolo generativo: **Ricerca** resta deterministica nel browser, mentre il modello viene eseguito da un motore Windows locale. Il pulsante di installazione deve spiegare componenti, requisiti, privacy, spazio e rimozione; Windows conserva la propria conferma esplicita per l'eseguibile. Il motore e il modello sono versionati, firmati o verificati tramite hash e distribuiti dall'infrastruttura controllata dell'app. Il servizio ascolta soltanto su loopback, limita l'origine ammessa e richiede un'associazione locale, così un altro sito non può usarlo. Il motore riceve solo conoscenza D0 e cronologia limitata, mai la Master Password, chiavi, credenziali o record della Vault.

La licenza inclusa nel pacchetto WebLLM Qwen2.5 3B è la **Qwen Research License**, non Apache 2.0: quel modello non viene quindi scelto per il nuovo pacchetto distribuibile. La candidata nativa è Qwen3 4B GGUF `Q4_K_M`, pubblicata con licenza Apache 2.0; resta non distribuibile finché binari Windows, modello, licenze, dimensioni e SHA-256 non sono materializzati e collaudati. Il vecchio WebLLM rimane soltanto come confronto e riserva temporanea fino al collaudo A/B.

Il servizio leggero può avviarsi con Windows, ma non carica Qwen finché Codex AI.2 non viene realmente usata. L'accesso dal browser richiede il permesso granulare `loopback-network`; l'accesso alla rete locale ordinaria resta negato. Qwen3 viene eseguito in modalità non-thinking per le risposte operative dell'app, riducendo latenza, uso di token e rischio di timeout senza cambiare la conoscenza D0 fornita al modello.

## 24/10/2026 — allegati a blocchi nell’Archivio portatile

Diego approva esplicitamente l'inclusione degli allegati cifrati a blocchi nell'Archivio portatile. Il manifest di un video viene validato come una sola voce logica; i blocchi sono scaricati, autenticati, decifrati e passati al writer in ordine, uno per volta. Il contenitore resta il formato v2 già pubblicato: un solo `archivio.cpportable` cifrato e autenticato contiene dati e allegati, mentre `visualizzatore.html` e `LEGGIMI.txt` non contengono dati utente.

Il limite è 512 MiB per singolo allegato, 1 GiB per il totale degli allegati e 1,5 GiB per il contenitore cifrato. Gli allegati grandi richiedono File System Access in un browser desktop compatibile; i fallback restano limitati a 12 MiB per la creazione e 8 MiB per il download dal visualizzatore. Manifest incoerente, blocco mancante, dimensione errata o autenticazione fallita interrompono l'operazione e invalidano o rimuovono l'output parziale. La decisione autorizza codice, test e documentazione locale, non commit, pubblicazione o uso di dati reali.

## 23/10/2026 — spazi automatici nel compositore delle Scadenze

Il compositore dei messaggi delle Scadenze non affida più agli spazi iniziali o finali inseriti dall'utente la separazione tra testo, oggetto, modello e targa. Ogni frammento conserva il proprio contenuto ma viene ripulito ai confini; il compositore inserisce un solo spazio quando serve e nessuno prima della punteggiatura o dopo parentesi aperte e apostrofi. Le configurazioni già corrette non producono quindi doppi spazi, mentre quelle prive del raccordo vengono composte correttamente. Anteprima, catalogo del form e salvataggio devono usare la stessa funzione centrale.

I Documenti personali restano esclusi da questa ricomposizione e continuano a seguire il flusso dedicato del Profilo. Le Scadenze esistenti non vengono riscritte in massa: i cinque messaggi già individuati richiedono una ricomposizione mirata dopo la pubblicazione del nuovo compositore.

## 22/10/2026 — tipo obbligatorio prima della regola

Una nuova Scadenza non assume un ambito predefinito. L'utente sceglie prima il **Tipo di scadenza**, poi la **Regola** e infine il **Riferimento**; la pianificazione e il testo restano proprietà della regola. La modifica di una Scadenza conserva invece la selezione persistita. **Documenti personali** è un percorso guidato verso i Documenti del Profilo e non permette di creare dal form generico una Scadenza scollegata dalla propria sorgente.

## 21/10/2026 — uniformità delle regole senza migrazione implicita

Le sei linguette operative adottano la stessa gerarchia visiva e lo stesso principio di configurazione: nota autonoma, card delle regole senza grande contenitore esterno, pianificazione unica a livello di regola e card interne nominate. La forma fisica storica resta temporaneamente distribuita tra `deadlineConfig`, `deadlineConfigDocuments` e `generalConfig`; non viene nascosta né riscritta durante il caricamento. Le regole nuove o salvate esplicitamente ricevono ID stabile, ambito esplicito e versione di schema. La scelta e il popolamento di una sorgente canonica, seguiti dal collegamento delle Scadenze tramite `ruleId`, costituiscono un cutover separato con inventario, prova e rollback.

## 17/10/2026 — editor dedicato delle Scadenze dei Documenti personali

Il flusso Documento → Scadenza non usa più la composizione generica per i dati già determinati dal Documento. Intestatario, tipo, numero o codice, ente di rilascio e Data di scadenza sono mostrati come riepilogo non modificabile; tipo ed ente restano campi distinti. Il valore data persistito rimane ISO, mentre la presentazione segue la lingua dell’app e in italiano usa `GG/MM/AAAA`.

Il messaggio proposto deriva dal catalogo linguistico e dal testo configurato per il tipo di Documento, non da una frase inserita direttamente nel controller. Numero ed ente vengono aggiunti quando disponibili e il risultato resta modificabile per la singola Scadenza. Preavviso, frequenza, destinatari, Email, Push, permesso **Può gestire**, allegati e note rimangono configurabili. La linguetta **Documenti personali** nelle Regole scadenze mostra lo stesso messaggio e gli stessi parametri degli stessi record.

## 17/10/2026 — Scadenze definitive dei Documenti personali

Diego approva il flusso definitivo in **Profilo → Documenti**. Un Documento privo del collegamento mostra **Configura scadenza** e apre il modulo completo già esistente; dopo il salvataggio il comando diventa **Apri scadenza del documento**. Preavviso, frequenza, destinatari e canali Email/Push, nota e riferimenti agli allegati sono configurati nello stesso flusso. Non deve comparire un comando separato per aprire una Scadenza precedente.

La **Data di scadenza** del Documento è la fonte finale della Scadenza collegata: nel modulo viene mostrata in sola lettura e non viene sostituita con una nuova data proposta. La Data di rilascio resta distinta e informativa. Preavviso e frequenza sono modificabili; per ogni destinatario si scelgono separatamente Email, Push e **Può gestire**.

I destinatari provengono dalla rubrica unica **Impostazioni → Destinatari email**. Dal modulo Scadenza deve essere possibile aprire la medesima pagina per aggiungere o modificare un contatto e poi tornare al modulo senza perdere i valori già compilati; una modifica del contatto aggiorna i suoi dati senza modificare le scelte di canale o gestione della Scadenza.

La linguetta **Documenti personali** di **Impostazioni → Regole scadenze** mostra direttamente il riepilogo dei Documenti del Profilo: dati del Documento, data, pianificazione, destinatari/canali, nota, numero di allegati e lo stesso comando **Configura scadenza** oppure **Apri scadenza del documento**. Non duplica i Documenti, le Scadenze o gli allegati e non presenta una scheda introduttiva separata. Le configurazioni storiche e le Scadenze già presenti restano disponibili e non vengono riscritte automaticamente.

Il cutover resta manuale e sequenziale: prima si usa un Passaporto fittizio con data nella finestra di preavviso per verificare Email e Push; poi si creano le Scadenze definitive di Patente, Codice fiscale e Carta d'identità. Dopo la verifica Diego elimina immediatamente e singolarmente soltanto le proprie tre vecchie Scadenze; le Scadenze degli altri familiari restano attive. Non sono autorizzate cancellazioni automatiche, massive o per tipologia, né l'adozione silenziosa di record storici. I riferimenti agli allegati consentono la consultazione protetta dentro l'app; l'invio dei relativi byte come allegati email non è dichiarato implementato.

## 14/10/2026 — lingua iniziale e prima configurazione

Il selettore lingua appare prima che l'app conosca l'identità. Un utente già registrato può chiuderlo e autenticarsi; dopo il login l'app recupera la preferenza valida associata al profilo. La registrazione di un nuovo utente richiede invece una scelta esplicita. La lingua resta modificabile nelle Impostazioni e interessa esclusivamente testi statici, guida, ARIA, errori, comandi e voce dell'Assistente: i contenuti creati dall'utente restano invariati.

Dopo il primo login la Home propone le Impostazioni o l'esplorazione. Per questa iterazione l'unica configurazione obbligatoria è la conferma della lingua. Tema, area Azienda, Assistente base, notifiche, MFA, biometria e backup sono facoltativi. Finché il requisito minimo non è completato le pagine di creazione/modifica censite mostrano lo stesso invito bloccante; la consultazione resta disponibile. Questa classificazione non riduce i gate autonomi di sicurezza del Vault e non rende facoltative password, autenticazione o verifiche richieste dai rispettivi contratti.

## 11/10/2026 — apertura del progetto Portabilità, Assistente e Lingue

Diego apre un nuovo ciclo di progettazione articolato in tre filoni, successivi alla stabilizzazione corrente e distinti dal backup tecnico:

1. **Archivio portabile completo**, denominazione che sostituisce «esportazione Excel»: deve consentire a chi non vuole più usare l'app di conservare sul proprio PC tutti i dati e gli allegati in formati aperti. La prima fase è consultabile e in sola lettura, con navigazione locale in stile maschere Access fra Home, utenti, aziende, Account e scadenze; ODS/CSV sono copie interoperabili, mentre HTML/CSS/JavaScript costituiscono l'interfaccia locale. Dati, allegati e interfaccia restano separati e versionati per predisporre, senza implementarla ora, una seconda fase con aggiunta, modifica ed eliminazione. Non è un backup e non promette reimportazione nell'app.
2. **Assistente intelligente dell'app**: non è una chat generica. Il livello base senza AI deve rimanere disponibile e offrire ricerca per nomi parziali, date, categorie e domini, card dei risultati, guida contestuale, onboarding del Vault e guida alle Impostazioni. Un piccolo modello locale è soltanto un'estensione facoltativa attivabile dalle Impostazioni sui dispositivi compatibili; prima del download l'app deve comunicare dimensione, spazio, memoria/batteria, limiti e funzionamento locale senza token API. La verifica di compatibilità richiede consenso, resta sul dispositivo e deve preferire una prova tecnica alle sole informazioni dichiarate dal telefono. Master Password e segreti D4 non entrano nel modello.
3. **Lingue**, ultimo filone: app, guida e assistente dovranno essere multilingue. Intenzioni e azioni interne usano identificatori stabili indipendenti dalla lingua; testi, chiarimenti, ARIA ed errori usano chiavi i18n. La revisione editoriale e il collaudo di ogni lingua avvengono dopo la stabilizzazione dell'Assistente, ma nessun nuovo testo deve essere scritto in modo da impedirne la traduzione futura.

Per l'offline è necessaria una preparazione esplicita eseguita almeno una volta online, con avanzamento, verifica di completezza, ultimo aggiornamento e avviso che cache o dati possono essere espulsi dal sistema. Gli allegati non sono inclusi automaticamente: l'utente sceglie quali scaricare, vede spazio e stato, può limitare il download al Wi-Fi e rimuove le copie locali; i byte locali restano cifrati.

Il prodotto resta per ora una **PWA**. Non sono autorizzati Capacitor, wrapper per store, riprogettazione nativa, AI cloud, download di modelli o modifiche runtime da questa decisione. Diego valuterà per alcuni mesi il comportamento dell'app prima di decidere un eventuale confezionamento per gli store. L'incarico corrente è documentale e di pianificazione; implementazione, prove fisiche e rilascio richiedono passi successivi espliciti.

## 10/10/2026 — pubblicazione 1.2.154 senza sblocco generale dei motori

Diego ha autorizzato pubblicazione e completamento del lavoro su profili Widget e allegati dei documenti personali. PR #97 è stata unita e sono stati distribuiti Hosting, Rules e le quattro callable pertinenti. La pubblicazione non costituisce autorizzazione a migrare automaticamente i widget legacy né ad attivare M7 generale, M8 riprendibile, recupero MFA automatico o writer CPFE2. OCR e riconoscimento automatico dei documenti restano un filone successivo.

## 10/10/2026 — criterio definitivo di chiusura M7-M10

La chiusura del ciclo è confermata sulla versione pubblicata `1.2.150`. La decisione del 09/10 resta valida nel suo significato safe-off ed è aggiornata soltanto nel riferimento di versione: nessun motore non dimostrato viene acceso per ottenere una chiusura nominale. Purge M7, restore riprendibile M8, recupero MFA automatico e nuove scritture CPFE2 rimangono disabilitati. GCS reale, matrice fisica, audit indipendente e privacy/legale sono fuori dal ciclo concluso e richiedono un nuovo incarico esplicito.

Questa decisione prevale sulle formulazioni storiche che descrivono i sei filoni come «aperti e da completare»: M7, M8 e M10 non sono incarichi correnti; lingue, AI ed Excel restano lavori futuri separati e non fanno parte della chiusura M7-M10.

## 09/10/2026 — chiusura operativa completa del ciclo M7–M10

Diego ordina «chiudiamo tutto il ciclo». La decisione chiude l'incarico tecnico e documentale corrente dopo il deploy completo della `1.2.144`. Le parti non dimostrate non vengono abilitate per ottenere una chiusura nominale: purge automatico M7 e restore riprendibile M8 restano hard-off; il recupero MFA resta assistito secondo opzione 1. Le prove GCS reali, fisiche, l'audit indipendente e la revisione privacy/legale sono esplicitamente trasferite a un eventuale ciclo futuro di certificazione. La chiusura non equivale a dichiararle superate.

## 08/10/2026 — sei filoni congelati dopo la prova con app duplicata

Fonte: decisione registrata durante la duplicazione pilota in `DUPLICAZIONE_APP.md` e confermata successivamente da Diego. I sei filoni da conservare come **aperti e da completare**, senza considerarli chiusi per effetto di merge, deploy o prove parziali, sono:

1. **M7 — cancellazione e purge**;
2. **M8 — completamento e collaudi reali**;
3. **M10 — audit, privacy e rilascio**;
4. **esportazione Excel**;
5. **integrazione AI**;
6. **Lingue**.

Il fatto che i commit o i rami sperimentali M7/M8 risultino confluiti in `master` indica soltanto che il relativo codice non è più isolato su quei rami. **Non attesta il completamento di M7 o M8**, non chiude i rispettivi gate e non sostituisce i collaudi ancora richiesti. Il ramo remoto Excel resta una sorgente separata da preservare finché il lavoro non sarà ripreso. Anche le evidenze M10 non confluite devono essere conservate o riconciliate prima della pulizia dei relativi rami. Per AI e Lingue non risulta un'implementazione completa da considerare acquisita.

## 05/10/2026 — M8-RP-01 e M8-TS-01: conferma esplicita

Fonte: Diego risponde in questa chat «Confermo 30 giorni e blocco con spiegazione» alle due proposte illustrate.

- **M8-RP-01:** conservare per 30 giorni il piano minimo di ripresa del ripristino interrotto, composto da identificativi e versioni, senza password, chiavi o contenuti del backup. Alla scadenza occorre una nuova anteprima; i dati già ripristinati restano. La durata non si estende alle ricevute, agli upload incompleti o ad altre categorie.
- **M8-TS-01:** se una data nel backup non può essere conservata esattamente dal database, bloccare il ripristino con una spiegazione; non arrotondare silenziosamente e non applicare l'alternativa della perdita di precisione.

Chiusi i quesiti decisionali, non l'implementazione o il gate M8. Proseguono sviluppo e prove locali già autorizzati; nessuna autorizzazione a deploy, produzione, modifica Rules o riattivazione purge.

04/10/2026 — Diego conferma «si» alla proposta di bloccare temporaneamente la cancellazione definitiva nel codice locale, mantenendo archivio/ripristino disponibili mentre prosegue l'integrazione sicura. Nessuna autorizzazione a deploy o modifica produzione. È mitigazione temporanea dei due difetti concorrenti, non loro soluzione definitiva.

## 27/09/2026 — sessione tecnica recupero MFA: autorizzazione locale esplicita

Diego risponde «Autorizzo soltanto progettazione e prove locali» alla domanda sulla sessione Firebase temporanea creata dal server dopo password e codice di recupero validi. Autorizzati esclusivamente progettazione e collaudo con dati sintetici: sessione solo in memoria server, mai inviata al browser o salvata nei documenti. Nessuna attivazione online, accesso produttivo o autorizzazione al rilascio. Superata soltanto la precedente mancanza di consenso al collaudo locale del meccanismo; sicurezza selettiva, concorrenza e ripresa di 15 minuti devono ancora essere dimostrate.

## 27/09/2026 — recupero Authenticator obbligatorio

Diego richiede esplicitamente di implementare il recupero con password e codice di emergenza dopo perdita dell'Authenticator. Conferma del requisito, non attestazione che il percorso sia già funzionante. Alla domanda sulla nuova sessione tecnica Firebase interna ha chiesto a cosa servisse: non registrare quella risposta come consenso esplicito al meccanismo custom-token. Restano autorizzati gli altri lavori locali; produzione e rilascio esclusi. Il codice di recupero MFA non sostituisce la password separata del Vault.

## 27/09/2026 — recupero MFA, alternativa 1 confermata

Fonte: risposta esplicita di Diego «risposta 1» dopo spiegazione delle tre alternative. Correggere il recupero perché rimuova soltanto i fattori originari dell'operazione e preservi quelli aggiunti successivamente, anche in concorrenza. La funzione non è pronta al rilascio finché questa protezione non è verificata. Non è rinuncia al recupero, né approvazione della sua esclusione temporanea dal prodotto o del rischio di rimozione indiscriminata. Rimane valida la decisione 5: ripresa della medesima operazione per 15 minuti con nuova verifica password. Gli altri lavori locali già autorizzati proseguono indipendentemente; nessuna modifica di produzione o autorizzazione al rilascio.

## 27/09/2026 — frequenza notifiche, risposta esplicita di Diego

Confermato: conservare il registro opaco per 30 giorni e limitare a 30 giorni l’intervallo massimo tra avvisi. Nessuna estensione della conservazione. Nuovi valori e modifiche ammettono interi 1–30; vecchie frequenze superiori non vengono riscritte né accelerate automaticamente: richiedono correzione esplicita nella configurazione. Il guard backend preesistente blocca gli invii anticipati non supportati, mantenendo l’avviso nel giorno della scadenza. Nessuna migrazione di produzione eseguita.

## 27/09/2026 — programma locale unificato, conferme definitive di Diego

Fonte: risposte in questa chat alle domande 1A–5 e conferma successiva «I due anni partono dall'ultima archiviazione. Confermo comunque 1 e 2. Ora procedi a completare tutto il programma». Decisioni di comportamento e autorizzazione a implementazione/prove locali; non attestazioni di implementazione. Nessun commit/merge/push/deploy o modifica dei dati produttivi.

- **1A, conflitti purge:** prevale la conservazione dei dati. Se ripristino/caricamento e cancellazione entrano in conflitto, fermare la cancellazione e consentire una nuova richiesta dopo verifica; non promettere reversibilità di byte già eliminati. Progettare serializzazione/versionamento prima del passo distruttivo e stato esplicito per errori parziali.
- **1B, archivio:** due anni dall'ultima archiviazione, anche dopo ripristino e nuova archiviazione. Purge automatico non prima di almeno dieci giorni dalla creazione persistita dell'avviso interno; un avviso non creato rinvia il purge. Lettura/conferma dell'avviso non richiesta. Mancata consegna push non blocca se l'avviso interno è regolarmente registrato. Restano verifica organizzativa/legale D8 e autorizzazione separata all'attivazione distribuita.
- **2A, M8 riaperto:** staging/verifica degli allegati prima della disponibilità del relativo blocco; blocchi completati conservati senza promessa di rollback globale; ripresa dei soli elementi mancanti anche in nuova sessione; modifiche concorrenti mai sovrascritte silenziosamente. Riepilogo di recuperati/mancanti/conflitti; riparazione allegati delle sole voci selezionate, incluse voci testuali invariate con byte mancanti. Superata la sospensione precedente, non dichiarato chiuso il gate M8.
- **2B, D5:** backup precedente può ricreare un elemento purgato soltanto mediante ripristino esplicito con avviso; non riattivare automaticamente condivisioni pregresse. Nessuna distruzione retroattiva dei backup posseduti dall'utente.
- **3A:** pulizia server riprovabile dei file sicuramente non più referenziati dopo salvataggio riuscito (avatar sostituiti, allegati rimossi, upload abbandonati). Identità/percorso e riferimenti verificati, mai omonimia. Upload temporanei incompleti riprendibili per sette giorni, poi pulizia escludendo operazioni attive; durata non estesa ad altre categorie.
- **3B:** impedire eliminazione Azienda finché contiene Account, da spostare o eliminare prima tramite le rispettive procedure; non cascata implicita degli Account.
- **3C:** eliminare scadenze dimostrate derivate dall'Account, preservare autonome anche omonime; origine ambigua sospende quella parte con segnalazione. Copie esportate e dispositivi offline non eliminabili immediatamente a distanza: limite da comunicare.
- **4:** approvato registro anti-duplicati degli invii destinatari push/email per 30 giorni, identificativi opachi/stato/date, senza contenuti/email/token. Distinto dal precedente N1. Ritentativi incerti già consentiti, nessuna promessa exactly-once; non autorizza invii oltre eleggibilità/scadenza.
- **5:** ripresa della stessa operazione di recupero MFA per 15 minuti con nuova verifica della password; nessun riuso generale del codice consumato. Stato minimo utente/operazione/date/esito, nessuna password o codice in chiaro. Scaduta la finestra serve altro metodo valido; nessun bypass manuale dell'identità né garanzia di recupero a metodi esauriti. Non estende automaticamente la retention audit; pulizia dello stato transitorio da verificare.

Lingue, AI ed esportazione Excel rinviati a un secondo momento, esclusi dall'attuale sequenza tecnica. Non è autorizzazione al rilascio prima dei gate. Diego eseguirà successivamente controlli sull'app locale integrata; le demo separate non equivalgono a tale consegna.

**27/09/2026 — ordine pre-finale di riconciliazione:** Diego richiede di completare il lavoro descritto negli MD e aggiungere, prima di lingue/AI/esportazione Excel, riconciliazione completa dell'app e risoluzione verificata dei difetti noti, compresi quelli caratterizzati da prove verdi. Sequenza e criteri in PROGRAMMA, incarico in INCARICO_CORRENTE. Il rinvio delle tre funzionalità a dopo pubblicazione è un'opzione da decidere, non un rinvio definitivo approvato. Nessuna chiusura automatica dei gate o autorizzazione Git/rilascio.

**27/09/2026 — preparazione locale autonoma e invii incerti:** Diego autorizza correzioni e prove locali fino alla preparazione al rilascio, continuando sui lavori indipendenti quando una parte richiede decisioni. Approvato ritentare gli invii dall'esito incerto, accettando possibili duplicati. Non è approvazione di una durata di conservazione nuova, di registri ulteriori o di tentativi oltre scadenza. Quesiti da raccogliere insieme; niente commit, merge, push, deploy o modifica produzione senza ordine successivo.

**26/09/2026 — NOTIFICHE-08, recupero fallimento totale:** Diego conferma con «procedi» la proposta di ritentare al controllo giornaliero successivo, entro la scadenza, quando nessun push ai destinatari riesce per errore temporaneo. Successi parziali invariati per evitare reinvii indiscriminati; niente nuovi registri o migrazioni. Non autorizza tentativi oltre scadenza o una nuova politica email.

**26/09/2026 — NOTIFICHE-08, calendario backend approvato:** Diego risponde «sì» alla scelta di usare sempre il giorno italiano (Europe/Rome) per gli avvisi, indipendentemente dal fuso del server. Autorizzata correzione locale e prove; vecchie registrazioni inalterate, nessuna migrazione o modifica delle regole di retry, nessun deploy. I marcatori date-only precedenti restano letti letteralmente: il loro istante/fuso originale non è ricostruibile con certezza.

**26/09/2026 — PROMEMORIA-06, soglia Urgenze approvata da Diego:** «sì confermo» alla regola proposta: il giorno di scadenza resta «Scade oggi» nei promemoria per tutta la giornata; dal giorno successivo passa nelle Urgenze e scompare dai promemoria. Uniformare Home e lista Urgenze su questa regola di giorno di calendario, senza cambiare la scadenza originale o le politiche di invio push/email.

## CORREZIONI-05-N1 — conservazione anti-duplicati approvata il 25/09/2026

Diego ha risposto «approvo» alla proposta in questa chat: registro tecnico minimo anti-duplicati per **30 giorni**, senza nomi, email o contenuti degli Account; eventi più vecchi ignorati per impedire che un avviso cancellato ricompaia per riconsegna tardiva. Approvazione limitata a progettazione, implementazione e test locali, non distribuzione o accesso ai dati reali. La finestra riguarda il registro N1, non cambia la conservazione generale delle notifiche, audit, backup o purge. Implementazione, pulizia effettiva e limiti operativi vanno verificati separatamente: questa decisione non certifica cancellazioni già eseguite.

> Revisione documentale: 23/09/2026. Base delle fonti: `2900ccc0bbd83997de8e50d260b1868f33bc5e38`.
> Indice e autorità: [LEGGIMI](../LEGGIMI.md). Stato verificato e limiti: [STATO](STATO.md).

Questo registro indicizza decisioni e loro successioni: non crea da solo incarichi. Una decisione di prodotto, una realizzazione nel ramo e un rilascio sono tre eventi distinti. Le date Git non sono date di approvazione. I riferimenti `:N` nelle fonti migrate sono riferiti ai vecchi file alla base indicata e si ricostruiscono dalla mappa di migrazione.

## M6-C1/C2/C3 — decisioni già registrate, ora indicizzate

- **M6-C1 DECISA:** avviso esplicito di indisponibilità locale, senza affermare perdita sul server o chiedere reinserimenti. Prova fisica della causa ancora aperta. [DEEPSEEK_COORDINATION (base, riga 7689)](../storico/REGISTRO.md#fonte-docs-deepseek-coordination-md-l7689).
- **M6-C2 DECISA:** ripreparazione al ritorno online quando possibile, con sessione valida; non estendere il timer e non dichiarare riuscita senza verifica. Vault bloccato/scaduto richiede normale sblocco. Attuazione distinta dalla decisione. [DEEPSEEK_COORDINATION (base, riga 7882)](../storico/REGISTRO.md#fonte-docs-deepseek-coordination-md-l7882).
- **M6-C3 APERTA:** la risposta sui duplicati della coda non decide lo sblocco offline dopo espulsione/perdita di identità e non autorizza cancellazioni. [DEEPSEEK_COORDINATION (base, riga 7884)](../storico/REGISTRO.md#fonte-docs-deepseek-coordination-md-l7884).

## Indice delle fonti conservate

- [REGISTRO_DECISIONI.md](#fonte-docs-registro-decisioni-md-l1)

<a id="fonte-docs-registro-decisioni-md-l1"></a>

## Fonte: REGISTRO_DECISIONI.md — righe originali 1–257

> Provenienza: `docs/REGISTRO_DECISIONI.md` a `2900ccc0`.

<a id="fonte-docs-registro-decisioni-md-registro-indicativo-delle-decisioni--indice-non-normativo"></a>

## Registro indicativo delle decisioni — indice NON normativo

> **Natura del documento.** Indice **breve, datato e NON normativo**: elenca decisioni, rinvii e stati
> **già dimostrabili nelle fonti esistenti**, con il collegamento alla fonte originale. **Non sostituisce
> le fonti**: in caso di divergenza valgono i documenti originali, e la baseline di sicurezza e i
> contratti specialistici restano **normativi**. Questo file non crea, non estende e non reinterpreta
> alcuna decisione.
>
> **Revisione del documento:** **D02 R2 — 23/09/2026** (correzione finale). Allinea le approvazioni esterne
> **M6-A-8b / 8c R1 / 8d / 8e** alla loro **provenienza dichiarata** (autore, conversazione, citazione
> testuale, commit, metadati **non esposti dalla UI**) e registra **M6-A-8c base** come **non approvata**;
> per M7 distingue **decisione**, **implementazione nel ramo** e **distribuzione** e aggiunge le decisioni
> **successive del 22/09/2026**; i **richiami puntuali** sono stati ricontrollati. Revisione precedente:
> **D02 R1**.
>
> **Base:** ramo `integration/vault-shell-v127-security`, commit `9be970201a26f1e1df1efa425b8ff74c18ca56ec`
> (`9be97020`, **D01 R1**), working tree pulito, **23/09/2026**. Il registro è stato creato con **D02**
> (`e7b97080`) e corretto con **D02 R1** (`4e0ee70d`) e **D02 R2** (correzione finale, commit locale
> successivo che **non riscrive** i precedenti).
>
> **Perimetro:** solo documentazione versionata. Nessun accesso a console, ambienti distribuiti, PWA o
> dati reali; nessuna modifica a codice, test, versione, Rules/Functions.

<a id="fonte-docs-registro-decisioni-md-come-leggere-le-voci"></a>

### Come leggere le voci

**Stati:** **DECISA** = scelta registrata con autorità e perimetro; **PARZIALE** = parte decisa e parte
ancora aperta, dichiarate separatamente; **RINVIATA** = rinvio esplicito registrato; **APERTA** = nessuna
decisione rintracciata (o solo una proposta/preferenza, che **non** è una decisione).

**Campi obbligatori di ogni voce:** ID · titolo · stato · perimetro e residuo aperto · tipo · autorità,
data e fonte originale · *sostituisce/integra* · effetti consentiti · effetti **non** autorizzati.

**Tipi:** decisione tecnica · decisione di prodotto · approvazione consegna · chiusura gate ·
autorizzazione deploy.

<a id="fonte-docs-registro-decisioni-md-regole-di-autorità"></a>

### Regole di autorità

1. Il registro **indicizza** le fonti originali e **non le sostituisce**.
2. Baseline e contratti specialistici restano **normativi**.
3. Una **decisione tecnica** non equivale a **approvazione della consegna**.
4. **Approvazione della consegna**, **chiusura di un gate** e **autorizzazione al deploy** sono eventi **distinti**.
5. Una **proposta**, un'**analisi** o una **prova** non diventano decisioni.
6. **Non** si reinterpretano retroattivamente cronologie o formulazioni: le contraddizioni si indicano, non si risolvono per presunzione.

<a id="fonte-docs-registro-decisioni-md-1-m6--adozione-messaggi-copie-pwa"></a>

### 1. M6 — adozione, messaggi, copie PWA

<a id="fonte-docs-registro-decisioni-md-m6-f1--upgrade-additivo-della-coda-allo-schema-v2-opzione-a"></a>

#### M6-F1 — Upgrade additivo della coda allo schema v2 (opzione A)

- **Stato:** DECISA
- **Perimetro e residuo:** si adotta l'**opzione A** (upgrade additivo controllato della coda IndexedDB esistente allo schema v2 con store `queueLeases`). Il perimetro riguarda la **coda delle scritture offline già abilitate**; la consultazione offline resta un gate distinto. **Residuo aperto:** prova mista vecchia/nuova, compatibilità delle copie PWA, rollback v2-compatibile, collaudi fisici.
- **Tipo:** decisione tecnica (con ricadute di prodotto)
- **Autorità, data, fonte:** Diego — 22/09/2026 — [DEEPSEEK_COORDINATION.md](../storico/REGISTRO.md#fonte-docs-deepseek-coordination-md-l1) (`:7679`, «Decisione Diego — M6-F1 = A»)
- **Sostituisce/integra:** integra il piano `M6-ADOZIONE-PIANO R1` (opzione A); **nessuna fonte sostituita rintracciata**.
- **Effetti consentiti:** preparazione e verifica **nel solo ramo** `integration/vault-shell-v127-security`.
- **Effetti NON autorizzati:** upgrade delle copie PWA installate; modifica di dati reali; deploy; chiusura dei gate M6.

<a id="fonte-docs-registro-decisioni-md-m6-f2--testo-generico-riferito-al-tipo-di-operazione-errori-di-salvataggio-senza-web-locks"></a>

#### M6-F2 — Testo generico riferito al tipo di operazione (errori di salvataggio senza Web Locks)

- **Stato:** DECISA
- **Perimetro e residuo:** per gli errori del salvataggio offline in browser senza Web Locks si usa un testo **generico ma riferito al tipo di operazione** che l'utente stava compiendo (es. creazione/modifica di Account privato o modifica di memorandum), **senza** nomi, valori o segreti del record; il testo deve indicare che **quella operazione non ha un salvataggio confermato** e invitare a riprovare; **non** deve affermare che la modifica sia conservata, persa o sincronizzata finché lo stato non è verificato. La formulazione per ciascun tipo di operazione va preparata **quando** si arriverà all'incarico UI. **Residuo aperto:** la formulazione concreta per i tipi di operazione abilitati non è ancora prodotta.
- **Tipo:** decisione di prodotto (testo all'utente)
- **Autorità, data, fonte:** Diego — 22/09/2026 — [DEEPSEEK_COORDINATION.md](../storico/REGISTRO.md#fonte-docs-deepseek-coordination-md-l1) (`:7685`, «Decisione Diego — M6-F2»)
- **Sostituisce/integra:** **nessuna fonte sostituita rintracciata**; distinta dall'avviso alla vecchia PWA (M6-F3).
- **Effetti consentiti:** vincola la futura formulazione dei messaggi nel perimetro dichiarato.
- **Effetti NON autorizzati:** ampliare i domini offline; promettere conservazione non verificata; modificare l'incarico tecnico attivo (allora M6-A-1, limitato al lettore).

<a id="fonte-docs-registro-decisioni-md-m6-f3--vecchia-pwa-avviso-aggiorna-lapp"></a>

#### M6-F3 — Vecchia PWA: avviso «Aggiorna l'app»

- **Stato:** PARZIALE
- **Perimetro (parte decisa):** per «vecchia PWA» si intende la versione **già installata o ancora aperta** prima dell'aggiornamento della coda; l'utente deve ricevere un avviso **esplicito e operativo** che chieda di **aggiornare** alla nuova versione (non un semplice «la versione è cambiata»), formulato secondo il **meccanismo effettivo di aggiornamento** disponibile (es. aggiornare/riaprire l'app dal browser), **senza** presupporre un download dallo store. Nella stessa fonte è registrato che, **in caso di versione non compatibile**, le **scritture vanno fermate in sicurezza** e i **dati pendenti conservati**.
- **Residuo aperto:** prova della **convivenza delle copie già aperte**; **conservazione della coda** in caso di upgrade bloccato o dispositivo offline; **rollback v2-compatibile**; collaudo delle **PWA installate**; **sequenza di rilascio**; **criterio di blocco** (solo *proposto*, non deciso); **tempi**; **compatibilità reale**; **testo definitivo**.
- **Tipo:** decisione di prodotto (comunicazione all'utente) — non è un'autorizzazione al rilascio
- **Autorità, data, fonte:** Diego — 22/09/2026 — [DEEPSEEK_COORDINATION.md](../storico/REGISTRO.md#fonte-docs-deepseek-coordination-md-l1) (`:8118`, «Decisione Diego M6-F3 — messaggio alla PWA precedente»). Il chiarimento su matrice e prove è in `:7687` ed è **esplicitamente** «non ancora decisione di rilascio»: **un chiarimento non è una decisione**.
- **Sostituisce/integra:** integra M6-F1 e M6-F2; **nessuna fonte sostituita rintracciata**.
- **Effetti consentiti:** definisce la comunicazione all'utente e il requisito di fermare in sicurezza le scritture con dati pendenti conservati.
- **Effetti NON autorizzati:** distribuire lo schema v2; cancellare operazioni offline pendenti; chiudere M6-F3; considerare approvati tempi, criterio di blocco, compatibilità reale o testo definitivo.

<a id="fonte-docs-registro-decisioni-md-m6-a-8e--approvazione-della-consegna-esterna-al-repository"></a>

#### M6-A-8e — Approvazione della consegna (esterna al repository)

- **Stato:** DECISA (limitatamente all'evento «approvazione consegna»)
- **Perimetro e residuo:** approvazione della **sola consegna M6-A-8e** (casi 6, 6-bis, 6-ter come **evidenza di laboratorio**) sul commit **`3b7b96a6`**. Nel repository la voce resta `DA_VERIFICARE`. **Residuo aperto:** M6 e i gate fisici, PWA e produttivi restano aperti; **M6-F3** resta aperto.
- **Tipo:** approvazione consegna (distinta da chiusura gate e da autorizzazione deploy)
- **Autorità, data, fonte:** **Sol** — comunicazione esterna nella conversazione **«DeepSeek Harness — sessione Codici & Password»**; l'attribuzione a Sol e la data **23/09/2026** provengono dall'incarico D02 ricevuto nella **stessa** conversazione, **non** dal messaggio di approvazione. **Citazione:** «APPROVATO M6-A-8e — commit 3b7b96a6. La chiusura riguarda esclusivamente questa consegna verificata e non chiude M6 né i gate fisici, PWA o produttivi.» **ID messaggio non esposto dalla UI**; **data del messaggio non recuperabile**. Prova nel repository: [DEEPSEEK_COORDINATION.md](../storico/REGISTRO.md#fonte-docs-deepseek-coordination-md-l1) (`:8757`, rapporto `DA_VERIFICARE`); limiti dichiarati in [M6_SINCRONIZZAZIONE_OFFLINE.md](../regole/OFFLINE.md#fonte-docs-m6-sincronizzazione-offline-md-l1) (§M6-A-8e).
- **Sostituisce/integra:** **integra** il rapporto `DA_VERIFICARE` di M6-A-8e; **non sostituisce** le revisioni Codex precedenti né le fonti di M6.
- **Effetti consentiti:** considerare approvata **quella** consegna su **quel** commit, nei limiti in cui è dimostrata dalle prove del repository.
- **Effetti NON autorizzati:** chiusura di M6 o di M6-1/M6-2/M6-3/M6-F3; chiusura dei gate fisici, PWA o produttivi; deploy, push, merge o rilascio; estensione dell'approvazione ad altri commit.

<a id="fonte-docs-registro-decisioni-md-altre-approvazioni-esterne-della-serie-m6-a-8-chat-harness"></a>

#### Altre approvazioni esterne della serie M6-A-8 (chat Harness)

Le consegne seguenti hanno una **comunicazione esterna esplicita** nella chat Harness, con gli **stessi
limiti** di M6-A-8e: nel repository restano registrate come `DA_VERIFICARE` e l'approvazione copre
**solo** la consegna e **solo** il commit indicato.

<a id="fonte-docs-registro-decisioni-md-m6-a-8b--approvazione-della-consegna"></a>

##### M6-A-8b — Approvazione della consegna

- **Stato:** DECISA (limitatamente all'evento «approvazione consegna»)
- **Perimetro e residuo:** sola consegna M6-A-8b (coordinatore lease isolato) sul commit **`583c3d7c`**, con le relative prove di laboratorio. Nel repository resta `DA_VERIFICARE`. **Residuo aperto:** M6, i gate fisici/PWA/produttivi e M6-F3 restano aperti.
- **Tipo:** approvazione consegna
- **Autorità, data, fonte:** comunicazione esterna nella conversazione **«DeepSeek Harness — sessione Codici & Password»**; **autore non nominato nel messaggio**, che attribuisce la revisione a **Codex**. **Citazione:** «APPROVATO M6-A-8b — commit 583c3d7c, albero pulito, 167/167 test superati anche nella revisione Codex.» **ID messaggio non esposto dalla UI**; **data non recuperabile dal messaggio**: la data 2026-09-22 è quella **Git del commit** `583c3d7c`, non dell'approvazione. Prova nel repository: [DEEPSEEK_COORDINATION.md](../storico/REGISTRO.md#fonte-docs-deepseek-coordination-md-l1) (`:8749`, rapporto `DA_VERIFICARE`).
- **Sostituisce/integra:** **integra** il rapporto `DA_VERIFICARE` di M6-A-8b; **nessuna fonte sostituita rintracciata**.
- **Effetti consentiti:** considerare approvata quella consegna su quel commit, nei limiti delle prove del repository.
- **Effetti NON autorizzati:** chiusura di M6 o dei gate; deploy, push, merge o rilascio; estensione ad altri commit o deduzione di approvazioni da incarichi successivi.

<a id="fonte-docs-registro-decisioni-md-m6-a-8c-r1--approvazione-della-consegna"></a>

##### M6-A-8c R1 — Approvazione della consegna

- **Stato:** DECISA (limitatamente all'evento «approvazione consegna»)
- **Perimetro e residuo:** sola consegna M6-A-8c R1 (fencing atomico delle scritture della coda) sul commit **`d0a1d71c`**, con le relative prove Node e di banco. Nel repository resta `DA_VERIFICARE`. **Residuo aperto:** M6, i gate fisici/PWA/produttivi e M6-F3 restano aperti; il rinnovo durante task lunghi resta non implementato.
- **Tipo:** approvazione consegna
- **Autorità, data, fonte:** comunicazione esterna nella conversazione **«DeepSeek Harness — sessione Codici & Password»**; **autore non nominato nel messaggio**, che attribuisce la revisione a **Codex** («Revisione Codex completata»). **Citazione:** «APPROVATO M6-A-8c R1 — commit d0a1d71c.» **ID messaggio non esposto dalla UI**; **data non recuperabile dal messaggio**: la data 2026-09-23 è quella **Git del commit** `d0a1d71c`, non dell'approvazione. Prova nel repository: [DEEPSEEK_COORDINATION.md](../storico/REGISTRO.md#fonte-docs-deepseek-coordination-md-l1) (`:8753`, rapporto `DA_VERIFICARE`).
- **Sostituisce/integra:** **integra** il rapporto `DA_VERIFICARE` di M6-A-8c R1; **non** estende l'approvazione alla consegna **M6-A-8c base** (`a200a334`).
- **Effetti consentiti:** considerare approvata quella consegna su quel commit, nei limiti delle prove del repository.
- **Effetti NON autorizzati:** chiusura di M6 o dei gate; deploy, push, merge o rilascio; estensione ad altri commit; considerare approvata la consegna base 8c.

<a id="fonte-docs-registro-decisioni-md-m6-a-8d--approvazione-della-consegna"></a>

##### M6-A-8d — Approvazione della consegna

- **Stato:** DECISA (limitatamente all'evento «approvazione consegna»)
- **Perimetro e residuo:** sola consegna M6-A-8d (prova pagina + Worker sul pilota lease, caso 5 della matrice) sul commit **`6ab70723`**, con le relative prove Node e di banco. Nel repository resta `DA_VERIFICARE`. **Residuo aperto:** M6, i gate fisici/PWA/produttivi e M6-F3 restano aperti.
- **Tipo:** approvazione consegna
- **Autorità, data, fonte:** comunicazione esterna nella conversazione **«DeepSeek Harness — sessione Codici & Password»**; **autore non nominato nel messaggio**, che attribuisce la revisione a **Codex** («Revisione Codex: …»). **Citazione:** «APPROVATO M6-A-8d — commit 6ab70723. … Il caso 5 della matrice M6 è coperto come evidenza di laboratorio.» **ID messaggio non esposto dalla UI**; **data non recuperabile dal messaggio**: la data 2026-09-23 è quella **Git del commit** `6ab70723`, non dell'approvazione. Prova nel repository: [DEEPSEEK_COORDINATION.md](../storico/REGISTRO.md#fonte-docs-deepseek-coordination-md-l1) (`:8755`, rapporto `DA_VERIFICARE`).
- **Sostituisce/integra:** **integra** il rapporto `DA_VERIFICARE` di M6-A-8d; **nessuna fonte sostituita rintracciata**.
- **Effetti consentiti:** considerare approvata quella consegna su quel commit, nei limiti delle prove del repository.
- **Effetti NON autorizzati:** chiusura di M6 o dei gate; deploy, push, merge o rilascio; estensione ad altri commit o deduzione di approvazioni da incarichi successivi.

<a id="fonte-docs-registro-decisioni-md-m6-a-8c-base--approvazione-non-rintracciata-correzione-richiesta"></a>

#### M6-A-8c (base) — Approvazione **non rintracciata**; correzione richiesta

- **Stato:** APERTA
- **Perimetro e residuo:** il commit **`a200a334`** (M6-A-8c base) risulta nel repository **solo** con un rapporto `DA_VERIFICARE` ([DEEPSEEK_COORDINATION.md](../storico/REGISTRO.md#fonte-docs-deepseek-coordination-md-l1) `:8751`); la comunicazione esterna in chat Harness relativa a quella consegna è una **richiesta di correzione** («M6-A-8c non ancora approvato»), seguita dalla correzione **R1** approvata. **Non** esiste una comunicazione esplicita di approvazione della consegna base. **Residuo aperto:** la consegna base resta **non approvata**.
- **Tipo:** approvazione consegna (non accordata)
- **Autorità, data, fonte:** comunicazione esterna nella conversazione **«DeepSeek Harness — sessione Codici & Password»**; **autore non nominato nel messaggio**. **Citazione:** «CORREZIONE RICHIESTA — M6-A-8c non ancora approvato. … resta un difetto di sicurezza nel contratto richiesto». **ID messaggio non esposto dalla UI**; **data non recuperabile dal messaggio**: la data 2026-09-23 è quella **Git del commit** `a200a334`, non dell'approvazione; prova nel repository `:8751`.
- **Sostituisce/integra:** **nessuna fonte sostituita rintracciata**: le fonti originali restano invariate e la correzione R1 è un evento distinto, registrato sopra.
- **Effetti consentiti:** trattare la consegna base come **non approvata** e la sua correzione R1 come l'evento approvato.
- **Effetti NON autorizzati:** dichiarare approvata la consegna base; estendere a essa l'approvazione di R1; dedurre approvazioni da incarichi successivi.

**Nota di completezza.** Nel primo contenuto di questo registro **nessun'altra** consegna della serie M6-A-8 resta priva di una comunicazione esplicita: 8b, 8c R1, 8d ed 8e hanno approvazioni esterne registrate sopra, mentre 8c **base** è registrata come non approvata. Restano **fuori** da questo primo contenuto le altre consegne e i gate, che non vengono dedotti da qui.

<a id="fonte-docs-registro-decisioni-md-2-m7--retention-e-audit-decisioni-del-21092026-e-successive-del-22092026"></a>

### 2. M7 — retention e audit (decisioni del 21/09/2026 e successive del 22/09/2026)

<a id="fonte-docs-registro-decisioni-md-m7-d1-a--account-archiviati-conservazione-senza-scadenza-automatica"></a>

#### M7-D1-a — Account archiviati: conservazione senza scadenza automatica

- **Stato:** DECISA
- **Perimetro e residuo:** gli **Account archiviati** sono conservati **senza scadenza automatica**, finché l'utente non sceglie di eliminarli; la **cancellazione definitiva manuale** resta disponibile con **conferma esplicita**. **Residuo aperto:** le altre famiglie e le scelte M7 non coperte da questa voce restano come indicato in M7-D3 e nelle contraddizioni sotto.
- **Tipo:** decisione di prodotto
- **Autorità, data, fonte:** Diego — **21/09/2026** — [DEEPSEEK_COORDINATION.md](../storico/REGISTRO.md#fonte-docs-deepseek-coordination-md-l1) (`:1212`, «gli Account archiviati sono conservati senza scadenza automatica…»); opzione **D1-a** in [M7_RETENTION_CENSIMENTO.md](../evidenze/INVENTARI.md#fonte-docs-m7-retention-censimento-md-l1) (`:501`).
- **Sostituisce/integra:** risponde a **D1** del censimento (opzione D1-a). **Come politica è integrata e superata** dalla decisione successiva del **22/09/2026** (M7-D1: cancellazione automatica dopo due anni con avviso dieci giorni prima): la decisione storica del 21/09 **resta registrata** e non viene cancellata. Integra [M7_RETENTION_CENSIMENTO.md](../evidenze/INVENTARI.md#fonte-docs-m7-retention-censimento-md-l1) (`:501`); **nessuna fonte originale modificata**.
- **Effetti consentiti:** definire il comportamento di prodotto per gli Account archiviati.
- **Effetti NON autorizzati:** cancellare dati reali; eseguire deploy; cambiare altre politiche M7; dedurre approvazioni ulteriori.

<a id="fonte-docs-registro-decisioni-md-m7-d2-account--comportamento-ordinario-confermato"></a>

#### M7-D2 (Account) — Comportamento ordinario confermato

- **Stato:** DECISA (limitatamente agli Account)
- **Perimetro e residuo:** la decisione **conferma il comportamento ordinario di D2 per gli Account**, **senza** introdurre eccezioni, obblighi legali o una nuova durata. **Residuo aperto:** D2 per le altre famiglie di dati resta fuori da questa conferma.
- **Tipo:** decisione di prodotto
- **Autorità, data, fonte:** Diego — **21/09/2026** — [DEEPSEEK_COORDINATION.md](../storico/REGISTRO.md#fonte-docs-deepseek-coordination-md-l1) (`:1212`).
- **Sostituisce/integra:** **integrata** dalla decisione successiva del **22/09/2026** (M7-D2: cancellazione definitiva **immediata** con conferma esplicita, senza attendere i due anni); la conferma storica del 21/09 resta registrata. **Nessuna fonte originale modificata**.
- **Effetti consentiti:** assumere il comportamento ordinario per gli Account.
- **Effetti NON autorizzati:** estendere la conferma ad altre famiglie; chiudere D2 in blocco.

<a id="fonte-docs-registro-decisioni-md-m7-d3--registro-tecnico-auditevents-a-24-mesi-solo-ramo-non-distribuito"></a>

#### M7-D3 — Registro tecnico `auditEvents` a 24 mesi (solo ramo, non distribuito)

- **Stato:** PARZIALE
- **Perimetro (parte decisa):** gli eventi tecnici di `users/{uid}/auditEvents` sono conservati **24 mesi di calendario** dal timestamp autorevole e poi cancellati da un processo **controllato dal backend**. La **rimozione della scrittura client** sul registro è **decisa e implementata nel ramo** (marcatori opachi nei tre scrittori client e Rules del ramo che la escludono): **non** è un residuo da decidere. Il **job pianificato** di retention è **montato nel ramo e inerte in produzione** (`functions/`), con cursori di servizio e cancellazione confermata sulla versione letta.
- **Residuo aperto (parte non decisa):** permanenza delle **altre famiglie** (ricevute di idempotenza, backup, log di piattaforma, Account archiviati restano **fuori** dalla finestra audit; per gli Account vale la successiva politica D1 richiesta, non ancora attiva); **bonifica dei record storici senza `at`**; **vista utente** del registro; **distribuzione** di job e Rules del ramo (in produzione non esiste ancora alcun job attivo e le Rules distribuite restano le precedenti).
- **Tipo:** decisione di prodotto (durata) + decisione tecnica (attuazione nel ramo)
- **Autorità, data, fonte:** Diego — **21/09/2026** — [M7_CRONOLOGIA_CESTINO_AUDIT.md](../regole/CANCELLAZIONE.md#fonte-docs-m7-cronologia-cestino-audit-md-l1) §«Retention del registro tecnico — decisione 21/09/2026 e progetto candidato» (`:114`–`:118`, `:125`) e §«Cancellazione a lotti»; registrazione in [DEEPSEEK_COORDINATION.md](../storico/REGISTRO.md#fonte-docs-deepseek-coordination-md-l1) (`:1230`–`:1232`). Montaggio nel ramo **M7-AUDIT-6**: commit `65e0e776`, con correzioni `300e138b` e `2cfb19d1` ([DEEPSEEK_COORDINATION.md](../storico/REGISTRO.md#fonte-docs-deepseek-coordination-md-l1) `:5178`, `:5239`, `:5297`).
- **Sostituisce/integra:** **sostituisce** la precedente indicazione di **12 mesi** per il solo registro ([DEEPSEEK_COORDINATION.md](../storico/REGISTRO.md#fonte-docs-deepseek-coordination-md-l1) `:1253`: «la precedente indicazione di 12 mesi è superata»); integra D3 del censimento. Le successive decisioni M7 del 22/09/2026 **non** riducono né estendono questa finestra ad altre famiglie.
- **Effetti consentiti:** considerare decisa la durata di 24 mesi per il solo registro e ammettere, **nel ramo**, il job di retention non distribuito e la rimozione della scrittura client.
- **Effetti NON autorizzati:** estendere i 24 mesi ad altre famiglie; attivare o distribuire il job o le Rules; cancellare dati reali; deploy.

<a id="fonte-docs-registro-decisioni-md-m7-d8--obblighi-legali-di-conservazione-rinvio"></a>

#### M7-D8 — Obblighi legali di conservazione: rinvio

- **Stato:** RINVIATA
- **Perimetro e residuo:** il rinvio è **dichiarato** trattando gli obblighi legali come **dipendenza**, **senza** deroghe inventate. **Residuo aperto:** la verifica degli eventuali obblighi specifici resta da fare (dipendenza esterna).
- **Tipo:** decisione di prodotto (rinvio)
- **Autorità, data, fonte:** registro di coordinamento / censimento — 21/09/2026 — [CENSIMENTO_GATE_M6_M10.md](../storico/REGISTRO.md#fonte-docs-censimento-gate-m6-m10-md-l1) (gate **M7-1**, `:33`, «rinvio dichiarato di D8»); [DEEPSEEK_COORDINATION.md](../storico/REGISTRO.md#fonte-docs-deepseek-coordination-md-l1) (`:1285`).
- **Sostituisce/integra:** **nessuna fonte sostituita rintracciata**.
- **Effetti consentiti:** mantenere aperta la verifica senza assumere deroghe.
- **Effetti NON autorizzati:** dedurre una durata o una deroga; chiudere D8.

<a id="fonte-docs-registro-decisioni-md-decisioni-successive--22092026-in-successione-sulle-voci-d1-d2-e-d4d14"></a>

#### Decisioni successive — 22/09/2026 (in successione sulle voci D1, D2 e D4/D14)

Queste decisioni **integrano o superano come politica** le voci del 21/09/2026, che restano registrate
sopra. Per ciascuna si distingue **decisione richiesta**, **implementazione attuale nel ramo** e
**distribuzione/autorizzazione al rilascio**.

<a id="fonte-docs-registro-decisioni-md-m7-d1-22092026--cancellazione-automatica-degli-account-archiviati-dopo-due-anni"></a>

##### M7-D1 (22/09/2026) — Cancellazione automatica degli Account archiviati dopo due anni

- **Stato:** DECISA (politica di prodotto richiesta)
- **Perimetro (decisione):** gli Account nell'Archivio devono essere cancellati **automaticamente dopo due anni** dall'archiviazione; **dieci giorni prima** l'utente deve ricevere un **avviso interno all'app** e, se il dispositivo ha il canale Push attivo/consentito, anche una **notifica esterna** sul telefono. Il testo deve avvertire della cancellazione imminente e consentire di verificare gli elementi interessati. La decisione **non** estende automaticamente a due anni la durata di backup, ricevute, cache, allegati o altre famiglie di dati.
- **Implementazione attuale nel ramo:** **non attiva**. Il codice attuale dell'Archivio dichiara conservazione fino a **cancellazione manuale**; esistono Push e notifiche interne per le Scadenze, **non** una prova o implementazione equivalente per la scadenza dell'Archivio. Prima di qualsiasi purge automatico la fonte elenca come necessari: protocollo sicuro, idempotenza, prova su copia non produttiva, gestione delle notifiche non recapitate, decisione **D8** sugli eventuali obblighi di conservazione e precisazione del caso «Account ripristinato e poi riarchiviato».
- **Distribuzione / autorizzazione al rilascio:** **nessuna**. La fonte dichiara «Nessun incarico di implementazione o rilascio assegnato».
- **Tipo:** decisione di prodotto
- **Autorità, data, fonte:** Diego — **22/09/2026** — [DEEPSEEK_COORDINATION.md](../storico/REGISTRO.md#fonte-docs-deepseek-coordination-md-l1) (`:7886`, «Decisione Diego — M7-D1 (22/09/2026), politica richiesta»)
- **Sostituisce/integra:** **integra e supera come politica** la decisione del 21/09/2026 (M7-D1-a, conservazione senza scadenza automatica), che resta registrata. **Nessuna fonte originale modificata**.
- **Effetti consentiti:** considerare **richiesta** la politica dei due anni con avviso a dieci giorni; preparare protocollo e prove **nel ramo**.
- **Effetti NON autorizzati:** attivare un purge automatico oggi; cancellare dati reali; inviare notifiche reali; considerare implementata o distribuita la politica; estendere i due anni ad altre famiglie; deploy.

<a id="fonte-docs-registro-decisioni-md-m7-d2-22092026--cancellazione-definitiva-immediata-di-un-account-archiviato"></a>

##### M7-D2 (22/09/2026) — Cancellazione definitiva immediata di un Account archiviato

- **Stato:** PARZIALE
- **Perimetro (parte decisa):** l'utente può cancellare definitivamente **subito** un Account già archiviato, **senza attendere i due anni**, con una **conferma esplicita** del tipo «Sei sicuro di voler cancellare definitivamente?».
- **Implementazione attuale nel ramo:** il comportamento attuale prevede **già** un percorso di purge manuale con conferma.
- **Distribuzione / autorizzazione al rilascio:** **nessuna**; la fonte dichiara che non è assegnato alcun nuovo incarico mentre M6-A-2 era in correzione.
- **Residuo aperto (parte non decisa):** **testo finale** e **verifiche**, da rivedere insieme a D6/D8.
- **Tipo:** decisione di prodotto
- **Autorità, data, fonte:** Diego — **22/09/2026** — [DEEPSEEK_COORDINATION.md](../storico/REGISTRO.md#fonte-docs-deepseek-coordination-md-l1) (`:7888`, «Decisione Diego — M7-D2 (22/09/2026)»)
- **Sostituisce/integra:** **integra** la conferma del comportamento ordinario del 21/09/2026 (M7-D2 Account), che resta registrata. **Nessuna fonte originale modificata**.
- **Effetti consentiti:** considerare decisa la cancellazione immediata su richiesta esplicita dell'utente.
- **Effetti NON autorizzati:** cancellare dati reali; considerare approvati testo definitivo e verifiche; deploy.

<a id="fonte-docs-registro-decisioni-md-m7-d4--orientamento-d14-22092026--effetto-a-cascata-della-cancellazione"></a>

##### M7-D4 / orientamento D14 (22/09/2026) — Effetto a cascata della cancellazione

- **Stato:** PARZIALE
- **Perimetro (parte decisa):** quando il proprietario elimina definitivamente un Account — **manualmente (D2)** o **alla scadenza automatica richiesta (D1)** — la cancellazione deve avere **effetto a cascata su tutti i dati dell'app collegati a quell'Account**: documento principale, allegati e byte correlati, widget/riferimenti, dati e link condivisi, inviti e copie condivise ancora gestite dal servizio. I destinatari **non** devono continuare a vedere o raggiungere nell'app il contenuto eliminato tramite il collegamento ricevuto; accessi e indici correlati vanno revocati/ripuliti in modo coerente.
- **Implementazione attuale nel ramo:** **non descritta** da questa decisione: la fonte dichiara che «oggi il purge lascia alcune copie/inviti e oggetti Storage non elencati», quindi la decisione **non** descrive il comportamento attuale. Un **limite tecnico** è dichiarato: la revoca e la pulizia **sul servizio** possono essere richieste e verificate, ma una PWA del destinatario già offline, un file esportato, uno screenshot o una copia creata autonomamente **non** sono cancellabili istantaneamente dal dispositivo del destinatario.
- **Distribuzione / autorizzazione al rilascio:** **nessuna**; «nessuna cancellazione, commit, push, merge o deploy autorizzati da questa nota».
- **Residuo aperto (parte non decisa):** **D5, D10, D11** e il **confine** fra una Scadenza condivisa derivata dall'Account e una Scadenza indipendente; **testi al destinatario**, **prova di non accessibilità** e **gestione degli errori parziali**.
- **Tipo:** decisione di prodotto (copie derivate e controllate dall'app)
- **Autorità, data, fonte:** Diego — **22/09/2026** — [DEEPSEEK_COORDINATION.md](../storico/REGISTRO.md#fonte-docs-deepseek-coordination-md-l1) (`:7959`, «Decisione Diego — M7-D4 / orientamento D14 (22/09/2026)»; limite tecnico a `:7961`)
- **Sostituisce/integra:** orienta **D14-Q1/Q2**; **non** sostituisce le voci D5/D10/D11, che restano da precisare. **Nessuna fonte originale modificata**.
- **Effetti consentiti:** considerare decisa la **politica di prodotto** per le copie derivate e controllate dall'app.
- **Effetti NON autorizzati:** cancellare record autonomi di altri utenti, backup o file già esportati; presentare la cascata come cancellazione retroattiva garantita di copie esterne; cancellare dati reali; deploy.

<a id="fonte-docs-registro-decisioni-md-contraddizioni-sulle-voci-m7-indicate-non-risolte"></a>

#### Formulazioni M7 precedenti conservate nelle evidenze

- [CENSIMENTO_GATE_M6_M10.md](../storico/REGISTRO.md#fonte-docs-censimento-gate-m6-m10-md-l1) (gate **M7-1**, `:33`) elenca ancora fra le decisioni **da approvare** «D1, D2, D4, D5, D6, D7, D9, D10–D16», mentre il registro del **21/09/2026** documenta D1-a e il comportamento ordinario D2 per gli Account e quello del **22/09/2026** documenta D1 (due anni), D2 (immediata) e D4/D14 (cascata): il censimento è **precedente** e non le riporta.
- [M10_REVISIONE_PRIVACY_PRELIMINARE.md](../evidenze/AUDIT.md#fonte-docs-m10-revisione-privacy-preliminare-md-l1) (§8, punto 1, 22/09/2026) elenca fra le **ancora aperte** «D1, D2, D4, D5, D6, D7, D9, D10–D16»: formulazione **più vecchia** delle decisioni del 22/09/2026.
- [M7_RETENTION_CENSIMENTO.md](../evidenze/INVENTARI.md#fonte-docs-m7-retention-censimento-md-l1) (`:208`, §8) tiene **D5** e le parti residue di **D1** (cestino e ricevute) aperti, coerentemente con il perimetro delle decisioni.
- Le formulazioni precedenti restano come **evidenze datate** nello storico e negli inventari. Le raccolte delle domande e la sezione iniziale del contratto CANCELLAZIONE ora distinguono la successione registrata e i residui: questa riconciliazione documentale non inventa approvazioni o attuazioni.

<a id="fonte-docs-registro-decisioni-md-3-m8--backup-e-recupero"></a>

### 3. M8 — backup e recupero

<a id="fonte-docs-registro-decisioni-md-m8--ripristino-interrotto-sospensione-richiesta-dal-proprietario"></a>

#### M8 — Ripristino interrotto: sospensione richiesta dal proprietario

- **Stato:** APERTA (nessuna decisione registrata; **rinvio operativo** richiesto)
- **Perimetro e residuo:** sulla domanda M8-Q2 il proprietario ha espresso una **preferenza preliminare** (annullare l'intera procedura se il record non viene salvato e rimuovere l'allegato senza riferimento) e ha chiesto di **sospendere M8** perché la sequenza dei casi Q1/Q2 non era chiara. La fonte dichiara **esplicitamente** che la preferenza **non** va registrata come decisione M8 e che **non** va assegnato lavoro di ripristino. **Residuo aperto:** tutte le scelte M8 restano aperte.
- **Tipo:** decisione di prodotto (non assunta) — sospensione operativa
- **Autorità, data, fonte:** Diego — 22/09/2026 — [DEEPSEEK_COORDINATION.md](../storico/REGISTRO.md#fonte-docs-deepseek-coordination-md-l1) (`:7890`, «M7-D3 e M8 — chiarimento, non nuove decisioni»)
- **Sostituisce/integra:** **nessuna fonte sostituita rintracciata**.
- **Effetti consentiti:** considerare M8 **sospeso in attesa di chiarimento**; le domande restano nei documenti M8.
- **Effetti NON autorizzati:** trattare la preferenza su Q2 come decisione; avviare lavoro di ripristino; chiudere le voci M8.

<a id="fonte-docs-registro-decisioni-md-4-fuori-dal-primo-contenuto-di-questo-registro"></a>

### 4. Perimetro e voci ancora da indicizzare

**M6-C1/C2 e il residuo C3 sono ora indicizzati in apertura.** Restano fuori da questa raccolta le altre decisioni M7 non comprese nelle voci sopra e le voci M8/M9/M10 ulteriori: prima di assegnare lavoro pertinente occorre cercarne la fonte e indicizzarle, senza presumere nuove decisioni.

<a id="fonte-docs-registro-decisioni-md-5-limiti-di-questo-registro"></a>

### 5. Limiti di questo registro

- È un **indice**, non una fonte: ogni voce va letta nella fonte originale collegata.
- **Nessuna decisione è inventata** e **nessun residuo aperto è chiuso** implicitamente: dove la fonte non basta, lo stato è **APERTA**.
- Le date riportate sono quelle delle fonti; questo registro **non** rende attuali decisioni o prove storiche.
- **Riferimenti puntuali.** I richiami originali `:N` si riferiscono ai vecchi file alla base `2900ccc0`, ricostruibile tramite `scripts/docs-source-map.json`: dove possibile sono accompagnati da **sezione** e **commit**, che restano i riferimenti stabili. Un riferimento puntuale non è una fonte: vale il documento collegato.
- **Produzione e ambiente distribuito non sono verificati** da questo file: per lo stato corrente si veda [STATO_CORRENTE_M0_M10.md](STATO.md#fonte-docs-stato-corrente-m0-m10-md-l1), anch'esso **non normativo**.
- **Perimetro di D02.** Unico file creato: questo registro (commit D02 `e7b97080`); le correzioni **D02 R1** (`4e0ee70d`) e **D02 R2** (correzione finale, commit locale successivo) toccano **solo** questo registro e [STATO_CORRENTE_M0_M10.md](STATO.md#fonte-docs-stato-corrente-m0-m10-md-l1), **senza riscrivere** i commit precedenti. Nessuna modifica ad altri file, codice, test, versione, Rules/Functions, dati reali, PWA o produzione; nessun push, merge o deploy.
