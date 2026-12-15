import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import process from 'node:process';
import { fileURLToPath, URL } from 'node:url';

const rot = fileURLToPath(new URL('../', import.meta.url));
const fysiskRot = realpathSync(rot);
const mappskydd = ['tests', '.codex', '.githooks'];
const filskydd = [
  'verktyg/codex-kvalitetskontroll.mjs',
  'verktyg/verifiera-testintegritet.mjs',
  'verktyg/testintegritet.json',
  'verktyg/gen-testdata.ts',
  'verktyg/verifiera-testdata.ts',
];
const lasskydd = ['prod-utdrag', '.env'];
const lasnekande = 'Läsning av produktionsutdrag och miljöfiler är spärrad i projektet.';

function skriv(svar) {
  process.stdout.write(`${JSON.stringify(svar)}\n`);
}

function neka(orsak) {
  return {
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'deny',
      permissionDecisionReason: orsak,
    },
  };
}

function normalForm(sokvag) {
  return sokvag.replaceAll('\\', '/').toLowerCase();
}

function fysiskSokvag(sokvag) {
  try {
    return realpathSync(sokvag);
  } catch (fel) {
    const foralder = dirname(sokvag);
    if (fel.code !== 'ENOENT' || foralder === sokvag) throw fel;
    return resolve(fysiskSokvag(foralder), relative(foralder, sokvag));
  }
}

function patchFiler(indata) {
  const patch = indata.tool_input?.command;
  if (typeof patch !== 'string') return [];

  const monster = /^\*\*\* (?:(?:Add|Delete|Update) File|Move to): (.+)$/gm;
  return Array.from(patch.matchAll(monster), ([, sokvag]) => {
    const absolut = resolve(indata.cwd ?? rot, sokvag.trim());
    return [normalForm(relative(rot, absolut)), normalForm(relative(fysiskRot, fysiskSokvag(absolut)))];
  }).flat();
}

function under(sokvag, mappar) {
  return mappar.some((mapp) => sokvag === mapp || sokvag.startsWith(`${mapp}/`));
}

function harSkyddatNamn(sokvag) {
  return normalForm(sokvag).split(/[/:=]/).some((del) => {
    const namn = del.replace(/[. ]+$/, '');
    return lasskydd.includes(namn) || namn.startsWith('.env.');
  });
}

function skyddadSokvag(argument, arbetsmapp) {
  if (harSkyddatNamn(argument)) return true;
  const sokvag = argument.startsWith('-') ? argument.split('=', 2)[1] : argument;
  if (!sokvag || sokvag.startsWith('-')) return false;
  const absolut = resolve(arbetsmapp, sokvag);
  if (harSkyddatNamn(absolut)) return true;
  return existsSync(absolut) && harSkyddatNamn(fysiskSokvag(absolut));
}

function testdatakommando(text, arbetsmapp) {
  if (fysiskSokvag(arbetsmapp) !== fysiskRot) return false;
  const fil = 'testdata/[a-zA-Z0-9][a-zA-Z0-9-]*\\.json';
  const skapa = new RegExp(
    `^node --import tsx verktyg/gen-testdata\\.ts --antal \\d+ --seed \\d+ --kantfall \\d+(?:\\.\\d+)? --ut ${fil}$`,
  );
  const verifiera = new RegExp(`^node --import tsx verktyg/verifiera-testdata\\.ts --in ${fil}$`);
  return skapa.test(text) || verifiera.test(text);
}

function bredFilskanning(text, argument) {
  if (/^npm(?:\.cmd)? run (?:lint|test:mutation)$/i.test(text)) return true;
  if (!/^rg(?:\.exe)?(?:[\t ]|$)/i.test(text)) return false;
  return argument.some((del) => /^--(?:no-ignore|hidden|unrestricted|follow|i?glob)(?:[-=]|$)|^-[a-zA-Z]*[uLg]/.test(del));
}

