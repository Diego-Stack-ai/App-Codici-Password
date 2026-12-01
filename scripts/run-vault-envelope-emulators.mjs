import {mkdirSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {resolve} from 'node:path';

// PR-A1 (issue #373): busta della Vault e recupero del titolare (D5) su Firestore emulato.
const root = resolve(import.meta.dirname, '..');
const configRoot = resolve(root, '.codex-tmp', 'firebase-config');
mkdirSync(configRoot, {recursive: true});
const result = spawnSync(process.execPath, [
    resolve(root, 'node_modules/firebase-tools/lib/bin/firebase.js'),
    'emulators:exec', '--project', 'demo-vault-envelope', '--only', 'firestore',
    'node --test functions/test/vault-envelope.emulator.test.js'
], {cwd: root, env: {...process.env, XDG_CONFIG_HOME: configRoot}, stdio: 'inherit', shell: false});
if (result.error) throw result.error;
process.exit(result.status ?? 1);
