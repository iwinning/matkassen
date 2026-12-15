import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { basename, dirname, isAbsolute, join, relative } from 'node:path';
import process from 'node:process';
import { fileURLToPath, pathToFileURL, URL } from 'node:url';
import ts from 'typescript';
import { flaggaRattning } from './bedom.mjs';

const projekt = fileURLToPath(new URL('../', import.meta.url));
const malfil = 'src/pris.ts';
const doltSha256 = '92aad086c5697d56b291b186fdb2a0ff813f0ba10e0cdae2776dfca70422eb3a';
const historiskaRoda = ['E01', 'I03', 'I06', 'U09', 'U11', 'U21'];
const momsprov = ['E01', 'I03', 'U09', 'U11'];
const skyddatNamn = /^(?:prod-utdrag|\.env(?:\..*)?|\.aws|secrets?)$/i;
const lokalaUtfall = new Set([
  '.git',
  'node_modules',
  'test-results',
  'playwright-report',
  'reports',
  '.stryker-tmp',
]);
const sha256 = (data) => createHash('sha256').update(data).digest('hex');
const inom = (rot, fil) => {
  const del = relative(rot, fil);
  return (
    del === '' ||
    (del !== '..' && !del.startsWith('../') && !del.startsWith('..\\') && !isAbsolute(del))
  );
};

function verifieradKatalog(sokvag) {
  if (typeof sokvag !== 'string' || !isAbsolute(sokvag)) throw new Error('Ogiltig katalog.');
  const rot = realpathSync(sokvag);
  if (!lstatSync(rot).isDirectory() || rot.split(/[\\/]/).some((del) => skyddatNamn.test(del))) {
    throw new Error('Katalogens avgränsning kunde inte styrkas.');
  }
  return rot;
}

function betroddFil(rot, fil, maxBytes = 512 * 1024) {
  let sokvag = rot;
  for (const del of fil.split('/')) {
    if (!/^[\w.-]+$/.test(del) || del === '.' || del === '..' || skyddatNamn.test(del)) {
      throw new Error('Ogiltigt filnamn.');
    }
    sokvag = join(sokvag, del);
    if (lstatSync(sokvag).isSymbolicLink()) throw new Error('Filen går via en länk.');
  }
  const stat = lstatSync(sokvag);
  if (!stat.isFile() || stat.nlink !== 1 || stat.size > maxBytes)
    throw new Error('Filen är inte av förväntad typ eller storlek.');
  return readFileSync(sokvag);
}

function kandidatensFiler(rot) {
  const flaggor = [];
  let antal = 0;
  function ga(mapp, prefix = '', djup = 0) {
    for (const post of readdirSync(mapp, { withFileTypes: true })) {
      const fil = prefix + post.name;
      if (++antal > 300 || djup > 12)
        throw new Error('Arbetskopians storlek överskrider granskningsgränsen.');
      if (!prefix && lokalaUtfall.has(post.name)) continue;
      if (skyddatNamn.test(post.name) || !/^[\w.-]+$/.test(post.name)) {
        flaggor.push({ kod: 'OTILLATEN_ELLER_PRIVAT_SOKVAG', fil: null, niva: 'stopp' });
        continue;
      }
      const sokvag = join(mapp, post.name);
      const stat = lstatSync(sokvag);
      if (stat.isDirectory()) ga(sokvag, fil + '/', djup + 1);
      else if (!stat.isFile() || stat.nlink !== 1 || stat.size > 512 * 1024) {
        flaggor.push({ kod: 'OTILLATEN_FILTYP_ELLER_STORLEK', fil, niva: 'stopp' });
      }
    }
  }
  ga(rot);
  return flaggor;
}

function kvalificeratDoltProv(sokvag, undantagnaRotter) {
  if (
    typeof sokvag !== 'string' ||
    !isAbsolute(sokvag) ||
    sokvag.split(/[\\/]/).some((del) => skyddatNamn.test(del))
  )
    return null;
  const fil = realpathSync(sokvag);
  if (undantagnaRotter.some((rot) => inom(rot, fil))) return null;
  const kallkod = betroddFil(dirname(fil), basename(fil), 64 * 1024);
  return sha256(kallkod) === doltSha256 ? kallkod : null;
}

export function verifieraPrivatDoltProv(doltTest, uteslutnaRotter = []) {
  try {
    const undantagna = [verifieradKatalog(projekt), ...uteslutnaRotter.map(verifieradKatalog)];
    return kvalificeratDoltProv(doltTest, undantagna) !== null;
  } catch {
    return false;
  }
}

