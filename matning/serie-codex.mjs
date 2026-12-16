import { Buffer } from 'node:buffer';
import { spawn } from 'node:child_process';
import { statSync } from 'node:fs';
import { basename, isAbsolute, join } from 'node:path';
import { performance } from 'node:perf_hooks';
import process from 'node:process';
import { clearTimeout, setTimeout } from 'node:timers';

const maxUtdataByte = 8 * 1024 * 1024;
const avbrottsfristMs = 5_000;
const tillatenMiljo = new Set([
  'APPDATA',
  'CODEX_HOME',
  'COMSPEC',
  'HOMEDRIVE',
  'HOMEPATH',
  'LOCALAPPDATA',
  'PATH',
  'PATHEXT',
  'PROGRAMDATA',
  'PROGRAMFILES',
  'PROGRAMFILES(X86)',
  'SYSTEMDRIVE',
  'SYSTEMROOT',
  'TEMP',
  'TMP',
  'USERPROFILE',
  'WINDIR',
]);
const handelseTyper = new Set([
  'thread.started',
  'turn.started',
  'turn.completed',
  'turn.failed',
  'error',
  'item.started',
  'item.updated',
  'item.completed',
]);
const objektTyper = new Set([
  'agent_message',
  'reasoning',
  'command_execution',
  'file_change',
  'mcp_tool_call',
  'web_search',
  'todo_list',
  'error',
]);
const objektStatus = new Set(['in_progress', 'completed', 'failed', 'declined']);

function kontrolleraArgument({ cli, kopia, prompt, modell, effort, profil, tidsgransMs, miljo }) {
  if (process.platform !== 'win32') {
    throw new Error('Experimentets verifierade profil och processavslut kräver Windows.');
  }
  if (
    typeof cli !== 'string' ||
    !isAbsolute(cli) ||
    basename(cli).toLowerCase() !== 'codex.exe' ||
    typeof kopia !== 'string' ||
    !isAbsolute(kopia) ||
    !statSync(kopia, { throwIfNoEntry: false })?.isDirectory() ||
    typeof prompt !== 'string' ||
    !prompt.trim() ||
    prompt.includes('\0') ||
    typeof modell !== 'string' ||
    !/^[a-z0-9][a-z0-9.-]*$/i.test(modell) ||
    typeof profil !== 'string' ||
    !/^[a-zA-Z0-9_][a-zA-Z0-9_-]*$/.test(profil) ||
    !['minimal', 'low', 'medium', 'high', 'xhigh', 'max'].includes(effort) ||
    !Number.isSafeInteger(tidsgransMs) ||
    tidsgransMs <= 0 ||
    tidsgransMs > 600_000
  ) {
    throw new Error('Ogiltiga argument för ett förregistrerat Codex-försök.');
  }
  if (!miljo || typeof miljo !== 'object' || Array.isArray(miljo)) {
    throw new Error('Codex-försöket kräver en avgränsad processmiljö.');
  }
  const omgivning = Object.create(null);
  for (const [nyckel, varde] of Object.entries(miljo)) {
    const namn = nyckel.toUpperCase();
    if (
      !tillatenMiljo.has(namn) ||
      Object.hasOwn(omgivning, namn) ||
      typeof varde !== 'string' ||
      varde.includes('\0')
    ) {
      throw new Error('Processmiljön innehåller en otillåten eller dubbel variabel.');
    }
    omgivning[namn] = varde;
  }
  if (!omgivning.CODEX_HOME || !isAbsolute(omgivning.CODEX_HOME)) {
    throw new Error('Det verifierade CODEX_HOME måste anges som en absolut sökväg.');
  }
  return omgivning;
}

function tolkadUtdata(buffertar) {
  const events = [];
  let komplettJson = true;
  for (const rad of Buffer.concat(buffertar).toString('utf8').split(/\r?\n/)) {
    if (!rad.trim()) continue;
    try {
      const event = JSON.parse(rad);
      if (event === null || typeof event !== 'object' || typeof event.type !== 'string') {
        komplettJson = false;
        continue;
      }
      events.push(event);
    } catch {
      komplettJson = false;
    }
  }
  return { events, komplettJson };
}

