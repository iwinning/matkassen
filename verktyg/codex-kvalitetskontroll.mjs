import { spawnSync } from 'node:child_process';
import { readFileSync, realpathSync } from 'node:fs';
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
];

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
  if (filer.some((fil) => under(fil, mappskydd) || filskydd.includes(fil))) {
    return neka('Befintliga tester och deras skydd är låsta för agenten.');
  }
  return {};
}

function foreVerktyg(indata) {
  if (/^(?:bash|exec_command)$/i.test(indata.tool_name)) {
    return enkeltShellkommando(indata.tool_input?.command)
      ? {}
      : neka('Använd apply_patch för redigeringar så att testfiler kan skyddas. Terminalen tillåter enskilda läs- och testkommandon.');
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
