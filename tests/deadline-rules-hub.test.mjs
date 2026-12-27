import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import test from 'node:test';

const publicRoot = new URL('../Frontend/public/', import.meta.url);
const read = path => fs.readFile(new URL(path, publicRoot), 'utf8');
const preferenceSource=await read('assets/js/modules/scadenze/deadline-rules-preference.js');
const {readDeadlineRulesDomain,rememberDeadlineRulesDomain}=await import('data:text/javascript;base64,'+Buffer.from(preferenceSource).toString('base64'));

test('the deadline hub exposes eight accessible domains and removes the generic tab and legacy cards', async () => {
  const html = await read('regole_scadenze.html');
  const tabs = [...html.matchAll(/data-deadline-domain="([^"]+)"/g)].map(match => match[1]);
  const panels = [...html.matchAll(/data-deadline-panel="([^"]+)"/g)].map(match => match[1]);

  assert.deepEqual(tabs, ['personal', 'vehicles', 'home', 'health', 'sport', 'contracts', 'user-company', 'company']);
  assert.deepEqual(panels, tabs);
  assert.match(html, /role="tablist"/);
  assert.doesNotMatch(html, /href="configurazione_automezzi\.html"/);
  assert.doesNotMatch(html, /href="configurazione_documenti\.html"/);
  assert.doesNotMatch(html, /href="configurazione_generali\.html"/);
  assert.match(html, /href="gestione_destinatari\.html"/);
  assert.doesNotMatch(html, /deadline-legacy-divider/);
  assert.match(html, /id="personal-documents-summary"/);
  for (const domain of ['vehicles', 'home', 'health', 'sport', 'contracts', 'user-company', 'company']) {
    assert.match(html, new RegExp(`data-deadline-domain-summary="${domain}"`));
    assert.match(html, new RegExp(`class="deadline-domain-panel deadline-operational-panel"[^>]+data-deadline-panel="${domain}"`));
  }
  assert.doesNotMatch(html, /deadline-panel-generic|deadline_domain_generic|deadline-information-panel|deadline-future-badge/);
  assert.doesNotMatch(html, /Documenti personali collegati|Apri Documenti nel Profilo/);
});

