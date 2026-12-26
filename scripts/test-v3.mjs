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

function walkFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out);
    else out.push(full);
  }
  return out;
}

test('No Russian language code or Russian-only Cyrillic characters in src/', () => {
  const tsFiles = walkFiles(srcDir).filter((f) => f.endsWith('.ts') || f.endsWith('.css'));
  const ruCharRe = /[ЫЭЪЁыэъё]/;
  for (const file of tsFiles) {
    const content = fs.readFileSync(file, 'utf8');
    assert.equal(
      ruCharRe.test(content),
      false,
      `Found Russian-only Cyrillic character in ${path.relative(root, file)}`,
    );
  }
  const typesText = fs.readFileSync(path.join(srcDir, 'data', 'types.ts'), 'utf8');
  assert.match(typesText, /ALL_LANGS:\s*TargetLang\[\]\s*=\s*\['en',\s*'es',\s*'it',\s*'pl'\]/);
  assert.equal(/\bru\b/.test(typesText.match(/TargetLang\s*=\s*[^;]+;/)?.[0] ?? ''), false);
});

test('Multi-language ES/IT/PL decks integrity, tracks, diacritics & Wordle 5/6/7 pools', () => {
  const text = fs.readFileSync(path.join(srcDir, 'data', 'multilangVocab.ts'), 'utf8');
  const diaRe = /[ÁÉÍÓÚÜÑÀÈÌÒÙĄĆĘŁŃŚŹŻ]/u;

  for (const [lang, varName] of [
    ['es', 'ES_RAW'],
    ['it', 'IT_RAW'],
    ['pl', 'PL_RAW'],
  ]) {
    const blockMatch = text.match(new RegExp(`const ${varName}: RawDeck = \\{([\\s\\S]*?)\\n\\};`));
    assert.ok(blockMatch, `Missing ${varName}`);
    const block = blockMatch[1];

    for (const track of ALL_TRACKS) {
      assert.match(block, new RegExp(`\\b${track}:\\s*\\[`), `${lang} missing track ${track}`);
    }

    const entries = [...block.matchAll(/\['([^']+)',\s*'([^']+)'(?:,\s*'([^']+)')?\]/g)];
    const unique = new Set();
    let diacriticCount = 0;

    for (const m of entries) {
      const term = m[1].toUpperCase().replace(/[^A-ZÁÉÍÓÚÜÑÀÈÌÒÙĄĆĘŁŃŚŹŻ]/gu, '');
      assert.ok(term.length >= 2, `${lang} has truncated word: ${m[1]}`);
      unique.add(term);
      if (diaRe.test(term)) diacriticCount += 1;
    }

    const len5 = [...unique].filter((t) => t.length === 5).length;
    const len6 = [...unique].filter((t) => t.length === 6).length;
    const len7 = [...unique].filter((t) => t.length === 7).length;

    assert.ok(unique.size >= 360, `${lang} unique words ${unique.size} < 360`);
    assert.ok(len5 >= 70, `${lang} 5-letter Wordle pool ${len5} < 70`);
    assert.ok(len6 >= 60, `${lang} 6-letter Wordle pool ${len6} < 60`);
    assert.ok(len7 >= 40, `${lang} 7-letter Wordle pool ${len7} < 40`);
    assert.ok(diacriticCount > 0, `${lang} must contain diacritics`);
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

test('Standalone HTML bundle has zero external URLs, zero TTS, and includes v3.0 features', () => {
  const htmlPath = path.join(root, 'public', 'standalone.html');
  assert.ok(fs.existsSync(htmlPath), 'public/standalone.html must exist');
  const html = fs.readFileSync(htmlPath, 'utf8');
  assert.ok(html.length > 100_000, 'standalone.html seems too small');
  const htmlWithoutSvgNs = html.replace(/xmlns=['"]http:\/\/www\.w3\.org\/2000\/svg['"]/g, '');
  assert.equal(/https?:\/\//i.test(htmlWithoutSvgNs), false, 'standalone.html must not contain external http(s) URLs');
  assert.equal(/speechSynthesis/i.test(html), false, 'standalone.html must not contain speechSynthesis');
  for (const needle of ['Іспанська', 'Італійська', 'Польська', 'Заморозка серії', 'Черга повторення']) {
    assert.ok(html.includes(needle), `standalone.html missing expected string: ${needle}`);
  }
});
