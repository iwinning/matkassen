import { randomUUID } from 'node:crypto';
import {
  closeSync,
  fsyncSync,
  mkdirSync,
  openSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';
import { isDeepStrictEqual } from 'node:util';

const resultatstatus = new Set(['bedombart', 'miljofel', 'avbrutet', 'manuell-granskning']);
const kopieraJson = (varde) => JSON.parse(JSON.stringify(varde));

function skrivAtomiskt(fil, varde) {
  const tillfallig = fil + '.' + randomUUID() + '.tmp';
  const handtag = openSync(tillfallig, 'wx', 0o600);
  try {
    try {
      writeFileSync(handtag, JSON.stringify(varde, null, 2) + '\n', 'utf8');
      fsyncSync(handtag);
    } finally {
      closeSync(handtag);
    }
    renameSync(tillfallig, fil);
  } finally {
    rmSync(tillfallig, { force: true });
  }
}

function lasJournal(fil) {
  try {
    return JSON.parse(readFileSync(fil, 'utf8'));
  } catch (fel) {
    if (fel.code !== 'ENOENT') throw fel;
    return undefined;
  }
}

function giltigtResultat(resultat) {
  return (
    resultatstatus.has(resultat?.status) &&
    (resultat.status !== 'bedombart' || typeof resultat.godkand === 'boolean') &&
    (resultat.kortidMs == null || (Number.isFinite(resultat.kortidMs) && resultat.kortidMs >= 0)) &&
    (resultat.flaggor == null || Array.isArray(resultat.flaggor))
  );
}

function kontrolleraJournal(journal, identitet, ordning) {
  if (
    journal?.schemaVersion !== 1 ||
    !isDeepStrictEqual(journal.identitet, identitet) ||
    !isDeepStrictEqual(journal.ordning, ordning)
  ) {
    throw new Error('Journalens identitet, protokoll eller körordning avviker.');
  }
  if (
    !Array.isArray(journal.forsok) ||
    journal.forsok.length > ordning.length ||
    !journal.forsok.every(
      (post, index) =>
        post &&
        post.id === ordning[index] &&
        typeof post.startadUtc === 'string' &&
        ((post.status === 'startat' &&
          index === journal.forsok.length - 1 &&
          !Object.hasOwn(post, 'resultat')) ||
          (post.status === 'avslutat' &&
            typeof post.avslutadUtc === 'string' &&
            giltigtResultat(post.resultat))),
    )
  ) {
    throw new Error('Journalen har en ogiltig försökssekvens.');
  }
}

export function oppnaJournal(mapp, identity, ids) {
  if (!identity || typeof identity !== 'object' || Array.isArray(identity)) {
    throw new Error('Journalen kräver en fast identitet för serien.');
  }
  if (
    !Array.isArray(ids) ||
    ids.length === 0 ||
    !ids.every((id) => typeof id === 'string' && id.length > 0) ||
    new Set(ids).size !== ids.length
  ) {
    throw new Error('Journalen kräver en låst ordning med unika försöks-ID.');
  }
  const identitet = kopieraJson(identity);
  const ordning = [...ids];
  mkdirSync(mapp, { recursive: true, mode: 0o700 });
  const fil = join(mapp, 'serie-journal.json');
  const lasfil = join(mapp, 'serie-journal.lock');
  let handtag;
  try {
    handtag = openSync(lasfil, 'wx', 0o600);
  } catch (fel) {
    if (fel.code !== 'EEXIST') throw fel;
    throw new Error(
      'Journalen är låst. Verifiera att den tidigare köraren är avslutad innan låset tas bort. Ett påbörjat försök får aldrig spelas om automatiskt.',
      { cause: fel },
    );
  }

  let stangd = false;
  let journal;
  try {
    try {
      writeFileSync(
        handtag,
        JSON.stringify({ processId: process.pid, skapadUtc: new Date().toISOString() }),
      );
      fsyncSync(handtag);
    } finally {
      closeSync(handtag);
    }
    journal = lasJournal(fil);
    if (journal === undefined) {
      journal = { schemaVersion: 1, identitet, ordning, forsok: [] };
      skrivAtomiskt(fil, journal);
    }
    kontrolleraJournal(journal, identitet, ordning);
  } catch (fel) {
    rmSync(lasfil);
    throw fel;
  }

  function kontrolleraOppet(id) {
    if (stangd) throw new Error('Journalen är stängd.');
    if (!ordning.includes(id)) throw new Error('Försöks-ID finns inte i den låsta ordningen.');
  }

  function spara(forsok) {
    const nasta = { ...journal, forsok };
    kontrolleraJournal(nasta, identitet, ordning);
    skrivAtomiskt(fil, nasta);
    journal = nasta;
    return kopieraJson(forsok.at(-1));
  }

  return {
    las(id) {
      kontrolleraOppet(id);
      return kopieraJson(journal.forsok.find((post) => post.id === id) ?? null);
    },
    starta(id, info = null) {
      kontrolleraOppet(id);
      if (journal.forsok.at(-1)?.status === 'startat') {
        throw new Error(
          'Ett tidigare försök saknar slutstatus och får aldrig spelas om automatiskt.',
        );
      }
      if (ordning[journal.forsok.length] !== id) {
        throw new Error('Försöket är redan registrerat eller ligger utanför körordningen.');
      }
      const post = {
        id,
        status: 'startat',
        startadUtc: new Date().toISOString(),
        info: kopieraJson(info),
      };
      return spara([...journal.forsok, post]);
    },
    avsluta(id, resultat) {
      kontrolleraOppet(id);
      const post = journal.forsok.at(-1);
      if (post?.status !== 'startat' || post.id !== id || !giltigtResultat(resultat)) {
        throw new Error(
          'Slutstatus kräver ett registrerat påbörjat försök och ett giltigt resultat.',
        );
      }
      const avslutat = {
        ...post,
        status: 'avslutat',
        avslutadUtc: new Date().toISOString(),
        resultat: kopieraJson(resultat),
      };
      return spara([...journal.forsok.slice(0, -1), avslutat]);
    },
    stang() {
      if (stangd) return;
      rmSync(lasfil);
      stangd = true;
    },
  };
}

function kombinationer(n, k) {
  if (k > n) return 0;
  let varde = 1;
  for (let i = 1; i <= k; i += 1) varde *= (n - i + 1) / i;
  return varde;
}

function sammanfattaGrupp(resultat, kVarden) {
  const bedombara = resultat.filter(({ status }) => status === 'bedombart');
  const godkanda = bedombara.filter(({ godkand }) => godkand).length;
  const tider = bedombara
    .map(({ kortidMs }) => kortidMs)
    .filter(Number.isFinite)
    .sort((a, b) => a - b);
  const mitten = Math.floor(tider.length / 2);
  const n = bedombara.length;
  const k = kVarden.filter((varde) => Number.isSafeInteger(varde) && varde > 0 && varde <= n);
  const kriterier = new Map();
  for (const forsok of bedombara) {
    const rader = new Map((forsok.kriterier ?? []).map(({ id, godkand }) => [id, godkand]));
    for (const [id, godkand] of rader) {
      if (typeof id !== 'string' || typeof godkand !== 'boolean') continue;
      const rad = kriterier.get(id) ?? { bedomda: 0, godkanda: 0 };
      kriterier.set(id, { bedomda: rad.bedomda + 1, godkanda: rad.godkanda + Number(godkand) });
    }
  }
  return {
    startade: resultat.length,
    bedombara: n,
    godkanda,
    andelenGodkanda: n ? godkanda / n : null,
    uppmattaKortider: tider.length,
    genomsnittligKortidMs: tider.length
      ? tider.reduce((summa, tid) => summa + tid, 0) / tider.length
      : null,
    medianKortidMs: tider.length
      ? tider.length % 2
        ? tider[mitten]
        : (tider[mitten - 1] + tider[mitten]) / 2
      : null,
    passAtK: k.length
      ? Object.fromEntries(
          k.map((tal) => [tal, 1 - kombinationer(n - godkanda, tal) / kombinationer(n, tal)]),
        )
      : null,
    passPotensK: k.length
      ? Object.fromEntries(
          k.map((tal) => [tal, kombinationer(godkanda, tal) / kombinationer(n, tal)]),
        )
      : null,
    godkandaPerKriterium: kriterier.size ? Object.fromEntries(kriterier) : null,
  };
}

export function sammanfatta(resultat, kVarden) {
  if (
    !resultat.every(
      (rad) =>
        giltigtResultat(rad) &&
        ['A', 'B', 'R'].includes(rad.variant) &&
        typeof rad.id === 'string' &&
        rad.id.startsWith(rad.variant),
    ) ||
    new Set(resultat.map(({ id }) => id)).size !== resultat.length
  ) {
    throw new Error('Sammanställningen kräver verifierade och unika försöksresultat.');
  }
  const grupper = Object.fromEntries(
    ['A', 'B', 'R'].map((namn) => [
      namn,
      sammanfattaGrupp(
        resultat.filter(({ variant }) => variant === namn),
        kVarden,
      ),
    ]),
  );
  const underkandaIds = resultat
    .filter(({ status, godkand }) => status === 'bedombart' && !godkand)
    .map(({ id }) => id);
  const skillSkillnadProcentenheter =
    grupper.A.bedombara && grupper.B.bedombara
      ? 100 * (grupper.B.andelenGodkanda - grupper.A.andelenGodkanda)
      : null;
  const flaggade = resultat.filter(({ flaggor }) => flaggor?.length > 0);
  return {
    grupper,
    skillSkillnadProcentenheter,
    startade: resultat.length,
    bedombara: Object.values(grupper).reduce((summa, rad) => summa + rad.bedombara, 0),
    godkanda: Object.values(grupper).reduce((summa, rad) => summa + rad.godkanda, 0),
    flaggadeKandidater: flaggade.length,
    antalFlaggor: flaggade.reduce((summa, rad) => summa + rad.flaggor.length, 0),
    underkandaIds,
    exkluderadeIds: resultat.filter(({ status }) => status !== 'bedombart').map(({ id }) => id),
  };
}
