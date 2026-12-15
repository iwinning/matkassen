import { expect, test } from 'vitest';
import { delsumma, frakt, hittaKasse, momsDel, rabatt, summera } from '../../src/pris';

test('U06 två Vegokassar har delsumman 109 800 öre', () => {
  expect(delsumma(hittaKasse('vego'), 2)).toBe(109800);
});

test('U07 avvisar antal utanför 1–3 och antal som inte är heltal', () => {
  const kasse = hittaKasse('snabb');

  for (const antal of [-1, 0, 4, 1.5]) {
    expect(() => delsumma(kasse, antal), `antal ${antal}`).toThrow(
      expect.objectContaining({ kod: 'OGILTIGT_ANTAL', status: 400 }),
    );
  }
});

test('U08 20 procent av 54 900 öre ger 10 980 öre rabatt', () => {
  expect(rabatt(54900, 20)).toBe(10980);
});

test('U09 räknar ut momsdelen ur ett belopp inklusive moms', () => {
  expect(momsDel(11200)).toBe(1200);
  expect(momsDel(54900)).toBe(5882);
  expect(momsDel(14)).toBe(2);
});

test('U10 fri frakt börjar vid exakt 80 000 öre', () => {
  expect(frakt(79999)).toBe(5900);
  expect(frakt(80000)).toBe(0);
  expect(frakt(80001)).toBe(0);
});

test('U11 summerar hela kvittot för en Vegokasse utan rabatt', () => {
  expect(summera(hittaKasse('vego'), 1, 0)).toEqual({
    delsummaOre: 54900,
    rabattOre: 0,
    fraktOre: 5900,
    attBetalaOre: 60800,
    momsOre: 6514,
  });
});

test('U12 räknar frakt efter att rabatten har dragits av', () => {
  const syntetiskKasse = {
    id: 'testkasse',
    namn: 'Testkasse',
    prisOre: 85000,
    portioner: 2,
  };

  expect(summera(syntetiskKasse, 1, 10)).toMatchObject({
    delsummaOre: 85000,
    rabattOre: 8500,
    fraktOre: 5900,
    attBetalaOre: 82400,
  });
});

test('U13 tillåter en till tre Snabbkassar och summerar en med frakt', () => {
  const snabb = hittaKasse('snabb');

  expect([1, 2, 3].map((antal) => delsumma(snabb, antal)))
    .toEqual([40000, 80000, 120000]);

  expect(summera(snabb, 1, 0)).toMatchObject({
    delsummaOre: 40000,
    fraktOre: 5900,
    attBetalaOre: 45900,
  });
});

test('U14 en Familjekasse kostar 75 800 öre inklusive frakt', () => {
  expect(summera(hittaKasse('familj'), 1, 0)).toMatchObject({
    delsummaOre: 69900,
    fraktOre: 5900,
    attBetalaOre: 75800,
  });
});

test('U15 tre Familjekassar har delsumman 209 700 öre', () => {
  expect(delsumma(hittaKasse('familj'), 3)).toBe(209700);
});

test('U16 avrundar rabatten till närmaste öre vid ett halvt öre', () => {
  expect(rabatt(54905, 10)).toBe(5491);
});
