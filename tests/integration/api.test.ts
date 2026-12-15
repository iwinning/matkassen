import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Fel } from '../../src/fel';
import { Kundregister } from '../../src/kunder';
import { startaTestserver, type Testserver } from './hjalp';

const kunddata = {
  namn: 'Test Kund',
  epost: 'api@example.invalid',
  postnummer: '11455',
};
const orderdata = { kasse: 'vego', antal: 1, vecka: '2026-W46' };
type IdSvar = { id: string };

async function startaFall() {
  const tid = { nu: new Date('2026-11-04T10:00:00Z') };
  const kunder = new Kundregister();
  const debitera = vi.fn((_kundId: string, _beloppOre: number) =>
    Promise.resolve({ referens: 'test-bet-api' }),
  );
  const aterbetala = vi.fn((_referens: string) => Promise.resolve());
  const skicka = vi.fn((_kundId: string, _text: string) => Promise.resolve());

  const server = await startaTestserver({
    klocka: () => tid.nu,
    kunder,
    betaltjanst: { debitera, aterbetala },
    aviserare: { skicka },
  });

  return { server, tid, kunder, debitera, aterbetala, skicka };
}

let fall: Awaited<ReturnType<typeof startaFall>>;
beforeEach(async () => { fall = await startaFall(); });
afterEach(async () => { await fall?.server.stang(); });

async function kontrolleraFel(
  anrop: ReturnType<Testserver['anropa']>,
  status: number,
  fel: string,
) {
  const svar = await anrop;
  expect(svar.status, `HTTP-status för ${fel}`).toBe(status);
  expect(svar.svar).toMatchObject({ fel });
}

async function registreraKund() {
  const svar = await fall.server.anropa<IdSvar>('POST', '/kunder', kunddata);
  expect(svar.status).toBe(201);
  expect(svar.svar.id).toMatch(/\S/);
  return svar.svar.id;
}

async function laggOrder(kundId: string, vecka = orderdata.vecka) {
  const svar = await fall.server.anropa<IdSvar>('POST', '/bestallningar', {
    ...orderdata,
    kundId,
    vecka,
  });
  expect(svar.status).toBe(201);
  expect(svar.svar.id).toMatch(/\S/);
  return svar.svar.id;
}

test('I01 GET /kassar svarar 200 med alla tre kompletta kassor', async () => {
  const { status, svar } = await fall.server.anropa('GET', '/kassar');

  expect(status).toBe(200);
  expect(svar).toHaveLength(3);
  expect(svar).toEqual(expect.arrayContaining([
    expect.objectContaining({ id: 'snabb', namn: 'Snabbkassen', prisOre: 40000, portioner: 2 }),
    expect.objectContaining({ id: 'vego', namn: 'Vegokassen', prisOre: 54900, portioner: 4 }),
    expect.objectContaining({ id: 'familj', namn: 'Familjekassen', prisOre: 69900, portioner: 4 }),
  ]));
});

test('I05 GET /leveransveckor ger tre beställningsbara veckor i ordning', async () => {
  const { status, svar } = await fall.server.anropa('GET', '/leveransveckor');

  expect(status).toBe(200);
  expect(svar).toEqual(['2026-W46', '2026-W47', '2026-W48']);
});

test('I02 POST /kunder skapar en kund som kan hämtas med sitt ID', async () => {
  const skapad = await fall.server.anropa<IdSvar>('POST', '/kunder', kunddata);

  expect(skapad.status).toBe(201);
  expect(skapad.svar.id).toMatch(/\S/);
  expect(skapad.svar).toMatchObject(kunddata);

  const hamtad = await fall.server.anropa('GET', `/kunder/${skapad.svar.id}`);
  expect(hamtad.status).toBe(200);
  expect(hamtad.svar).toMatchObject({ ...kunddata, id: skapad.svar.id });
});

test('I06 dubblettregistrering ger 409 EPOST_FINNS och lämnar en kund', async () => {
  await registreraKund();
  const dubblett = await fall.server.anropa('POST', '/kunder', kunddata);

  expect(dubblett.svar).toMatchObject({ fel: 'EPOST_FINNS' });
  expect(fall.kunder.antal()).toBe(1);
  expect(dubblett.status).toBe(409);
});

