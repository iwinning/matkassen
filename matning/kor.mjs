import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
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

function forbered() {
  const lokalRot = mkdtempSync(join(tmpdir(), 'matkassen-steg6-arbetskopior-'));
  for (const [variant, { commit, filer }] of Object.entries(arkivtyper)) {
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
  process.stdout.write(`Lokala arbetskopior: ${lokalRot}\n`);
  process.stdout.write(`Förberett ${kopior.length} kopior. Modellsessioner startade: 0.\n`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.length !== 3 || process.argv[2] !== '--forbered') {
    throw new Error('Använd node matning/kor.mjs --forbered för förkontroll utan modell.');
  }
  forbered();
}
