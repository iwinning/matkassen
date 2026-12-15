import { execFile, spawnSync } from 'node:child_process';
import { appendFile, cp, mkdir, mkdtemp, readFile, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import process from 'node:process';
import { fileURLToPath, URL } from 'node:url';
import { promisify } from 'node:util';

const korProcess = promisify(execFile);
const rot = fileURLToPath(new URL('../', import.meta.url));
const antal = 20;
const tidsgransMs = 20_000;
const vitest = join(rot, 'node_modules', 'vitest', 'vitest.mjs');
const git = (argument) => spawnSync('git', argument, { cwd: rot, encoding: 'utf8' });
const commit = git(['rev-parse', 'HEAD']);
if (commit.status !== 0) throw new Error('Git kunde inte identifiera bascommit.');
const sparade = git([
  'ls-files',
  '-z',
  '--',
  'package.json',
  'tsconfig.json',
  'vitest.instabila.config.ts',
  'src/*.ts',
  'tests/instabila/*.test.ts',
]);
if (sparade.status !== 0 || !sparade.stdout) {
  throw new Error('Git kunde inte lista filerna för den isolerade kopian.');
}
const filer = sparade.stdout.split('\0').filter(Boolean);
const arbetsyta = await mkdtemp(join(tmpdir(), 'matkassen-steg4-instabila-'));
const resultatfil = join(arbetsyta, 'resultat.ndjson');

await appendFile(
  resultatfil,
  JSON.stringify({ commit: commit.stdout.trim(), node: process.version, antal, tidsgransMs }) +
    '\n',
);
process.stdout.write(`Sanerade försök: ${resultatfil}\n`);

async function skapaKopia(namn) {
  const kopia = join(arbetsyta, namn);
  for (const sokvag of filer) {
    const mal = join(kopia, sokvag);
    await mkdir(dirname(mal), { recursive: true });
    await cp(join(rot, sokvag), mal);
  }
  await symlink(join(rot, 'node_modules'), join(kopia, 'node_modules'), 'junction');
  return kopia;
}

async function bytUt(kopia, fil, fran, till) {
  const sokvag = join(kopia, 'src', fil);
  const text = await readFile(sokvag, 'utf8');
  if (text.split(fran).length !== 2) throw new Error(`Oväntat källinnehåll i ${fil}.`);
  await writeFile(sokvag, text.replace(fran, till));
}

function feltyp(meddelande) {
  if (meddelande.includes('BETALTJANST_SVARAR_INTE')) return 'BETALTJANST_SVARAR_INTE';
  if (/to have a length of 1 but got \+?0/.test(meddelande)) return 'avisering-saknas-efter-120-ms';
  if (/expected undefined/.test(meddelande)) return 'kund-saknas';
  if (/expected \+?0 to be 1/.test(meddelande)) return 'register-tomt';
  return 'annat-fel';
}

async function forsok({ namn, kopia, fil, vantatAntal = 1, argument = [] }, nr) {
  const rapportfil = join(kopia, 'rapport.json');
  const start = new Date();
  let exitkod = 0;
  let signal = null;
  let utskrift;
  try {
    const processresultat = await korProcess(
      process.execPath,
      [
        vitest,
        'run',
        '--config',
        'vitest.instabila.config.ts',
        `tests/instabila/${fil}.test.ts`,
        '--reporter=json',
        '--reporter=verbose',
        `--outputFile.json=${rapportfil}`,
        ...argument,
      ],
      {
        cwd: kopia,
        timeout: tidsgransMs,
        windowsHide: true,
        env: { ...process.env, FORCE_COLOR: '0' },
      },
    );
    utskrift = processresultat.stdout;
  } catch (fel) {
    exitkod = fel.code ?? null;
    signal = fel.signal ?? null;
    utskrift = fel.stdout ?? '';
  }
  const json = await readFile(rapportfil, 'utf8')
    .then(JSON.parse)
    .catch(() => null);
  // En kvarvarande rapport från ett tidigare försök får aldrig räknas vid startfel.
  const aktuell = json && json.startTime >= start.valueOf() ? json : null;
  const tester =
    aktuell?.testResults.flatMap((filresultat) =>
      filresultat.assertionResults
        .filter((test) => ['passed', 'failed'].includes(test.status))
        .map((test) => ({
          test: test.title,
          status: test.status,
          tidMs: Math.round(test.duration),
          fel: test.failureMessages.map(feltyp),
        })),
    ) ?? [];
  const korrektAntal = tester.length === vantatAntal;
  const misslyckat = tester.some((test) => test.status === 'failed');
  const status =
    korrektAntal && exitkod === (misslyckat ? 1 : 0) && !signal
      ? misslyckat
        ? 'testfel'
        : 'grön'
      : 'miljö-/körfel';
  const registreradOrdning = tester
    .map(({ test }) => ({ test, position: utskrift.indexOf(test) }))
    .filter(({ position }) => position >= 0)
    .sort((a, b) => a.position - b.position)
    .map(({ test }) => test);
  await appendFile(
    resultatfil,
    JSON.stringify({
      namn,
      nr,
      start: start.toISOString(),
      tidMs: Date.now() - start.valueOf(),
      exitkod,
      signal,
      status,
      tester,
      registreradOrdning,
    }) + '\n',
  );
  return status;
}

async function serie(namn, fil, options = {}) {
  const kopia = await skapaKopia(namn);
  if (options.andring) await bytUt(kopia, ...options.andring);
  const antalResultat = { grön: 0, testfel: 0, 'miljö-/körfel': 0 };
  for (let nr = 1; nr <= antal; nr += 1) {
    const status = await forsok({ namn, kopia, fil, ...options }, nr);
    antalResultat[status] += 1;
  }
  process.stdout.write(`${namn} ${JSON.stringify(antalResultat)}\n`);
}

function ordningsprov(seed) {
  return serie(`blandad-kundregister-seed-${seed}`, 'kundregister', {
    vantatAntal: 3,
    argument: ['--sequence.shuffle', `--sequence.seed=${seed}`],
  });
}

if (process.argv.includes('--ordningsprov')) {
  await ordningsprov(3);
} else {
  await Promise.all([
    serie('bas-avisering', 'avisering'),
    serie('bas-betalning', 'betalning'),
    serie('bas-kundregister', 'kundregister', { vantatAntal: 3 }),
  ]);

  await Promise.all([
    serie('isolerad-registrera', 'kundregister', { argument: ['-t', 'en ny kund'] }),
    serie('isolerad-hitta', 'kundregister', { argument: ['-t', 'via sin e-postadress'] }),
    serie('isolerad-antal', 'kundregister', { argument: ['-t', 'registret inneh'] }),
  ]);

  await ordningsprov(1);
  await ordningsprov(3);

  for (const tid of [60, 140]) {
    await serie(`styrd-avisering-${tid}ms`, 'avisering', {
      andring: [
        'avisering.ts',
        'await vanta(minstMs + Math.random() * (mestMs - minstMs));',
        `await vanta(${tid});`,
      ],
    });
  }

  await Promise.all(
    [0, 0.99].map((slumptal) =>
      serie(`styrd-betalning-${slumptal}`, 'betalning', {
        andring: [
          'betalning.ts',
          'Math.random() < this.installningar.felandel',
          `${slumptal} < this.installningar.felandel`,
        ],
      }),
    ),
  );
}