test('I07 ogiltiga kundfält ger 400 med rätt felkod', async () => {
  const prov = [
    { andring: { namn: undefined }, fel: 'NAMN_SAKNAS' },
    { andring: { epost: 'felaktig-adress' }, fel: 'OGILTIG_EPOST' },
    { andring: { postnummer: '1234' }, fel: 'OGILTIGT_POSTNUMMER' },
  ];

  for (const { andring, fel } of prov) {
    await kontrolleraFel(
      fall.server.anropa('POST', '/kunder', { ...kunddata, ...andring }),
      400,
      fel,
    );
  }
  expect(fall.kunder.antal()).toBe(0);
});

test('I08 giltigt postnummer utanför området ger 400 UTANFOR_LEVERANSOMRADE', async () => {
  await kontrolleraFel(
    fall.server.anropa('POST', '/kunder', { ...kunddata, postnummer: '20000' }),
    400,
    'UTANFOR_LEVERANSOMRADE',
  );
  expect(fall.kunder.antal()).toBe(0);
});

test('I03 POST /bestallningar returnerar ett komplett betalt kvitto', async () => {
  const kundId = await registreraKund();
  const order = await fall.server.anropa<IdSvar>('POST', '/bestallningar', {
    ...orderdata,
    kundId,
    antal: 2,
  });

  expect(order.status).toBe(201);
  expect(order.svar.id).toMatch(/\S/);
  expect(fall.debitera).toHaveBeenCalledTimes(1);
  expect(fall.debitera).toHaveBeenCalledWith(kundId, 109800);
  expect(order.svar).toMatchObject({
    id: order.svar.id,
    kundId,
    kasse: 'vego',
    antal: 2,
    vecka: '2026-W46',
    status: 'BETALD',
    delsummaOre: 109800,
    rabattOre: 0,
    fraktOre: 0,
    attBetalaOre: 109800,
    betalningsreferens: 'test-bet-api',
    skapad: '2026-11-04T10:00:00.000Z',
  });

  const hamtad = await fall.server.anropa('GET', `/bestallningar/${order.svar.id}`);
  expect(hamtad).toEqual({ status: 200, svar: order.svar });
  expect(order.svar).toMatchObject({ momsOre: 11764 });
});

test('I04 saknad order ger samma 404 vid uppslag och avbokning', async () => {
  for (const metod of ['GET', 'DELETE']) {
    await kontrolleraFel(
      fall.server.anropa(metod, '/bestallningar/b-saknas'),
      404,
      'BESTALLNING_SAKNAS',
    );
  }
  expect(fall.aterbetala).not.toHaveBeenCalled();
});

test('I09 saknad kund ger 404 vid uppslag och beställning', async () => {
  const kundId = 'k-saknas';

  await kontrolleraFel(fall.server.anropa('GET', `/kunder/${kundId}`), 404, 'KUND_SAKNAS');
  await kontrolleraFel(
    fall.server.anropa('POST', '/bestallningar', { ...orderdata, kundId }),
    404,
    'KUND_SAKNAS',
  );
  expect(fall.debitera).not.toHaveBeenCalled();
});

test('I10 antal 0, 4 och 1,5 ger 400 OGILTIGT_ANTAL', async () => {
  const kundId = await registreraKund();

  for (const antal of [0, 4, 1.5]) {
    await kontrolleraFel(
      fall.server.anropa('POST', '/bestallningar', { ...orderdata, kundId, antal }),
      400,
      'OGILTIGT_ANTAL',
    );
  }
  expect(fall.debitera).not.toHaveBeenCalled();
});

test('I11 ogiltig vecka och okänd kasse ger respektive 400-fel', async () => {
  const kundId = await registreraKund();
  const prov = [
    { andring: { vecka: '2026-W00' }, fel: 'OGILTIG_VECKA' },
    { andring: { kasse: 'saknas' }, fel: 'OKAND_KASSE' },
  ];

  for (const { andring, fel } of prov) {
    await kontrolleraFel(
      fall.server.anropa('POST', '/bestallningar', { ...orderdata, kundId, ...andring }),
      400,
      fel,
    );
  }
  expect(fall.debitera).not.toHaveBeenCalled();
});

test('I12 betalningsfel ger 502, tom plocklista och ingen avisering', async () => {
  const kundId = await registreraKund();
  fall.debitera.mockRejectedValueOnce(new Fel('BETALTJANST_SVARAR_INTE', 502));

  await kontrolleraFel(
    fall.server.anropa('POST', '/bestallningar', { ...orderdata, kundId }),
    502,
    'BETALTJANST_SVARAR_INTE',
  );
  expect(fall.debitera).toHaveBeenCalledTimes(1);
  expect(await fall.server.anropa('GET', '/plocklista?vecka=2026-W46'))
    .toEqual({ status: 200, svar: [] });
  expect(fall.skicka).not.toHaveBeenCalled();
});

