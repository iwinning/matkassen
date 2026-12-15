import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { isDeepStrictEqual, parseArgs } from 'node:util';
import { Bestallningar } from '../src/bestallningar';
import { Fel } from '../src/fel';
import { etikett, Kundregister, type Kund } from '../src/kunder';
import { frakt } from '../src/pris';
import { skapaTestdata, summeraTestdata, testdatafil, type Testdata } from './gen-testdata';

type Avvikelse = {
  radId: string;
  seed: number;
  kategori: string;
  funktion: string;
  krav: string;
  forvantat: string;
  faktiskt: string;
};

function lasTestdata(innehall: Buffer): Testdata {
  const kandidat = JSON.parse(innehall.toString('utf8')) as Partial<Testdata> | null;
  if (!kandidat || kandidat.schemaversion !== 1 || !kandidat.installningar) {
    throw new Error('Testdatafilen har okänd struktur.');
  }
  const { antal, seed, kantfallProcent } = kandidat.installningar;
  const reproducerad = skapaTestdata({ antal, seed, kantfallProcent });
  if (!isDeepStrictEqual(kandidat, reproducerad)) {
    throw new Error('Innehållet matchar inte generatorns resultat för angivna inställningar.');
  }
  return reproducerad;
}

function kontrolleraRelationer(data: Testdata) {
  const kundId = new Set(data.kunder.map((kund) => kund.id));
  const adresser = new Set(data.kunder.map((kund) => kund.epost.toLowerCase()));
  const orderId = new Set(data.bestallningsrader.map((order) => order.id));
  const foraldrar = new Set(data.bestallningsrader.map((order) => order.kundId));
  const dubbletter = {
    kundId: data.kunder.length - kundId.size,
    epost: data.kunder.length - adresser.size,
    orderId: data.bestallningsrader.length - orderId.size,
  };
  const brutnaRelationer = data.bestallningsrader.filter((order) => !kundId.has(order.kundId)).length;
  const saknadeOrderrelationer = data.kunder.filter((kund) =>
    !foraldrar.has(kund.id) && kund.kategori !== 'postnummer-under' && kund.kategori !== 'postnummer-over',
  ).length;
  const adresserUtanforTestdoman = data.kunder.filter((kund) => !kund.epost.endsWith('@example.invalid')).length;
  if (Object.values(dubbletter).some((antal) => antal > 0) || brutnaRelationer > 0 ||
      saknadeOrderrelationer > 0 || adresserUtanforTestdoman > 0) {
    throw new Error('Testdata innehåller dubbletter, felaktiga relationer eller en extern e-postdomän.');
  }
  return {
    godkand: true,
    dubbletter,
    brutnaRelationer,
    saknadeOrderrelationer,
    adresserUtanforTestdoman,
    negativaKunderUtanOrder: data.kunder.length - foraldrar.size,
    matcharSyntetiskGenerator: true,
  };
}

function beskrivetFel(fel: unknown): string {
  if (fel instanceof Fel) return fel.kod;
  return fel instanceof Error ? fel.name : 'Okänt fel';
}

function unicodevarden(text: string): string {
  return Array.from(text, (tecken) =>
    `U+${tecken.codePointAt(0)?.toString(16).toUpperCase().padStart(4, '0')}`,
  ).join(' ');
}

function granskaEtikett(kund: Kund): { forvantat: string; faktiskt: string } | undefined {
  const delar = kund.namn.split(/\s+/u);
  try {
    const faktiskt = etikett(kund);
    if (delar.length === 1) return;
    const initial = Array.from(delar[0])[0].toUpperCase();
    const forvantat = `${initial}. ${delar.at(-1)?.toUpperCase()}, ${kund.postnummer}`;
    if (faktiskt !== forvantat) {
      return {
        forvantat: `Etikettens initial: ${unicodevarden(initial)}`,
        faktiskt: `Etikettens initial: ${unicodevarden(faktiskt.split('.')[0])}`,
      };
    }
  } catch (fel) {
    return {
      forvantat: 'En registrerad kund kan få en etikett utan att funktionen avbryts.',
      faktiskt: beskrivetFel(fel),
    };
  }
}

