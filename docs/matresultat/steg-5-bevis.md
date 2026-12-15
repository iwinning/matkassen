# Steg 5 – reproduktionsbevis

Den isolerade HTTP-körningen på **7156a90** gav 44 W46-beställningar vid den loggade listtiden. Sju syntetiska W46-ordrar betalades, aviserades och skapades därefter. De kunde hämtas med HTTP 200 och saknades i den första listan. En ny hämtning vid ordertjänstens UTC-gräns gav 51 beställningar, inklusive alla sju. Tre sena W47-ordrar utgjorde kontroll för veckofiltret. Verifieraren slutade med exit 0 efter 288,67 ms. [Incidentrapport](../steg-5-incidentanalys.md) · [Mätvärden och exakta tider](steg-5.json)

Den sparade PowerShell-instruktionen kördes också från dokumentet. Första försöket stoppades före provstart vid extraktionen av kodblocket. Efter korrigering gav omkörningen samma käll- och indatakontrollsummor och samma kontrollutfall, med exit 0 efter 262,60 ms i HTTP-verifieraren.

| W46-prov | UTC | Stockholm | HTTP | Debiteringar | Aviseringar |
| --- | --- | --- | ---: | ---: | ---: |
| Sista millisekunden före den lokala gränsen | 8 nov 22:59:59.999 | 8 nov 23:59:59.999 | 201 | 1 | 1 |
| Vid den lokala gränsen | 8 nov 23:00:00.000 | 9 nov 00:00:00.000 | 201 | 1 | 1 |
| Sista millisekunden före kodens UTC-gräns | 8 nov 23:59:59.999 | 9 nov 00:59:59.999 | 201 | 1 | 1 |
| Vid kodens UTC-gräns | 9 nov 00:00:00.000 | 9 nov 01:00:00.000 | 409 | 0 | 0 |

