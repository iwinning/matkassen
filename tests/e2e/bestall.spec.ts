import { expect } from '@playwright/test';
import { fyllI, kvittorad, skicka, test } from './hjalp';

test('E01 registrerar efter rättad e-post, beställer och visar komplett kvitto', async ({ butik }) => {
  await fyllI(butik, { epost: 'felaktig-adress' });
  await skicka(butik);

  const varning = butik.getByRole('alert');
  const kvitto = butik.getByRole('heading', { name: 'Tack för din beställning' });
  await expect(varning).toBeVisible();
  await expect(varning).toHaveText('E-postadressen ser inte ut att stämma.');
  await expect(kvitto).toBeHidden();

  await butik.getByLabel('E-post').fill('butik@example.invalid');
  await skicka(butik);

  await expect(kvitto).toBeVisible();
  await expect(varning).toBeHidden();
  await expect(kvittorad(butik, 'id')).toHaveText(/\S/);
  await expect(kvittorad(butik, 'vecka')).toHaveText('2026-W46');
  await expect(kvittorad(butik, 'status')).toHaveText('Betald');
  await expect(kvittorad(butik, 'delsumma')).toHaveText('549,00 kr');
  await expect(kvittorad(butik, 'rabatt')).toHaveText('0,00 kr');
  await expect(kvittorad(butik, 'frakt')).toHaveText('59,00 kr');
  await expect(kvittorad(butik, 'attBetala')).toHaveText('608,00 kr');
  await expect(kvittorad(butik, 'moms')).toHaveText('65,14 kr');
});

test('E02 beställer och avbokar samma order genom formuläret', async ({ butik }) => {
  await fyllI(butik);
  await skicka(butik);

  await expect(kvittorad(butik, 'status')).toHaveText('Betald');
  const idRad = kvittorad(butik, 'id');
  await expect(idRad).toHaveText(/\S/);
  const orderId = await idRad.innerText();

  await butik.getByRole('button', { name: 'Avboka', exact: true }).click();

  await expect(idRad).toHaveText(orderId);
  await expect(kvittorad(butik, 'status')).toHaveText('Avbokad');
});
