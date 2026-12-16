import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');
const homeDeadlineInbox = await read('Frontend/public/assets/js/modules/home/home-deadline-inbox.js');
const homeDeadlineDashboard = await read('Frontend/public/assets/js/modules/home/home-deadline-dashboard.js');
const deadlineConfigController = await read('Frontend/public/assets/js/modules/scadenze/deadline-config-controller.js');
const deadlineFormModel = await read('Frontend/public/assets/js/modules/scadenze/deadline-form-model.js');
const deadlineSaveService = await read('Frontend/public/assets/js/modules/scadenze/deadline-save-service.js');
const deadlineList = await read('Frontend/public/assets/js/modules/scadenze/scadenze.js');
const privateAccountList = await read('Frontend/public/assets/js/modules/privato/account_privati.js');
const companyAccountList = await read('Frontend/public/assets/js/modules/azienda/account_azienda.js');
const companyAccountForm = await read('Frontend/public/assets/js/modules/azienda/form_account_azienda.js');
const accountListView = await read('Frontend/public/assets/js/modules/shared/account-list-view.js');
const companyDetail = await read('Frontend/public/assets/js/modules/azienda/dettaglio_account_azienda.js');
const accountBankingView = await read('Frontend/public/assets/js/modules/shared/account-banking-view.js');
const privateAccountSave = await read('Frontend/public/assets/js/modules/privato/form-privato-save.js');
const settings = await read('Frontend/public/assets/js/modules/settings/impostazioni.js');
const pushSettings = await read('Frontend/public/assets/js/modules/settings/push-settings-controller.js');
const archive = await read('Frontend/public/assets/js/modules/settings/archivio_account.js');
const archiveService = await read('Frontend/public/assets/js/modules/settings/archive-account-service.js');
const companyList = await read('Frontend/public/assets/js/modules/azienda/lista_aziende.js');
const companyListService = await read('Frontend/public/assets/js/modules/azienda/company-list-service.js');

const [company, privateAccount, companyAccount, deadline, privateDetail, privateAttachments, privateSharing] = await Promise.all([
    read('Frontend/public/assets/js/modules/azienda/ma_save.js'),
    read('Frontend/public/assets/js/modules/privato/form_account_privato.js'),
    read('Frontend/public/assets/js/modules/azienda/form-azienda-save.js'),
    read('Frontend/public/assets/js/modules/scadenze/aggiungi_scadenza.js'),
    read('Frontend/public/assets/js/modules/privato/dettaglio_account_privato.js'),
    read('Frontend/public/assets/js/modules/privato/dettaglio-privato-attachments.js'),
    read('Frontend/public/assets/js/modules/privato/dettaglio-privato-sharing.js')
]);

assert.match(company, /window\.location\.replace\(`dati_azienda\.html\?id=\$\{state\.currentAziendaId\}&afterWrite=1`\)/,
    'Il salvataggio azienda lascia il modulo Modifica nella cronologia');
assert.match(privateAccountSave, /isEditing[\s\S]+dettaglio_account_privato\.html[\s\S]+window\.location\.replace\(destination\)/,
    'Il salvataggio account privato non sostituisce il modulo di modifica');
assert.match(companyAccount, /isEditing[\s\S]+dettaglio_account_azienda\.html[\s\S]+window\.location\.replace\(destination\)/,
    'Il salvataggio account aziendale non sostituisce il modulo di modifica');
assert.match(deadline, /window\.location\.replace\(`dettaglio_scadenza\.html\?id=\$\{finalDocId\}`\)/,
    'Il salvataggio scadenza lascia il modulo Modifica nella cronologia');
assert.equal((privateAttachments.match(/handleFileUpload\(/g) || []).length, 2,
    'Il dettaglio privato collega più volte lo stesso caricamento allegato');
if (/\bauth\.currentUser\b/.test(privateSharing)) {
    assert.match(privateSharing, /import \{[^}]*\bauth\b[^}]*\} from ['"]\.\.\/\.\.\/firebase-config\.js/,
        'La condivisione privata usa auth senza importarlo');
}
assert.doesNotMatch(privateSharing, /runTransaction|updateDoc|deleteDoc|revokeRecipient/,
    'Il dettaglio privato contiene ancora un secondo writer della condivisione');
