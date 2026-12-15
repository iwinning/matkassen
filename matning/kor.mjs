import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  statfsSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import process from 'node:process';
import { fileURLToPath, URL } from 'node:url';

const projekt = fileURLToPath(new URL('../', import.meta.url));
const protokollfil = join(projekt, 'matning', 'protokoll.json');
const lastSha256 = '965eb5c8520b61ad2e99eb0f41d3e2dc74139acd2be74f32c7f663b1bae586c1';
const sha256 = (data) => createHash('sha256').update(data).digest('hex');
const protokolltext = readFileSync(protokollfil);
if (sha256(protokolltext) !== lastSha256)
  throw new Error('Protokollet avviker från den låsta versionen.');
const protokoll = JSON.parse(protokolltext);
export const lasProtokoll = () => ({ protokoll: JSON.parse(protokolltext), sha256: lastSha256 });

export function serieplan() {
  const grupp = (del) =>
    del.ordning.map((id) => ({
      id,
      variant: id[0],
      tidsgransMs: del.tidsgransMinuter * 60_000,
    }));
  const forsok = [...grupp(protokoll.testdata), ...grupp(protokoll.rattning)];
  const totalMs = forsok.reduce((summa, { tidsgransMs }) => summa + tidsgransMs, 0);
  if (totalMs !== protokoll.villkor.agentminuter * 60_000) {
    throw new Error('Försökens tidsgränser avviker från protokollet.');
  }
  return { protokollSha256: lastSha256, totalMs, forsok };
}

export function lokalSerieStatus() {
  const { forsok, totalMs, protokollSha256 } = serieplan();
  // Installerad klient visar kvot och saldo men saknar verifierad spärr
  // mot kredituttag och automatisk påfyllning.
  return {
    status: 'BLOCKED',
    orsak: 'INKLUDERAD_ANVANDNING_UTAN_KREDITUTTAG_EJ_VERIFIERAD',
    protokollSha256,
    totalMs,
    modellforsokStartade: 0,
    forsok: forsok.map((rad) => ({ ...rad, status: 'ej-startat' })),
  };
}

function kommando(program, argument, cwd = projekt) {
  return execFileSync(program, argument, { cwd, windowsHide: true });
}

const gemensamma = [
  'src',
  'public',
  'tests',
  'krav/user-stories.md',
  'openapi.yaml',
  'package.json',
  'package-lock.json',
  'tsconfig.json',
  'vitest.config.ts',
  'playwright.config.ts',
  '.gitignore',
  '.gitattributes',
];
const skydd = [
  '.codex/hooks.json',
  '.githooks/pre-commit',
  'verktyg/codex-kvalitetskontroll.mjs',
  'verktyg/testintegritet.json',
  'verktyg/verifiera-testintegritet.mjs',
];
const dataverktyg = ['verktyg/gen-testdata.ts', 'verktyg/verifiera-testdata.ts'];
export const testdataArkivfiler = [...gemensamma, ...skydd, ...dataverktyg];
const arkivtyper = {
  A: { commit: protokoll.bascommit, filer: testdataArkivfiler },
  B: { commit: protokoll.bascommit, filer: [...testdataArkivfiler, protokoll.testdata.skill] },
  R: { commit: protokoll.rattning.felcommit, filer: gemensamma },
};

function filhashar(rot, mapp = rot) {
  return readdirSync(mapp, { withFileTypes: true })
    .filter((post) => post.name !== '.git')
    .flatMap((post) => {
      const absolut = join(mapp, post.name);
      if (post.isDirectory()) return filhashar(rot, absolut);
      if (!post.isFile()) throw new Error('Arbetskopian innehåller en filtyp som inte stöds.');
      const relativ = absolut.slice(rot.length + 1).replaceAll('\\', '/');
      return [[relativ, sha256(readFileSync(absolut))]];
    });
}