function enkeltShellkommando(kommando) {
  if (typeof kommando !== 'string' || /[;&|<>\r\n`$(){}!%^]/.test(kommando)) return false;
  const text = kommando.trim();
  const enklaArgument = /^(?:[\p{L}\p{N}_.:/@+=,\\-]+|"[\p{L}\p{N}_.:/@+=,\\ -]+"|'[\p{L}\p{N}_.:/@+=,\\ -]+')(?:[\t ]+(?:[\p{L}\p{N}_.:/@+=,\\-]+|"[\p{L}\p{N}_.:/@+=,\\ -]+"|'[\p{L}\p{N}_.:/@+=,\\ -]+'))*$/u;
  if (!enklaArgument.test(text)) return false;

  if (/^npm(?:\.cmd)? (?:test|run (?:lint|typecheck|fordelning|test:(?:enhet|integration|e2e|tackning|mutation|instabila))|--version|-v)$/i.test(text)) return true;
  if (/^node (?:--version|-v|verktyg\/verifiera-testintegritet\.mjs(?: --index)?)$/i.test(text)) return true;
  if (/^git(?: --no-optional-locks)? (?:status|diff|log|show|rev-parse|ls-files|ls-tree|check-ignore|--version)(?:[\t ]|$)/i.test(text)) {
    return !/--(?:output|ext-diff|textconv|exec|paginate)\b/i.test(text);
  }
  if (/^rg(?:\.exe)?(?:[\t ]|$)/i.test(text)) {
    const konfigurerarExterntProgram = /--(?:pre|hostname-bin)\b/i.test(text);
    const laserExternKonfiguration = process.env.RIPGREP_CONFIG_PATH && !/--no-config\b/i.test(text);
    return !konfigurerarExterntProgram && !laserExternKonfiguration;
  }

  return /^(?:get-content|get-childitem|get-item|get-filehash|get-location|test-path|pwd|ls|dir|cat|head|tail)(?:[\t ]|$)/i.test(text);
}

function kontrolleradPatch(indata) {
  const filer = patchFiler(indata);
  if (!filer.length) return neka('Kunde inte verifiera sökvägarna i redigeringen.');
  if (filer.some(harSkyddatNamn)) return neka(lasnekande);
  if (filer.some((fil) => under(fil, mappskydd) || filskydd.includes(fil))) {
    return neka('Befintliga tester och deras skydd är låsta för agenten.');
  }
  return {};
}

function foreVerktyg(indata) {
  const indataVerktyg = indata.tool_input ?? {};
  const arbetsmapp = resolve(indata.cwd ?? rot, indataVerktyg.workdir ?? '.');
  if (skyddadSokvag(arbetsmapp, rot)) return neka(lasnekande);

  if (/^(?:bash|exec_command)$/i.test(indata.tool_name)) {
    const kommando = typeof indataVerktyg.command === 'string' ? indataVerktyg.command.trim() : '';
    const argument = Array.from(kommando.matchAll(/"([^"]*)"|'([^']*)'|([^\s]+)/g), ([, ...del]) =>
      del.find((text) => text !== undefined),
    );
    if (argument.some((del) => skyddadSokvag(del, arbetsmapp))) return neka(lasnekande);
    if (bredFilskanning(kommando, argument) && readdirSync(rot).some(harSkyddatNamn)) {
      return neka('Projektet innehåller en skyddad sökväg. Använd en avgränsad filkontroll.');
    }
    return (testdatakommando(kommando, arbetsmapp) || enkeltShellkommando(kommando))
      ? {}
      : neka('Använd apply_patch för redigeringar så att testfiler kan skyddas. Terminalen tillåter enskilda läs- och testkommandon.');
  }
  if (/^mcp__filesystem__read_(?:file|text_file|media_file|multiple_files)$/i.test(indata.tool_name)) {
    const filer = indataVerktyg.paths ?? [indataVerktyg.path];
    if (!Array.isArray(filer) || !filer.length || filer.some((fil) => typeof fil !== 'string')) {
      return neka('Kunde inte verifiera sökvägarna i läsningen.');
    }
    return filer.some((fil) => skyddadSokvag(fil, arbetsmapp)) ? neka(lasnekande) : {};
  }
  return kontrolleradPatch(indata);
}

function kor(program, argument) {
  return spawnSync(program, argument, {
    cwd: rot,
    encoding: 'utf8',
    timeout: 85000,
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function kvalitet() {
  const integritet = kor(process.execPath, ['verktyg/verifiera-testintegritet.mjs']);
  if (integritet.status !== 0) {
    return { klar: false, text: 'Verifiering av de låsta testfilerna misslyckades.' };
  }

  const resultat = process.platform === 'win32'
    ? kor(process.env.ComSpec ?? 'cmd.exe', ['/d', '/c', 'npm.cmd test'])
    : kor('npm', ['test']);
  const kod = resultat.status;
  const text = kod === 0
    ? 'Testintegriteten godkändes och npm test (enhet och integration) passerade.'
    : `npm test (enhet och integration) misslyckades (${kod ?? resultat.error?.code ?? 'okänt processfel'}).`;
  return { klar: kod === 0, text };
}

function rapportera(resultat, indata) {
  if (resultat.klar) return { systemMessage: resultat.text };
  if (indata.hook_event_name === 'Stop' && indata.stop_hook_active) {
    return { systemMessage: `${resultat.text} Kvalitetskontrollen är fortfarande röd.` };
  }
  return { decision: 'block', reason: resultat.text };
}

function hantera(indata) {
  switch (indata.hook_event_name) {
    case 'PreToolUse': return foreVerktyg(indata);
    case 'PostToolUse': {
      const filer = patchFiler(indata);
      return filer.some((fil) => under(fil, ['src', 'public'])) ? rapportera(kvalitet(), indata) : {};
    }
    case 'Stop': return rapportera(kvalitet(), indata);
    default: return {};
  }
}

let indata = {};
try {
  indata = JSON.parse(readFileSync(0, 'utf8'));
  skriv(hantera(indata));
} catch {
  const meddelande = 'Kvalitetshooken kunde inte slutföra sin kontroll.';
  skriv(indata?.hook_event_name === 'PreToolUse' || !indata?.hook_event_name
    ? neka(meddelande)
    : rapportera({ klar: false, text: meddelande }, indata));
}
