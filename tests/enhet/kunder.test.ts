import { expect, test } from 'vitest';
import { Kundregister, etikett } from '../../src/kunder';

const kunddata = {
  namn: 'Test Kund',
  epost: 'kund@example.invalid',
  postnummer: '11455',
};

test('U02 sparar giltiga kunder med skilda kundnummer', () => {
  const register = new Kundregister();
  const forsta = register.registrera(kunddata);
  const andra = register.registrera({ ...kunddata, epost: 'annan@example.invalid' });

  expect(forsta.id).toMatch(/\S/);
  expect(andra.id).toMatch(/\S/);
  expect(andra.id).not.toBe(forsta.id);
  expect(register.hamta(forsta.id)).toMatchObject(kunddata);
  expect(register.hamta(andra.id).epost).toBe('annan@example.invalid');
  expect(register.antal()).toBe(2);
});

test('U03 etiketten visar initial, efternamn och postnummer', () => {
  const kund = new Kundregister().registrera(kunddata);

  expect(etikett(kund)).toBe('T. KUND, 11455');
});

test('U22 godtar gränserna 10–19 och avvisar närmaste prefix utanför', () => {
  for (const postnummer of ['10000', '19999']) {
    const kund = new Kundregister().registrera({ ...kunddata, postnummer });
    expect(kund.postnummer).toBe(postnummer);
  }

  for (const postnummer of ['09999', '20000']) {
    const register = new Kundregister();
    expect(() => register.registrera({ ...kunddata, postnummer })).toThrow(
      expect.objectContaining({ kod: 'UTANFOR_LEVERANSOMRADE', status: 400 }),
    );
    expect(register.antal()).toBe(0);
  }
});

test('U23 avvisar ogiltiga kundfält med rätt kod utan att spara', () => {
  const fall = [
    { andring: { namn: '' }, kod: 'NAMN_SAKNAS' },
    { andring: { epost: 'felaktig-adress' }, kod: 'OGILTIG_EPOST' },
    { andring: { postnummer: '9999' }, kod: 'OGILTIGT_POSTNUMMER' },
    { andring: { postnummer: '100000' }, kod: 'OGILTIGT_POSTNUMMER' },
  ];

  for (const { andring, kod } of fall) {
    const register = new Kundregister();
    expect(() => register.registrera({ ...kunddata, ...andring }), kod).toThrow(
      expect.objectContaining({ kod, status: 400 }),
    );
    expect(register.antal()).toBe(0);
  }
});