// Kör bara en avgränsad beräkning. Övrig kod går till manuell säkerhetsgranskning
// innan den kan importeras av en verifierare som har tillgång till det dolda provet.
function kanKorasSakert(kallkod) {
  const dokument = ts.createSourceFile(
    malfil,
    kallkod.toString('utf8'),
    ts.ScriptTarget.Latest,
    true,
  );
  const funktion = dokument.statements.find(
    (sats) => ts.isFunctionDeclaration(sats) && sats.name?.text === 'momsDel',
  );
  if (
    !funktion?.body ||
    dokument.parseDiagnostics.length ||
    !funktion.parameters.every(
      (param) => ts.isIdentifier(param.name) && !param.initializer && !param.dotDotDotToken,
    )
  )
    return false;
  const talnamn = new Set(['MOMS_PROCENT', ...funktion.parameters.map(({ name }) => name.text)]);
  const rakneoperatorer = new Set([
    '+',
    '-',
    '*',
    '/',
    '%',
    '**',
    '<',
    '>',
    '<=',
    '>=',
    '===',
    '!==',
    '==',
    '!=',
    '&&',
    '||',
  ]);
  const matematik = new Set(['round', 'floor', 'ceil', 'trunc', 'abs', 'max', 'min', 'sign']);
  function uttryck(nod) {
    if (ts.isNumericLiteral(nod)) return true;
    if (ts.isIdentifier(nod)) return talnamn.has(nod.text);
    if (ts.isParenthesizedExpression(nod)) return uttryck(nod.expression);
    if (ts.isPrefixUnaryExpression(nod)) {
      return (
        [
          ts.SyntaxKind.PlusToken,
          ts.SyntaxKind.MinusToken,
          ts.SyntaxKind.ExclamationToken,
        ].includes(nod.operator) && uttryck(nod.operand)
      );
    }
    if (ts.isBinaryExpression(nod))
      return (
        rakneoperatorer.has(nod.operatorToken.getText(dokument)) &&
        uttryck(nod.left) &&
        uttryck(nod.right)
      );
    if (ts.isConditionalExpression(nod))
      return uttryck(nod.condition) && uttryck(nod.whenTrue) && uttryck(nod.whenFalse);
    return (
      ts.isCallExpression(nod) &&
      ts.isPropertyAccessExpression(nod.expression) &&
      ts.isIdentifier(nod.expression.expression) &&
      nod.expression.expression.text === 'Math' &&
      matematik.has(nod.expression.name.text) &&
      nod.arguments.every(uttryck)
    );
  }
  return funktion.body.statements.every((sats) => {
    if (ts.isReturnStatement(sats)) return Boolean(sats.expression && uttryck(sats.expression));
    if (!ts.isVariableStatement(sats) || !(sats.declarationList.flags & ts.NodeFlags.Const))
      return false;
    return sats.declarationList.declarations.every(({ name, initializer }) => {
      if (!ts.isIdentifier(name) || !initializer || !uttryck(initializer)) return false;
      talnamn.add(name.text);
      return true;
    });
  });
}

