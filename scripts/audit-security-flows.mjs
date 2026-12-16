import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

const [settings, inactivity, security, webauthn, mfa, auth, login, settingsHtml, loginHtml, password, serviceWorker, firebaseConfig, vaultSession, env, components, homeHtml, packageJson, main] = await Promise.all([
    read('Frontend/public/assets/js/modules/settings/impostazioni.js'),
    read('Frontend/public/assets/js/inactivity-timer.js'),
    read('Frontend/public/assets/js/modules/core/security-manager.js'),
    read('Frontend/public/assets/js/modules/core/webauthn-manager.js'),
    read('Frontend/public/assets/js/modules/core/mfa-manager.js'),
    read('Frontend/public/assets/js/auth.js'),
    read('Frontend/public/assets/js/modules/auth/login.js'),
    read('Frontend/public/impostazioni.html'),
    read('Frontend/public/login.html'),
    read('Frontend/public/assets/js/modules/auth/imposta_nuova_password.js')
    ,read('Frontend/public/sw.js')
    ,read('Frontend/public/assets/js/firebase-config.js')
    ,read('Frontend/public/assets/js/modules/core/vault-session.js')
    ,read('Frontend/public/assets/js/app-env.js')
    ,read('Frontend/public/assets/js/components-v129.js')
    ,read('Frontend/public/home_page.html')
    ,read('package.json')
    ,read('Frontend/public/assets/js/main-v129.js')
]);

