import { Buffer } from 'node:buffer';
import { spawnSync } from 'node:child_process';
import console from 'node:console';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { performance } from 'node:perf_hooks';
import process from 'node:process';
import { fileURLToPath, URL } from 'node:url';
import { stripVTControlCharacters } from 'node:util';

const bas = 'e92e9f1a62a1b3da38d267be57e3810b0079d21b';
const repo = fileURLToPath(new URL('../', import.meta.url));
const historiskaId = ['U09', 'U10', 'U11', 'U21', 'I03', 'I06', 'E01'];

// Varje post är ett oberoende beteendefel. Ett fel kan pröva flera testfall.
const prov = [
  [
    'debitering',
    'src/bestallningar.ts',
    'debitera(kund.id, summering.attBetalaOre)',
    'debitera(kund.id, summering.delsummaOre)',
    { U01: /60800[\s\S]*54900/ },
  ],
  [
    'kund-id',
    'src/kunder.ts',
    'id: `k-${this.nastaNummer++}`',
    'id: `k-${this.nastaNummer}`',
    { U02: /not to be 'k-1001'/i },
  ],
  [
    'etikett',
    'src/kunder.ts',
    '${efternamn.toUpperCase()}',
    '${efternamn}',
    { U03: /Kund, 11455.*KUND, 11455/ },
  ],
  [
    'styckpris',
    'src/pris.ts',
    'return kasse.prisOre * antal;',
    'return kasse.prisOre;',
    { U06: /54900 to be 109800/, U15: /69900 to be 209700/ },
  ],
  [
    'maxantal',
    'src/pris.ts',
    'export const MAX_KASSAR = 3;',
    'export const MAX_KASSAR = 4;',
    { U07: /^AssertionError: antal 4$/, I10: /OGILTIGT_ANTAL: expected 201 to be 400/ },
  ],
  [
    'rabattprocent',
    'src/pris.ts',
    '(summaOre * procent) / 100',
    '(summaOre * procent) / 1000',
    { U08: /1098 to be 10980/ },
  ],
  [
    'fraktordning',
    'src/pris.ts',
    'frakt(delsummaOre - rabattOre)',
    'frakt(delsummaOre)',
    { U12: /delsummaOre: 85000.*to match object/ },
  ],
  [
    'fraktavgift',
    'src/pris.ts',
    'export const FRAKT_ORE = 5900;',
    'export const FRAKT_ORE = 6900;',
    { U13: /delsummaOre: 40000.*to match object/, U14: /delsummaOre: 69900.*to match object/ },
  ],
  [
    'rabattavrundning',
    'src/pris.ts',
    'Math.round((summaOre * procent)',
    'Math.floor((summaOre * procent)',
    { U16: /5490 to be 5491/ },
  ],
  [
    'betalningsfel',
    'src/bestallningar.ts',
    'await this.betaltjanst.debitera(kund.id, summering.attBetalaOre);',
    "await this.betaltjanst.debitera(kund.id, summering.attBetalaOre).catch(() => { throw new Fel('BETALTJANST_SVARAR_INTE', 500); });",
    {
      U17: /BETALTJANST_SVARAR_INTE.*to match object.*status/,
      I12: /BETALTJANST_SVARAR_INTE: expected 500 to be 502/,
    },
  ],
  [
    'aterbetalningsreferens',
    'src/bestallningar.ts',
    'aterbetala(bestallning.betalningsreferens)',
    'aterbetala(bestallning.id)',
    {
      U18: /test-bet-1[\s\S]*b-5001/,
      U19: /test-bet-1[\s\S]*b-5001/,
      I16: /test-bet-api[\s\S]*b-5001/,
      I17: /test-bet-api[\s\S]*b-5001/,
    },
  ],
  [
    'bryttid',
    'src/leverans.ts',
    'return mandagIVecka(vecka);',
    'return new Date(mandagIVecka(vecka).getTime() + 86400000);',
    { U20: /resolved[\s\S]*rejecting/i, I19: /BRYTTID_PASSERAD: expected 201 to be 409/ },
  ],
  [
    'leveransomrade',
    'src/kunder.ts',
    'start <= 19',
    'start <= 20',
    { U22: /expected.*throw/i, I08: /UTANFOR_LEVERANSOMRADE: expected 201 to be 400/ },
  ],
  [
    'postnummerfel',
    'src/kunder.ts',
    "new Fel('OGILTIGT_POSTNUMMER', 400)",
    "new Fel('UTANFOR_LEVERANSOMRADE', 400)",
    {
      U23: /OGILTIGT_POSTNUMMER: expected error to match/,
      I07: /UTANFOR_LEVERANSOMRADE.*OGILTIGT_POSTNUMMER/,
    },
  ],
  [
    'valkomstrabatt',
    'src/rabattkoder.ts',
    'tidigareBestallningar > 0',
    'tidigareBestallningar > 1',
    { U24: /expected.*throw/i, I15: /RABATTKOD_BARA_FORSTA: expected 201 to be 400/ },
  ],
  [
    'utgangsgrans',
    'src/rabattkoder.ts',
    'nu.getTime() > sistaStund.getTime()',
    'nu.getTime() > sistaStund.getTime() + 86400000',
    { U25: /expected.*throw/i },
  ],
  [
    'utgangskontroll',
    'src/rabattkoder.ts',
    "    if (nu.getTime() > sistaStund.getTime()) throw new Fel('RABATTKOD_UTGANGEN', 400);\n",
    '',
    { I14: /RABATTKOD_UTGANGEN: expected 201 to be 400/ },
  ],
  [
    'kassasortiment',
    'src/pris.ts',
    'prisOre: 40000, portioner: 2',
    'prisOre: 40000, portioner: 4',
    { I01: /to deeply equal ArrayContaining/ },
  ],
  [
    'kunduppslag',
    'src/app.ts',
    'svar: kunder.hamta(delar[1])',
    "svar: { ...kunder.hamta(delar[1]), postnummer: '' }",
    { I02: /to match object \{ namn: 'Test Kund'/ },
  ],
  [
    'saknad-order',
    'src/bestallningar.ts',
    "new Fel('BESTALLNING_SAKNAS', 404)",
    "new Fel('BESTALLNING_SAKNAS', 400)",
    { I04: /BESTALLNING_SAKNAS: expected 400 to be 404/ },
  ],
  [
    'veckoordning',
    'src/app.ts',
    'svar: kommandeVeckor(klocka())',
    'svar: kommandeVeckor(klocka()).reverse()',
    { I05: /2026-W46[\s\S]*2026-W48/ },
  ],
  [
    'saknad-kund',
    'src/kunder.ts',
    "new Fel('KUND_SAKNAS', 404)",
    "new Fel('KUND_SAKNAS', 400)",
    { I09: /KUND_SAKNAS: expected 400 to be 404/ },
  ],
  [
    'ogiltig-vecka',
    'src/leverans.ts',
    "if (nummer < 1 || nummer > 53) throw new Fel('OGILTIG_VECKA', 400);",
    "if (nummer < 1 || nummer > 53) throw new Fel('BRYTTID_PASSERAD', 400);",
    { I11: /BRYTTID_PASSERAD.*OGILTIG_VECKA/ },
  ],
  [
    'okand-rabatt',
    'src/rabattkoder.ts',
    "if (!rabattkod) throw new Fel('OKAND_RABATTKOD', 400);",
    'if (!rabattkod) return 0;',
    { I13: /OKAND_RABATTKOD: expected 201 to be 400/ },
  ],
  [
    'plocklistestatus',
    'src/bestallningar.ts',
    "(b) => b.vecka === vecka && b.status === 'BETALD'",
    '(b) => b.vecka === vecka',
    { I18: /b-5001.*to deeply equal/ },
  ],
  [
    'feltext',
    'public/app.js',
    'Rabattkoden finns inte.',
    'Rabattkoden har gått ut.',
    { I20: /OKAND_RABATTKOD: expected.*to deeply equal/ },
  ],
  [
    'avbokningskvitto',
    'public/app.js',
    "visaKvitto(await anropa('DELETE', `/bestallningar/${aktuellBestallning.id}`));",
    "await anropa('DELETE', `/bestallningar/${aktuellBestallning.id}`);",
    { E02: /Expected:[\s\S]*Avbokad[\s\S]*Received:[\s\S]*Betald/ },
  ],
  [
    'rabattkvitto',
    'public/app.js',
    'rabatt: kronor(bestallning.rabattOre)',
    'rabatt: kronor(0)',
    { E13: /Expected:[\s\S]*109,80 kr[\s\S]*Received:[\s\S]*0,00 kr/ },
  ],
];

const lage = process.argv[2];
if (!['--vitest', '--e2e'].includes(lage) || process.argv.length !== 3) {
  throw new Error('Använd node verktyg/verifiera-fallering.mjs --vitest eller --e2e.');
}
const e2e = lage === '--e2e';
const urval = prov.filter(
  ([, , , , kriterier]) => Object.keys(kriterier)[0].startsWith('E') === e2e,
);
const temp = mkdtempSync(join(tmpdir(), 'matkassen-fallering-'));
const arkiv = join(temp, 'bas.tar');
const rapportfil = join(temp, 'fallering.json');
const miljo = { ...process.env, CI: 'true', FORCE_COLOR: '0' };
delete miljo.NODE_OPTIONS;
delete miljo.TSX_TSCONFIG_PATH;
delete miljo.PORT;

console.log(`Tillfälligt underlag: ${temp}`);

function kor(kommando, args, cwd, env = miljo) {
  const start = performance.now();
  const res = spawnSync(kommando, args, {
    cwd,
    env,
    encoding: 'utf8',
    windowsHide: true,
    timeout: 125000,
    maxBuffer: 8 * 1024 * 1024,
  });
  return { ...res, ms: Math.round(performance.now() - start) };
}

function kravPaKommando(kommando, args, cwd) {
  const res = kor(kommando, args, cwd);
  if (res.status !== 0) throw new Error(`${kommando}: ${res.error ?? res.stderr}`);
  return res.stdout;
}

function sha256(buffert) {
  return createHash('sha256').update(buffert).digest('hex');
}

const testfiler = kravPaKommando('git', ['ls-tree', '-r', '--name-only', bas, '--', 'tests'], repo)
  .trimEnd()
  .split(/\r?\n/);
function shaPerTestfil(rot) {
  return Object.fromEntries(testfiler.map((fil) => [fil, sha256(readFileSync(join(rot, fil)))]));
}

kravPaKommando(
  'git',
  [
    'archive',
    '--format=tar',
    `--output=${arkiv}`,
    bas,
    '--',
    'src',
    'public',
    'tests',
    'package.json',
    'package-lock.json',
    'tsconfig.json',
    'vitest.config.ts',
    'playwright.config.ts',
    'verktyg/testintegritet.json',
    'verktyg/verifiera-testintegritet.mjs',
  ],
  repo,
);
kravPaKommando('tar', ['-xf', arkiv], temp);
symlinkSync(
  join(repo, 'node_modules'),
  join(temp, 'node_modules'),
  process.platform === 'win32' ? 'junction' : 'dir',
);

const lokalaHashar = shaPerTestfil(repo);
const arkivHashar = shaPerTestfil(temp);
const rapport = {
  bas,
  niva: e2e ? 'e2e' : 'vitest',
  start: new Date().toISOString(),
  historiskaId: historiskaId.filter((id) => id.startsWith('E') === e2e),
  prov: [],
};
function spara() {
  writeFileSync(rapportfil, JSON.stringify(rapport, null, 2) + '\n');
}

function sanera(text) {
  return stripVTControlCharacters(text)
    .replaceAll(temp, '<tillfällig katalog>')
    .replaceAll(temp.replaceAll('\\', '/'), '<tillfällig katalog>')
    .replaceAll(repo, '<projektkatalog>')
    .replace(/[\w.+-]+@[\w.-]+\.[a-z]+/gi, '<syntetisk e-post>');
}

function lasSpecar(suite) {
  return [...(suite.suites ?? []).flatMap(lasSpecar), ...(suite.specs ?? [])];
}

function viaPlaywright(raw) {
  return raw.suites.flatMap(lasSpecar).map((spec) => {
    const [test] = spec.tests;
    const [resultat] = test.results;
    return {
      namn: spec.title,
      fil: `tests/e2e/${spec.file}`,
      status: resultat.status,
      fel: resultat.errors.map(({ message }) => message).join('\n'),
    };
  });
}

function viaVitest(raw) {
  return raw.testResults.flatMap((svar) =>
    svar.assertionResults
      .map((a) => ({
        namn: a.title,
        fil: svar.name.replaceAll('\\', '/').split('/tests/').slice(-1).join(''),
        status: a.status,
        fel: a.failureMessages.join('\n'),
      }))
      .map((a) => ({ ...a, fil: `tests/${a.fil}` })),
  );
}

function testkorning(namn, id = []) {
  const sokvag = join(temp, `${namn}.json`);
  const filter = id.length ? `\\b(?:${id.join('|')})\\b` : '';
  const args = e2e
    ? [
        join(temp, 'node_modules', '@playwright', 'test', 'cli.js'),
        'test',
        '--reporter=json',
        ...(filter ? ['--grep', filter] : []),
      ]
    : [
        join(temp, 'node_modules', 'vitest', 'vitest.mjs'),
        'run',
        '--reporter=json',
        '--reporter=default',
        `--outputFile.json=${sokvag}`,
        '--no-cache',
        ...(filter ? ['--testNamePattern', filter] : []),
      ];
  const res = kor(process.execPath, args, temp, { ...miljo, PLAYWRIGHT_JSON_OUTPUT_FILE: sokvag });
  writeFileSync(join(temp, `${namn}.log`), `${res.stdout}\n${res.stderr}`);
  const raw = existsSync(sokvag) ? JSON.parse(readFileSync(sokvag, 'utf8')) : null;
  const utfall = raw ? (e2e ? viaPlaywright(raw) : viaVitest(raw)) : [];
  const test = utfall.filter(({ status }) => status !== 'skipped' && status !== 'pending');
  return {
    ms: res.ms,
    exitkod: res.status,
    infrastrukturfel: Boolean(
      res.error || !raw || (e2e ? raw.errors.length : raw.numRuntimeErrorTestSuites),
    ),
    test: test.map(({ namn, fil, status, fel }) => ({
      id: /^[UIE]\d\d\b/.exec(namn)?.[0] ?? namn,
      fil,
      status,
      ...(fel
        ? {
            assertion: sanera(fel.split(/\r?\n\s+at /)[0]).trim(),
            assertionsrader: [...fel.matchAll(/\btests\/[\w/.-]+\.(?:test|spec)\.ts:\d+:\d+/g)].map(
              ([rad]) => rad,
            ),
          }
        : {}),
    })),
  };
}

function gron(korning) {
  return (
    korning.exitkod === 0 &&
    !korning.infrastrukturfel &&
    korning.test.length === (e2e ? 3 : 45) &&
    korning.test.every((test) => test.status === 'passed')
  );
}

function integritet() {
  const res = kor(process.execPath, ['verktyg/verifiera-testintegritet.mjs'], temp);
  return { exitkod: res.status, utskrift: res.stdout.trim() };
}

rapport.integritetFore = integritet();
rapport.fore = testkorning('00-gron-fore');
spara();
if (!gron(rapport.fore) || rapport.integritetFore.exitkod !== 0)
  throw new Error('Baslinjen gick inte igenom. Se det sparade underlaget.');

for (const [namn, fil, fore, efter, kriterier] of urval) {
  const sokvag = join(temp, fil);
  const original = readFileSync(sokvag);
  const kod = original.toString('utf8');
  if (kod.split(fore).length !== 2)
    throw new Error(`Mutationen ${namn} måste ha exakt en träff i ${fil}.`);
  const muterad = Buffer.from(kod.replace(fore, () => efter));
  const post = {
    namn,
    fil,
    fore,
    efter,
    originalSha256: sha256(original),
    muteradSha256: sha256(muterad),
  };
  try {
    writeFileSync(sokvag, muterad);
    post.korning = testkorning(namn, Object.keys(kriterier));
    for (const test of post.korning.test) {
      test.relevantAssertion =
        test.status === 'failed' &&
        (kriterier[test.id]?.test(test.assertion ?? '') ?? false) &&
        (e2e || test.assertionsrader.some((rad) => rad.startsWith(`${test.fil}:`)));
    }
  } finally {
    writeFileSync(sokvag, original);
    post.aterstalldSha256 = sha256(readFileSync(sokvag));
    rapport.prov.push(post);
    spara();
  }
  console.log(
    `${namn}: ${post.korning.test.map(({ id, status, relevantAssertion }) => `${id} ${status}${relevantAssertion ? '*' : ''}`).join(', ')} (${post.korning.ms} ms)`,
  );
}

rapport.efter = testkorning('99-gron-efter');
rapport.integritetEfter = integritet();
rapport.hashar = {
  projektFore: lokalaHashar,
  projektEfter: shaPerTestfil(repo),
  kopiaFore: arkivHashar,
  kopiaEfter: shaPerTestfil(temp),
};
rapport.heltVerifierat =
  gron(rapport.efter) &&
  rapport.integritetEfter.exitkod === 0 &&
  JSON.stringify(rapport.hashar.projektFore) === JSON.stringify(rapport.hashar.projektEfter) &&
  JSON.stringify(rapport.hashar.kopiaFore) === JSON.stringify(rapport.hashar.kopiaEfter) &&
  rapport.prov.every(({ namn, korning, originalSha256, aterstalldSha256 }) => {
    const kriterier = urval.find(([nyckel]) => nyckel === namn)[4];
    return (
      originalSha256 === aterstalldSha256 &&
      !korning.infrastrukturfel &&
      korning.exitkod === 1 &&
      korning.test.length === Object.keys(kriterier).length &&
      korning.test.every(({ relevantAssertion }) => relevantAssertion)
    );
  });
rapport.slut = new Date().toISOString();
spara();
console.log(`Verifierat: ${rapport.heltVerifierat}. Rapport: ${rapportfil}`);
process.exitCode = rapport.heltVerifierat ? 0 : 1;