test('the deadline hub loads profile documents and keeps keyboard navigation accessible', async () => {
  const [source, main] = await Promise.all([
    read('assets/js/modules/scadenze/deadline-rules-hub.js'),
    read('assets/js/main-v129.js')
  ]);
  assert.match(source, /ArrowLeft/);
  assert.match(source, /ArrowRight/);
  assert.match(source, /aria-selected/);
  assert.match(source, /getUserProfile/);
  assert.match(source, /listDeadlines/);
  assert.match(source, /resolveProfileDocumentDeadlineState/);
  assert.match(source, /isDefinitiveProfileDocumentDeadlineReference/);
  assert.match(source, /deadline\.linkKind !== 'profile-document-deadline-v1'/);
  assert.match(source, /sourceDocumentId === documentItem\.id/);
  assert.match(source, /profile_deadline_card_configure/);
  assert.match(source, /profile_deadline_card_open/);
  assert.match(source, /auth\.currentUser\?\.uid === uid/);
  assert.match(source, /normalizeProfileDateInputValue/);
  const rules = main.search(/path\.includes\((['"])regole_scadenze\1\)/);
  const generic = main.search(/path\.includes\((['"])scadenze\1\)/);
  assert.ok(
    rules >= 0 && generic >= 0 && rules < generic,
    'the specialized deadline-rules route must be resolved before the generic deadlines route'
  );
  assert.doesNotMatch(source, /profile_deadline_card_open_previous|pilotDeadlineReference\?\.deadlineId/);
  assert.match(source, /settings', sourceId\), \{deadlineTypes: nextRules\}/);
  assert.match(source, /deadline_domain_rule_linked_blocked/);
  assert.match(source, /DEADLINE_EDITOR_RETURN_DRAFT_KEY/);
  assert.match(source, /prepareDeadlineEditorReturn/);
  assert.match(source, /requestedDomain/);
});

test('personal document summary has loading, empty, error and responsive card states', async () => {
  const [html, source, css] = await Promise.all([
    read('regole_scadenze.html'),
    read('assets/js/modules/scadenze/deadline-rules-hub.js'),
    read('assets/css/regole_scadenze.css')
  ]);
  assert.doesNotMatch(html, /deadline-hub-badge|RICONCILIATE/);
  assert.match(html, /<div class="deadline-domain-panel deadline-personal-panel"/);
  assert.match(html, /data-t="deadline_personal_title"/);
  assert.match(html, /data-t="deadline_personal_desc"/);
  assert.match(source, /deadline_personal_loading/);
  assert.match(source, /deadline_personal_empty/);
  assert.match(source, /deadline_personal_error/);
  assert.match(source, /deadline_personal_retry/);
  assert.match(source, /deadlineRecipientsFromRecord/);
  assert.match(source, /buildDeadlineDomainInventory/);
  assert.match(source, /deadline\.templateText \|\| deadline\.oggetto_email/);
  assert.match(source, /deadline\.attachments\.length/);
  assert.doesNotMatch(source, /blocks\.push\(renderResourceSection/);
  assert.doesNotMatch(source, /group\.deadlines\.map\(renderMappedDeadline\)/);
  assert.doesNotMatch(source, /deadline_domain_duplicate_warning/);
  assert.match(source, /getUserSetting\(user\.uid, 'deadlineConfig'\)/);
  assert.match(source, /getUserSetting\(user\.uid, 'deadlineConfigDocuments'\)/);
  assert.match(source, /getUserSetting\(user\.uid, 'generalConfig'\)/);
  assert.match(source, /deadline\.notes/);
  assert.match(source, /deadline\.templateText/);
  assert.match(source, /renderDocumentReference/);
  assert.doesNotMatch(source, /deadline_personal_number/);
  assert.match(source, /deadline_personal_message/);
  assert.match(source, /deadline_personal_can_manage/);
  assert.match(source, /deadline_personal_view_only/);
  assert.match(source, /createElement\('details'/);
  assert.match(source, /createElement\('summary'/);
  assert.match(source, /deadline-personal-card-chevron/);
  assert.match(css, /\.deadline-personal-grid/);
  assert.match(css, /\.deadline-personal-panel\s*\{[\s\S]*?border:\s*0;/);
  assert.match(css, /\.deadline-personal-card\[open\] \.deadline-personal-card-chevron/);
  assert.match(css, /\.deadline-domain-resource-card/);
  assert.match(css, /\.deadline-domain-schedule-warning/);
  assert.match(css, /\.deadline-domain-tab\s*\{[\s\S]*?background:\s*transparent;/);
  assert.match(css, /\.deadline-domain-tab\.is-active\s*\{[\s\S]*?background:\s*rgba?\(var\(--accent-rgb\)(?:\s*\/\s*|\s*,\s*)0\.14\);/);
  assert.match(css, /\.deadline-operational-panel\s*\{[\s\S]*?padding:\s*0;[\s\S]*?border:\s*0;[\s\S]*?background:\s*transparent;/);
  assert.match(css, /\.deadline-operational-panel \.deadline-domain-copy,[\s\S]*?\.deadline-personal-panel \.deadline-domain-copy\s*\{[\s\S]*?border:[\s\S]*?background:/);
  assert.match(css, /\.deadline-personal-summary\s*\{[\s\S]*?margin-top:\s*1\.1rem;/);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*\.deadline-personal-grid \{ grid-template-columns: 1fr; \}/);
});

test('vehicle rules expose scoped management, safe actions and official list filters', async () => {
  const [html, hub, list, editor, controller, editorCss, pages, translations, catalog] = await Promise.all([
    read('regole_scadenze.html'), read('assets/js/modules/scadenze/deadline-rules-hub.js'),
    read('assets/js/modules/scadenze/scadenze.js'),
    read('assets/js/modules/scadenze/configurazione_automezzi_v2.js'),
    read('assets/js/modules/scadenze/deadline-config-controller.js'),
    read('assets/css/configurazione_automezzi.css'),
    read('assets/js/pages-init.js'), read('assets/js/translations.js'),
    read('assets/js/translations/deadline-rules.js')
  ]);
  assert.match(html, /id="btn-add-vehicle-rule"/);
  for (const domain of ['vehicles', 'home', 'health', 'sport', 'contracts', 'user-company', 'company']) {
    assert.match(html, new RegExp(`data-deadline-add-rule="${domain}"`));
  }
  assert.match(hub, /scadenze\.html\?rule=/);
  assert.match(hub, /configurazione_automezzi\.html\?source=/);
  assert.match(hub, /configsBySource\[configuration\.sourceId\]/);
  assert.doesNotMatch(hub, /const vehicleRule =/);
  assert.match(hub, /linkedDeadlineIds\.length/);
  assert.match(list, /activeRuleFilter/);
  assert.match(list, /searchInput\.value = activeRuleFilter/);
  assert.match(list, /clearRuleFilterFromUrl/);
  assert.doesNotMatch(list, /renderRuleFilterChip|deadline-rule-filter/);
  assert.match(editor, /deadlineRuleVehicleCards/);
  assert.match(editor, /updateDeadlineRuleVehicleCards/);
  assert.match(editor, /usesVehicleCards/);
  assert.match(editor, /currentDomain === 'vehicles'/);
  assert.match(editor, /classifyDeadlineDomain\(\{\.\.\.currentRule\(\), sourceId: currentSourceId\}\) === 'vehicles'/);
  assert.match(editor, /currentDomain === 'user-company' && isVehicleComodatoDeadlineType\(currentRule\(\)\?\.name\)/);
  assert.match(editor, /withDeadlineVehicleReferences/);
  assert.match(editor, /getUserSetting\(user\.uid, 'deadlineConfig'\)/);
  assert.match(editor, /dataName: 'vehicleModel'|dataName/);
  assert.match(editor, /compileDeadlineMessage/);
  assert.match(editor, /objectText: currentRule\(\)\?\.name/);
  assert.doesNotMatch(editor, /\[data-object-name\]|\[data-object-text\]/);
  assert.match(editor, /dataName: 'rulePeriod'|rulePeriod/);
  assert.match(editor, /dataName: 'ruleFrequency'|ruleFrequency/);
  assert.match(editor, /dataName: 'vehicleCard'|vehicleCard/);
  assert.match(editor, /createElement\('details'/);
  assert.match(editor, /createElement\('summary'/);
  assert.match(editor, /vehicle-rule-object-chevron/);
  assert.match(editor, /deadlineConfigDocuments:[\s\S]*kind: 'references'/);
  assert.match(editor, /generalConfig:[\s\S]*kind: 'general'/);
  assert.match(editor, /sourceDefinition\.kind === 'references'/);
  assert.match(editor, /genericParameterTitle/);
  assert.match(editor, /dataName: 'parameterName'|parameterName/);
  assert.match(editor, /dataName: 'parameterCardTitle'|parameterCardTitle/);
  assert.match(editor, /dataName: 'parameterTemplate'|parameterTemplate/);
  assert.match(editor, /schedule\.period = validateDeadlineNotice\(schedule\.period\)/);
  assert.match(editor, /schedule\.freq = validateDeadlineFrequency\(schedule\.freq\)/);
  assert.doesNotMatch(editor, /dataName: 'objectPeriod'|objectPeriod/);
  assert.doesNotMatch(editor, /dataName: 'objectFrequency'|objectFrequency/);
  assert.match(editor, /withDeadlineRuleIdentity/);
  assert.match(editor, /currentDomain = ruleIndex >= 0[\s\S]*?classifyDeadlineDomain\(\{\.\.\.currentRule\(\), sourceId: currentSourceId\}\)/);
  assert.doesNotMatch(editor, /currentDomain = params\.get\('domain'\)/);
  assert.match(controller, /Array\.isArray\(selectedRule\.parameters\)/);
  assert.match(controller, /populateParameterSelect/);
  assert.match(controller, /applySelectedParameterSchedule/);
  assert.match(controller, /selectedParameter\.references/);
  assert.match(hub, /showInputModal\(t\('prompt_days_notice'\)/);
  assert.match(hub, /showInputModal\(t\('prompt_freq_days'\)/);
  assert.match(editorCss, /\.vehicle-rule-fields\.vehicle-rule-schedule\s*\{[\s\S]*?grid-template-columns:\s*repeat\(2,/);
  assert.match(editorCss, /\.vehicle-rule-object\[open\] \.vehicle-rule-object-chevron/);
  assert.match(catalog, /deadline_rule_new_configuration:\s*'Nuova configurazione'/);
  assert.match(catalog, /deadline_rule_name_required:/);
  assert.match(pages, /configurazione_automezzi_v2\.js/);
  assert.match(translations, /regole_scadenze\|configurazione_automezzi\|aggiungi_scadenza/);
});

test('the deadline hub catalog has identical keys in all eight application languages', async () => {
  const source = await read('assets/js/translations/deadline-rules.js');
  const moduleUrl = `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
  const { deadlineRulesCatalogs } = await import(moduleUrl);
  const languages = ['it', 'en', 'es', 'fr', 'de', 'zh', 'hi', 'pt'];
  const expected = Object.keys(deadlineRulesCatalogs.it).sort();

  assert.deepEqual(Object.keys(deadlineRulesCatalogs).sort(), [...languages].sort());
  for (const language of languages) {
    assert.deepEqual(Object.keys(deadlineRulesCatalogs[language]).sort(), expected, `catalog mismatch for ${language}`);
    assert.ok(Object.values(deadlineRulesCatalogs[language]).every(value => typeof value === 'string' && value.trim()));
  }
});



const preferenceStore=()=>{const values=new Map();return {getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value),values};};
test('last rules domain is optional and isolated between users',()=>{
 const storage=preferenceStore();assert.equal(readDeadlineRulesDomain(storage,'user-a'),null);
 assert.equal(rememberDeadlineRulesDomain(storage,'user-a','health'),true);
 assert.equal(readDeadlineRulesDomain(storage,'user-a'),'health');assert.equal(readDeadlineRulesDomain(storage,'user-b'),null);
 rememberDeadlineRulesDomain(storage,'user-b','vehicles');assert.equal(readDeadlineRulesDomain(storage,'user-a'),'health');assert.equal(readDeadlineRulesDomain(storage,'user-b'),'vehicles');
});
test('rules preference never uses a global anonymous fallback',()=>{
 let reads=0,writes=0;const storage={getItem:()=>{reads++;return 'health';},setItem:()=>{writes++;}};
 for(const uid of [undefined,null,'','  ']){assert.equal(readDeadlineRulesDomain(storage,uid),null);assert.equal(rememberDeadlineRulesDomain(storage,uid,'health'),false);}
 assert.equal(reads,0);assert.equal(writes,0);
});
test('rules preference validates domains and tolerates denied or unavailable storage',()=>{
 const storage=preferenceStore();for(const domain of ['personal','vehicles','home','health','sport','contracts','user-company','company']){assert.equal(rememberDeadlineRulesDomain(storage,'user-a',domain),true);assert.equal(readDeadlineRulesDomain(storage,'user-a'),domain);}
 for(const domain of ['foreign','Health','<script>',null])assert.equal(rememberDeadlineRulesDomain(storage,'user-a',domain),false);
 const invalid={getItem:()=>'<script>'};assert.equal(readDeadlineRulesDomain(invalid,'user-a'),null);
 const denied={getItem:()=>{throw Error('denied');},setItem:()=>{throw Error('denied');}};
 for(const broken of [null,undefined,denied,{}]){assert.equal(readDeadlineRulesDomain(broken,'user-a'),null);assert.equal(rememberDeadlineRulesDomain(broken,'user-a','health'),false);}
});
