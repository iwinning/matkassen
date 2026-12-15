import { Faker, en } from '@faker-js/faker';
import { lstatSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const kantfall = [
  'ett-namn',
  'bindestreck',
  'apostrof',
  'svenska-tecken',
  'internationella-tecken',
  'langt-namn',
  'flera-mellanslag',
  'postnummer-min',
  'postnummer-max',
  'postnummer-under',
  'postnummer-over',
  'fraktgrans',
  'forsta-kop',
  'aterkommande-kop',
  'valkomstkod-ateranvand',
  'rabatt-sista-dag',
  'rabatt-dagen-efter',
] as const;

type Kategori = 'normal' | (typeof kantfall)[number];
type Typ = 'normalt' | 'giltigt-kantfall' | 'negativt-kantfall';
type Kasse = 'snabb' | 'vego' | 'familj';
type Rabattkod = 'VALKOMMEN20' | 'HOST10' | 'SOMMAR15';
type Bestallningsuppgifter = {
  kasse: Kasse;
  antal: number;
  vecka: string;
  rabattkod: Rabattkod | null;
  skapad: string;
} & (
  | { status: 'BETALD' | 'AVBOKAD'; felkod: null }
  | { status: 'AVVISAD'; felkod: 'RABATTKOD_BARA_FORSTA' | 'RABATTKOD_UTGANGEN' }
);

type Kundrad = {
  id: string;
  namn: string;
  epost: string;
  postnummer: string;
  allergier: string[];
  kategori: Kategori;
  typ: Typ;
};

type Bestallningsrad = Bestallningsuppgifter & { id: string; kundId: string };
type Installningar = { antal: number; seed: number; kantfallProcent: number };
type Scenario = { kategori: Kategori; nummer: number };

export type Testdata = {
  schemaversion: 1;
  installningar: Installningar;
  kunder: Kundrad[];
  bestallningsrader: Bestallningsrad[];
};

const testdatamapp = resolve(fileURLToPath(new URL('../testdata/', import.meta.url)));
const sortersKassar = [
  { value: 'snabb', weight: 35 },
  { value: 'vego', weight: 45 },
  { value: 'familj', weight: 20 },
] as const;
const kvantiteter = [
  { value: 1, weight: 65 },
  { value: 2, weight: 25 },
  { value: 3, weight: 10 },
];
const orderdatum = ['2026-11-04T12:00:00.000Z', '2026-11-05T12:00:00.000Z'];
const leveransveckor = ['2026-W46', '2026-W47', '2026-W48'];

export function kontrolleraInstallningar(installningar: Installningar): void {
  const { antal, seed, kantfallProcent } = installningar;
  if (!Number.isInteger(antal) || antal < 1 || antal > 10000) {
    throw new Error('Antal måste vara ett heltal mellan 1 och 10000.');
  }
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) {
    throw new Error('Seed måste vara ett heltal mellan 0 och 4294967295.');
  }
  if (!Number.isFinite(kantfallProcent) || kantfallProcent < 0 || kantfallProcent > 100) {
    throw new Error('Kantfallsandelen måste vara mellan 0 och 100 procent.');
  }
}

export function testdatafil(sokvag: string, skapaMapp = false): string {
  const matchning = /^testdata\/([a-zA-Z0-9][a-zA-Z0-9-]*\.json)$/.exec(sokvag);
  if (!matchning) throw new Error('Ange en lokal JSON-fil under testdata/ med ett enkelt filnamn.');
  const namn = matchning[1];
  if (/^(?:con|prn|aux|nul|com[0-9]|lpt[0-9])\.json$/i.test(namn)) {
    throw new Error('Ange ett filnamn som fungerar på Windows.');
  }
  if (skapaMapp) mkdirSync(testdatamapp, { recursive: true });
  if (!lstatSync(testdatamapp).isDirectory()) throw new Error('testdata/ måste vara en vanlig mapp.');
  const fil = resolve(testdatamapp, namn);
  if (!skapaMapp && !lstatSync(fil).isFile()) throw new Error('Testdatafilen måste vara en vanlig fil.');
  return fil;
}

function typAv(kategori: Kategori): Typ {
  switch (kategori) {
    case 'normal':
      return 'normalt';
    case 'postnummer-under':
    case 'postnummer-over':
    case 'valkomstkod-ateranvand':
    case 'rabatt-dagen-efter':
      return 'negativt-kantfall';
    default:
      return 'giltigt-kantfall';
  }
}