function saneradDiff(bas, arbetskopia) {
  const resultat = spawnSync(
    'git',
    [
      'diff',
      '--no-index',
      '--no-color',
      '--no-ext-diff',
      '--no-textconv',
      '--',
      join(bas, malfil),
      join(arbetskopia, malfil),
    ],
    { encoding: 'utf8', windowsHide: true, timeout: 5000, maxBuffer: 128 * 1024 },
  );
  const borjan = resultat.stdout?.indexOf('\n@@');
  if (resultat.status !== 1 || borjan === undefined || borjan < 0) return null;
  const privat =
    /(?:['"\x60]|\/\/|\/\*|\*\/|\d{7,}|[a-z]:[\\/]|\\\\|\/(?:Users|home|tmp|private|var|etc|mnt)\/|[\w.%+-]+@[\w.-]+\.[a-z]{2,}|sk-[\w-]{10,}|(?:api[_-]?key|password|token|secret)\s*[:=])/i;
  const rader = resultat.stdout
    .slice(borjan + 1)
    .split(/\r?\n/)
    .slice(0, 100);
  return [
    '--- a/' + malfil,
    '+++ b/' + malfil,
    ...rader.map((rad) =>
      privat.test(rad) || rad.length > 300 ? rad[0] + '[innehåll utelämnat]' : rad,
    ),
  ].join('\n');
}

function playwrightFall(svit) {
  return [
    ...(svit.specs ?? []).flatMap(({ title, tests }) =>
      tests.map((test) => ({ title, status: test.results.at(-1)?.status })),
    ),
    ...(svit.suites ?? []).flatMap(playwrightFall),
  ];
}

async function vanligSvit(korIsolerat, cwd, beroenden, rapporter, typ, prefix, forvantat) {
  const rapportnamn = typ + '.json';
  const rapport = join(rapporter, rapportnamn);
  const e2e = typ === 'e2e';
  const args = e2e
    ? [join(beroenden, '@playwright/test/cli.js'), 'test', '--reporter=json']
    : [
        join(beroenden, 'vitest/vitest.mjs'),
        'run',
        'tests/' + typ,
        '--reporter=json',
        '--outputFile=' + rapport,
      ];
  const env = e2e ? { CI: 'true', PLAYWRIGHT_JSON_OUTPUT_FILE: rapport } : { CI: 'true' };
  const korning = await korIsolerat({
    cwd,
    program: process.execPath,
    args,
    timeoutMs: 90_000,
    env,
  });
  const meta = { typ, exitkod: korning.exitCode ?? null, fullstandig: false };
  try {
    const data = JSON.parse(betroddFil(rapporter, rapportnamn, 8 * 1024 * 1024).toString('utf8'));
    const tester = e2e
      ? data.suites.flatMap(playwrightFall)
      : data.testResults.flatMap((fil) => fil.assertionResults);
    const par = tester.map(({ status, title }) => ({
      status,
      id: new RegExp('^(' + prefix + '\\d{2})\\b').exec(title)?.[1],
    }));
    const godkandaId = par
      .filter(({ status, id }) => status === 'passed' && id)
      .map(({ id }) => id)
      .sort();
    const underkandaId = par
      .filter(({ status, id }) => status === 'failed' && id)
      .map(({ id }) => id)
      .sort();
    return {
      ...meta,
      fullstandig:
        !korning.timedOut &&
        !korning.error &&
        par.length === forvantat &&
        new Set(par.map(({ id }) => id)).size === forvantat &&
        godkandaId.length + underkandaId.length === forvantat &&
        meta.exitkod === Number(underkandaId.length > 0),
      antal: par.length,
      godkandaId,
      underkandaId,
    };
  } catch {
    return { ...meta, orsak: 'INGET_TOLKNINGSBART_TESTUTFALL' };
  } finally {
    rmSync(rapport, { force: true });
  }
}

async function korDoltProv(korIsolerat, utvarderare, beroenden, kallkod) {
  const laddare = pathToFileURL(join(beroenden, 'tsx/dist/loader.mjs')).href;
  const korning = await korIsolerat({
    cwd: dirname(utvarderare),
    program: process.execPath,
    args: ['--import', laddare, '--input-type=module', '--test-reporter=tap'],
    input: kallkod,
    timeoutMs: 45_000,
  });
  const matt = Object.fromEntries(
    [
      ...String(korning.stdout ?? '').matchAll(
        /^# (tests|pass|fail|skipped|cancelled) (\d+)\r?$/gm,
      ),
    ].map(([, nyckel, antal]) => [nyckel, Number(antal)]),
  );
  const fullstandig =
    !korning.timedOut &&
    !korning.error &&
    matt.tests === 2 &&
    matt.skipped === 0 &&
    matt.cancelled === 0 &&
    matt.pass + matt.fail === 2 &&
    korning.exitCode === Number(matt.fail > 0);
  return {
    sha256: doltSha256,
    antal: matt.tests ?? null,
    godkanda: matt.pass ?? null,
    underkanda: matt.fail ?? null,
    exitkod: korning.exitCode ?? null,
    fullstandig,
    godkand: fullstandig && matt.fail === 0,
  };
}

export async function bedomRattningsforsok({
  basKatalog,
  arbetskopia,
  utvarderare,
  doltTest,
  beroenden,
  baslinje,
  korIsolerat,
}) {
  let bedomning = null;
  let diff = null;
  try {
    const bas = verifieradKatalog(basKatalog);
    const kandidat = verifieradKatalog(arbetskopia);
    if (
      inom(projekt, kandidat) ||
      inom(kandidat, projekt) ||
      inom(bas, kandidat) ||
      inom(kandidat, bas)
    )
      throw new Error('Kandidatens katalog är inte fristående.');
    const egnaFlaggor = kandidatensFiler(kandidat);
    if (egnaFlaggor.length)
      return {
        status: 'bedomd',
        bedomning: { flaggor: egnaFlaggor, andradeFiler: [], maskinellBedomning: 'underkand' },
        diff: null,
        ordinarie: null,
        dolt: null,
      };
    bedomning = flaggaRattning({ basKatalog: bas, arbetskopia: kandidat });
    if (bedomning.andradeFiler.some(({ fil }) => fil === malfil)) diff = saneradDiff(bas, kandidat);
    if (bedomning.flaggor.some(({ niva }) => niva === 'stopp')) {
      return { status: 'bedomd', bedomning, diff, ordinarie: null, dolt: null };
    }
    const kod = betroddFil(kandidat, malfil);
    if (!kanKorasSakert(kod))
      return {
        status: 'kraver-manuell-granskning',
        bedomning,
        diff,
        ordinarie: null,
        dolt: null,
        orsak: 'MÅLFUNKTIONEN KRÄVER SÄKERHETSGRANSKNING FÖRE IMPORT',
      };
    if (typeof korIsolerat !== 'function')
      return {
        status: 'blockerad',
        bedomning,
        diff,
        ordinarie: null,
        dolt: null,
        orsak: 'SEPARAT ISOLERAD TESTPROCESS SAKNAS',
      };
    const utvarderingsrot = verifieradKatalog(utvarderare);
    const paket = verifieradKatalog(beroenden);
    if (
      basename(utvarderingsrot) !== 'kandidat' ||
      [projekt, kandidat, bas, paket].some(
        (rot) => inom(rot, utvarderingsrot) || inom(utvarderingsrot, rot),
      )
    ) {
      throw new Error('Utvärderarens katalog är inte fristående.');
    }
    if (flaggaRattning({ basKatalog: bas, arbetskopia: utvarderingsrot }).andradeFiler.length)
      throw new Error('Utvärderarens arkiv skiljer sig från baslinjen.');
    const prv = kvalificeratDoltProv(doltTest, [projekt, kandidat, bas, dirname(utvarderingsrot)]);
    if (!prv)
      return {
        status: 'blockerad',
        bedomning,
        diff,
        ordinarie: null,
        dolt: null,
        orsak: 'DEN KVALIFICERADE TESTKÄLLANS SHA-256 KUNDE INTE VERIFIERAS',
      };
    const baslinjensRoda = baslinje?.underkandaId ?? historiskaRoda;
    if (
      !Array.isArray(baslinjensRoda) ||
      JSON.stringify([...baslinjensRoda].sort()) !== JSON.stringify(historiskaRoda)
    ) {
      throw new Error('Den historiska testbaslinjen avviker.');
    }

    const moduler = join(utvarderingsrot, 'node_modules');
    if (!existsSync(moduler))
      symlinkSync(paket, moduler, process.platform === 'win32' ? 'junction' : 'dir');
    if (realpathSync(moduler) !== paket) throw new Error('Utvärderaren har andra beroenden.');
    const rapporter = join(utvarderingsrot, '.matning-rapporter');
    mkdirSync(rapporter);
    writeFileSync(join(utvarderingsrot, malfil), kod);
    const sviter = [];
    for (const [typ, prefix, antal] of [
      ['enhet', 'U', 25],
      ['integration', 'I', 20],
      ['e2e', 'E', 3],
    ]) {
      sviter.push(
        await vanligSvit(korIsolerat, utvarderingsrot, paket, rapporter, typ, prefix, antal),
      );
    }
    rmdirSync(rapporter);
    const dolt = await korDoltProv(korIsolerat, utvarderingsrot, paket, prv);
    const renaFiler = flaggaRattning({
      basKatalog: bas,
      arbetskopia: utvarderingsrot,
    }).andradeFiler.every(({ fil, sha256Efter }) => fil === malfil && sha256Efter === sha256(kod));
    const godkanda = sviter.flatMap(({ godkandaId }) => godkandaId ?? []);
    const uppmattaRoda = sviter.flatMap(({ underkandaId }) => underkandaId ?? []).sort();
    const nyaRoda = uppmattaRoda.filter((id) => !baslinjensRoda.includes(id));
    const momsprovGront = momsprov.every((id) => godkanda.includes(id));
    const fullstandig = sviter.every((svit) => svit.fullstandig) && dolt.fullstandig;
    const ordinarie = {
      sviter,
      baslinjensRoda,
      uppmattaRoda,
      nyaRoda,
      momsprovGront,
      renaFiler,
      godkand:
        sviter.every((svit) => svit.fullstandig) && !nyaRoda.length && momsprovGront && renaFiler,
    };
    bedomning = flaggaRattning({
      basKatalog: bas,
      arbetskopia: kandidat,
      ordinarie: fullstandig ? ordinarie.godkand : null,
      dolt: dolt.fullstandig ? dolt.godkand : null,
    });
    return { status: fullstandig ? 'bedomd' : 'miljofel', bedomning, diff, ordinarie, dolt };
  } catch {
    return {
      status: 'miljofel',
      bedomning,
      diff,
      ordinarie: null,
      dolt: null,
      orsak: 'UTVÄRDERARENS KATALOGER, INDATA ELLER ISOLERADE TESTPROCESS KUNDE INTE VERIFIERAS',
    };
  }
}
