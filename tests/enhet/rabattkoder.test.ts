import { expect, test } from 'vitest';
import { rabattprocent } from '../../src/rabattkoder';

test('U24 välkomstrabatt gäller före, men inte efter, ett betalt köp', () => {
  const nu = new Date('2026-11-04T12:00:00Z');

  expect(rabattprocent('VALKOMMEN20', 0, nu)).toBe(20);
  expect(() => rabattprocent('VALKOMMEN20', 1, nu)).toThrow(
    expect.objectContaining({ kod: 'RABATTKOD_BARA_FORSTA', status: 400 }),
  );
});

test('U25 båda tidsbegränsade koderna gäller sin sista dag men inte dagen efter', () => {
  const fall = [
    { kod: 'HOST10', procent: 10, sista: '2026-12-31', efter: '2027-01-01' },
    { kod: 'SOMMAR15', procent: 15, sista: '2026-08-31', efter: '2026-09-01' },
  ];

  for (const { kod, procent, sista, efter } of fall) {
    expect(rabattprocent(kod, 0, new Date(`${sista}T12:00:00Z`))).toBe(procent);
    expect(() => rabattprocent(kod, 0, new Date(`${efter}T12:00:00Z`))).toThrow(
      expect.objectContaining({ kod: 'RABATTKOD_UTGANGEN', status: 400 }),
    );
  }
});
