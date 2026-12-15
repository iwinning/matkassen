import { expect, test as playwright, type Page } from '@playwright/test';
import { startaTestserver } from '../integration/hjalp';

export const test = playwright.extend<{ butik: Page }>({
  butik: async ({ page }, use) => {
    const server = await startaTestserver({
      klocka: () => new Date('2026-11-04T10:00:00Z'),
    });

    try {
      await page.goto(server.basUrl);
      const vecka = page.getByLabel('Leveransvecka');
      await expect(vecka.locator('option[value="2026-W46"]')).toHaveCount(1);
      await vecka.selectOption('2026-W46');
      await use(page);
    } finally {
      await server.stang();
    }
  },
});

export async function fyllI(
  page: Page,
  val: { epost?: string; rabattkod?: string } = {},
) {
  await page.getByLabel('Namn').fill('Test Kund');
  await page.getByLabel('E-post').fill(val.epost ?? 'butik@example.invalid');
  await page.getByLabel('Postnummer').fill('11455');
  await page.getByLabel('Kasse').selectOption('vego');
  await page.getByLabel('Antal').fill('1');
  await page.getByLabel('Rabattkod').fill(val.rabattkod ?? '');
}

export function skicka(page: Page) {
  return page.getByRole('button', { name: 'Beställ', exact: true }).click();
}

export function kvittorad(page: Page, falt: string) {
  return page.locator(`#kvitto [data-falt="${falt}"]`);
}