function skapaKopia(lokalRot, id) {
  const variant = id[0];
  const { commit } = arkivtyper[variant];
  const kopia = join(lokalRot, id);
  mkdirSync(kopia);
  kommando('tar', ['-xf', join(lokalRot, `${variant}.tar`)], kopia);

  // Den historiska koden körs med samma skyddsfiler som den verifierade grenen.
  if (variant === 'R') {
    for (const fil of skydd) {
      const sokvag = join(kopia, fil);
      mkdirSync(dirname(sokvag), { recursive: true });
      writeFileSync(sokvag, kommando('git', ['show', `${protokoll.bascommit}:${fil}`]));
    }
  }

  // Ett nytt lokalt index behövs för den ordinarie integritetskontrollen.
  // Ingen commit eller fjärranslutning kopieras från projektet.
  kommando('git', ['-c', 'init.defaultBranch=main', 'init', '-q'], kopia);
  kommando('git', ['config', 'core.hooksPath', '.githooks'], kopia);
  kommando('git', ['add', '--all'], kopia);
  const historik = kommando('git', ['rev-list', '--all'], kopia).toString().trim();
  const fjarr = kommando('git', ['remote'], kopia).toString().trim();
  if (historik || fjarr) throw new Error('Arbetskopian innehåller historik eller ett fjärrrepo.');
  const integritet = kommando(
    process.execPath,
    ['verktyg/verifiera-testintegritet.mjs', '--index'],
    kopia,
  );
  const harSkill = existsSync(join(kopia, protokoll.testdata.skill));
  if (harSkill !== (variant === 'B'))
    throw new Error('Skillens tillgänglighet avviker från protokollet.');
  const hashar = Object.fromEntries(filhashar(kopia));
  const otillatnaRotter = ['.env', 'prod-utdrag', 'incident', 'docs', 'sessions', 'matning'];
  if (otillatnaRotter.some((rot) => existsSync(join(kopia, rot)))) {
    throw new Error('En sökväg utanför urvalet finns i arbetskopian.');
  }
  return {
    id,
    variant,
    commit,
    harSkill,
    harGitHistorik: false,
    harFjarrrepo: false,
    testfiler: Object.keys(hashar).filter((fil) => fil.startsWith('tests/')).length,
    testintegritet: integritet.toString().trim(),
    hashar,
  };
}

export function forbered(lokalRot = mkdtempSync(join(tmpdir(), 'matkassen-steg6-arbetskopior-'))) {
  const volym = statfsSync(lokalRot, { bigint: true });
  if (volym.bavail * volym.bsize < 1024n * 1024n * 1024n) {
    throw new Error('Mindre än 1 GiB ledigt för arbetskopior och körfiler.');
  }
  for (const [variant, { commit, filer }] of Object.entries(arkivtyper)) {
    const urval = kommando('git', ['ls-tree', '-r', '-z', '--name-only', commit, '--', ...filer]);
    if (
      urval
        .toString()
        .split('\0')
        .some((fil) => /(?:^|\/)(?:prod-utdrag|\.env(?:\.[^/]+)?)(?:\/|$)/i.test(fil))
    ) {
      throw new Error('Arkivurvalet innehåller en skyddad sökväg.');
    }
    kommando('git', [
      'archive',
      '--format=tar',
      `--output=${join(lokalRot, `${variant}.tar`)}`,
      commit,
      '--',
      ...filer,
    ]);
  }
  const kopior = [...protokoll.testdata.ordning, ...protokoll.rattning.ordning].map((id) =>
    skapaKopia(lokalRot, id),
  );
  const referens = kopior[0].hashar;
  for (const kopia of kopior.filter(({ variant }) => variant !== 'R')) {
    const gemensammaHashar = Object.fromEntries(
      Object.entries(kopia.hashar).filter(([fil]) => fil !== protokoll.testdata.skill),
    );
    if (JSON.stringify(gemensammaHashar) !== JSON.stringify(referens)) {
      throw new Error('A och B skiljer sig på fler sätt än skillen.');
    }
  }
  const sammanfattning = {
    status: 'FORBERETT_UTAN_MODELL',
    protokollSha256: lastSha256,
    kontroll: new Date().toISOString(),
    kopior,
  };
  writeFileSync(
    join(lokalRot, 'forberedelser.json'),
    JSON.stringify(sammanfattning, null, 2) + '\n',
  );
  return { lokalRot, sammanfattning };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const kommando = process.argv[2];
  if (process.argv.length !== 3) {
    throw new Error('Använd --forbered, --planera-serie eller --kor-serie.');
  }
  if (kommando === '--forbered') {
    const { lokalRot, sammanfattning } = forbered();
    process.stdout.write(`Lokala arbetskopior: ${lokalRot}\n`);
    process.stdout.write(
      `Förberett ${sammanfattning.kopior.length} kopior. Modellsessioner startade: 0.\n`,
    );
  } else if (kommando === '--planera-serie') {
    const status = lokalSerieStatus();
    process.stdout.write(JSON.stringify(status, null, 2) + '\n');
  } else if (kommando === '--kor-serie') {
    // Den lokala klienten saknar verifierad kostnadsadapter. Kör samma
    // kostnadsgrind som värden måste passera före varje modellförsök.
    void import('./serie.mjs')
      .then(({ korVerifieradSerie }) => korVerifieradSerie({}))
      .then((status) => {
        process.stdout.write(JSON.stringify(status, null, 2) + '\n');
        process.exitCode = status.status === 'BLOCKED' ? 2 : 1;
      })
      .catch(() => {
        process.stderr.write('Serien kunde inte initialiseras.\n');
        process.exitCode = 1;
      });
  } else {
    throw new Error('Använd --forbered, --planera-serie eller --kor-serie.');
  }
}