for (const [name, writer] of [['privato', privateAccountSave], ['aziendale', companyAccount]]) {
    assert.match(writer, /await listOwnedAccountInvitesConfirmed\(currentUid, targetId\)/,
        `Il form ${name} non scopre gli inviti posseduti dell’Account`);
    assert.match(writer, /await transaction\.get\(reference\);\s*if \(snapshot\.exists\(\) && inviteMatchesAccount\(snapshot\.data\(\),[^\n]+\)\) \{\s*ownedInvites\.push\(\{reference, data: snapshot\.data\(\)\}\)/,
        `Il form ${name} non rivalida proprietà e risorsa prima di selezionare l’invito`);
    assert.match(writer, /for \(const invite of ownedInvites\) \{\s*if \(invite\.reference\.id !== keepId && \(invite\.data\.cycle \?\? 0\) === cycle && sanitizeEmail\(invite\.data\.recipientEmail\) === guestKey\) \{\s*transaction\.delete\(invite\.reference\)/,
        `Il form ${name} non limita la revoca agli inviti posseduti del destinatario e del ciclo`);
    assert.match(writer, /if \(!requestedSanitizedKeys\.includes\(oldKey\)\) \{\s*delete finalData\.sharedWith\[oldKey\];\s*deleteGuestInvites\(oldKey, nextSharingCycle\)/,
        `Il form ${name} non revoca l’invito del destinatario rimosso`);
    assert.match(writer, /finalData\.sharedWithUids = Object\.values\(finalData\.sharedWith\)/,
        `Il form ${name} non ricalcola gli UID accettati`);
}
// Verify the actual renderer: ten per page AFTER dedup, all later pages reachable.
// This replaces syntax-specific checks, not the bounded-render/window contracts.
const reminderChecks = spawnSync(process.execPath, ['--test', ...['deadline-reminders.test.mjs', 'deadline-list-calendar.test.mjs'].map(name => fileURLToPath(new URL(`../tests/${name}`, import.meta.url)))], {encoding: 'utf8'});
assert.equal(reminderChecks.status, 0, `Regressioni promemoria/limiti Home:\n${reminderChecks.stdout}\n${reminderChecks.stderr}`);
assert.match(homeDeadlineInbox, /dettaglio_scadenza\.html\?id=\$\{encodeURIComponent\(notification\.deadlineId\)\}&notification=\$\{encodeURIComponent\(notification\.id\)\}/,
    'L’inbox Home non apre la Scadenza e la consegna specifiche');
assert.match(homeDeadlineDashboard, /deadlineBucket\(deadline, today\)/,
    'La dashboard Home non usa il calendario condiviso (finestra verificata dal renderer)');
assert.match(homeDeadlineDashboard, /items\.slice\(0, 3\)/,
    'La dashboard Home non limita le anteprime per sezione');
assert.match(deadline, /buildDeadlineRuleCatalog\(\{[\s\S]+deadlineConfigDocuments[\s\S]+generalConfig/,
    'Il form Scadenza non costruisce il catalogo unificato dalle configurazioni disponibili');
assert.match(deadline, /Promise\.all\(\[[\s\S]+getUserSetting\(user\.uid, 'deadlineConfig'\)[\s\S]+getUserSetting\(user\.uid, 'deadlineConfigDocuments'\)[\s\S]+getUserSetting\(user\.uid, 'generalConfig'\)/,
    'Il form Scadenza non carica in parallelo le tre sorgenti delle regole');
assert.match(deadlineFormModel, /export function buildDeadlineRuleCatalog/,
    'Il catalogo unificato delle regole non è isolato nel modello dedicato');
assert.doesNotMatch(deadline, /DEFAULT_CONFIGS|function populateTypeSelect/,
    'Il form Scadenza contiene ancora configurazioni predefinite o il vecchio rendering');
assert.match(deadlineConfigController, /Promise\.all\(\[[\s\S]+getUserSetting\(user\.uid, MODE_DOCUMENTS\.automezzi\)/,
    'Il controller configurazioni non carica in parallelo i dati necessari');
assert.match(deadlineConfigController, /normalizeDeadlineConfig\(/,
    'Il controller configurazioni non applica il modello normalizzato condiviso');
assert.match(deadline, /await saveDeadline\(\{/,
    'Il form Scadenza non delega la persistenza al servizio dedicato');
assert.doesNotMatch(deadline, /uploadBytes\(|writeBatch\(|addDoc\(/,
    'Il form Scadenza contiene ancora dettagli Storage o Firestore della persistenza');
const attachmentSecurity = await read('Frontend/public/assets/js/modules/shared/attachment-security.js');
const transferClient = await read('Frontend/public/assets/js/modules/shared/account-attachment-transfer.js');
const transferServer = await read('functions/account-attachment-transfer.js');
const assembleAttachment = await read('functions/assemble-attachment.js');
assert.match(deadlineSaveService, /const encryptedFile = await encryptAttachmentFile\(file, vaultKeyMaterial\);\s*const storagePath = await uploadEmbedded\(userId,\s*'scadenze',\s*deadlineId,\s*file,\s*encryptedFile\);[\s\S]+encryption: encryptedFile\.metadata/,
    'Scadenze deve trasferire il file cifrato e conservarne i metadati');
assert.match(attachmentSecurity, /import\('\.\/account-attachment-transfer\.js'\)\)\.uploadEmbedded\(\.\.\.args\)/);
assert.match(transferClient, /function uploadEmbedded\([^)]+\)\s*\{\s*const storagePath=await transfer\([^;]+,file,encrypted,file\.type,/);
assert.match(transferClient, /httpsCallable\(functions,'transferAccountAttachment'[\s\S]+reader\.readAsDataURL\(encrypted\.blob\.slice\(offset,offset\+unit\)\)[\s\S]+await call\(\{\.\.\.data,offset,body,[^}]+encryption:encrypted\.metadata/);
assert.match(transferServer, /const options\s*=\s*\{[^;]+metadata:\s*\{contentType:\s*'application\/octet-stream',\s*metadata:\s*\{encrypted:\s*'v1'\}\}\};[\s\S]+require\('\.\/assemble-attachment'\)\(\{[^}]+destination,options\}\);\s*else await destination\.save\(bytes,options\)/,
    'Il trasferimento finale deve conservare il tipo binario e il marcatore di cifratura anche per upload multiparte');
assert.match(assembleAttachment, /destination\.createWriteStream\(options\)/);
assert.match(deadlineSaveService, /await runTransaction\(db,[\s\S]+transaction\.set\(deadlineRef, deadlineData\)[\s\S]+expiryReference/,
    'Il servizio Scadenze non mantiene atomico il collegamento ai documenti Profilo');
assert.match(deadlineList, /canSwipeLeft:\s*\(\)\s*=>\s*true/,
    'La lista Scadenze non abilita la cancellazione sulle card attive e archiviate');
assert.match(deadlineList, /scadenza\.received\s*\?\s*\[swipeContent\]\s*:\s*\[bgArchive, bgDelete, swipeContent\]/,
    'Il cestino non viene renderizzato su tutte le Scadenze proprie');
assert.match(deadlineList, /async function requestDeleteDeadline\(id\)[\s\S]+showConfirmModal\([\s\S]+deadline_delete_confirm/,
    'La cancellazione dalla lista non mantiene la conferma esplicita');
assert.doesNotMatch(deadlineList, /if\s*\(!deadline\?\.completed\)/,
    'La cancellazione dalla lista è ancora limitata alle sole Scadenze archiviate');
for (const [name, source] of [['privata', privateAccountList], ['aziendale', companyAccountList]]) {
    assert.match(source, /createAccountListView\(\{/,
        `La lista Account ${name} non usa la vista condivisa`);
    assert.doesNotMatch(source, /function createDataRow|new SwipeList/,
        `La lista Account ${name} duplica ancora righe sensibili o SwipeList`);
}
assert.match(accountListView, /createCardSecretResolver\(copyValue, encrypted && isPassword\)/,
    'La vista Account condivisa non mantiene la risoluzione lazy delle password');
assert.match(accountListView, /account\.password \? createDataRow\([^\n]+true, account\._encrypted, options\.signal,\s*options\.resolveSecret \? \(\) => options\.resolveSecret\(account, 'password'\) : undefined\)/,
    'La vista Account condivisa non mantiene la password cifrata fino a reveal/copia');
for (const [name, source] of [['privato', privateDetail], ['aziendale', companyDetail]]) {
    assert.match(source, /renderAccountBanking\(acc, \{/,
        `Il dettaglio Account ${name} non usa la vista bancaria condivisa`);
    assert.doesNotMatch(source, /function renderBanking|normalizeBankingAccounts/,
        `Il dettaglio Account ${name} duplica ancora il renderer bancario`);
}
assert.match(accountBankingView, /hasRealBankingData\(account\)/,
    'La vista bancaria non applica il modello comune ai dati legacy e canonici');
assert.match(accountBankingView, /const field = \(label, value, icon, secret = false\) => createReadonlyField\(label, value, icon, secret, isActive\);/,
    'La vista bancaria non propaga protezione e validità del contesto ai campi');
assert.match(accountBankingView, /card\.pin \? field\('PIN', card\.pin, 'dialpad', true\)/,
    'La vista bancaria non protegge visivamente il PIN');
assert.match(privateAccount, /savePrivateAccount\(\{/,
    'Il form privato non delega il salvataggio al servizio dedicato');
assert.doesNotMatch(privateAccount, /runTransaction\(|transaction\.set\(/,
    'Il form privato contiene ancora dettagli della transazione Firestore');
assert.match(privateAccountSave, /await runTransaction\(db, async \(transaction\)/,
    'Il servizio privato non mantiene atomica la transazione Account/Inviti/Profilo');
assert.match(settings, /import\('\.\.\/shared\/qr_code_utils-v2\.js'\)/,
    'Impostazioni carica ancora staticamente il generatore QR opzionale');
assert.doesNotMatch(settings, /^import .*qr_code_utils-v2\.js/m,
    'Impostazioni include il generatore QR nel grafo statico iniziale');
assert.match(settings, /setupPushSettings\(user\)/,
    'Impostazioni non delega i canali Push al controller condiviso');
assert.doesNotMatch(settings, /getCurrentPushState|enableDeadlinePush|enableSharingPush/,
    'Impostazioni contiene ancora dettagli dei singoli canali Push');
for (const scope of ['deadlines', 'sharing']) {
    assert.match(pushSettings, new RegExp(`${scope}: \\{[\\s\\S]+toggleId`),
        `Il controller Push non dichiara la configurazione ${scope}`);
}
assert.match(pushSettings, /Promise\.all\(\[[\s\S]+setupPushToggle\(user, 'deadlines'\)[\s\S]+setupPushToggle\(user, 'sharing'\)/,
    'Le configurazioni Push non vengono inizializzate in parallelo');
assert.match(archive, /loadArchivedAccounts\(uid, loadContext, \{signal: controller\.signal, isActive: loadActive\}\)/,
    'La pagina Archivio non delega il caricamento al servizio dedicato');
assert.doesNotMatch(archive, /listCompanyAccounts|writeBatch|updateDoc|deleteDoc|\bdecrypt\(/,
    'La pagina Archivio contiene ancora accesso dati, mutazioni o decifratura');
assert.match(archiveService, /Promise\.allSettled\(\[[\s\S]+loadPrivateArchive\(uid, check\)[\s\S]+loadAllCompanyArchives\(uid, check\)/,
    'Il servizio Archivio non carica in parallelo le sorgenti indipendenti');
assert.doesNotMatch(archiveService, /decrypt\(account\.(?:password|account)/,
    'L’Archivio decifra segreti che non mostra né usa');
assert.match(companyList, /setCompanyPinned\(currentUser\.uid, id, state\)/,
    'La lista Aziende non delega la persistenza del pin');
assert.match(companyList, /deleteCompany\(currentUser\.uid, id\)/,
    'La lista Aziende non delega la cancellazione');
assert.match(companyList, /listCompanyAccounts\(uid, azienda\.id\)[\s\S]+summarizeAccountModes\(accounts\)/,
    'Le card Azienda non ricavano i quattro conteggi dagli Account già esistenti');
assert.match(companyList, /account_azienda\.html\?id=\$\{encodeURIComponent\(a\.id\)\}&type=\$\{encodeURIComponent\(action\.view\)\}/,
    'Le azioni delle card Azienda non aprono la categoria selezionata');
assert.match(companyAccountList, /currentAccountView = normalizeAccountModeView\(urlParams\.get\('type'\)\)/,
    'La lista Account aziendali non legge il filtro proveniente dalla card Azienda');
assert.match(companyAccountList, /accountMatchesModeView\(acc, currentAccountView\)/,
    'La lista Account aziendali non applica il filtro dei quattro modi');
assert.match(companyAccountForm, /applyRequestedAccountMode\(normalizeAccountModeView\(urlParams\.get\('type'\)\)\)/,
    'Il nuovo elemento aziendale non eredita il tipo selezionato nella card');
assert.doesNotMatch(companyList, /updateDoc|deleteDoc|\bdoc\(/,
    'La lista Aziende contiene ancora dettagli delle scritture Firestore');
assert.match(companyListService, /updateDoc\(doc\(db,[\s\S]+isPinned/,
    'Il servizio Aziende non conserva il contratto di aggiornamento del pin');

console.log('Navigazione post-salvataggio coerente: i moduli completati non restano nella cronologia.');
