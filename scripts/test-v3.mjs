import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const srcDir = path.join(root, 'src');

const ALL_TRACKS = [
  'A1', 'A2', 'B1', 'B2', 'C1', 'XMAS', 'IT', 'TRAVEL', 'SCIENCE', 'BUSINESS',
  'FOOD', 'NATURE', 'MEDICINE', 'ART', 'HISTORY', 'EMOTIONS', 'SPORT', 'EXPERT',
];

const EXPECTED_LANGS = ['en', 'es', 'it', 'pl', 'de', 'fr', 'pt', 'cz'];
const TERM_CLEAN_RE = /[^A-ZÁÀÂÃÄĄĆČĎÉÈÊËĘĚÍÌÎÏŁŃŇÓÒÔÕÖŘŚŠŤÚÙÛÜŮÝŹŻŽÑÇ]/gu;
const DIA_RE = /[ÁÀÂÃÄĄĆČĎÉÈÊËĘĚÍÌÎÏŁŃŇÓÒÔÕÖŘŚŠŤÚÙÛÜŮÝŹŻŽÑÇ]/u;

function walkFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out);
    else out.push(full);
  }
  return out;
}

function parseRawDeckBlock(text, varName) {
  const blockMatch = text.match(new RegExp(`const ${varName}: RawDeck = \\{([\\s\\S]*?)\\n\\};`));
  assert.ok(blockMatch, `Missing ${varName}`);
  const block = blockMatch[1];
  for (const track of ALL_TRACKS) {
    assert.match(block, new RegExp(`\\b${track}:\\s*\\[`), `${varName} missing track ${track}`);
  }
  const entries = [];
  for (const m of block.matchAll(/\['([^']+)',\s*'([^']+)'(?:,\s*'([^']+)')?\]/g)) {
    entries.push([m[1], m[2], m[3]]);
  }
  return entries;
}

function parseCompactExportBlock(text, exportName) {
  const blockMatch = text.match(new RegExp(`export const ${exportName}: Record<VocabTrack, string> = \\{([\\s\\S]*?)\\n\\};`));
  assert.ok(blockMatch, `Missing ${exportName}`);
  const block = blockMatch[1];
  for (const track of ALL_TRACKS) {
    assert.match(block, new RegExp(`\\b${track}:`), `${exportName} missing track ${track}`);
  }
  const entries = [];
  for (const m of block.matchAll(/'([^']+)'/g)) {
    const raw = m[1];
    if (!raw.includes('=')) continue;
    for (const chunk of raw.split(';')) {
      const t = chunk.trim();
      if (!t || !t.includes('=')) continue;
      const parts = t.split('=');
      if (parts.length >= 2 && parts[0].trim() && parts[1].trim()) {
        entries.push([parts[0].trim(), parts[1].trim(), parts[2]?.trim() || undefined]);
      }
    }
  }
  return entries;
}

function summarizeDeck(entries) {
  const byTerm = new Map();
  let diacritics = 0;
  let articles = 0;
  for (const [termRaw, ua, article] of entries) {
    const term = termRaw.toUpperCase().replace(TERM_CLEAN_RE, '');
    assert.ok(term.length >= 2, `Truncated word: ${termRaw}`);
    assert.ok(ua.length >= 1, `Missing translation for: ${termRaw}`);
    const existing = byTerm.get(term);
    if (existing) {
      if (!existing.article && article) existing.article = article;
    } else {
      byTerm.set(term, { term, ua, article });
    }
  }
  for (const { term, article } of byTerm.values()) {
    if (DIA_RE.test(term)) diacritics += 1;
    if (article) articles += 1;
  }
  const terms = [...byTerm.keys()];
  return {
    raw: entries.length,
    unique: byTerm.size,
    l5: terms.filter((t) => t.length === 5).length,
    l6: terms.filter((t) => t.length === 6).length,
    l7: terms.filter((t) => t.length === 7).length,
    diacritics,
    articles,
  };
}

