import {mkdirSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {resolve} from 'node:path';

const projectRoot = resolve(import.meta.dirname, '..');
const configRoot = resolve(projectRoot, '.codex-tmp', 'firebase-config');
const firebaseCli = resolve(projectRoot, 'node_modules', 'firebase-tools', 'lib', 'bin', 'firebase.js');
const testFiles = [
  resolve(projectRoot, 'tests', 'vault-frame-policy.rules.test.mjs'),
  resolve(projectRoot, 'tests', 'notification-rules.rules.test.mjs'),
  resolve(projectRoot, 'tests', 'firestore.profile-widgets.rules.test.mjs'),
  resolve(projectRoot, 'tests', 'widget-profile.rules.test.mjs'),
  resolve(projectRoot, 'tests', 'sharing-prototype.rules.test.mjs'),
  resolve(projectRoot, 'tests', 'offline-sync.rules.test.mjs'),
  resolve(projectRoot, 'tests', 'history-recovery.rules.test.mjs'),
  resolve(projectRoot, 'tests', 'audit-events.rules.test.mjs'),
  resolve(projectRoot, 'tests', 'sharing-revocation.rules.test.mjs'),
  resolve(projectRoot, 'tests', 'archive-guest-suspension.rules.test.mjs'),
  resolve(projectRoot, 'tests', 'invite-audit-ref.rules.test.mjs'),
  resolve(projectRoot, 'tests', 'invite-namespace.rules.test.mjs'),
  resolve(projectRoot, 'tests', 'archive-purge-global-lock.rules.test.mjs'),
  resolve(projectRoot, 'tests', 'session-revocation.rules.test.mjs')
];
mkdirSync(configRoot, {recursive: true});

const result = spawnSync(process.execPath, [
  firebaseCli, 'emulators:exec', '--project', 'demo-codici-password-rules-test', '--only', 'firestore',
  `${JSON.stringify(process.execPath)} --test ${testFiles.map(file => JSON.stringify(file)).join(' ')}`,
], {
  cwd: projectRoot,
  env: {...process.env, XDG_CONFIG_HOME: configRoot},
  stdio: 'inherit',
  shell: false,
});
if (result.error) throw result.error;
process.exit(result.status ?? 1);