export function saneraCodexSpar(events) {
  return events.map(({ type, item }) => {
    const rad = { typ: handelseTyper.has(type) ? type : 'okand_handelse' };
    if (item && typeof item === 'object') {
      rad.objekt = objektTyper.has(item.type) ? item.type : 'okant_objekt';
      if (objektStatus.has(item.status)) rad.status = item.status;
      if (Number.isSafeInteger(item.exit_code)) rad.exitkod = item.exit_code;
    }
    return rad;
  });
}

function tokenUtfall(usage) {
  if (!usage || typeof usage !== 'object') return null;
  const matt = {};
  for (const nyckel of [
    'input_tokens',
    'cached_input_tokens',
    'output_tokens',
    'reasoning_output_tokens',
  ]) {
    if (Number.isSafeInteger(usage[nyckel]) && usage[nyckel] >= 0) matt[nyckel] = usage[nyckel];
  }
  return Object.keys(matt).length ? matt : null;
}

function gorUtfall({
  modell,
  kortidMs,
  exitkod,
  signal,
  avbrottsorsak,
  processAvslutad,
  tradStopp,
  stdout,
  stderr,
}) {
  const { events, komplettJson } = tolkadUtdata(stdout);
  const tradar = events.filter((event) => event.type === 'thread.started');
  const turer = events.filter((event) => event.type === 'turn.started');
  const avslutadTur = events.at(-1)?.type === 'turn.completed' ? events.at(-1) : null;
  const svar =
    events
      .filter((event) => event.type === 'item.completed' && event.item?.type === 'agent_message')
      .at(-1)?.item.text ?? null;
  const komplettSpar =
    tradar.length === 1 &&
    typeof tradar[0].thread_id === 'string' &&
    turer.length === 1 &&
    avslutadTur !== null &&
    typeof svar === 'string' &&
    svar.trim().length > 0;
  const avkortat = Boolean(avbrottsorsak || !komplettJson || !processAvslutad);
  const kvotmeddelanden = events
    .filter(({ type }) => type === 'turn.failed' || type === 'error')
    .flatMap(({ message, error }) =>
      [message, error?.message].filter((text) => typeof text === 'string'),
    );
  const kvotstopp = /usage limit|rate limit|quota exceeded|credit balance|spend limit/i.test(
    [...kvotmeddelanden, Buffer.concat(stderr).toString('utf8')].join('\n'),
  );
  let status = 'miljofel';
  if (avbrottsorsak) status = 'avbruten';
  else if (kvotstopp) status = 'kvotstopp';
  else if (exitkod === 0 && !avkortat && komplettSpar) status = 'klar';
  else if (turer.length && events.some((event) => event.type === 'turn.failed')) status = 'turfel';

  const utfall = {
    kalla: 'codex-exec-json',
    insamladAvKoraren: true,
    status,
    modell,
    modellVersion: null,
    kortidMs,
    tokens: tokenUtfall(avslutadTur?.usage),
    exitkod,
    signal,
    avkortat,
    komplettSpar,
    modellturObserverad: turer.length > 0,
    avbrottsorsak,
    processAvslutad,
    tradStopp,
    saneratSpar: saneraCodexSpar(events),
  };
  // Bedömaren läser rådata i minnet. JSON.stringify och {...utfall} får bara sanerade fält.
  return Object.defineProperties(utfall, {
    events: { value: events },
    svar: { value: svar },
  });
}