test('Ukrainian Cyrillic orthography and supported TargetLang list in src/', () => {
  const files = walkFiles(srcDir).filter((f) => f.endsWith('.ts') || f.endsWith('.css'));
  const nonUaCyrillicRe = /[ЫЭЪЁыэъё]/;
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    assert.equal(
      nonUaCyrillicRe.test(content),
      false,
      `Found non-Ukrainian Cyrillic character in ${path.relative(root, file)}`,
    );
  }
  const typesText = fs.readFileSync(path.join(srcDir, 'data', 'types.ts'), 'utf8');
  const expectedRe = new RegExp(`ALL_LANGS:\\s*TargetLang\\[\\]\\s*=\\s*\\[${EXPECTED_LANGS.map((l) => `'${l}'`).join(',\\s*')}\\]`);
  assert.match(typesText, expectedRe);
  const unionMatch = typesText.match(/export\s+type\s+TargetLang\s*=\s*([^;]+);/);
  assert.ok(unionMatch, 'Missing TargetLang union');
  const unionCodes = [...unionMatch[1].matchAll(/'([a-z]+)'/g)].map((m) => m[1]);
  assert.deepEqual(unionCodes, EXPECTED_LANGS);
});

test('ES/IT/PL combined decks reach >= 1500 unique words with Wordle 5/6/7 and articles', () => {
  const baseText = fs.readFileSync(path.join(srcDir, 'data', 'multilangVocab.ts'), 'utf8');
  const esExpText = fs.readFileSync(path.join(srcDir, 'data', 'vocab', 'esExpansion.ts'), 'utf8');
  const itExpText = fs.readFileSync(path.join(srcDir, 'data', 'vocab', 'itExpansion.ts'), 'utf8');
  const plExpText = fs.readFileSync(path.join(srcDir, 'data', 'vocab', 'plExpansion.ts'), 'utf8');

  const specs = [
    ['es', parseRawDeckBlock(baseText, 'ES_RAW'), parseCompactExportBlock(esExpText, 'ES_EXPANSION_COMPACT')],
    ['it', parseRawDeckBlock(baseText, 'IT_RAW'), parseCompactExportBlock(itExpText, 'IT_EXPANSION_COMPACT')],
    ['pl', parseRawDeckBlock(baseText, 'PL_RAW'), parseCompactExportBlock(plExpText, 'PL_EXPANSION_COMPACT')],
  ];

  for (const [lang, baseEntries, expEntries] of specs) {
    const stats = summarizeDeck([...baseEntries, ...expEntries]);
    assert.ok(stats.unique >= 1500, `${lang} unique ${stats.unique} < 1500`);
    assert.ok(stats.l5 >= 100, `${lang} 5-letter pool ${stats.l5} < 100`);
    assert.ok(stats.l6 >= 100, `${lang} 6-letter pool ${stats.l6} < 100`);
    assert.ok(stats.l7 >= 80, `${lang} 7-letter pool ${stats.l7} < 80`);
    assert.ok(stats.articles >= 600, `${lang} articles ${stats.articles} < 600`);
    assert.ok(stats.diacritics > 0, `${lang} missing diacritics`);
  }
});

test('DE/FR/PT/CZ combined decks reach >= 1000 unique words across 18 tracks with Wordle 5/6/7 and articles', () => {
  const extraText = fs.readFileSync(path.join(srcDir, 'data', 'vocab', 'extraLangs.ts'), 'utf8');
  for (const [lang, baseExport, expFile, expExport] of [
    ['de', 'DE_COMPACT', 'deExpansion.ts', 'DE_EXPANSION_COMPACT'],
    ['fr', 'FR_COMPACT', 'frExpansion.ts', 'FR_EXPANSION_COMPACT'],
    ['pt', 'PT_COMPACT', 'ptExpansion.ts', 'PT_EXPANSION_COMPACT'],
    ['cz', 'CZ_COMPACT', 'czExpansion.ts', 'CZ_EXPANSION_COMPACT'],
  ]) {
    const expText = fs.readFileSync(path.join(srcDir, 'data', 'vocab', expFile), 'utf8');
    const entries = [
      ...parseCompactExportBlock(extraText, baseExport),
      ...parseCompactExportBlock(expText, expExport),
    ];
    for (const [termRaw] of entries) {
      const upper = termRaw.toUpperCase();
      assert.equal(
        upper.replace(TERM_CLEAN_RE, ''),
        upper,
        `${lang} term contains stripped characters: ${termRaw}`,
      );
    }
    const stats = summarizeDeck(entries);
    assert.ok(stats.unique >= 1000, `${lang} unique ${stats.unique} < 1000`);
    assert.ok(stats.l5 >= 140, `${lang} 5-letter pool ${stats.l5} < 140`);
    assert.ok(stats.l6 >= 120, `${lang} 6-letter pool ${stats.l6} < 120`);
    assert.ok(stats.l7 >= 90, `${lang} 7-letter pool ${stats.l7} < 90`);
    assert.ok(stats.articles >= 480, `${lang} articles ${stats.articles} < 480`);
    assert.ok(stats.diacritics > 0, `${lang} missing diacritics`);
  }
});

