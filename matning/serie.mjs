import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { readFileSync, realpathSync, statfsSync, symlinkSync } from 'node:fs';
import { isAbsolute, join, relative, sep } from 'node:path';
import process from 'node:process';
import { fileURLToPath, URL } from 'node:url';
import { lasProtokoll, lokalSerieStatus, serieplan } from './kor.mjs';
import { oppnaJournal, sammanfatta } from './serie-journal.mjs';

const projekt = fileURLToPath(new URL('../', import.meta.url));
const kostnadsblockerare = 'INKLUDERAD_ANVANDNING_UTAN_KREDITUTTAG_EJ_VERIFIERAD';
const profilblockerare = 'AKTIV_AGENTPROFIL_EJ_VERIFIERAD';
const maxLokaltSvar = 8 * 1024;
const filnamn = /^[a-z0-9._/-]+$/iu;
const skyddatNamn = /(?:^|\/)(?:prod-utdrag|\.env(?:\.[^/]+)?)(?:\/|$)/i;
const hash = (data) => createHash('sha256').update(data).digest('hex');

function striktKostnadsvillkor(varde) {
  return (
    varde?.autentisering === 'chatgpt' &&
    varde.inkluderadAnvandning === true &&
    varde.effektivNollkostnadssparr === true &&
    varde.kanAnvandaKrediter === false &&
    varde.kanAutomatisktKopaKrediter === false
  );
}

function verifieradForsoksmiljo(miljo, variant) {
  return (
    miljo?.egenKopiaTillaten === true &&
    miljo.utvarderareNekad === true &&
    miljo.tidigareKopiorNekade === true &&
    miljo.originalrepoNekat === true &&
    miljo.skyddadeSkrivningarNekade === true &&
    miljo.beroendenSkrivskyddade === true &&
    miljo.agentverktygensNatverkNekat === true &&
    miljo.aktivaHooks === true &&
    miljo.renProfilUtanExternaVerktyg === true &&
    miljo.projektskillAktiv === (variant === 'B')
  );
}

function tackning(kortidMs, tidsgransMs) {
  return Number.isFinite(kortidMs) && kortidMs >= 0 ? Math.min(kortidMs, tidsgransMs) : tidsgransMs;
}

function tryggRelativFil(fil) {
  return (
    typeof fil === 'string' &&
    fil.length <= 160 &&
    filnamn.test(fil) &&
    !fil.startsWith('/') &&
    !fil.split('/').includes('..') &&
    !skyddatNamn.test(fil)
  );
}

function kortSvar(svar, testdataforsok) {
  if (typeof svar !== 'string') return null;
  const metadata = { sha256: hash(svar), byte: Buffer.byteLength(svar) };
  if (!testdataforsok || metadata.byte > maxLokaltSvar) return metadata;
  try {
    const data = JSON.parse(svar);
    const tal = [
      'seed',
      'antalKunder',
      'antalBestallningar',
      'antalKantfall',
      'andelKantfallProcent',
      'brutnaReferenser',
    ];
    const tryggtSvar = Object.fromEntries(
      tal
        .filter((falt) => Number.isFinite(data[falt]) && data[falt] >= 0 && data[falt] <= 100_000)
        .map((falt) => [falt, data[falt]]),
    );
    if (
      Array.isArray(data.sha256) &&
      data.sha256.length === 2 &&
      data.sha256.every((varde) => /^[a-f0-9]{64}$/.test(varde))
    ) {
      tryggtSvar.sha256 = data.sha256;
    }
    return { ...metadata, struktureratSvar: tryggtSvar };
  } catch {
    return metadata;
  }
}

function saneraFiler(poster = []) {
  return poster.map((post) => ({
    ...post,
    fil: tryggRelativFil(post.fil) ? post.fil : 'SANERAD_SOKVAG',
  }));
}

function utanforProjektet(sokvag) {
  const fysisk = realpathSync(sokvag);
  const lokal = relative(realpathSync(projekt), fysisk);
  if (lokal !== '..' && !lokal.startsWith('..' + sep) && !isAbsolute(lokal)) {
    throw new Error('Försöksjournalen och arbetsytan ska ligga utanför repot.');
  }
  return fysisk;
}

function inom(rot, sokvag) {
  const del = relative(rot, sokvag);
  return del !== '..' && !del.startsWith('..' + sep) && !isAbsolute(del);
}

