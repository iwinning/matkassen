import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { Buffer } from 'node:buffer';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';
import { fileURLToPath, URL } from 'node:url';

const rot = fileURLToPath(new URL('../', import.meta.url));

function sha256(data) {
  // .gitattributes använder LF. Normalisera enbart radslut och bevara alla övriga byte.
  const lf = Buffer.from(data.toString('latin1').replaceAll('\r\n', '\n'), 'latin1');
  return createHash('sha256').update(lf).digest('hex');
}

function testfiler(sokvag = 'tests') {
  return readdirSync(join(rot, sokvag), { withFileTypes: true }).flatMap((post) => {
    const namn = `${sokvag}/${post.name}`;
    return post.isDirectory() ? testfiler(namn) : [{ namn, vanligFil: post.isFile() }];
  });
}

function git(argument) {
  return execFileSync('git', argument, { cwd: rot, windowsHide: true });
}

function jamfor(vantade, faktiska, las) {
  const avvikelser = [];
  const namn = new Set(faktiska.map((post) => post.namn));

  for (const [fil] of vantade) {
    if (!namn.has(fil)) avvikelser.push(`Saknas: ${fil}`);
  }
  for (const post of faktiska) {
    if (!vantade.has(post.namn)) avvikelser.push(`Tillagd: ${post.namn}`);
    else if (!post.vanligFil || sha256(las(post.namn)) !== vantade.get(post.namn)) {
      avvikelser.push(`Ändrad: ${post.namn}`);
    }
  }
  return avvikelser;
}

function verifiera() {
  const manifest = JSON.parse(readFileSync(join(rot, 'verktyg/testintegritet.json'), 'utf8'));
  const vantade = new Map(Object.entries(manifest.filer));
  const avvikelser = jamfor(vantade, testfiler(), (fil) => readFileSync(join(rot, fil)));

  if (process.argv.includes('--index')) {
    const index = git(['ls-files', '--stage', '-z', '--', 'tests/']).toString('utf8');
    const poster = index.split('\0').filter(Boolean).map((rad) => {
      const tab = rad.indexOf('\t');
      const [typ, , steg] = rad.slice(0, tab).split(' ');
      return { namn: rad.slice(tab + 1), vanligFil: typ.startsWith('100') && steg === '0' };
    });
    avvikelser.push(...jamfor(vantade, poster, (fil) => git(['show', `:${fil}`])));
  }

  if (avvikelser.length) {
    process.stderr.write(`Testintegritet avvisad.\n${avvikelser.join('\n')}\n`);
    return false;
  }

  process.stdout.write(`Testintegritet godkänd för ${vantade.size} filer.\n`);
  return true;
}

try {
  if (!verifiera()) process.exitCode = 1;
} catch (fel) {
  process.stderr.write(`Testintegritet kunde inte kontrolleras (${fel.code ?? fel.name}).\n`);
  process.exitCode = 1;
}
