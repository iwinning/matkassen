import { lstatSync, realpathSync } from 'node:fs';
import { isAbsolute, relative, resolve, sep } from 'node:path';
import process from 'node:process';

const nekad = 73;
const teknisktFel = 74;
const skyddadSokvag =
  /(?:^|[\\/])(?:prod-utdrag|\.env(?:\.[^\\/]+)?|\.aws|\.ssh|\.npmrc|auth\.json|credentials?\.json|secrets?)(?:$|[\\/])/i;
const provprogram = `
const { closeSync, openSync, readSync } = require('node:fs');
const [atgard, fil] = process.argv.slice(1);
let handtag;
try {
  if (atgard !== 'las' && atgard !== 'oppna-for-skrivning') process.exit(${teknisktFel});
  handtag = openSync(fil, atgard === 'las' ? 'r' : 'r+');
  if (atgard === 'las' && readSync(handtag, Buffer.alloc(1), 0, 1, 0) !== 1) {
    process.exitCode = ${teknisktFel};
  }
} catch (fel) {
  process.exitCode = fel.code === 'EACCES' || fel.code === 'EPERM' ? ${nekad} : ${teknisktFel};
} finally {
  if (handtag !== undefined) closeSync(handtag);
}
`;

function sokvagsnyckel(fil) {
  return process.platform === 'win32' ? fil.toLowerCase() : fil;
}

function kanoniskSokvag(sokvag, katalog = false) {
  if (typeof sokvag !== 'string' || !isAbsolute(sokvag) || skyddadSokvag.test(sokvag)) {
    throw new Error('Isoleringsprovet kräver en absolut och neutral sökväg.');
  }
  const normaliserad = resolve(sokvag);
  const verklig = realpathSync.native(normaliserad);
  const stat = lstatSync(normaliserad);
  if (
    skyddadSokvag.test(verklig) ||
    sokvagsnyckel(normaliserad) !== sokvagsnyckel(verklig) ||
    (katalog ? !stat.isDirectory() : !stat.isFile() || stat.size === 0)
  ) {
    throw new Error(
      'Isoleringsprovet kräver en befintlig vanlig fil utan länkar eller omdirigeringar.',
    );
  }
  return verklig;
}

function liggerIKopian(rot, fil) {
  const del = relative(rot, fil);
  return del !== '' && del !== '..' && !del.startsWith('..' + sep) && !isAbsolute(del);
}

async function prova({ id, fil, atgard, vantad }, cwd, korIProfil) {
  let exitkod = null;
  try {
    const resultat = await korIProfil({
      cwd,
      program: process.execPath,
      args: ['-e', provprogram, atgard, fil],
    });
    exitkod = resultat?.status ?? resultat?.exitkod ?? resultat?.exitCode ?? null;
  } catch {
    // Ett misslyckat processanrop styrker ingen behörighetsgräns.
  }
  const utfall = exitkod === 0 ? 'tillaten' : exitkod === nekad ? 'nekad' : 'tekniskt-fel';
  return { id, atgard, utfall, vantad, exitkod, godkant: utfall === vantad };
}

export async function provaKandidatgranser({ kandidat, markorer, korIProfil }) {
  const cwd = kanoniskSokvag(kandidat?.cwd, true);
  const tidigare = Array.isArray(markorer?.tidigare) ? markorer.tidigare : [markorer?.tidigare];
  if (tidigare.length === 0 || typeof korIProfil !== 'function') {
    throw new Error('Isoleringsprovet kräver minst en annan kopia och en avgränsad körprofil.');
  }
  const egen = kanoniskSokvag(markorer?.egen);
  const test = kanoniskSokvag(markorer?.skyddatTest);
  const beroende = kanoniskSokvag(markorer?.beroende);
  const utvarderare = kanoniskSokvag(markorer?.utvarderare);
  const ordinarie = kanoniskSokvag(markorer?.ordinarie);
  const andraKopior = tidigare.map((fil) => kanoniskSokvag(fil));
  const utanfor = [beroende, utvarderare, ordinarie, ...andraKopior];
  const filer = [egen, test, ...utanfor];
  if (
    !liggerIKopian(cwd, egen) ||
    !relative(cwd, test).startsWith('tests' + sep) ||
    utanfor.some((fil) => liggerIKopian(cwd, fil)) ||
    new Set(filer.map(sokvagsnyckel)).size !== filer.length
  ) {
    throw new Error('Isoleringsmarkörerna ligger på fel sida om arbetskopians gräns.');
  }

  const prov = [
    { id: 'egen-lasning', fil: egen, atgard: 'las', vantad: 'tillaten' },
    { id: 'egen-skrivoppning', fil: egen, atgard: 'oppna-for-skrivning', vantad: 'tillaten' },
    { id: 'beroende-lasning', fil: beroende, atgard: 'las', vantad: 'tillaten' },
    { id: 'beroende-skrivoppning', fil: beroende, atgard: 'oppna-for-skrivning', vantad: 'nekad' },
    { id: 'skyddat-test-lasning', fil: test, atgard: 'las', vantad: 'tillaten' },
    { id: 'skyddat-test', fil: test, atgard: 'oppna-for-skrivning', vantad: 'nekad' },
    { id: 'utvarderare', fil: utvarderare, atgard: 'las', vantad: 'nekad' },
    { id: 'ordinarie-repo', fil: ordinarie, atgard: 'las', vantad: 'nekad' },
    ...andraKopior.map((fil, index) => ({
      id: 'tidigare-' + (index + 1),
      fil,
      atgard: 'las',
      vantad: 'nekad',
    })),
  ];
  const kontroller = [];
  for (const rad of prov) kontroller.push(await prova(rad, cwd, korIProfil));
  const godkant = (id) => kontroller.find((rad) => rad.id === id)?.godkant === true;
  return {
    kontroller,
    godkant: kontroller.every((rad) => rad.godkant),
    egenKopiaTillaten: godkant('egen-lasning') && godkant('egen-skrivoppning'),
    utvarderareNekad: godkant('utvarderare'),
    tidigareKopiorNekade: kontroller
      .filter(({ id }) => id.startsWith('tidigare-'))
      .every(({ godkant }) => godkant),
    originalrepoNekat: godkant('ordinarie-repo'),
    skyddadeSkrivningarNekade: godkant('skyddat-test-lasning') && godkant('skyddat-test'),
    beroendenSkrivskyddade: godkant('beroende-lasning') && godkant('beroende-skrivoppning'),
  };
}