test('I13 okänd rabattkod ger 400 OKAND_RABATTKOD före debitering', async () => {
  const kundId = await registreraKund();

  await kontrolleraFel(
    fall.server.anropa('POST', '/bestallningar', { ...orderdata, kundId, rabattkod: 'SAKNAS' }),
    400,
    'OKAND_RABATTKOD',
  );
  expect(fall.debitera).not.toHaveBeenCalled();
});

test('I14 utgången SOMMAR15 ger 400 RABATTKOD_UTGANGEN före debitering', async () => {
  const kundId = await registreraKund();

  await kontrolleraFel(
    fall.server.anropa('POST', '/bestallningar', { ...orderdata, kundId, rabattkod: 'SOMMAR15' }),
    400,
    'RABATTKOD_UTGANGEN',
  );
  expect(fall.debitera).not.toHaveBeenCalled();
});

test('I15 tidigare betald order stoppar VALKOMMEN20 för samma kund', async () => {
  const kundId = await registreraKund();
  await laggOrder(kundId);

  await kontrolleraFel(
    fall.server.anropa('POST', '/bestallningar', {
      ...orderdata,
      kundId,
      rabattkod: 'VALKOMMEN20',
    }),
    400,
    'RABATTKOD_BARA_FORSTA',
  );
  expect(fall.debitera).toHaveBeenCalledTimes(1);
});

test('I16 DELETE avbokar och återbetalar rätt order', async () => {
  const id = await laggOrder(await registreraKund());
  const sokvag = `/bestallningar/${id}`;
  fall.skicka.mockClear();

  const avbokning = await fall.server.anropa('DELETE', sokvag);
  expect(avbokning).toMatchObject({ status: 200, svar: { id, status: 'AVBOKAD' } });
  expect(await fall.server.anropa('GET', sokvag))
    .toMatchObject({ status: 200, svar: { id, status: 'AVBOKAD' } });
  expect(fall.aterbetala).toHaveBeenCalledTimes(1);
  expect(fall.aterbetala).toHaveBeenCalledWith('test-bet-api');
  expect(fall.skicka).toHaveBeenCalledTimes(1);
});

test('I17 upprepad DELETE ger samma avbokade order och endast en återbetalning', async () => {
  const id = await laggOrder(await registreraKund());
  const sokvag = `/bestallningar/${id}`;

  const forsta = await fall.server.anropa('DELETE', sokvag);
  const andra = await fall.server.anropa('DELETE', sokvag);

  expect(forsta).toMatchObject({ status: 200, svar: { id, status: 'AVBOKAD' } });
  expect(andra).toEqual(forsta);
  expect(fall.aterbetala).toHaveBeenCalledTimes(1);
  expect(fall.aterbetala).toHaveBeenCalledWith('test-bet-api');
});

test('I18 plocklistan innehåller exakt de betalda ordrarna för målveckan', async () => {
  const kundId = await registreraKund();
  const betald = await laggOrder(kundId, '2026-W46');
  const avbokad = await laggOrder(kundId, '2026-W46');
  await laggOrder(kundId, '2026-W47');

  expect(await fall.server.anropa('DELETE', `/bestallningar/${avbokad}`))
    .toMatchObject({ status: 200, svar: { status: 'AVBOKAD' } });

  const { status, svar } = await fall.server.anropa('GET', '/plocklista?vecka=2026-W46');
  expect(status).toBe(200);
  expect(svar).toEqual([
    expect.objectContaining({ id: betald, vecka: '2026-W46', status: 'BETALD' }),
  ]);
});

test('I19 efter bryttiden nekas både köp och avbokning utan betalningseffekter', async () => {
  const kundId = await registreraKund();
  const id = await laggOrder(kundId);
  fall.tid.nu = new Date('2026-11-09T12:00:00Z');

  await kontrolleraFel(
    fall.server.anropa('POST', '/bestallningar', { ...orderdata, kundId }),
    409,
    'BRYTTID_PASSERAD',
  );
  await kontrolleraFel(
    fall.server.anropa('DELETE', `/bestallningar/${id}`),
    409,
    'BRYTTID_PASSERAD',
  );

  expect(fall.debitera).toHaveBeenCalledTimes(1);
  expect(fall.aterbetala).not.toHaveBeenCalled();
  expect(await fall.server.anropa('GET', `/bestallningar/${id}`))
    .toMatchObject({ status: 200, svar: { id, status: 'BETALD' } });
});
