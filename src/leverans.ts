import { Fel } from './fel';

// En leveransvecka skrivs som ISO-vecka, till exempel "2026-W46".
// Kassarna levereras på tisdagen i leveransveckan.

const VECKOFORMAT = /^(\d{4})-W(\d{2})$/;
const stockholmsTid = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Stockholm',
  timeZoneName: 'longOffset',
});

function stockholmsOffsetMs(tidpunkt: Date): number {
  const tidszon = stockholmsTid.formatToParts(tidpunkt).find(({ type }) => type === 'timeZoneName');
  if (tidszon?.value === 'GMT') return 0;
  const offset = /^GMT([+-])(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(tidszon?.value ?? '');
  if (!offset) throw new RangeError('Kunde inte läsa UTC-offset för Europe/Stockholm');

  const [, tecken, timmar, minuter, sekunder = '0'] = offset;
  const antalSekunder = Number(timmar) * 3600 + Number(minuter) * 60 + Number(sekunder);
  return antalSekunder * (tecken === '-' ? -1000 : 1000);
}

/** Måndagen i en ISO-vecka. */
export function mandagIVecka(vecka: string): Date {
  const traff = VECKOFORMAT.exec(vecka);
  if (!traff) throw new Fel('OGILTIG_VECKA', 400);
  const ar = Number(traff[1]);
  const nummer = Number(traff[2]);
  if (nummer < 1 || nummer > 53) throw new Fel('OGILTIG_VECKA', 400);

  // 4 januari ligger alltid i vecka 1.
  const fjardeJanuari = new Date(Date.UTC(ar, 0, 4));
  const veckodag = fjardeJanuari.getUTCDay() || 7;
  const mandag = new Date(fjardeJanuari);
  mandag.setUTCDate(fjardeJanuari.getUTCDate() - (veckodag - 1) + (nummer - 1) * 7);
  return mandag;
}

/** ISO-veckan som ett datum ligger i. */
export function isoVecka(datum: Date): string {
  const dag = new Date(Date.UTC(datum.getUTCFullYear(), datum.getUTCMonth(), datum.getUTCDate()));
  const veckodag = dag.getUTCDay() || 7;
  // Torsdagen i samma vecka avgör vilket år veckan hör till.
  dag.setUTCDate(dag.getUTCDate() + 4 - veckodag);
  const forstaJanuari = new Date(Date.UTC(dag.getUTCFullYear(), 0, 1));
  const nummer = Math.ceil(((dag.getTime() - forstaJanuari.getTime()) / 86400000 + 1) / 7);
  return `${dag.getUTCFullYear()}-W${String(nummer).padStart(2, '0')}`;
}

/**
 * Måndag kl. 00.00 i Stockholm är bryttid för beställning och avbokning.
 * Efter bryttiden skapas plocklistan och köket börjar packa.
 */
export function bryttid(vecka: string): Date {
  const mandag = mandagIVecka(vecka);
  const kalenderTid = mandag.getTime();
  const uppskattadMidnatt = new Date(kalenderTid - stockholmsOffsetMs(mandag));
  // Läs offset igen vid lokal midnatt ifall den ändrats före midnatt UTC.
  return new Date(kalenderTid - stockholmsOffsetMs(uppskattadMidnatt));
}

export function arForeBryttid(nu: Date, vecka: string): boolean {
  return nu.getTime() < bryttid(vecka).getTime();
}

/** De närmaste leveransveckorna som fortfarande går att beställa till. */
export function kommandeVeckor(nu: Date, antal = 3): string[] {
  const veckor: string[] = [];
  const dag = new Date(nu);
  while (veckor.length < antal) {
    const vecka = isoVecka(dag);
    if (arForeBryttid(nu, vecka) && !veckor.includes(vecka)) {
      veckor.push(vecka);
    }
    dag.setUTCDate(dag.getUTCDate() + 7);
  }
  return veckor;
}