function namnFor(kategori: Kategori, nummer: number): string {
  switch (kategori) {
    case 'ett-namn':
      return `Testmononym${nummer}`;
    case 'bindestreck':
      return 'Test-Alpha Prov-Beta';
    case 'apostrof':
      return "Test'Alpha Prov'Beta";
    case 'svenska-tecken':
      return 'Å-Testkund ÄÖ-Prov';
    case 'internationella-tecken':
      return '𐐷-Testkund Łøñg-Prov';
    case 'langt-namn':
      return `Test${'a'.repeat(120)} Prov${'b'.repeat(120)}`;
    case 'flera-mellanslag':
      return 'Testkund   Provnamn';
    default:
      return `Testkund Prov-${nummer}`;
  }
}

function postnummerFor(kategori: Kategori, faker: Faker): string {
  switch (kategori) {
    case 'postnummer-min':
      return '10000';
    case 'postnummer-max':
      return '19999';
    case 'postnummer-under':
      return '09999';
    case 'postnummer-over':
      return '20000';
    default:
      return String(faker.number.int({ min: 10001, max: 19998 }));
  }
}

function skapaBestallningar(scenario: Scenario, faker: Faker): Bestallningsuppgifter[] {
  const forsta: Bestallningsuppgifter = {
    kasse: faker.helpers.weightedArrayElement([...sortersKassar]),
    antal: faker.helpers.weightedArrayElement(kvantiteter),
    vecka: faker.helpers.arrayElement(leveransveckor),
    rabattkod: null,
    skapad: orderdatum[0],
    status: 'BETALD',
    felkod: null,
  };
  const andra = { ...forsta, skapad: orderdatum[1] };

  switch (scenario.kategori) {
    case 'postnummer-under':
    case 'postnummer-over':
      // Registreringen ska avvisas innan en kund kan beställa.
      return [];
    case 'fraktgrans':
      return [{ ...forsta, kasse: 'snabb', antal: 2 }];
    case 'forsta-kop':
      return [{ ...forsta, rabattkod: 'VALKOMMEN20' }];
    case 'aterkommande-kop':
      return [{ ...forsta, rabattkod: 'VALKOMMEN20' }, andra];
    case 'valkomstkod-ateranvand':
      return [
        forsta,
        { ...andra, rabattkod: 'VALKOMMEN20', status: 'AVVISAD', felkod: 'RABATTKOD_BARA_FORSTA' },
      ];
    case 'rabatt-sista-dag':
    case 'rabatt-dagen-efter': {
      const efter = scenario.kategori === 'rabatt-dagen-efter';
      const sommar = scenario.nummer % 2 === 0;
      const datum = sommar
        ? (efter ? '2026-09-01' : '2026-08-31')
        : (efter ? '2027-01-01' : '2026-12-31');
      const uppgifter = {
        ...forsta,
        rabattkod: sommar ? 'SOMMAR15' as const : 'HOST10' as const,
        skapad: `${datum}T12:00:00.000Z`,
        vecka: sommar ? '2026-W37' : '2027-W01',
      };
      return [efter ? {
        ...uppgifter, status: 'AVVISAD', felkod: 'RABATTKOD_UTGANGEN',
      } : uppgifter];
    }
    default: {
      // Vikterna är syntetiska arbetsantaganden.
      const status = faker.number.int({ min: 1, max: 100 }) <= 10 ? 'AVBOKAD' : 'BETALD';
      const rader: Bestallningsuppgifter[] = [{ ...forsta, status }];
      if (scenario.kategori === 'normal' && faker.number.int({ min: 1, max: 100 }) <= 20) {
        rader.push({ ...andra, kasse: faker.helpers.weightedArrayElement([...sortersKassar]) });
      }
      return rader;
    }
  }
}