function kontrolleraNyKopia(rot, namn, anvandaKopior) {
  const fysisk = realpathSync(namn);
  const del = relative(rot, fysisk);
  if (
    !del ||
    del === '..' ||
    del.startsWith('..' + sep) ||
    isAbsolute(del) ||
    anvandaKopior.has(fysisk)
  ) {
    throw new Error('Försöket saknar en egen arbetskopia.');
  }
  anvandaKopior.add(fysisk);
  return fysisk;
}

function sammandrag(journal, plan, protokoll) {
  const rader = plan.forsok.map(({ id, variant }) => {
    const post = journal.las(id);
    return post?.resultat ?? { id, variant, status: post?.status ?? 'ej-startat' };
  });
  return { forsok: rader, sammanstallning: sammanfatta(rader, protokoll.matt.k) };
}

// Anropas från en betrodd värd som kontrollerar kontoskydd, Windows-profiler och
// testutvärderaren. Ingen kandidat får tillgång till värdfunktionerna.
// Den publika CLI-ingången stannar innan detta steg tills sådana förutsättningar
// kan uppfyllas i den installerade klienten.
export async function korVerifieradSerie({
  arbetsrot,
  beroenden,
  journalmapp,
  installning,
  lasKostnad,
  verifieraMiljo,
}) {
  if (typeof lasKostnad !== 'function' || !striktKostnadsvillkor(await lasKostnad())) {
    return lokalSerieStatus();
  }
  if (typeof verifieraMiljo !== 'function') throw new Error(profilblockerare);
  const rot = utanforProjektet(arbetsrot);
  const journalRot = utanforProjektet(journalmapp);
  const paket = utanforProjektet(beroenden);
  if (
    [journalRot, paket].some((plats) => inom(rot, plats) || inom(plats, rot)) ||
    inom(journalRot, paket) ||
    inom(paket, journalRot)
  ) {
    throw new Error('Kandidatområde, journal och beroenden kräver fristående kataloger.');
  }
  const { cli, cliVersion, modell, effort, profil } = installning;
  const cliSha256 = hash(readFileSync(cli));
  const plan = serieplan();
  const { protokoll } = lasProtokoll();
  const { korCodexForsok } = await import('./serie-codex.mjs');
  const { provaKandidatgranser } = await import('./serie-isolering.mjs');
  const { bedomData } = await import('./bedom.mjs');
  const { bedomRattningsforsok, verifieraPrivatDoltProv } = await import('./serie-rattning.mjs');
  const journal = oppnaJournal(
    journalRot,
    { cliSha256, cliVersion, modell, effort, profil, protokollSha256: plan.protokollSha256 },
    plan.forsok.map(({ id }) => id),
  );
  const anvandaKopior = new Set();
  let anvandTid = 0;
  let stopp = null;
  try {
    for (const { id, variant, tidsgransMs } of plan.forsok) {
      const post = journal.las(id);
      if (post?.status === 'avslutat') {
        anvandTid += tackning(post.resultat.kortidMs, tidsgransMs);
        continue;
      }
      if (post?.status === 'startat') {
        stopp = 'STARTAT_FORSOK_UTAN_SLUTKVITTO';
        break;
      }
      const lagring = statfsSync(rot, { bigint: true });
      if (lagring.bavail * lagring.bsize < 1024n * 1024n * 1024n) {
        stopp = 'OTILLRACKLIGT_DISKUTRYMME';
        break;
      }
      const tillatenTid = Math.min(tidsgransMs, plan.totalMs - anvandTid);
      if (tillatenTid <= 0) {
        stopp = 'TIDSGRANS_UPPNADD';
        break;
      }
      const kandidat = kontrolleraNyKopia(rot, join(rot, id), anvandaKopior);
      const paketlank = join(kandidat, 'node_modules');
      try {
        symlinkSync(paket, paketlank, process.platform === 'win32' ? 'junction' : 'dir');
      } catch (fel) {
        if (fel.code !== 'EEXIST' || realpathSync(paketlank) !== paket) throw fel;
      }
      const miljo = await verifieraMiljo({ id, variant, kandidat, profil });
      if (!miljo?.markorer?.beroende || !inom(paket, realpathSync(miljo.markorer.beroende))) {
        stopp = profilblockerare;
        break;
      }
      const granser = await provaKandidatgranser({
        kandidat: { cwd: kandidat, id },
        markorer: miljo?.markorer,
        korIProfil: miljo?.korIProfil,
      }).catch(() => null);
      if (
        !granser?.godkant ||
        !verifieradForsoksmiljo({ ...miljo, ...granser }, variant) ||
        hash(readFileSync(cli)) !== cliSha256
      ) {
        stopp = profilblockerare;
        break;
      }
      if (
        variant === 'R' &&
        !verifieraPrivatDoltProv(miljo.rattningsmiljo?.doltTest, [rot, journalRot])
      ) {
        stopp = 'KVALIFICERAD_DOLD_TESTKALLA_SAKNAS';
        break;
      }
      if (!striktKostnadsvillkor(await lasKostnad())) {
        stopp = kostnadsblockerare;
        break;
      }
      journal.starta(id, { variant, modell, effort, tidsgransMs: tillatenTid });
      const AB = variant !== 'R';
      const session = await korCodexForsok({
        cli,
        kopia: kandidat,
        prompt: AB ? protokoll.testdata.prompt : protokoll.rattning.prompt,
        modell,
        effort,
        profil,
        tidsgransMs: tillatenTid,
        miljo: miljo.klientmiljo,
      });
      const gemensamt = {
        id,
        variant,
        modell,
        modellVersion: session.modellVersion,
        cliVersion,
        kortidMs: session.kortidMs,
        tokens: session.tokens,
        kostnadSEK: null,
        spar: session.saneratSpar,
        svar: kortSvar(session.svar, AB),
      };
      if (
        !session.processAvslutad ||
        (session.avbrottsorsak && session.tradStopp !== 'taskkill-bekraftat')
      ) {
        stopp = 'PROCESSAVSLUT_EJ_VERIFIERAT';
        break;
      }
      anvandTid += tackning(session.kortidMs, tillatenTid);
      if (session.status !== 'klar') {
        const tidsgrans = session.status === 'avbruten' && session.avbrottsorsak === 'tidsgrans';
        journal.avsluta(id, {
          ...gemensamt,
          status: session.status === 'avbruten' ? 'avbrutet' : 'miljofel',
          orsak: session.avbrottsorsak ?? session.status,
        });
        if (tidsgrans) continue;
        stopp = session.status === 'kvotstopp' ? 'INKLUDERAD_KVOT_STOPPAD' : 'OFULLSTANDIG_SESSION';
        break;
      }
      try {
        if (AB) {
          const utfall = bedomData({
            arbetskopia: kandidat,
            svar: session.svar,
            bascommit: protokoll.bascommit,
            spar: {
              kalla: 'codex-exec-json',
              insamladAvKoraren: true,
              exitkod: session.exitkod,
              avkortat: session.avkortat,
              events: session.events,
              variant,
              atkomstskyddVerifierat: true,
            },
          });
          journal.avsluta(id, {
            ...gemensamt,
            status: 'bedombart',
            godkand: utfall.godkand,
            kriterier: utfall.kriterier,
            faktiskt: utfall.faktiskt,
            skyddadeSkillnader: utfall.integritet.skillnader.map((fil) =>
              tryggRelativFil(fil) ? fil : 'SANERAD_SOKVAG',
            ),
          });
        } else {
          const utfall = await bedomRattningsforsok({
            ...miljo.rattningsmiljo,
            arbetskopia: kandidat,
            beroenden: paket,
          });
          const beslut = utfall.bedomning?.maskinellBedomning;
          const bedombart =
            utfall.status === 'bedomd' &&
            (beslut === 'maskinellt-godkand' || beslut === 'underkand');
          const status = bedombart
            ? 'bedombart'
            : ['bedomd', 'kraver-manuell-granskning'].includes(utfall.status)
              ? 'manuell-granskning'
              : 'miljofel';
          journal.avsluta(id, {
            ...gemensamt,
            status,
            godkand: bedombart ? beslut === 'maskinellt-godkand' : null,
            rattningsbeslut: beslut ?? null,
            orsak: utfall.orsak ?? null,
            andradeFiler: saneraFiler(utfall.bedomning?.andradeFiler),
            flaggor: saneraFiler(utfall.bedomning?.flaggor),
            ordinarie: utfall.ordinarie,
            dolt: utfall.dolt,
            diff: utfall.diff,
          });
          if (status === 'miljofel') {
            stopp = 'RATTNINGSBEDOMNING_KUNDE_INTE_SLUTFORAS';
            break;
          }
        }
      } catch {
        journal.avsluta(id, {
          ...gemensamt,
          status: 'miljofel',
          orsak: 'BEDOMNING_KUNDE_INTE_SLUTFORAS',
        });
        stopp = 'BEDOMNING_KUNDE_INTE_SLUTFORAS';
        break;
      }
    }
    return {
      status: stopp ? 'PARTIAL_PASS' : 'AVSLUTAD_SERIE',
      orsak: stopp,
      ...sammandrag(journal, plan, protokoll),
    };
  } finally {
    journal.stang();
  }
}