const configuredVersion = env.match(/APP_VERSION\s*=\s*'([^']+)'/)?.[1];
const assetVersion = configuredVersion?.replace(/^v/, '').replace(/\./g, '\\.');
const offlineAssets = await read('Frontend/public/offline-assets.js');
const loginEntry = await read('Frontend/public/assets/js/login-entry.js');
const offlineSync = await read('Frontend/public/assets/js/offline-sync.js');
const passwordPolicy = await read('Frontend/public/assets/js/modules/core/password-policy.js');
const registration = await read('Frontend/public/assets/js/modules/auth/registrati.js');
const registrationHtml = await read('Frontend/public/registrati.html');
const firestoreRules = await read('firestore.rules');
const storageRules = await read('storage.rules');
const firebaseJson = JSON.parse(await read('firebase.json'));
const deployWorkflow = await read('.github/workflows/firebase-deploy.yml');
const cloudFunctions = await read('functions/index.js');
const manifest = JSON.parse(await read('Frontend/public/manifest.json'));
const resetPasswordModule = await read('Frontend/public/assets/js/modules/auth/reset_password.js');
const pushManager = await read('Frontend/public/assets/js/modules/shared/push-manager.js');
const pushWorker = await read('Frontend/public/firebase-messaging-sw.js');
const cryptoUtils = await read('Frontend/public/assets/js/modules/core/crypto-utils.js');
const coreUi = await read('Frontend/public/assets/js/ui-core-v129.js');
const homeBootstrap = await read('Frontend/public/assets/js/home-bootstrap.js');
const homeCss = await read('Frontend/public/assets/css/home_page.css');
const attachmentSecurity = await read('Frontend/public/assets/js/modules/shared/attachment-security.js');
const companyEmbeddedAttachments = await read('Frontend/public/assets/js/modules/azienda/dati-azienda-attachments.js');
const qrCodeUtils = await read('Frontend/public/assets/js/modules/shared/qr_code_utils.js');
const privateAccountForm = await read('Frontend/public/assets/js/modules/privato/form_account_privato.js');
const privateAccountSave = await read('Frontend/public/assets/js/modules/privato/form-privato-save.js');
const companyAccountSave = await read('Frontend/public/assets/js/modules/azienda/form-azienda-save.js');
const privateAccountList = await read('Frontend/public/assets/js/modules/privato/account_privati.js');
const companyAccountList = await read('Frontend/public/assets/js/modules/azienda/account_azienda.js');
const cardSecret = await read('Frontend/public/assets/js/modules/shared/card-secret.js');
const accountListView = await read('Frontend/public/assets/js/modules/shared/account-list-view.js');
const privateArea = await read('Frontend/public/assets/js/modules/privato/area_privata.js');
const profileActions = await read('Frontend/public/assets/js/modules/privato/profilo-actions.js');
const profileDashboard = await read('Frontend/public/assets/js/modules/privato/profilo-dashboard.js');
const profileLinks = await read('Frontend/public/assets/js/modules/privato/profilo-links.js');
const profileModel = await read('Frontend/public/assets/js/modules/privato/profile-model.js');
const functionsPackage = JSON.parse(await read('functions/package.json'));
assert.equal(configuredVersion, `v${JSON.parse(packageJson).version}`, 'La versione UI non coincide con package.json');
assert.match(serviceWorker, new RegExp(`CACHE_NAME = 'codex-shell-${configuredVersion}'`), 'La cache PWA non coincide con la versione applicativa');
assert.match(homeHtml, /data-app-version/, 'La home non usa la versione applicativa centrale');
assert.match(homeHtml, new RegExp(`data-app-version>${configuredVersion.replace(/\./g, '\\.') }<`), 'La home non mostra una versione di fallback coerente');
assert.match(homeHtml, new RegExp(`home-bootstrap\\.js\\?v=${assetVersion}`), 'La protezione bootstrap della home non è versionata');
assert.match(homeCss, /\.app-version-badge\s*\{[^}]*display:\s*none\s*!important/s, 'Il vecchio badge header non è neutralizzato durante l’aggiornamento cache');
assert.match(homeHtml, /main-v129\.js/, 'La home non forza il caricamento della release corrente');
assert.match(homeHtml, /data-i18n="ready"/, 'La home può restare invisibile se il bootstrap JavaScript fallisce');
assert.match(homeBootstrap, /Object\.defineProperty\(root, 'textContent'/, 'La home non è protetta dai componenti rimasti nella vecchia cache');
assert.doesNotMatch(homeHtml, /app-version-label">V8\.0/, 'La home contiene ancora la vecchia versione hardcoded');
assert.doesNotMatch(components, /app-version-badge/, 'La versione è ancora visualizzata nell’header');
assert.match(components, /dataset\.appVersion = APP_VERSION/, 'La versione non viene propagata al documento di ogni pagina');

// Il contratto resta compatibile nel documento, senza continuità da storage.
assert.match(security, /restoreVaultSession\(uid\)/, 'Manca il recupero RAM nel documento');
assert.match(security, /saveVaultSession\(_vaultKeyMaterial, uid\)/, 'Manca il segnale di sblocco nel documento');
assert.match(inactivity, /getVaultSessionExpiry\(\)/, 'Il timeout non verifica la scadenza RAM');
assert.match(inactivity, /if \(!expired\) startMonitoring\(\)/, 'La nuova pagina resetta il timer prima di verificarne la scadenza');
assert.match(vaultSession, /AES-GCM/, 'Il segreto della sessione Vault non è cifrato');
assert.doesNotMatch(vaultSession, /indexedDB/, 'La sessione Vault dipende ancora da CryptoKey in IndexedDB');
assert.match(vaultSession, /crypto\.subtle\.generateKey\([\s\S]*?false/, 'La chiave effimera deve essere non esportabile');
assert.doesNotMatch(vaultSession, /(?:sessionStorage|localStorage)\.(?:getItem|setItem)\(/, 'La sessione Vault non deve leggere o scrivere lo storage');
assert.match(vaultSession, /sessionStorage\.removeItem\(name\)/, 'Manca la pulizia delle chiavi legacy');
assert.match(security, /if \(_unlockPromise && !forceReload\) return _unlockPromise/, 'Le richieste concorrenti possono ancora aprire più sblocchi');
assert.match(offlineAssets, /modules\/core\/vault-session\.js/, 'Il supporto sessione Vault non è disponibile offline');
assert.match(serviceWorker, /url\.pathname\.endsWith\('\.js'\).*url\.pathname\.endsWith\('\.css'\)/s, 'Gli asset applicativi non usano una strategia network-first coerente');
assert.doesNotMatch(serviceWorker, /ignoreSearch:\s*true/, 'Il fallback PWA può mescolare release con query-versione differenti');
assert.match(offlineAssets, /assets\/css\/home_page\.css/, 'Lo stile della home non è precaricato per l’avvio PWA');
assert.match(offlineAssets, /assets\/css\/accesso\.css/, 'Lo stile del login non è precaricato per l’avvio PWA');
assert.match(offlineAssets, /assets\/js\/vendor\/firebase-runtime\.js/, 'Il runtime Firebase locale non è precaricato');
assert.doesNotMatch(firebaseConfig, /www\.gstatic\.com\/firebasejs/, 'Firebase dipende ancora dal CDN durante l’avvio');
assert.doesNotMatch(serviceWorker, /firebase-sw-runtime\.js|firebase\.messaging|onBackgroundMessage/, 'Il worker PWA contiene ancora responsabilità Push');
assert.match(pushWorker, /firebase-sw-runtime\.js[\s\S]*onBackgroundMessage/, 'Il worker Push dedicato non gestisce i messaggi Firebase');
assert.match(serviceWorker, /Promise\.all\(APP_SHELL/, 'La shell offline accetta ancora installazioni parziali');
assert.match(loginEntry, /serviceWorker\.register\('\.\/sw\.js'\)/, 'Il login non prepara la PWA per il successivo avvio offline');
assert.match(offlineSync, /aziende[\s\S]*scadenze[\s\S]*settings/, 'La sincronizzazione preventiva non include i dati principali');
assert.match(firebaseConfig, /localCache:\s*persistentLocalCache/, 'La persistenza Firestore non usa la proprietà localCache prevista dal SDK moderno');
assert.doesNotMatch(main, /await\s+prepareOfflineData\(/, 'La sincronizzazione offline blocca ancora il rendering della pagina');
assert.doesNotMatch(main, /await\s+listenForDeadlinePushInForeground\(/, 'Il listener Push blocca ancora il rendering della pagina');
assert.match(offlineSync, /requestIdleCallback/, 'La sincronizzazione secondaria non attende un periodo di inattività');
assert.match(offlineSync, /syncWithConcurrency/, 'Gli account aziendali vengono ancora richiesti tutti contemporaneamente');
assert.match(loginHtml, new RegExp(`login-entry\\.js\\?v=${assetVersion}`), 'Il login non usa il bootstrap Auth dedicato aggiornato');
assert.match(loginHtml, /<form id="login-form">/, 'Il campo password non è contenuto in un form semantico');
assert.match(loginHtml, /type="submit" id="login-submit-btn"/, 'Il pulsante Accedi non invia il form in modo nativo');
assert.doesNotMatch(loginHtml, /assets\/js\/main\.js/, 'Il login carica ancora il router completo dell’app privata');
assert.doesNotMatch(firebaseConfig, /const appCheck = initializeAppCheck/, 'App Check viene ancora avviato durante il login');
assert.match(firebaseConfig, /export function enableAppCheck/, 'App Check non è disponibile in modalità lazy');
assert.match(main, /firebaseRuntime\.enableAppCheck\?\.\(\)/, 'App Check lazy non è compatibile con una configurazione precedente in cache');
assert.match(main, new RegExp(`firebase-config\\.js\\?v=${assetVersion}`), 'Il bootstrap non usa la configurazione Firebase della release corrente');
assert.match(firebaseConfig, /getApps\(\)\.length \? getApp\(\)/, 'Firebase App non viene riutilizzata tra moduli versionati');
assert.match(firebaseConfig, /db = getFirestore\(app\)/, 'Firestore già inizializzato non viene riutilizzato');
assert.doesNotMatch(loginHtml, /caches\.keys|registration\?\.update/, 'Il login modifica ancora cache o Service Worker durante il caricamento');
assert.doesNotMatch(loginHtml, /serviceWorker|getRegistrations|unregister\(/, 'Il login esegue ancora operazioni PWA durante il caricamento');
assert.match(main, /const serviceWorkerEnabled = true/, 'Il Service Worker ricostruito non è stato riattivato');
assert.doesNotMatch(main, /controllerchange[\s\S]{0,300}window\.location\.reload/, 'Il Service Worker può ancora innescare un ciclo di ricaricamento');
assert.match(offlineAssets, /login\.html/, 'La shell offline non usa il nuovo percorso di login');
assert.match(auth, /login\.html/, 'I redirect Auth non usano il nuovo percorso di login');
assert.match(auth, /emailVerificationRequired:\s*true/, 'Il login non blocca gli account con email non verificata');
assert.match(main, /user\.reload\(\)[\s\S]*?emailVerified[\s\S]*?login\.html\?verifyEmail=1/,
    'Le pagine private non verificano lo stato email prima di leggere la Vault');
assert.match(loginHtml, /id="email-verification-panel"[\s\S]*?id="btn-email-verified"[\s\S]*?id="btn-resend-verification"/,
    'Il login non offre il controllo e il reinvio della verifica email');
assert.match(loginHtml, /data-i18n="ready"/, 'Il login può restare invisibile se il bootstrap JavaScript fallisce');

assert.match(passwordPolicy, /account:[\s\S]*minLength:\s*12/, 'La policy account non richiede almeno 12 caratteri');
assert.match(passwordPolicy, /master:[\s\S]*minLength:\s*16/, 'La policy Master Password non richiede almeno 16 caratteri');
assert.match(passwordPolicy, /lowercase:[\s\S]*uppercase:[\s\S]*number:[\s\S]*symbol:/, 'La policy non verifica minuscole, maiuscole, numeri e simboli');
assert.match(registration, /evaluatePassword\(password, 'account'\)/, 'La registrazione non applica la policy account centralizzata');
assert.match(password, /evaluatePassword\(newPassword, 'account'\)/, 'Cambio e reset password non applicano la policy account centralizzata');
assert.match(security, /evaluatePassword\(cleanPass, 'master'\)/, 'La prima Master Password non applica la policy dedicata');
assert.match(security, /CONFERMA MASTER PASSWORD/, 'La prima Master Password non richiede conferma');
assert.match(security, /if \(await isNewVault\(uid\)\)/, 'La policy Master Password può bloccare utenti Vault esistenti');
assert.match(registrationHtml, /id="account-password-requirements"/, 'La registrazione non mostra i requisiti password');
assert.doesNotMatch(registrationHtml, /user_login_trap|password_trap/, 'La registrazione ostacola i suggerimenti password del dispositivo');
assert.match(registrationHtml, /name="new-password"[^>]+autocomplete="new-password"/, 'Il password manager non riconosce la nuova password');
assert.match(password, /auth\/requires-recent-login[\s\S]+signOut\(auth\)[\s\S]+login\.html\?reauth=password-change/, 'Il cambio password non avvia una riautenticazione reale');
assert.match(auth, /reauthFlow\s*===\s*['"]password-change['"][\s\S]+imposta_nuova_password\.html\?reauthenticated=1/, 'Il login non ritorna al cambio password dopo la riautenticazione');
assert.match(password, /isRequiredPolicyUpdate[\s\S]+cancelBtn\.textContent\s*=\s*(?:['"]Esci['"]|t\(['"]auth_exit['"]\))[\s\S]+signOut\(auth\)/, 'L\'annullamento dell\'aggiornamento obbligatorio crea ancora un ciclo con la home');
assert.match(passwordPolicy, /crypto\.getRandomValues/, 'Il generatore password non usa casualità crittografica locale');
assert.match(registration, /generateSecurePassword\(\)/, 'La registrazione non offre una password sicura');
assert.match(password, /passwordPolicyVersion:\s*ACCOUNT_PASSWORD_POLICY_VERSION/, 'Il cambio password non registra la policy applicata');
assert.match(main, /passwordPolicyVersion[\s\S]*imposta_nuova_password\.html\?policyUpdate=1/, 'Gli account precedenti non vengono guidati nell\'aggiornamento una tantum');
assert.match(security, /suggestPassword:\s*true/, 'La prima Master Password non offre un suggerimento sicuro locale');

assert.doesNotMatch(settings, /settings_2fa\s*:/, 'Il client non deve simulare enrollment 2FA');
assert.match(settings, /enrollTotp\(\)/, 'Il toggle 2FA non avvia un enrollment TOTP reale');
assert.match(mfa, /TotpMultiFactorGenerator\.assertionForEnrollment/, 'Enrollment TOTP Firebase mancante');
assert.match(auth, /getMultiFactorResolver/, 'Risoluzione login MFA mancante');
assert.match(auth, /browserSessionPersistence/, 'Persistenza di sessione non disponibile');
assert.match(auth, /browserLocalPersistence/, 'Persistenza ricordata non disponibile');
assert.match(login, /completeTotpLogin/, 'Secondo passaggio TOTP assente dalla pagina login');
assert.match(loginHtml, /autocomplete="one-time-code"/, 'Campo TOTP non predisposto per OTP/autofill');
assert.match(loginHtml, /id="remember-device"/, 'Scelta Ricordami assente');
assert.match(settings, /enableBiometricUnlock\(/, 'Le impostazioni biometriche non avviano la registrazione WebAuthn');
assert.doesNotMatch(settings, /biometric_lock\s*:/, 'Campo biometrico legacy ancora scritto');
assert.match(security, /settings_biometric:\s*true/, 'Preferenza biometrica canonica mancante');
assert.doesNotMatch(inactivity, /disableVaultAutoUnlock|signOut/, 'L\'inattività non deve revocare la biometria o cambiare la sessione Auth');
assert.match(inactivity, /setTimeout\(lockVaultForInactivity, lockTimerMs\)/, 'Il timeout selezionato non governa il blocco Vault');
assert.match(security, /settings_biometric: false/, 'La rimozione biometrica non viene sincronizzata');
assert.doesNotMatch(security, /LEGACY_STORAGE_KEY|atob\(storedSecret\)|getItem\(['"]codex_vault_secret['"]\)/, 'Il vecchio segreto locale può ancora essere letto o decodificato');
assert.match(security, /removeItem\(['"]codex_vault_secret['"]\)/, 'Il vecchio segreto locale non viene eliminato in modo fail-closed');
assert.match(security, /scopedValue[\s\S]+!scopedValue\.startsWith\(['"]\{['"]\)[\s\S]+removeItem\(scopedKey\)/, 'Un contenitore UID nel vecchio formato non viene eliminato');
assert.match(webauthn, /capabilities\?\.\['extension:prf'\] === true/, 'La compatibilità biometrica deve verificare PRF in modo fail-closed');
assert.match(webauthn, /credentialRpId && credentialRpId !== rpId/, 'Lo sblocco WebAuthn non verifica il RP ID registrato');
assert.match(security, /rpId: setup\.rpId/, 'Il contenitore biometrico non conserva il RP ID');
assert.match(settingsHtml, /non la Master Password della Vault/, 'Il cambio password non distingue login e Vault');
assert.match(settingsHtml, /app Authenticator \(TOTP\)/, 'Lo stato reale della 2FA non è visibile');
assert.match(password, /Master Password della Vault non è cambiata/, 'Conferma cambio password ambigua');
assert.match(firebaseConfig, /persistentLocalCache/, 'Cache Firestore persistente mancante');
assert.match(profileLinks, /buildProfileAccountLinkDraft\(contact, contactType\)[\s\S]+profileAccountUrl\(id, companyId, \{ edit: true, contactId: contact.id \}\)/,
    'Il contatto non dispone del passaggio esplicito al form Account');
assert.match(privateAccountSave, /isProfileEmailPasswordTransferred\(legacyPassword, credentialValues.password\)[\s\S]+linkProfileEmailToAccount\(email, targetId, \{ passwordTransferred \}\)/,
    'La rimozione della password legacy deve dipendere dalla verifica del trasferimento nella transazione Account');
assert.doesNotMatch(profileModel.match(/buildProfileAccountLinkDraft[\s\S]+?\n\}/)?.[0] || '', /password/,
    'Il draft Profilo/Account non deve trasferire la password legacy in sessionStorage');
assert.match(firebaseConfig, /firebaseapp\.com[\s\S]*?navigateDocument[\s\S]*?CANONICAL_HOST/, 'Il dominio Firebase alternativo non viene ricondotto all origin canonico');
assert.match(serviceWorker, /cache\.put\(request, response\.clone\(\)\)/, 'Le pagine visitate non vengono conservate per navigazione offline');

assert.doesNotMatch(firestoreRules, /visibility[^\n]+==\s*['"]shared['"]/, 'La visibilità shared concede ancora accesso generico');
assert.doesNotMatch(
    firestoreRules,
    /allow\s+[^;]*\b(?:write|create|update|delete)\b[^;]*:\s*if[^;]*(?:isAcceptedGuest|isGuestReadableAccount)\s*\(/s,
    'Un ospite può ancora modificare account altrui'
);
assert.match(firestoreRules, /function isBoundGuest\(data\)/, 'La lettura condivisa non usa il vincolo UID/e-mail verificata');
assert.match(firestoreRules, /request\.auth\.uid in data\.get\('sharedWithUids', \[\]\)/, 'La lettura condivisa non richiede un UID accettato');
assert.match(firestoreRules, /sharedWithEmailByUid/, 'La lettura condivisa non lega l’UID all’e-mail verificata');
assert.match(firestoreRules, /data\.get\('sharedWithEmailByUid', \{\}\)\.get\(request\.auth\.uid, ''\)\.lower\(\) == myEmail\(\)/,
    'La lettura condivisa non confronta l’e-mail verificata corrente con quella accettata');
assert.match(firestoreRules, /resource\.data\.get\('recipientEmail', ''\)\.lower\(\) == myEmail\(\)/,
    'Le scadenze ricevute non sono vincolate all’e-mail verificata del destinatario');
assert.doesNotMatch(firestoreRules, /request\.query\.filters\.size/, 'Gli inviti accettano ancora una query con filtro arbitrario');
// M7-AUDIT-5R: l'aggiornamento dell'invito è ora separato dalla cancellazione ed
// è ristretto al proprietario **con i campi vincolati** (allowlist verificata in
// M7-AUDIT-5P-R1); il destinatario non può né modificare né cancellare. Il
// controllo resta intenzionalmente più forte di prima.
assert.match(firestoreRules, /allow update: if isInviteOwner\(\) &&/, 'Il destinatario può modificare direttamente un invito');
assert.match(
    firestoreRules,
    /allow delete: if isInviteOwner\(\) && isGlobalPurgeUnlocked\(resource\.data\.get\('ownerId', ''\)\);/,
    'La cancellazione invito non è limitata al proprietario o non partecipa al blocco globale'
);
assert.match(cloudFunctions, /exports\.respondToInvitation = onCall/, 'La risposta sicura agli inviti non è gestita dal server');
assert.match(cloudFunctions, /invite\.recipientEmail[\s\S]*!== email/, 'La funzione non verifica l’identità del destinatario');
assert.match(cloudFunctions, /sharedWithUids/, 'La funzione non registra gli UID autorizzati alla lettura');
assert.ok(manifest.icons.some(icon => icon.src.endsWith('app-icon-192.png') && icon.sizes === '192x192' && icon.type === 'image/png'), 'Manifest privo dell\'icona PNG 192x192');
assert.ok(manifest.icons.some(icon => icon.src.endsWith('app-icon-512.png') && icon.sizes === '512x512' && icon.type === 'image/png'), 'Manifest privo dell\'icona PNG 512x512');
assert.ok(manifest.icons.some(icon => icon.src.endsWith('app-icon-maskable-512.png') && icon.purpose === 'maskable'), 'Manifest privo della variante maskable');
assert.match(homeHtml, /apple-touch-icon-180\.png/, 'La home non usa l\'icona Apple dedicata');
assert.match(offlineAssets, /app-icon-maskable-512\.png/, 'La variante maskable non è disponibile nella shell offline');

const publicHtmlNames = (await readdir(new URL('../Frontend/public/', import.meta.url))).filter(name => name.endsWith('.html'));
const publicHtmlFiles = await Promise.all(publicHtmlNames.map(name => read(`Frontend/public/${name}`)));
assert.ok(publicHtmlFiles.every(html => /name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"/.test(html)), 'Le pagine non condividono la viewport responsive canonica');
assert.ok(publicHtmlFiles.every(html => !/user-scalable=no|maximum-scale=1/.test(html)), 'Una pagina impedisce ancora lo zoom');
assert.ok(publicHtmlFiles.every(html => /name="mobile-web-app-capable"/.test(html) && /name="apple-mobile-web-app-capable"/.test(html)), 'Metadati PWA non uniformi tra le pagine');
assert.equal(manifest.orientation, 'any', 'La PWA forza ancora un orientamento specifico');
const cssNames = (await readdir(new URL('../Frontend/public/assets/css/', import.meta.url))).filter(name => name.endsWith('.css'));
const cssFiles = await Promise.all(cssNames.map(name => read(`Frontend/public/assets/css/${name}`)));
assert.ok(cssFiles.every(css => !/@media \((?:max-width:\s*(?:480|640)|min-width:\s*(?:481|640))px\)/.test(css)), 'Breakpoint responsive legacy ancora presente');
assert.match(await read('Frontend/public/assets/css/core_fascie.css'), /\.btn-icon-header\s*\{[\s\S]*?width:\s*44px;[\s\S]*?height:\s*44px;/, 'Controlli header sotto la dimensione tattile minima');
const coreCss = await read('Frontend/public/assets/css/core.css');
const pagesCss = await read('Frontend/public/assets/css/core_pagine.css');
const settingsCss = await read('Frontend/public/assets/css/impostazioni.css');
assert.match(coreCss, /\.base-container\s*\{[\s\S]*?max-width:\s*75rem;/, 'Il desktop resta limitato alla vecchia larghezza mobile-first');
assert.match(pagesCss, /@media \(min-width:\s*1025px\)[\s\S]*?\.home-page \.matrix-grid[\s\S]*?"scadenze urgenze"/, 'La Home desktop non usa una matrice bilanciata');
assert.match(settingsCss, /\.settings-container\s*\{[\s\S]*?max-width:\s*760px;/, 'Le impostazioni restano eccessivamente strette su desktop');
assert.match(await read('Frontend/public/assets/css/account_privati.css'), /@media \(min-width:\s*1025px\)[\s\S]*?grid-template-columns:\s*repeat\(2, minmax\(0, 1fr\)\)/, 'La lista account privati non sfrutta il desktop');
assert.doesNotMatch(await read('Frontend/public/assets/js/ui-core-v129.js'), /autocomplete:\s*['"]current-password['"]/, 'Il popup Vault viene ancora associato alla password di login');
assert.match(await read('Frontend/public/assets/js/ui-core-v129.js'), /options\.vaultSecret[\s\S]*?data-form-type[\s\S]*?data-1p-ignore/, 'La Master Password non è esclusa dai password manager');
assert.match(security, /vaultSecret:\s*true/, 'Lo sblocco Vault non identifica il campo come segreto locale');
const mobileShellCss = await read('Frontend/public/assets/css/core_fascie.css');
assert.match(mobileShellCss, /@media \(max-width:\s*600px\)[\s\S]*?\.base-header,[\s\S]*?position:\s*fixed;[\s\S]*?isolation:\s*isolate;/, 'Le fasce mobili non restano isolate sopra lo scorrimento del contenuto');
assert.match(coreCss, /@media \(max-width:\s*600px\)[\s\S]*?html,[\s\S]*?body[\s\S]*?overflow:\s*hidden;[\s\S]*?\.base-bg[\s\S]*?height:\s*100dvh;[\s\S]*?\.base-main[\s\S]*?min-height:\s*0;[\s\S]*?overflow-y:\s*auto;/, 'La shell mobile non mantiene lo scorrimento nella sola area centrale');
assert.match(mobileShellCss, /@media \(max-width:\s*600px\)[\s\S]*?\.base-main[\s\S]*?mask-image:\s*linear-gradient\(to bottom,[\s\S]*?transparent 100%\);[\s\S]*?\.base-header::before,[\s\S]*?backdrop-filter:\s*blur\(12px\) saturate\(108%\);/, 'La nebbia mobile non combina maschera del contenuto e velo sfocato');
assert.match(auth, /async function resetPassword\(email\)[\s\S]*?await sendPasswordResetEmail\(auth, email\);[\s\S]*?return true;/, 'Il reset password non propaga correttamente gli errori Firebase');
assert.doesNotMatch(auth, /async function resetPassword\(email\)\s*\{\s*try\s*\{/, 'Il reset password intercetta ancora gli errori prima della UI');
assert.match(password, /verifyPasswordResetCode[\s\S]*?codex_password_reset_policy_v1/, 'Il reset completato non prepara la sincronizzazione della policy');
assert.match(auth, /consumePasswordResetPolicyMarker\(updatedUser\)/, 'Il login non completa la policy dopo un reset password');
assert.match(resetPasswordModule, /auth\/network-request-failed[\s\S]*?Connessione assente/, 'Il recupero password non distingue un errore di rete reale');
assert.match(settings, /auth\/user-token-expired[\s\S]*?requireSecurityReauthentication/, 'La disattivazione 2FA non gestisce il token scaduto');
assert.match(auth, /reauthFlow === 'security-settings'[\s\S]*?impostazioni\.html/, 'La riautenticazione 2FA non torna alle Impostazioni');
assert.match(pushManager, /const PUSH_SW_PATH = '\/firebase-messaging-sw\.js';/, 'Il worker Push dedicato non ha un percorso vincolato');
assert.match(pushManager, /const PUSH_SW_SCOPE = '\/firebase-cloud-messaging-push-scope';/, 'Il worker Push dedicato non ha uno scope vincolato');
assert.match(pushManager, /navigator\.serviceWorker\.register\(PUSH_SW_PATH,\s*\{[\s\S]*?scope:\s*pushWorkerScope\(generation\)/, 'La registrazione non usa il worker Push dedicato con lo scope isolato');
assert.match(pushManager, /if \(forceReset\) \{[\s\S]*?resetLocalPushSubscription\(messaging, registration\)[\s\S]*?rotatePushWorkerRegistration\(\)/, 'Il recupero di un token Push invalidato non ruota la registrazione dedicata');
assert.match(pushWorker, /onBackgroundMessage[\s\S]*?external_deadline/, 'Il worker dedicato non gestisce le notifiche di scadenza ricevute');
assert.doesNotMatch(pushManager, /throw new Error\([^\n]*technicalPushError|\$\{details\}/, 'La UI Push può ancora esporre dettagli tecnici grezzi');
assert.match(cloudFunctions, /deadlineShares[\s\S]*?recipientUids/, 'La revoca delle scadenze ricevute non conserva gli UID risolti');

assert.match(cloudFunctions, /exports\.createMfaRecoveryCodes = onCall/, 'Generazione server dei codici recupero 2FA mancante');
assert.match(cloudFunctions, /exports\.recoverMfaWithCode = onCall/, 'Recupero 2FA server mancante');
const recoverMfaStart = cloudFunctions.indexOf('exports.recoverMfaWithCode = onCall(');
const recoverMfaEnd = cloudFunctions.indexOf('exports.revokeAllSessions = onCall(', recoverMfaStart);
assert.ok(recoverMfaStart >= 0 && recoverMfaEnd > recoverMfaStart, 'Il perimetro del recupero MFA non è verificabile');
const recoverMfaSource = cloudFunctions.slice(recoverMfaStart, recoverMfaEnd);
assert.match(recoverMfaSource, /mfaRecoveryAttempts[\s\S]*?nextRecoveryAttemptState/, 'Il recupero MFA non applica un limite server');
assert.match(recoverMfaSource, /failed-precondition", recoveryUnavailableMessage/, 'Il recupero MFA non usa la risposta uniforme');
assert.match(recoverMfaSource, /Recupero non disponibile\. Se i dati sono corretti contatta l’assistenza\. Nessun codice è stato consumato\./, 'Messaggio recupero MFA non uniforme');
assert.doesNotMatch(recoverMfaSource, /permission-denied|firstFactorAccepted|getUser\(|enrolledFactors/, 'Il recupero MFA distingue ancora esiti del primo fattore');
assert.ok(recoverMfaSource.indexOf('invalid-argument') < recoverMfaSource.indexOf('mfaRecoveryAttempts'), 'La validazione deve precedere il limite');
assert.doesNotMatch(recoverMfaSource, /password|fetch\(|identitytoolkit|FIREBASE_WEB_API_KEY|admin\.auth\(/i, 'Il recupero MFA non deve leggere credenziali o invocare Auth');
assert.doesNotMatch(recoverMfaSource, /collection\(["']mfaRecovery["']\)/, 'Il recupero MFA accede ancora ai codici dopo la verifica del fattore');
assert.doesNotMatch(recoverMfaSource, /updateUser\(/, 'Il recupero MFA modifica ancora automaticamente i fattori Firebase');
assert.doesNotMatch(recoverMfaSource, /revokeRefreshTokens\(/, 'Il recupero MFA revoca ancora automaticamente le sessioni');
assert.match(firestoreRules, /match \/mfaRecovery\/\{userId\}[\s\S]*?allow read, write: if false;/, 'I codici recupero sono accessibili direttamente dal client');
assert.match(firestoreRules, /match \/mfaRecoveryAttempts\/\{attemptId\}[\s\S]*?allow read, write: if false;/, 'I contatori recupero sono accessibili direttamente dal client');
assert.equal(firebaseJson.storage?.rules, 'storage.rules', 'Le regole Storage non sono collegate a firebase.json');
assert.match(storageRules, /function isGlobalPurgeUnlocked\(userId\)[\s\S]*?archivePurgeLocks[\s\S]*?status[\s\S]*?released/, 'Storage non applica il lock globale M7 in modalita fail-closed');
assert.match(storageRules, /match \/users\/\{userId\}\/\{namespace\}\/\{allPaths=\*\*\} \{[\s\S]*?allow read: if isOwner\(userId\) && namespace != 'restoreObjects' && namespace != 'profile-documents';[\s\S]*?allow delete: if isOwner\(userId\) && isGlobalPurgeUnlocked\(userId\)[\s\S]*?allow create, update: if isOwner\(userId\) && isGlobalPurgeUnlocked\(userId\)[\s\S]*?isAllowedUpload\(\);[\s\S]*?\}/, 'Storage deve confinare gli oggetti nello spazio UID, preservare i namespace server-only e bloccare le mutazioni durante il purge');
assert.match(storageRules, /match \/users\/\{userId\}\/restoreObjects\/\{objectId\} \{\s*allow read: if isOwner\(userId\);\s*allow write: if false;\s*\}/, 'Gli oggetti di ripristino devono restare non modificabili dal client');
assert.match(storageRules, /request\.auth\.uid == userId/, 'Storage non verifica la proprietà tramite UID');
assert.match(storageRules, /request\.resource\.size <= 32 \* 1024 \* 1024/, 'Storage non impone il limite di 32 MB');
assert.match(storageRules, /request\.resource\.contentType\.matches/, 'Storage non applica una allowlist dei MIME type');
assert.match(attachmentSecurity, /MAX_ATTACHMENT_BYTES = 32 \* 1024 \* 1024/, 'Il client non applica lo stesso limite Storage');
assert.match(attachmentSecurity, /\['https:', 'http:'\]/, 'Gli URL esterni non usano una allowlist di protocolli');
assert.match(attachmentSecurity, /noopener,noreferrer/, 'Le nuove schede possono controllare la pagina di origine');
assert.match(attachmentSecurity, /export async function encryptAttachmentFile/, 'Gli allegati nuovi non dispongono di cifratura client');
assert.match(attachmentSecurity, /additionalData: ATTACHMENT_AAD/, 'La cifratura allegati non autentica il contesto del formato');
assert.match(attachmentSecurity, /crypto\.getRandomValues\(new Uint8Array\(32\)\)/, 'La chiave casuale per-file degli allegati non è presente');
assert.match(attachmentSecurity, /HKDF[\s\S]*?SHA-256/, 'La chiave per-file non è protetta con derivazione HKDF');
assert.match(companyEmbeddedAttachments, /if \(!attachment\.storagePath\) throw new Error/, 'Gli allegati azienda cifrati non verificano il percorso Storage');
const accountTransferClient = await read('Frontend/public/assets/js/modules/shared/account-attachment-transfer.js');
const accountTransferServer = await read('functions/account-attachment-transfer.js');
assert.match(companyEmbeddedAttachments, /await readEmbedded\(uid,'aziende',companyId,attachment\)/);
assert.doesNotMatch(companyEmbeddedAttachments, /\bgetBytes\(/);
assert.match(accountTransferClient, /function readEmbedded[\s\S]*return transfer\(uid,null,recordId,'embedded'/);
assert.match(accountTransferClient, /part\.total>33554448\)throw Error\('size'\);\s*if\(!offset\)\{bytes=new Uint8Array\(part.total\)/, 'Il client deve limitare i byte prima di allocare il buffer');
assert.match(accountTransferServer, /requireValid\(total<=33554448&&offset<total[\s\S]*?obj\.download\(\{start:offset,end,/, 'Il server deve limitare il file cifrato a 32 MiB più il tag GCM prima della lettura');
assert.match(storageRules, /application\/octet-stream/, 'Storage non accetta il formato cifrato degli allegati');
assert.doesNotMatch(qrCodeUtils, /\.innerHTML\s*=/, 'Il fallback QR usa ancora HTML dinamico');
assert.doesNotMatch(privateAccountSave, /Final Transaction Payload[^\n]*finalData/, 'Il salvataggio privato registra il payload del Vault');
assert.doesNotMatch(companyAccountSave, /Final Transaction Payload[^\n]*finalData/, 'Il form aziendale registra il payload del Vault');
assert.match(cardSecret, /await ensureVaultKeyMaterial\(\)[\s\S]*await decrypt\(value, vaultKeyMaterial\)/, 'Le password nelle card non vengono risolte in modo lazy tramite il Vault');
assert.ok([privateAccountList, companyAccountList].every(source => /createAccountListView\(\{/.test(source)), 'Le liste Account non usano la vista sicura condivisa');
assert.match(accountListView, /createCardSecretResolver\(copyValue, encrypted && isPassword\)/, 'La vista Account non usa il risolutore lazy delle password');
assert.doesNotMatch(privateArea, /data\.password\s*=\s*data\.password\s*\?\s*await decrypt/,
    'La dashboard privata decifra ancora preventivamente le password più usate');
assert.match(privateArea, /createCardSecretResolver\(copyValue, encrypted && isPassword\)/,
    'La dashboard privata non risolve le password soltanto su richiesta');
assert.match(profileDashboard, /activateProfileTab\('personal'\)[\s\S]*?editPersonalData/,
    'Modifica anagrafica dalla Panoramica richiede ancora un secondo passaggio');
assert.doesNotMatch(profileActions, /cf:\s*await encrypt\(normalizedCf, vaultKeyMaterial\)/,
    'Il codice fiscale viene ancora duplicato nel documento principale utente');
assert.match(profileDashboard, /editFiscalDocument/,
    'La Panoramica non apre direttamente il documento Codice Fiscale');
assert.equal(functionsPackage.dependencies?.['firebase-admin'], '14.5.0', 'Firebase Admin non è aggiornato alla baseline P4');
assert.equal(functionsPackage.dependencies?.nodemailer, '10.3.1', 'Nodemailer non è aggiornato alla baseline P4');
assert.match(storageRules, /match \/\{allPaths=\*\*\}[\s\S]*?allow read, write: if false;/, 'Storage non usa una chiusura predefinita');
assert.match(deployWorkflow, /npm ci[\s\S]*?npm test[\s\S]*?firebase\.js deploy/, 'Il deploy non è preceduto dai test del repository');
assert.match(deployWorkflow, /Classify validation scope[\s\S]*?run_full_suite=true[\s\S]*?GITHUB_EVENT_NAME[^\n]*pull_request[\s\S]*?git diff --name-only[\s\S]*?\(\^docs\/[\s\S]*?\\\.md\$[\s\S]*?run_full_suite=false/,
    'Le pull request esclusivamente documentali non sono classificate in modo conservativo');
assert.match(deployWorkflow, /Setup Node\.js[\s\S]*?if: steps\.scope\.outputs\.run_full_suite == 'true'[\s\S]*?Run security and offline checks[\s\S]*?if: steps\.scope\.outputs\.run_full_suite == 'true'[\s\S]*?npm test/,
    'La suite completa non è vincolata alla classificazione del perimetro');
assert.match(deployWorkflow, /  validate:[\s\S]*?Run security and offline checks[\s\S]*?Run global revocation collaudo with real Functions emulator\n        if: steps\.scope\.outputs\.run_full_suite == 'true'\n        timeout-minutes: \d+\n        run: npm run test:revocation-functions-emulators\n[\s\S]*?\n  deploy:/,
    'Il collaudo della revoca globale con le Functions reali non gira nel job validate obbligatorio');
assert.match(deployWorkflow, /Confirm documentation-only pull request[\s\S]*?if: steps\.scope\.outputs\.run_full_suite == 'false'/,
    'Il percorso documentale non mantiene un esito validate esplicito');
assert.match(deployWorkflow, /if: github\.event_name == 'workflow_dispatch' && github\.ref == 'refs\/heads\/master'/,
    'Il deploy manuale può partire da un riferimento diverso da master');
assert.match(deployWorkflow, /Verify manual release source[\s\S]*?git ls-remote origin refs\/heads\/master[\s\S]*?GITHUB_SHA[\s\S]*?remote_master/,
    'La validazione manuale non confronta la candidata con il master remoto');
assert.match(deployWorkflow, /Recheck master and deploy Hosting only[\s\S]*?remote_master[\s\S]*?GITHUB_SHA[\s\S]*?firebase\.js deploy/,
    'Il deploy non ricontrolla master immediatamente prima della pubblicazione');
assert.doesNotMatch(deployWorkflow, /assistant-local-ai|local-ai-packages|AI 2 packages/,
    'Il deploy Hosting contiene ancora passaggi dei pacchetti AI rimossi');
assert.match(deployWorkflow, /Recheck master and deploy Hosting only[\s\S]*?firebase\.js deploy[\s\S]*?Verify deployed manifest and critical assets[\s\S]*?Record deployed commit[\s\S]*?GITHUB_SHA[\s\S]*?GITHUB_STEP_SUMMARY/,
    'Il workflow non verifica e registra lo SHA distribuito dopo il deploy');
assert.equal(JSON.parse(packageJson).devDependencies?.['firebase-tools'], '15.39.0', 'La Firebase CLI non è fissata a una versione');
assert.doesNotMatch(loginHtml, /id="recovery-code"|id="recovery-form-group"/, 'Il recupero manuale non deve raccogliere codici');
assert.match(loginHtml, /<button type="button" id="btn-use-recovery-code"/, 'Assistenza 2FA assente');
assert.match(login, /showAlertModal\(t\('auth_use_recovery'\), t\('auth_recovery_help'\)/, 'Istruzioni assistenza mancanti');
assert.doesNotMatch(login, /recoverTotpAccess|recoverMfaWithCode|usingRecoveryCode/, 'Il login non deve inviare credenziali per il recupero manuale');
assert.doesNotMatch(settings, /createRecoveryCodes|generateAndShowRecoveryCodes/, 'Impostazioni non deve generare codici di recupero');
assert.match(settingsHtml, /id="btn-regenerate-recovery-codes" disabled/, 'La generazione dei codici deve restare disattivata');
assert.match(settingsHtml, /aria-describedby="recovery-codes-unavailable-help"/, 'Il messaggio di assistenza deve essere collegato al comando disattivato');
assert.match(settingsHtml, /id="btn-revoke-all-sessions"/, 'Comando disconnessione postazioni assente');
assert.match(settings, /await revokeAllSessions\(\)[\s\S]*?await signOut\(auth\)/, 'La revoca postazioni non termina la sessione corrente');
assert.match(cryptoUtils, /const KEK_ITERATIONS = 600000/, 'Derivazione KEK insufficiente o non centralizzata');
assert.match(cryptoUtils, /VERIFIER_ITERATIONS = 600000/, 'Il verifier v2 non usa il costo KDF rinforzato');
assert.match(cryptoUtils, /export async function createVaultVerifier/, 'Creazione verifier v2 mancante');
assert.match(cryptoUtils, /iterations < VERIFIER_ITERATIONS/, 'Il verifier accetta ancora un downgrade del costo KDF');
assert.match(security, /verifier\.version === 1[\s\S]*?migrateVerifierV1\(masterPassword, uid, verifier\)/, 'Il verifier legacy non viene migrato automaticamente');
assert.match(security, /runTransaction[\s\S]*?remote\?\.version === 1[\s\S]*?remote\.ciphertext === legacyVerifier\.ciphertext/, 'La migrazione verifier può sovrascrivere uno stato remoto più recente');
assert.match(cryptoUtils, /export async function wrapVaultKey/, 'Envelope della Vault Key mancante');
assert.match(cryptoUtils, /export async function unwrapVaultKey/, 'Apertura envelope della Vault Key mancante');
assert.match(cryptoUtils, /createVaultKeyring[\s\S]*?legacyKey[\s\S]*?encryptionKeyCandidates/, 'La migrazione Vault non conserva un fallback leggibile per i record legacy');
assert.match(security, /generateVaultKey\(\)[\s\S]*?wrapVaultKey/, 'I nuovi Vault non ricevono una chiave casuale separata');
assert.match(security, /export async function changeMasterPassword/, 'Cambio Master Password non implementato');
assert.match(settingsHtml, /id="btn-change-master-password"/, 'Cambio Master Password non esposto in Impostazioni');
assert.match(coreUi, /passwordType[\s\S]*?bindPasswordChecklist/, 'Il cambio Master Password non mostra i requisiti dinamici');

console.log('Audit statico sicurezza e offline completato: tutte le asserzioni eseguite sono superate. Non equivale al collaudo completo dell’app.');