export function skapaTestdata(installningar: Installningar): Testdata {
  kontrolleraInstallningar(installningar);
  const { antal, seed, kantfallProcent } = installningar;
  const antalKantfall = Math.round(antal * kantfallProcent / 100);
  const faker = new Faker({ locale: [en] });
  faker.seed(seed);

  const tilldelning = faker.helpers.shuffle(Array.from({ length: antal }, (_, index): Scenario => ({
    kategori: index < antalKantfall ? kantfall[index % kantfall.length] : 'normal',
    nummer: Math.floor(index / kantfall.length),
  })));
  const kunder: Kundrad[] = [];
  const bestallningsrader: Bestallningsrad[] = [];

  for (const [index, scenario] of tilldelning.entries()) {
    const nummer = index + 1;
    const id = `syn-k-${seed}-${nummer}`;
    const allergi = faker.number.int({ min: 1, max: 100 });
    kunder.push({
      id,
      namn: namnFor(scenario.kategori, nummer),
      epost: `${id}@example.invalid`,
      postnummer: postnummerFor(scenario.kategori, faker),
      allergier: allergi <= 75 ? [] : allergi <= 95 ? ['TEST-ALLERGI-A'] : ['TEST-ALLERGI-A', 'TEST-ALLERGI-B'],
      kategori: scenario.kategori,
      typ: typAv(scenario.kategori),
    });

    for (const bestallning of skapaBestallningar(scenario, faker)) {
      bestallningsrader.push({
        id: `syn-b-${seed}-${bestallningsrader.length + 1}`,
        kundId: id,
        ...bestallning,
      });
    }
  }

  return { schemaversion: 1, installningar, kunder, bestallningsrader };
}

function antalPer<T>(rader: T[], valj: (rad: T) => string): Record<string, number> {
  const resultat: Record<string, number> = {};
  for (const rad of rader) {
    const varde = valj(rad);
    resultat[varde] = (resultat[varde] ?? 0) + 1;
  }
  return resultat;
}

export function summeraTestdata(data: Testdata) {
  const antal = data.kunder.length;
  const typer = antalPer(data.kunder, (kund) => kund.typ);
  const kategorier = antalPer(data.kunder, (kund) => kund.kategori);
  const kantfallTotalt = (typer['giltigt-kantfall'] ?? 0) + (typer['negativt-kantfall'] ?? 0);
  const statusar = antalPer(data.bestallningsrader, (order) => order.status);

  return {
    ...data.installningar,
    antalBestallningar: (statusar.BETALD ?? 0) + (statusar.AVBOKAD ?? 0),
    antalAvvisadeBestallningsforsok: statusar.AVVISAD ?? 0,
    antalKantfall: kantfallTotalt,
    uppnaddKantfallsandelProcent: kantfallTotalt * 100 / antal,
    perTyp: typer,
    perKategori: Object.fromEntries(['normal', ...kantfall].map((kategori) => [
      kategori,
      { antal: kategorier[kategori] ?? 0, procent: (kategorier[kategori] ?? 0) * 100 / antal },
    ])),
    postnummerprefix: antalPer(data.kunder, (kund) => kund.postnummer.slice(0, 2)),
    allergiuppgifterPerKund: antalPer(data.kunder, (kund) => String(kund.allergier.length)),
    bestallningsrader: {
      statusar,
      kassor: antalPer(data.bestallningsrader, (order) => order.kasse),
      kvantiteter: antalPer(data.bestallningsrader, (order) => String(order.antal)),
      leveransveckor: antalPer(data.bestallningsrader, (order) => order.vecka),
      rabattkoder: antalPer(data.bestallningsrader, (order) => order.rabattkod ?? 'ingen'),
    },
  };
}

function korCli(): void {
  const { values } = parseArgs({
    options: {
      antal: { type: 'string', default: '1000' },
      seed: { type: 'string', default: '42' },
      kantfall: { type: 'string', default: '10' },
      ut: { type: 'string' },
    },
  });
  const tal = (text: string): number => /^\d+(?:\.\d+)?$/.test(text) ? Number(text) : NaN;
  const data = skapaTestdata({
    antal: tal(values.antal),
    seed: tal(values.seed),
    kantfallProcent: tal(values.kantfall),
  });
  const ut = values.ut ?? `testdata/matkassen-${data.installningar.antal}-${data.installningar.seed}.json`;
  writeFileSync(testdatafil(ut, true), `${JSON.stringify(data, null, 2)}\n`, { flag: 'wx' });
  console.log(JSON.stringify({ fil: ut, ...summeraTestdata(data) }, null, 2));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    korCli();
  } catch (fel) {
    const kod = (fel as NodeJS.ErrnoException).code;
    if (kod === 'EEXIST') {
      console.error('Testdatafilen finns redan. Välj ett nytt namn med --ut.');
    } else {
      console.error('Kunde inte generera testdata.', kod ?? (fel as Error).message);
    }
    process.exitCode = 1;
  }
}