Gränsproven kördes i en separat serverinstans. W47 fick 201 vid samma tid som W46 fick 409. Produktionsschemaläggaren finns utanför kodbasen. Provet representerar dess loggade ögonblicksbild med en lokal HTTP-hämtning. [Källkod för det dynamiska anropet](../../src/app.ts#L98)

## Kör om i en separat kopia

Kör från projektroten i PowerShell med befintliga beroenden. Kommandona extraherar verifierarens två källblock ur det här dokumentet, arkiverar spårad kod från bascommitten och kör provet enbart mot loopback. Härledaren använder den versionshanterade orderloggen. Provets indata innehåller tider, vecka, kassetyp och antal. Kund-, betalnings- och korrelations-ID görs syntetiskt av verifieraren.

```powershell
$matProjekt = (Get-Location).Path
$matBas = "7156a900d33a3f260c8715bb2e8ca6011cc50114"
$matRot = Join-Path ([System.IO.Path]::GetTempPath()) ("matkassen-steg5-" + [guid]::NewGuid().ToString("N"))
$matKopia = Join-Path $matRot "kopia"
$matArkiv = Join-Path $matRot "bas.tar"
$matIndata = Join-Path $matRot "syntetisk-indata.json"
$matBevis = Join-Path $matRot "steg5-incidentsymptom.json"
$matHarl = Join-Path $matRot "harled-indata.mjs"
$matProv = Join-Path $matKopia "reproducera-incidentsymptom.mjs"
$matTsx = ([System.Uri](Resolve-Path -LiteralPath "node_modules/tsx/dist/loader.mjs").Path).AbsoluteUri
$matText = [System.IO.File]::ReadAllText((Join-Path $matProjekt "docs/matresultat/steg-5-bevis.md"))
$matText = $matText.Replace("`r`n", "`n")
$matFence = [string]::new([char]96, 3)
$matKod = [regex]::Matches($matText, '(?s)' + $matFence + 'js\n(.*?)' + $matFence + '\n')
if ($matKod.Count -ne 2) { throw "Två källblock krävs." }
New-Item -ItemType Directory -Path $matRot, $matKopia | Out-Null
$matUtf8 = [System.Text.UTF8Encoding]::new($false)
[System.IO.File]::WriteAllText($matHarl, $matKod[0].Groups[1].Value, $matUtf8)
[System.IO.File]::WriteAllText($matProv, $matKod[1].Groups[1].Value, $matUtf8)
if ((Get-FileHash -LiteralPath $matHarl -Algorithm SHA256).Hash -ne "c66bec17681b5c3933740b49b3f77d0d50b5413d889262e8ca7a97108aec00e4") { throw "Härledaren avviker." }
if ((Get-FileHash -LiteralPath $matProv -Algorithm SHA256).Hash -ne "03995e80642c2395394e76bea03411b68f0e26b85596ee29bd1d7413d8da8a20") { throw "Provkoden avviker." }
git archive --format=tar --output=$matArkiv $matBas -- src public package.json
if ($LASTEXITCODE -ne 0) { throw "Git-arkivet kunde inte skapas." }
tar -xf $matArkiv -C $matKopia
if ($LASTEXITCODE -ne 0) { throw "Git-arkivet kunde inte packas upp." }
node $matHarl $matProjekt $matIndata
if ($LASTEXITCODE -ne 0) { throw "Indata kunde inte härledas." }
node --import $matTsx $matProv $matIndata $matBevis
if ($LASTEXITCODE -ne 0) { throw "Reproduktionen föll." }
Get-Content -Raw -Encoding utf8 -LiteralPath $matBevis
```

Verifikationen gjordes med Node v26.13.0. Samma indatakontrollsumma kan stämmas av efter omkörning. Rapportens starttid, sluttid och körtid varierar.

<details>
<summary>Källblock för verifieringen</summary>

### Härled syntetisk indata

```js
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const [repo, output] = process.argv.slice(2);
const commit = '7156a900d33a3f260c8715bb2e8ca6011cc50114';
const logs = execFileSync('git', ['show', commit + ':incident/order.jsonl'], { cwd: repo, encoding: 'utf8' })
  .trim().split(/\r?\n/).map((line) => JSON.parse(line));
const target = '2026-W46';
const next = '2026-W47';
const cutoff = '2026-11-09T00:00:00.000Z';
const printed = logs.find(({ handelse, vecka }) => handelse === 'plocklista_skapad' && vecka === target);
const sent = logs.find(({ handelse, vecka }) => handelse === 'plocklista_skickad_till_kok' && vecka === target);
const packing = logs.find(({ handelse, vecka }) => handelse === 'packning_startad' && vecka === target);
const checks = new Map(logs.filter(({ handelse }) => handelse === 'bryttid_kontroll')
  .map((row) => [row.korrelationsId, row]));
const events = logs.filter(({ handelse, vecka, ts }) =>
  handelse === 'bestallning_skapad' && [target, next].includes(vecka) && ts < cutoff);
function row({ korrelationsId, ts, vecka, kasse, antal }) {
  const check = checks.get(korrelationsId);
  assert.equal(check?.vecka, vecka);
  assert.equal(check.resultat, 'fore_bryttid');
  assert(check.ts <= ts);
  return { kontrolltid: check.ts, ordertid: ts, vecka, kasse, antal };
}
const before = events.filter(({ ts }) => ts < printed.ts).map(row);
const after = events.filter(({ ts }) => ts >= printed.ts).map(row);
assert.equal(before.filter(({ vecka }) => vecka === target).length, printed.antalBestallningar);
assert.equal(before.filter(({ vecka }) => vecka === target).length, 44);
assert.equal(before.filter(({ vecka }) => vecka === next).length, 2);
assert.equal(after.filter(({ vecka }) => vecka === target).length, 7);
assert.equal(after.filter(({ vecka }) => vecka === next).length, 3);
assert(after.every(({ kontrolltid }) => kontrolltid >= printed.ts));

writeFileSync(output, JSON.stringify({
  commit, target, next, cutoff, snapshot: printed.ts, sent: sent.ts, packing: packing.ts,
  packedOrderCount: packing.antalBestallningar, before, after,
}, null, 2) + '\n');
```

### Starta den isolerade HTTP-reproduktionen

```js
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { skapaApp } from './src/app.ts';
import { bryttid } from './src/leverans.ts';

const [fixture, output] = process.argv.slice(2);
const fixtureBytes = readFileSync(fixture);
const input = JSON.parse(fixtureBytes);
const start = new Date();
const time = performance.now();
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const sort = (ids) => [...ids].sort();
const id = (order) => order.id;
const countCases = (orders) => orders.reduce((count, row) => count + row.antal, 0);

async function localApp(work) {
  let now = new Date(input.before[0].kontrolltid);
  const payments = [];
  const notifications = [];
  const refunds = [];
  const server = createServer(skapaApp({
    klocka: () => now,
    betaltjanst: {
      async debitera(kundId, beloppOre) {
        const referens = 'syntetisk-betalning-' + (payments.length + 1);
        payments.push({ kundId, beloppOre, referens });
        return { referens };
      },
      async aterbetala(referens) {
        refunds.push(referens);
      },
    },
    aviserare: {
      async skicka(kundId, text) {
        notifications.push({ kundId, text });
      },
    },
  }));
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const port = server.address().port;
  let nextCall = 1;
  let nextCustomer = 1;
  async function request(method, path, body) {
    const correlation = 'syntetisk-reproduktion-' + nextCall++;
    const response = await fetch('http://127.0.0.1:' + port + path, {
      method,
      headers: { 'content-type': 'application/json', 'x-korrelations-id': correlation },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    assert.equal(response.headers.get('x-korrelations-id'), correlation);
    return { status: response.status, body: await response.json() };
  }
  async function order({ kontrolltid, vecka, kasse, antal }) {
    now = new Date(kontrolltid);
    const sequence = nextCustomer++;
    const customer = await request('POST', '/kunder', {
      namn: 'Syntetisk kund ' + sequence,
      epost: 'incident-syntetisk-' + sequence + '@example.invalid',
      postnummer: '11455',
    });
    assert.equal(customer.status, 201);
    return request('POST', '/bestallningar', { kundId: customer.body.id, kasse, antal, vecka });
  }
  async function pick(at, week) {
    now = new Date(at);
    const response = await request('GET', '/plocklista?vecka=' + week);
    assert.equal(response.status, 200);
    assert(response.body.every((row) => row.vecka === week && row.status === 'BETALD'));
    return response.body;
  }
  try {
    return await work({ request, order, pick, payments, notifications, refunds });
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
}

const eventResult = await localApp(async ({ request, order, pick, payments, notifications, refunds }) => {
  const createdBefore = [];
  const createdAfter = [];
  for (const event of input.before) {
    const created = await order(event);
    assert.equal(created.status, 201);
    assert.equal(created.body.status, 'BETALD');
    createdBefore.push(created.body);
  }
  const kitchenSnapshot = await pick(input.snapshot, input.target);
  const before = createdBefore.filter(({ vecka }) => vecka === input.target);
  assert.deepEqual(sort(kitchenSnapshot.map(id)), sort(before.map(id)));
  assert.equal(kitchenSnapshot.length, input.packedOrderCount);

  for (const event of input.after) {
    const created = await order(event);
    assert.equal(created.status, 201);
    assert.equal(created.body.status, 'BETALD');
    createdAfter.push(created.body);
  }
  const late = createdAfter.filter(({ vecka }) => vecka === input.target);
  const lateOther = createdAfter.filter(({ vecka }) => vecka === input.next);
  assert.equal(lateOther.length, 3);
  assert.equal(late.length, 7);
  assert.equal(countCases(late), 13);
  const snapshotIds = new Set(kitchenSnapshot.map(id));
  assert(late.every((row) => !snapshotIds.has(row.id)));
  for (const row of late) {
    const checked = await request('GET', '/bestallningar/' + row.id);
    assert.deepEqual(checked, { status: 200, body: row });
    const payment = payments.filter(({ kundId }) => kundId === row.kundId);
    assert.deepEqual(payment, [{ kundId: row.kundId, beloppOre: row.attBetalaOre, referens: row.betalningsreferens }]);
    const notices = notifications.filter(({ kundId }) => kundId === row.kundId);
    assert.equal(notices.length, 1);
    assert.match(notices[0].text, /tisdag vecka 46/);
  }
  assert.equal(refunds.length, 0);
  const delayedSnapshot = await pick(input.cutoff, input.target);
  assert.deepEqual(sort(delayedSnapshot.map(id)), sort([...before, ...late].map(id)));
  const liveDuringPacking = await pick(input.packing, input.target);
  assert.deepEqual(sort(liveDuringPacking.map(id)), sort(delayedSnapshot.map(id)));
  const next = await pick(input.cutoff, input.next);
  assert.equal(next.length, 5);
  assert(lateOther.every((row) => next.some(({ id }) => row.id === id)));

  return {
    bokadeFore: { vecka46: before.length, vecka47: createdBefore.length - before.length },
    koketsSnapshot: { utc: input.snapshot, skickadUtc: input.sent, bestallningar: kitchenSnapshot.length, antalKassar: countCases(kitchenSnapshot) },
    sena: { vecka46: late.length, vecka47: lateOther.length, vecka46AntalKassar: countCases(late),
      betalda: late.length, aviserade: late.length, hamtningsbaraHttp200: late.length, saknasIOriginalSnapshot: late.length },
    kontrollForskjutetSnapshot: { utc: input.cutoff, bestallningar: delayedSnapshot.length,
      antalKassar: countCases(delayedSnapshot), saknadeAvDeSju: late.filter((row) =>
        !delayedSnapshot.some(({ id }) => row.id === id)).length },
    kontrollLevandeVidPackstart: { utc: input.packing, bestallningar: liveDuringPacking.length },
    betalningarTotalt: payments.length,
    aviseringarTotalt: notifications.length,
    aterbetalningar: refunds.length,
  };
});

const boundary = await localApp(async ({ order, payments, notifications }) => {
  const conditions = [
    { time: '2026-11-08T22:59:59.999Z', week: input.target, expected: 201 },
    { time: '2026-11-08T23:00:00.000Z', week: input.target, expected: 201 },
    { time: '2026-11-08T23:59:59.999Z', week: input.target, expected: 201 },
    { time: '2026-11-09T00:00:00.000Z', week: input.target, expected: 409 },
    { time: '2026-11-09T00:00:00.000Z', week: input.next, expected: 201 },
  ];
  const checked = [];
  for (const { time, week, expected } of conditions) {
    const paidBefore = payments.length;
    const noticesBefore = notifications.length;
    const quote = await order({ kontrolltid: time, vecka: week, kasse: 'snabb', antal: 1 });
    assert.equal(quote.status, expected);
    if (expected === 409) assert.deepEqual(quote.body, { fel: 'BRYTTID_PASSERAD' });
    else assert.equal(quote.body.status, 'BETALD');
    const debiteringar = payments.length - paidBefore;
    const aviseringar = notifications.length - noticesBefore;
    assert.equal(debiteringar, Number(expected === 201));
    assert.equal(aviseringar, Number(expected === 201));
    checked.push({ utc: time, vecka: week, status: quote.status, fel: quote.body.fel ?? null, debiteringar, aviseringar });
  }
  return checked;
});

assert.equal(bryttid(input.target).toISOString(), input.cutoff);
const finished = new Date();
const result = {
  schemaVersion: 1,
  commit: input.commit,
  node: process.version,
  startUtc: start.toISOString(),
  slutUtc: finished.toISOString(),
  varaktighetMs: Number((performance.now() - time).toFixed(2)),
  exitkod: 0,
  indataSha256: sha256(fixtureBytes),
  provkodSha256: sha256(readFileSync(new URL(import.meta.url))),
  bryttidUtc: bryttid(input.target).toISOString(),
  handelseforlopp: eventResult,
  gransprovSeparatInstans: boundary,
  avgransning: 'Plocklistans loggade ögonblicksbild modelleras med ett enda GET-anrop på loggad tid. Ingen produktionsschemaläggare, bank, SMTP eller produktionsdata körs.',
};
writeFileSync(output, JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result));
```

</details>