test('English vocabulary remains >= 6000 entries combined', () => {
  const baseText = fs.readFileSync(path.join(srcDir, 'data', 'vocabulary.ts'), 'utf8');
  const expText = fs.readFileSync(path.join(srcDir, 'data', 'vocabExpansion.ts'), 'utf8');
  const baseCount = [...baseText.matchAll(/\['[A-Za-z]+',\s*'[^']+'/g)].length;
  const expCount = [...expText.matchAll(/\['[A-Za-z]+',\s*'[^']+'/g)].length;
  const total = baseCount + expCount;
  assert.ok(total >= 6000, `Expected >= 6000 EN entries, got ${total} (base=${baseCount}, exp=${expCount})`);
});

test('No external URLs or TTS inside src/** and standalone HTML includes v3.1 features', () => {
  const files = walkFiles(srcDir).filter((f) => f.endsWith('.ts') || f.endsWith('.css'));
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    assert.equal(/https?:\/\//i.test(content), false, `External URL in ${path.relative(root, file)}`);
    assert.equal(/speechSynthesis/i.test(content), false, `speechSynthesis in ${path.relative(root, file)}`);
  }

  const htmlPath = path.join(root, 'public', 'standalone.html');
  assert.ok(fs.existsSync(htmlPath), 'public/standalone.html must exist');
  const html = fs.readFileSync(htmlPath, 'utf8');
  assert.ok(html.length > 100_000, 'standalone.html seems too small');
  const htmlWithoutSvgNs = html.replace(/xmlns=['"]http:\/\/www\.w3\.org\/2000\/svg['"]/g, '');
  assert.equal(/https?:\/\//i.test(htmlWithoutSvgNs), false, 'standalone.html must not contain external http(s) URLs');
  assert.equal(/speechSynthesis/i.test(html), false, 'standalone.html must not contain speechSynthesis');
  for (const needle of [
    'Іспанська', 'Італійська', 'Польська',
    'Німецька', 'Французька', 'Португальська', 'Чеська',
    'Заморозка серії', 'Черга повторення', 'Артиклі',
  ]) {
    assert.ok(html.includes(needle), `standalone.html missing expected string: ${needle}`);
  }
});

test('v3.2.0 quality invariants: default mode, softer music, smooth geometry & physics', () => {
  const storageText = fs.readFileSync(path.join(srcDir, 'data', 'storage.ts'), 'utf8');
  assert.match(storageText, /mode:\s*'EN_TO_UA'/);
  assert.match(storageText, /musicVolume:\s*0\.32/);
  assert.match(storageText, /modeMigratedV32/);
  assert.match(storageText, /musicMigratedV32/);

  const levelsText = fs.readFileSync(path.join(srcDir, 'data', 'levels.ts'), 'utf8');
  assert.match(levelsText, /const steps = 16;/);
  assert.match(levelsText, /export function filletPolygonVertices/);
  assert.match(levelsText, /return hull\.length >= 3 \? filletPolygonVertices/);

  const physicsText = fs.readFileSync(path.join(srcDir, 'game', 'PhysicsBoard.ts'), 'utf8');
  assert.match(physicsText, /resolveSameLayerPlankCollisions/);
  assert.match(physicsText, /s\.def\.headLayer < p\.layer/);
  assert.match(physicsText, /convexPolygonsSAT/);

  const musicText = fs.readFileSync(path.join(srcDir, 'audio', 'music.ts'), 'utf8');
  const gainMatch = musicText.match(/const MASTER_MAX_GAIN = ([\d.]+);/);
  const lpMatch = musicText.match(/lp\.frequency\.value = (\d+);/);
  assert.ok(gainMatch && Number(gainMatch[1]) <= 0.16, 'MASTER_MAX_GAIN should be <= 0.16');
  assert.ok(lpMatch && Number(lpMatch[1]) <= 1800, 'lowpass frequency should be <= 1800 Hz');
});

test('v3.5.0 quests, chests, CEFR placement test, weekly report & reminders', () => {
  for (const rel of [
    'src/data/quests.ts',
    'src/data/cefrTest.ts',
    'src/data/weeklyReport.ts',
    'src/ui/cefrModal.ts',
    'src/ui/questsReportView.ts',
  ]) {
    assert.ok(fs.existsSync(path.join(root, rel)), `Missing v3.5.0 module: ${rel}`);
  }

  const swText = fs.readFileSync(path.join(root, 'public', 'sw.js'), 'utf8');
  assert.match(swText, /lexiscrew-pwa-v3\.[56]\.0/, 'sw.js missing v3.5/v3.6 cache name');
  assert.ok(swText.includes('notificationclick'), 'sw.js missing notificationclick handler');

  const html = fs.readFileSync(path.join(root, 'public', 'standalone.html'), 'utf8');
  for (const needle of [
    'Латунна скриня дня',
    'Королівська скриня тижня',
    'Тест рівня CEFR',
    'Активність за 7 днів',
    'Розумне нагадування',
  ]) {
    assert.ok(html.includes(needle), `standalone.html missing v3.5.0 string: ${needle}`);
  }
});

test('v3.6.0 QOL: unique contexts, anti-spam, Rubies currency, streak repair, timer & controlled physics', () => {
  const iconsText = fs.readFileSync(path.join(srcDir, 'ui', 'icons.ts'), 'utf8');
  assert.match(iconsText, /\bruby:\s*`/, 'icons.ts must export ruby SVG icon');

  const currencyCheckFiles = [
    path.join(srcDir, 'main.ts'),
    path.join(srcDir, 'data', 'quests.ts'),
    path.join(srcDir, 'data', 'retention.ts'),
    ...walkFiles(path.join(srcDir, 'ui')).filter((f) => f.endsWith('.ts') && !f.endsWith('icons.ts')),
  ];
  for (const file of currencyCheckFiles) {
    const content = fs.readFileSync(file, 'utf8');
    const rel = path.relative(root, file);
    assert.equal(content.includes('ICONS.gear'), false, `Currency ICONS.gear left in ${rel}`);
    // Bare U+2699 without U+FE0F variation selector was the old currency symbol; U+2699+U+FE0F is Settings
    assert.equal(/\u2699(?!\uFE0F)/.test(content), false, `Old bare gear currency glyph found in ${rel}`);
  }

  const ctxText = fs.readFileSync(path.join(srcDir, 'data', 'contextSentences.ts'), 'utf8');
  for (const needle of ['detectWordCategory', 'excludeTemplateIds', 'fillContextPair', 'VERB_TEMPLATES_EN', 'SACKS', 'PUDDING']) {
    assert.ok(ctxText.includes(needle), `contextSentences.ts missing ${needle}`);
  }

  const retentionText = fs.readFileSync(path.join(srcDir, 'data', 'retention.ts'), 'utf8');
  for (const fn of ['getStreakRepairCost', 'canRepairStreak', 'repairStreak']) {
    assert.ok(retentionText.includes(`export function ${fn}`), `retention.ts missing ${fn}`);
  }

  const physicsText = fs.readFileSync(path.join(srcDir, 'game', 'PhysicsBoard.ts'), 'utf8');
  for (const sym of ['nudgePlank', 'setGravityTilt', 'pendulumOscTime']) {
    assert.ok(physicsText.includes(sym), `PhysicsBoard.ts missing ${sym}`);
  }

  const gcText = fs.readFileSync(path.join(srcDir, 'game', 'GameController.ts'), 'utf8');
  for (const sym of ['overheatTimer', 'speedMult', 'handleDeviceOrientation', 'setRelaxedMode', 'setTiltGravityEnabled']) {
    assert.ok(gcText.includes(sym), `GameController.ts missing ${sym}`);
  }

  const swText = fs.readFileSync(path.join(root, 'public', 'sw.js'), 'utf8');
  assert.ok(swText.includes('lexiscrew-pwa-v3.6.0'), 'sw.js missing v3.6.0 cache name');

  const html = fs.readFileSync(path.join(root, 'public', 'standalone.html'), 'utf8');
  for (const needle of [
    'Рубіни',
    'ПЕРЕГРІВ',
    'Нахил телефона',
    'Спокійний',
    'Серія та Заморозка',
    'Відновити серію',
  ]) {
    assert.ok(html.includes(needle), `standalone.html missing v3.6.0 string: ${needle}`);
  }
});
