import { expect } from '@playwright/test';
import { fyllI, kvittorad, skicka, test } from './hjalp';

test('E13 köper med VALKOMMEN20 och ser rabatten på kvittot', async ({ butik }) => {
  await fyllI(butik, { rabattkod: 'VALKOMMEN20' });
  await skicka(butik);

  await expect(kvittorad(butik, 'status')).toHaveText('Betald');
  await expect(kvittorad(butik, 'delsumma')).toHaveText('549,00 kr');
  await expect(kvittorad(butik, 'rabatt')).toHaveText('109,80 kr');
  await expect(kvittorad(butik, 'frakt')).toHaveText('59,00 kr');
  await expect(kvittorad(butik, 'attBetala')).toHaveText('498,20 kr');
});
