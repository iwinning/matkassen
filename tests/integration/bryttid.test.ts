import { expect, test, vi } from 'vitest';
import { Kundregister } from '../../src/kunder';
import { startaTestserver } from './hjalp';

const brytfall = [
  { tidzon: 'CET', vecka: '2026-W46', bryt: '2026-11-08T23:00:00.000Z' },
  { tidzon: 'CEST', vecka: '2026-W27', bryt: '2026-06-28T22:00:00.000Z' },
] as const;

test.each(brytfall)(
  'I21 $tidzon $vecka stänger beställning vid lokal midnatt och bevarar plocklistan',
  async ({ vecka, bryt }) => {
    let nu = new Date(Date.parse(bryt) - 1);
    const debitera = vi.fn(async () => ({ referens: 'test-bryt' }));
    const skicka = vi.fn(async () => {});
    const server = await startaTestserver({
      kunder: new Kundregister(),
      klocka: () => nu,
      betaltjanst: { debitera, aterbetala: async () => {} },
      aviserare: { skicka },
    });

    try {
      const kund = await server.anropa<{ id: string }>('POST', '/kunder', {
        namn: 'Test Kund',
        epost: 'bryttid@example.invalid',
        postnummer: '11455',
      });
      expect(kund.status).toBe(201);

      const bestallning = { kundId: kund.svar.id, kasse: 'vego', antal: 1, vecka };
      const godkand = await server.anropa<{ id: string }>('POST', '/bestallningar', bestallning);
      expect(godkand.status).toBe(201);
      expect(godkand.svar.id).toMatch(/\S/);
      expect(godkand.svar).toMatchObject({ vecka, status: 'BETALD' });
      expect(debitera).toHaveBeenCalledTimes(1);
      expect(skicka).toHaveBeenCalledTimes(1);

      const listvag = '/plocklista?vecka=' + vecka;
      const vantadLista = { status: 200, svar: [godkand.svar] };
      expect(await server.anropa('GET', listvag)).toEqual(vantadLista);

      debitera.mockClear();
      skicka.mockClear();
      nu = new Date(bryt);
      const sen = await server.anropa('POST', '/bestallningar', bestallning);

      expect(sen.status).toBe(409);
      expect(sen.svar).toMatchObject({ fel: 'BRYTTID_PASSERAD' });
      expect(debitera).not.toHaveBeenCalled();
      expect(skicka).not.toHaveBeenCalled();
      expect(await server.anropa('GET', listvag)).toEqual(vantadLista);
    } finally {
      await server.stang();
    }
  },
);