async function provaMatkassen(data: Testdata) {
  const register = new Kundregister();
  const kundnummer = new Map<string, string>();
  const kategoriPerKund = new Map<string, string>();
  const seed = data.installningar.seed;
  const avvikelser: Avvikelse[] = [];
  const etikettfynd = new Map<string, Avvikelse & { antal: number }>();
  let registrerade = 0;
  let avvisadeRegistreringar = 0;
  let godkandaEtiketter = 0;
  let debiteringar = 0;
  let aterbetalningar = 0;
  let sparadeBestallningar = 0;
  let avbokadeBestallningar = 0;
  let avvisadeBestallningar = 0;

  const bestallningar = new Bestallningar(
    register,
    {
      debitera: async () => ({ referens: `syntetisk-betalning-${++debiteringar}` }),
      aterbetala: async () => { aterbetalningar++; },
    },
    { skicka: async () => {} },
  );

  for (const rad of data.kunder) {
    kategoriPerKund.set(rad.id, rad.kategori);
    const forvantadFelkod = rad.kategori === 'postnummer-under' || rad.kategori === 'postnummer-over'
      ? 'UTANFOR_LEVERANSOMRADE' : undefined;
    const underlag = {
      radId: rad.id, seed, kategori: rad.kategori, funktion: 'Kundregister.registrera',
      krav: forvantadFelkod ? 'US-3.3' : 'US-3.1',
    };
    let kund: Kund;
    try {
      kund = register.registrera(rad);
    } catch (fel) {
      const faktiskt = beskrivetFel(fel);
      if (faktiskt === forvantadFelkod) avvisadeRegistreringar++;
      else avvikelser.push({ ...underlag, forvantat: forvantadFelkod ?? 'Registrerad kund', faktiskt });
      continue;
    }
    if (forvantadFelkod) {
      avvikelser.push({ ...underlag, forvantat: forvantadFelkod, faktiskt: 'Registrerad kund' });
      continue;
    }
    registrerade++;
    kundnummer.set(rad.id, kund.id);
    const etikettavvikelse = granskaEtikett(kund);
    if (!etikettavvikelse) {
      godkandaEtiketter++;
      continue;
    }
    const fynd = etikettfynd.get(rad.kategori);
    if (fynd) fynd.antal++;
    else etikettfynd.set(rad.kategori, {
      ...underlag, funktion: 'etikett', krav: 'US-3.6', ...etikettavvikelse, antal: 1,
    });
  }

  for (const order of data.bestallningsrader) {
    const kundId = kundnummer.get(order.kundId);
    const kategori = kategoriPerKund.get(order.kundId) ?? 'saknas';
    const underlag = {
      radId: order.id, seed, kategori, funktion: 'Bestallningar.lagg',
      krav: order.felkod === 'RABATTKOD_BARA_FORSTA' ? 'US-2.3' :
        order.felkod === 'RABATTKOD_UTGANGEN' || kategori === 'rabatt-sista-dag' ? 'US-2.4' :
        order.status === 'AVBOKAD' ? 'US-4.1' : 'US-1.1',
      forvantat: order.felkod ?? order.status,
    };
    if (!kundId) {
      avvikelser.push({ ...underlag, faktiskt: 'Registrerad kund saknas' });
      continue;
    }
    const tidigareDebiteringar = debiteringar;
    const skapad = new Date(order.skapad);
    try {
      const resultat = await bestallningar.lagg({
        kundId,
        kasse: order.kasse,
        antal: order.antal,
        vecka: order.vecka,
        rabattkod: order.rabattkod ?? undefined,
      }, skapad);
      if (order.status === 'AVBOKAD') {
        const tioMinuterSenare = new Date(skapad.getTime() + 10 * 60000);
        await bestallningar.avboka(resultat.id, tioMinuterSenare);
      }
      if (resultat.status === order.status) {
        sparadeBestallningar++;
        if (resultat.status === 'AVBOKAD') avbokadeBestallningar++;
      } else {
        avvikelser.push({ ...underlag, faktiskt: resultat.status });
      }
      if (kategori === 'fraktgrans' && (resultat.attBetalaOre !== 80000 || resultat.fraktOre !== 0)) {
        avvikelser.push({
          ...underlag,
          krav: 'US-2.5',
          forvantat: '80 000 öre att betala och 0 öre frakt',
          faktiskt: `${resultat.attBetalaOre} öre att betala och ${resultat.fraktOre} öre frakt`,
        });
      }
    } catch (fel) {
      const faktiskt = beskrivetFel(fel);
      if (faktiskt === order.felkod && debiteringar === tidigareDebiteringar) avvisadeBestallningar++;
      else avvikelser.push({
        ...underlag,
        faktiskt: debiteringar === tidigareDebiteringar ? faktiskt : `${faktiskt} efter debitering`,
      });
    }
  }

  const fraktgrans = [
    { summaOre: 79999, forvantadFraktOre: 5900 },
    { summaOre: 80000, forvantadFraktOre: 0 },
    { summaOre: 80001, forvantadFraktOre: 0 },
  ].map((prov) => ({ ...prov, faktiskFraktOre: frakt(prov.summaOre) }));
  const etikettavvikelser = [...etikettfynd.values()];
  return {
    registrering: { registrerade, avvisadeSomVantat: avvisadeRegistreringar },
    bestallningar: {
      sparadeBestallningar, avbokadeBestallningar, avvisadeSomVantat: avvisadeBestallningar,
      simuleradeDebiteringar: debiteringar, simuleradeAterbetalningar: aterbetalningar,
      fraktgrans,
    },
    etikett: {
      godkanda: godkandaEtiketter,
      avvikelser: etikettavvikelser,
      antalBerorda: etikettavvikelser.reduce((antal, fynd) => antal + fynd.antal, 0),
    },
    ovrigaAvvikelser: avvikelser,
    ansvarForEtikettensEnordsformat: 'US-3.6 anger inget exakt etikettformat för namn med ett ord.',
  };
}

async function korCli(): Promise<void> {
  const { values } = parseArgs({ options: { in: { type: 'string' } } });
  if (!values.in) throw new Error('Ange en testdatafil med --in testdata/filnamn.json.');
  const innehall = readFileSync(testdatafil(values.in));
  const data = lasTestdata(innehall);
  const datakvalitet = kontrolleraRelationer(data);
  const summering = summeraTestdata(data);
  const prov = await provaMatkassen(data);

  console.log(JSON.stringify({
    fil: values.in,
    sha256: createHash('sha256').update(innehall).digest('hex'),
    ...summering,
    lararensMinimumKantfallUppfyllt: summering.uppnaddKantfallsandelProcent >= 5,
    datakvalitet,
    prov,
  }, null, 2));
}

korCli().catch((fel: NodeJS.ErrnoException) => {
  console.error('Kunde inte verifiera testdata.', fel.code ?? fel.message);
  process.exitCode = 1;
});
