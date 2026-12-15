import { expect, test, vi } from 'vitest';
import { Bestallningar } from '../../src/bestallningar';
import { Fel } from '../../src/fel';
import { Kundregister } from '../../src/kunder';

function skapaFall() {
  const kunder = new Kundregister();
  const kund = kunder.registrera({
    namn: 'Test Kund',
    epost: 'enhet@example.invalid',
    postnummer: '11455',
  });

  const debitera = vi.fn((_kundId: string, _beloppOre: number) =>
    Promise.resolve({ referens: 'test-bet-1' }),
  );
  const aterbetala = vi.fn((_referens: string) => Promise.resolve());
  const skicka = vi.fn((_kundId: string, _text: string) => Promise.resolve());

  const ordrar = new Bestallningar(kunder, { debitera, aterbetala }, { skicka });
  const fore = new Date('2026-11-04T10:00:00Z');
  const efter = new Date('2026-11-09T12:00:00Z');
  const indata = { kundId: kund.id, kasse: 'vego', antal: 1, vecka: '2026-W46' };

  return { kund, ordrar, debitera, aterbetala, skicka, fore, efter, indata };
}

test('U01 lägger ordern med rätt debitering, referens och avisering', async () => {
  const { kund, ordrar, debitera, skicka, fore, indata } = skapaFall();
  const order = await ordrar.lagg(indata, fore);

  expect(debitera).toHaveBeenCalledTimes(1);
  expect(debitera).toHaveBeenCalledWith(kund.id, 60800);
  expect(order).toMatchObject({
    kundId: kund.id,
    status: 'BETALD',
    attBetalaOre: 60800,
    betalningsreferens: 'test-bet-1',
  });
  expect(ordrar.hamta(order.id)).toEqual(order);
  expect(skicka).toHaveBeenCalledTimes(1);
  expect(skicka).toHaveBeenCalledWith(kund.id, expect.stringMatching(/tisdag.*46/i));
});

test('U17 betalningsfel lämnar kunden utan ny order eller avisering', async () => {
  const { kund, ordrar, debitera, skicka, fore, indata } = skapaFall();
  debitera.mockRejectedValueOnce(new Fel('BETALTJANST_SVARAR_INTE', 502));

  await expect(ordrar.lagg(indata, fore)).rejects.toMatchObject({
    kod: 'BETALTJANST_SVARAR_INTE',
    status: 502,
  });
  expect(debitera).toHaveBeenCalledTimes(1);
  expect(ordrar.forKund(kund.id)).toEqual([]);
  expect(skicka).not.toHaveBeenCalled();
});

test('U18 avbokar, återbetalar rätt referens och aviserar kunden', async () => {
  const { kund, ordrar, aterbetala, skicka, fore, indata } = skapaFall();
  const order = await ordrar.lagg(indata, fore);
  skicka.mockClear();

  const avbokad = await ordrar.avboka(order.id, fore);

  expect(avbokad).toMatchObject({ id: order.id, status: 'AVBOKAD' });
  expect(ordrar.hamta(order.id).status).toBe('AVBOKAD');
  expect(aterbetala).toHaveBeenCalledTimes(1);
  expect(aterbetala).toHaveBeenCalledWith('test-bet-1');
  expect(skicka).toHaveBeenCalledTimes(1);
  expect(skicka).toHaveBeenCalledWith(kund.id, expect.stringContaining(order.id));
});

test('U19 en andra avbokning återbetalar inte igen', async () => {
  const { ordrar, aterbetala, fore, indata } = skapaFall();
  const order = await ordrar.lagg(indata, fore);

  await ordrar.avboka(order.id, fore);
  const andra = await ordrar.avboka(order.id, fore);

  expect(andra).toMatchObject({ id: order.id, status: 'AVBOKAD' });
  expect(aterbetala).toHaveBeenCalledTimes(1);
  expect(aterbetala).toHaveBeenCalledWith('test-bet-1');
});

test('U20 avvisar en sen avbokning utan återbetalning eller avisering', async () => {
  const { ordrar, aterbetala, skicka, fore, efter, indata } = skapaFall();
  const order = await ordrar.lagg(indata, fore);
  skicka.mockClear();

  await expect(ordrar.avboka(order.id, efter)).rejects.toMatchObject({
    kod: 'BRYTTID_PASSERAD',
    status: 409,
  });
  expect(ordrar.hamta(order.id).status).toBe('BETALD');
  expect(aterbetala).not.toHaveBeenCalled();
  expect(skicka).not.toHaveBeenCalled();
});

test('U21 överlappande avbokningar återbetalar samma order högst en gång', async () => {
  const { ordrar, aterbetala, fore, indata } = skapaFall();
  const order = await ordrar.lagg(indata, fore);

  let slapp: () => void = () => {
    throw new Error('Återbetalningsprovet saknar en styrd signal');
  };
  const hallOppet = new Promise<void>((klart) => {
    slapp = klart;
  });
  aterbetala.mockReturnValue(hallOppet);

  const forsta = ordrar.avboka(order.id, fore);
  const andra = ordrar.avboka(order.id, fore);
  const utfall = Promise.allSettled([forsta, andra]);
  slapp();
  const resultat = await utfall;

  expect(resultat.some((svar) => svar.status === 'fulfilled')).toBe(true);
  expect(ordrar.hamta(order.id).status).toBe('AVBOKAD');
  expect(aterbetala).toHaveBeenCalledTimes(1);
  expect(aterbetala).toHaveBeenCalledWith('test-bet-1');
});
