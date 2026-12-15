import { expect, test } from 'vitest';
import { arForeBryttid, bryttid } from '../../src/leverans';

// Måndag 00.00 i Stockholm motsvarar söndag 23.00 UTC i CET och 22.00 UTC i CEST.
const brytfall = [
  { tidzon: 'CET', vecka: '2026-W46', bryt: '2026-11-08T23:00:00.000Z' },
  { tidzon: 'CEST', vecka: '2026-W27', bryt: '2026-06-28T22:00:00.000Z' },
] as const;

test.each(brytfall)('U26 $tidzon $vecka har bryttid vid lokal midnatt', ({ vecka, bryt }) => {
  expect(bryttid(vecka).toISOString()).toBe(bryt);
});

const gransfall = brytfall.flatMap((fall) => [
  { ...fall, offsetMs: -1, fore: true },
  { ...fall, offsetMs: 0, fore: false },
  { ...fall, offsetMs: 1, fore: false },
]);

test.each(gransfall)(
  'U27 $tidzon $vecka bedömer $offsetMs ms från bryttiden',
  ({ vecka, bryt, offsetMs, fore }) => {
    const tidpunkt = new Date(Date.parse(bryt) + offsetMs);
    expect(arForeBryttid(tidpunkt, vecka)).toBe(fore);
  },
);
