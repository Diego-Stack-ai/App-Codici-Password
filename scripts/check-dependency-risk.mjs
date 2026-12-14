import {spawnSync} from 'node:child_process';
import {appendFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

export function assess({status,stdout}) {
  const report = JSON.parse(stdout);
  const counts = report?.metadata?.vulnerabilities;
  const levels = ['info','low','moderate','high','critical'];
  if (report.auditReportVersion !== 2 || report.error || !counts ||
      !Number.isInteger(report.metadata.dependencies?.total) || report.metadata.dependencies.total < 1 ||
      !report.vulnerabilities || typeof report.vulnerabilities !== 'object' || Array.isArray(report.vulnerabilities) ||
      !levels.every(k => Number.isSafeInteger(counts[k]) && counts[k] >= 0 &&
        Object.values(report.vulnerabilities).filter(v => v.severity === k).length === counts[k]) ||
      Object.keys(report.vulnerabilities).length !== counts.total ||
      levels.reduce((n,k) => n + counts[k],0) !== counts.total ||
      status !== (counts.critical + counts.high > 0 ? 1 : 0)) throw Error('Audit incompleto');
  return counts;
}

export function check(run = spawnSync) {
  const lines = ['## Verifica dipendenze npm incluse quelle di sviluppo', '',
    '| Ambito | Critiche | Alte | Moderate | Basse | Info | Esito |',
    '|---|---:|---:|---:|---:|---:|---|'];
  let failed = false;
  for (const cwd of ['.', 'functions']) {
    try {
      const counts = assess(run('npm', ['audit','--package-lock-only','--include=dev','--include=optional',
        '--include=peer','--ignore-scripts','--audit-level=high','--json','--registry=https://registry.npmjs.org'],
        {cwd,encoding:'utf8',timeout:120000,maxBuffer:16000000}));
      const stop = counts.high + counts.critical > 0;
      failed ||= stop;
      lines.push('| '+[cwd,counts.critical,counts.high,counts.moderate,counts.low,counts.info,stop?'BLOCCATO':'OK'].join(' | ')+' |');
    } catch {
      failed = true;
      lines.push('| '+cwd+' | — | — | — | — | — | BLOCCATO, verifica incompleta |');
    }
  }
  return {failed,summary:lines.join('\n')+'\n'};
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const {failed,summary} = check();
  console.log(summary);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY,summary);
  if (failed) process.exitCode = 1;
}
