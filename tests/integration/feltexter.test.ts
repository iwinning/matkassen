import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { expect, test, vi } from 'vitest';

type Skicka = (handelse: { preventDefault(): void }) => Promise<void>;

test('I20 API-felkoder visas med rätt meddelande i formuläret', async () => {
  const app = await readFile(new URL('../../public/app.js', import.meta.url), 'utf8');
  const prov = [
    ['/kunder', 'OGILTIG_EPOST', 'E-postadressen ser inte ut att stämma.'],
    ['/kunder', 'UTANFOR_LEVERANSOMRADE', 'Vi levererar tyvärr inte till det postnumret.'],
    ['/bestallningar', 'OGILTIGT_ANTAL', 'Du kan beställa mellan 1 och 3 kassar.'],
    ['/bestallningar', 'OKAND_RABATTKOD', 'Rabattkoden finns inte.'],
  ] as const;

  for (const [felvag, fel, text] of prov) {
    const alert = { hidden: true, textContent: '' };
    const kvitto = { hidden: true };
    const lyssnare = vi.fn<(_handelse: string, _hantera: Skicka) => void>();
    const formular = {
      addEventListener: lyssnare,
      kasse: { replaceChildren: vi.fn() },
      vecka: { replaceChildren: vi.fn() },
    };
    const element: Record<string, unknown> = {
      '#bestall': formular,
      '#felmeddelande': alert,
      '#kvitto': kvitto,
      '#avboka': { addEventListener: vi.fn() },
    };

    await runInNewContext(app, {
      document: { querySelector: (selektor: string) => element[selektor] },
      FormData: class {
        *[Symbol.iterator]() {
          yield* Object.entries({
            namn: 'Test Kund',
            epost: 'ui@example.invalid',
            postnummer: '11455',
            kasse: 'vego',
            antal: '1',
            vecka: '2026-W46',
          });
        }
      },
      fetch: async (sokvag: string) => {
        if (sokvag === felvag) return { ok: false, json: async () => ({ fel }) };
        if (sokvag === '/kunder') return { ok: true, json: async () => ({ id: 'k-test' }) };
        return { ok: true, json: async () => [] };
      },
    });

    const skicka = lyssnare.mock.calls.find(([handelse]) => handelse === 'submit')?.[1];
    if (!skicka) throw new Error('Formuläret saknar submit-hanterare');

    await skicka({ preventDefault: vi.fn() });
    expect(alert, fel).toEqual({ hidden: false, textContent: text });
    expect(kvitto.hidden).toBe(true);
  }
});