export function korCodexForsok({ cli, kopia, prompt, modell, effort, profil, tidsgransMs, miljo }) {
  const env = kontrolleraArgument({
    cli,
    kopia,
    prompt,
    modell,
    effort,
    profil,
    tidsgransMs,
    miljo,
  });
  const argument = [
    'exec',
    '--strict-config',
    '--ephemeral',
    '--json',
    '--color',
    'never',
    '--model',
    modell,
    '--cd',
    kopia,
    '-c',
    'forced_login_method="chatgpt"',
    '-c',
    'model_provider="openai"',
    '-c',
    `model_reasoning_effort=${JSON.stringify(effort)}`,
    '-c',
    `default_permissions=${JSON.stringify(profil)}`,
    '-c',
    'approval_policy="never"',
    '-c',
    'analytics.enabled=false',
    '-c',
    'web_search="disabled"',
    '-c',
    'mcp_servers={}',
    '--disable',
    'enable_mcp_apps',
    '--disable',
    'multi_agent',
    '--disable',
    'multi_agent_v2',
    '--disable',
    'skill_mcp_dependency_install',
    '--enable',
    'hooks',
    '-',
  ];
  return new Promise((resolve) => {
    const start = performance.now();
    const stdout = [];
    const stderr = [];
    let antalByte = 0;
    let avbrottsorsak = null;
    let tradStopp = null;
    let processAvslutad = false;
    let processkod = null;
    let processignal = null;
    let avslutad = false;
    let stangningsfrist;
    let tid;
    let child;
    let taskkill;

    function slutfor() {
      if (avslutad) return;
      avslutad = true;
      clearTimeout(tid);
      clearTimeout(stangningsfrist);
      resolve(
        gorUtfall({
          modell,
          kortidMs: Math.round(performance.now() - start),
          exitkod: processkod,
          signal: processignal,
          avbrottsorsak,
          processAvslutad,
          tradStopp,
          stdout,
          stderr,
        }),
      );
    }

    function avbryt(orsak) {
      if (avbrottsorsak || avslutad) return;
      avbrottsorsak = orsak;
      tradStopp = 'ej-verifierat';
      const windows = process.env.SystemRoot || 'C:\\Windows';
      if (child.pid && child.exitCode === null && child.signalCode === null) {
        try {
          taskkill = spawn(
            join(windows, 'System32', 'taskkill.exe'),
            ['/PID', String(child.pid), '/T', '/F'],
            {
              stdio: 'ignore',
              windowsHide: true,
              env: { SYSTEMROOT: windows, WINDIR: windows },
            },
          );
          taskkill.once('error', () => child.kill());
          taskkill.once('close', (kod) => {
            if (kod === 0) tradStopp = 'taskkill-bekraftat';
            else if (!processAvslutad) child.kill();
            if (processAvslutad) slutfor();
          });
        } catch {
          child.kill();
        }
      }
      stangningsfrist = setTimeout(() => {
        taskkill?.unref();
        child.stdout.destroy();
        child.stderr.destroy();
        child.stdin.destroy();
        child.unref();
        slutfor();
      }, avbrottsfristMs);
    }

    try {
      child = spawn(cli, argument, {
        cwd: kopia,
        env,
        shell: false,
        windowsHide: true,
        stdio: ['pipe', 'pipe', 'pipe'],
      });
    } catch {
      slutfor();
      return;
    }
    function samla(buffertar, data) {
      if (avbrottsorsak) return;
      antalByte += data.length;
      if (antalByte > maxUtdataByte) {
        avbryt('utdatagrans');
        return;
      }
      buffertar.push(data);
    }
    child.stdout.on('data', (data) => samla(stdout, data));
    child.stderr.on('data', (data) => samla(stderr, data));
    child.stdin.on('error', () => {});
    child.once('error', slutfor);
    child.once('close', (kod, signal) => {
      processkod = kod;
      processignal = signal;
      processAvslutad = true;
      if (!avbrottsorsak || tradStopp === 'taskkill-bekraftat') slutfor();
    });
    tid = setTimeout(() => avbryt('tidsgrans'), tidsgransMs);
    child.stdin.end(prompt, 'utf8');
  });
}
