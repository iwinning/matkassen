# Steg 5 – sju betalda beställningar saknades i kökets plocklista

## Slutsats och omfattning

**Ordertjänsten och plocklistans jobb använde två olika tidpunkter för samma leveransvecka.** För vecka 46 togs kökets plocklista vid måndag 9 november 2026 kl. 00.00 i Stockholm, medan ordertjänsten stängde för köp kl. 01.00 svensk tid. Under den timmen skapades sju betalda beställningar som kom efter den exporterade listan. Samtliga hade en skickad bekräftelse och gick senare att hämta via API:t. [Incidentlarm](../incident/README.md) · [Plocklistans logg](../incident/order.jsonl#L121) · [Sanerad tidslinje och körbevis](matresultat/steg-5.json)

Loggen räknar 44 **beställningar** i plocklistan. De 44 tidigare skapade orderraderna summerar till 68 beställda kassar. De sju sena orderraderna omfattar ytterligare 13 kassar. Larmets formulering om 44 packade kassar ger ingen separat verifiering av fysisk packmängd. Det saknas individuella exporterade plocklistrader, så jämförelsen bygger på antal, sista order-ID, ordning i tiden och kundtjänstens larm. [Listresultat](../incident/order.jsonl#L122) · [Packstart](../incident/order.jsonl#L243)

Utgångsläge för kodkontroll och reproduktion var steg 4, `7156a90`. Incidentloggarnas version `2.14.1` har ingen verifierad koppling till den exakta Git-revisionen. Övningsrepot tillhandahåller en dynamisk `GET /plocklista`, medan det schemalagda exportjobbet framgår av loggen. [Kod för plocklistan](../src/app.ts#L98) · [Bryttidskod](../src/leverans.ts#L40) · [API-kontrakt](../openapi.yaml#L152)

## Tidslinje med korrelations-ID

Loggarna använder UTC. Stockholm var UTC+1 vid incidenten. Korrelations-ID följer ett anrop genom tjänsterna. Kundtjänstens senare uppslag har egna korrelations-ID och kopplas till köpet via order-ID.

| UTC | Svensk tid | Tjänst | Händelse | Korrelations-ID och källrad |
| --- | --- | --- | --- | --- |
| 8 nov 22:40:54.611 | 8 nov 23:40:54.611 | Order | W46-kontrollen använder redan bryttid 9 nov 00.00 UTC. | `req-9e80bb` [Order L93](../incident/order.jsonl#L93) |
| 8 nov 22:41:04.900 | 8 nov 23:41:04.900 | Order | Tjänsten stoppar version 2.14.0. | `drift` [Order L96](../incident/order.jsonl#L96) |
| 8 nov 22:41:07.000 | 8 nov 23:41:07.000 | Order | Version 2.14.1 startar med ändringsbeskrivningen ”Snabbare utskrift av plocklistan”. | `drift` [Order L97](../incident/order.jsonl#L97) |
| 8 nov 22:47:54.748 | 8 nov 23:47:54.748 | Order | W46-kontrollen använder samma UTC-gräns efter omstarten. | `req-3081dd` [Order L99](../incident/order.jsonl#L99) |
| 8 nov 22:59:13.858 | 8 nov 23:59:13.858 | Order | Sista ordern i listloggen, `b-7457`, skapas efter ett lyckat omförsök i betaltjänsten. | `req-be5648` [Order L120](../incident/order.jsonl#L120) · [Betalning L138](../incident/betalning.jsonl#L138) |
| 8 nov 23:00:00.120 | 9 nov 00:00:00.120 | Order | Det lokalt schemalagda listjobbet för W46 startar. | `jobb-plocklista-2026-W46` [Order L121](../incident/order.jsonl#L121) |
| 8 nov 23:00:00.480 | 9 nov 00:00:00.480 | Order | Plocklistan skapas med 44 beställningar och sista order `b-7457`. | `jobb-plocklista-2026-W46` [Order L122](../incident/order.jsonl#L122) |
| 8 nov 23:00:00.900 | 9 nov 00:00:00.900 | Order | Plocklistan skickas till köket. | `jobb-plocklista-2026-W46` [Order L123](../incident/order.jsonl#L123) |
| 9 nov 00:04:17.008 | 9 nov 01:04:17.008 | API | Första loggade W46-avslaget efter ordertjänstens bryttid, HTTP 409 `BRYTTID_PASSERAD`. | `req-38f553` [API L181](../incident/api.jsonl#L181) · [Order L157](../incident/order.jsonl#L157) |
| 9 nov 06:00:12.000 | 9 nov 07:00:12.000 | Order | Packning startar med 44 beställningar. | `kok` [Order L243](../incident/order.jsonl#L243) |
| 9 nov 08:12, minutprecision | 9 nov 09:12 | Kundtjänst | Kundtjänst larmar om sju saknade beställningar. | Larmet har inget angivet korrelations-ID. [Incidentbeskrivning](../incident/README.md#larmet) |

### De sju beställningarnas händelsekedjor

Köp, betalning, skapande och avisering i tabellen inträffar den 8 november UTC. Uppslagen inträffar den 9 november UTC. Ordertjänstens bryttidskontroll gav `fore_bryttid` för samtliga sju. Den maskinläsbara tidslinjen har även de separata kontroll- och debiteringsanropens tider, loggrader och korrelations-ID. [Fullständiga kedjor](matresultat/steg-5.json)

| Köp-ID / order-ID | API POST | Betalning klar | Order skapad | API 201 | Avisering skickad | Senare API 200 och uppslags-ID |
| --- | --- | --- | --- | --- | --- | --- |
| `req-52240d` / `b-7458` | 23:03:41.000 | 23:03:44.566 | 23:03:44.569 | 23:03:44.572 | 23:03:45.395 | 08:12:20.004 `req-a2baf3` |
| `req-f83605` / `b-7460` | 23:11:09.000 | 23:11:09.524 | 23:11:09.527 | 23:11:09.530 | 23:11:11.012 | 08:13:01.004 `req-86acc3` |
| `req-fc962e` / `b-7462` | 23:19:52.000 | 23:19:52.584 | 23:19:52.589 | 23:19:52.594 | 23:19:54.310 | 08:14:19.004 `req-31e796` |
| `req-429882` / `b-7463` | 23:27:30.000 | 23:27:30.496 | 23:27:30.499 | 23:27:30.501 | 23:27:32.632 | 08:15:49.004 `req-bad031` |
| `req-9c8d0b` / `b-7464` | 23:38:14.000 | 23:38:14.275 | 23:38:14.282 | 23:38:14.286 | 23:38:14.991 | 08:17:31.004 `req-63dd8b` |
| `req-1e4146` / `b-7466` | 23:46:03.000 | 23:46:03.524 | 23:46:03.532 | 23:46:03.534 | 23:46:04.745 | 08:19:45.004 `req-b816fc` |
| `req-303a45` / `b-7467` | 23:57:48.000 | 23:57:48.251 | 23:57:48.258 | 23:57:48.260 | 23:57:49.108 | 08:20:57.004 `req-0e9267` |

## Hypoteser

| Hypotes | Bedömning och bevis |
| --- | --- |
| **H1. Olika tidszoner för köpgränsen och listjobbet.** | Bekräftad. Listjobbet använde 00.00 Stockholm, som då var 23.00 UTC. Orderkontrollen använde 00.00 UTC. Precis 44 W46-ordrar skapades före listjobbet och sju efter det inom glappet. Den isolerade körningen gav samma skillnad. [Listjobbet](../incident/order.jsonl#L121) · [Första sena bryttidskontrollen](../incident/order.jsonl#L125) · [Körbevis](matresultat/steg-5-bevis.md) |
| **H2. Utebliven debitering på grund av bankproblem.** | Avfärdad för de sju. Samtliga har `debitering_klar` med referens som matchar ordern. `req-52240d` fick en timeout och lyckades vid andra försöket. Även listans sista order `req-be5648` fick en timeout och lyckades. Två slutliga betalningsavbrott hör till andra korrelations-ID. [Sena försöket](../incident/betalning.jsonl#L141) · [Inkluderade försöket](../incident/betalning.jsonl#L136) · [Separata avbrott](../incident/betalning.jsonl#L117) |
| **H3. Ordrarna förlorades ur registret eller lades på fel vecka.** | Avfärdad för de sju. Orderraderna och tidkontrollerna anger W46, och alla sju gick senare att hämta med HTTP 200. Tre sena W47-ordrar har egna ID och hör till en annan leveransvecka. [Orderrader](../incident/order.jsonl#L125) · [Uppslag](../incident/api.jsonl#L374) · [Tid och veckor i mätfilen](matresultat/steg-5.json) |
| **H4. Versionsbytet införde orderkontrollens UTC-gräns.** | Avfärdad för den snäva hypotesen. Samma UTC-gräns syns före och efter omstarten. En ändring i det driftsatta listjobbet är fortfarande okänd eftersom underlaget saknar den versionens kod och driftkonfiguration. [Före](../incident/order.jsonl#L93) · [Efter](../incident/order.jsonl#L99) |

## Grundorsak och reproduktion

`bryttid()` returnerar ISO-veckans måndag kl. 00.00 UTC. `arForeBryttid()` jämför det aktuella klockslaget strikt mot den tidpunkten. Kökets exporterade ögonblicksbild följde ett annat schema och togs en timme tidigare i absolut tid. Därmed kunde samma leveransvecka samtidigt vara stängd för listans innehåll och öppen för köp. US-1.3 anger söndag kl. 23.59 utan tidszon. Europe/Stockholm i loggens köksschema är utgångspunkten för regressionen. [Kod](../src/leverans.ts#L33) · [US-1.3](../krav/user-stories.md#us-1-lägga-en-beställning) · [Lokalt schema](../incident/order.jsonl#L121)

I en Git-arkivkopia av `7156a90` kördes den riktiga `skapaApp` via HTTP på loopback, med fast styrbar klocka, syntetiska kunder och ersättningar för bank och avisering. Ett GET-anrop på loggad listtid representerade kökets exporterade ögonblicksbild. Appen gav 44 beställningar då. Därefter fick de sju syntetiska W46-köpen 201, betalning och avisering. De gick att hämta separat och saknades i den första listan. Med listan flyttad till den faktiska UTC-bryttiden fanns alla 51 W46-ordrar med. Vid exakt midnatt Stockholm kunde ett W46-köp fortfarande göras. Vid midnatt UTC avvisades W46 med 409 före betalning eller avisering, medan W47 accepterades. [Körresultat och metod](matresultat/steg-5-bevis.md)

## Förslag till regressionstest

Lägg följande fall bredvid I18 och I19 i `tests/integration/api.test.ts` efter att verksamheten har bekräftat Stockholm som gemensam bryttid. Integrationsnivån kontrollerar att API:t bevarar sista tillåtna köp, att nästa köp avvisas innan betalning och avisering, och att plocklistan är konsekvent. I18 provar befintlig filtrering och I19 provar en tid långt efter båda gränserna. Sommar- och vinterfall kontrollerar zonregeln under båda offsetarna. [I18 och I19](../tests/integration/api.test.ts#L296)

```ts
test.each([
  ['2026-W46', '2026-11-08T22:59:59.999Z', '2026-11-08T23:00:00.000Z'],
  ['2026-W27', '2026-06-28T21:59:59.999Z', '2026-06-28T22:00:00.000Z'],
])('I21 stänger %s när måndagen börjar i Stockholm', async (vecka, innan, bryt) => {
  const kundId = await registreraKund();
  fall.tid.nu = new Date(innan);
  const id = await laggOrder(kundId, vecka);
  const sokvag = `/plocklista?vecka=${vecka}`;
  const plocklista = await fall.server.anropa('GET', sokvag);
  expect(plocklista.status).toBe(200);
  expect(plocklista.svar).toEqual([
    expect.objectContaining({ id, vecka, status: 'BETALD' }),
  ]);

  fall.tid.nu = new Date(bryt);
  await kontrolleraFel(
    fall.server.anropa('POST', '/bestallningar', { ...orderdata, kundId, vecka }),
    409,
    'BRYTTID_PASSERAD',
  );
  expect(fall.debitera).toHaveBeenCalledTimes(1);
  expect(fall.skicka).toHaveBeenCalledTimes(1);
  expect(await fall.server.anropa('GET', sokvag)).toEqual(plocklista);
});
```

Mitt förslag är en zonmedveten gemensam bryttid för beställning, avbokning och listjobb. Ett separat prov behöver täcka köp som påbörjas före bryttiden och blir betalda efter listans ögonblicksbild. Verksamheten behöver bestämma om jobbet ska invänta pågående köp eller om de ska följas upp med avstämning. Det scenariot behövdes inte för att förklara de sju observerade orderkedjorna.

## Förslag till uppdaterad riskmatris

Förslaget kompletterar steg 1:s matris utan att skriva om den historiska bedömningen.

| Risk | Befintlig poäng | Föreslagen poäng | Incidentbelägg och uppföljning |
| --- | --- | --- | --- |
| **R1 Betald kasse saknas** | S 3, K 3, 9 P1 | S 3, K 3, 9 P1 | Knyt risken till listans ögonblicksbild och verifiera att varje betald order enligt beslutad gräns finns med exakt en gång. Följ upp sena avslutade betalningar separat. |
| **R2 Fel bryttid** | S 2, K 3, 6 P1 | S 3, K 3, 9 P1 | S höjs enligt matrisens skala eftersom en direkt avvikelse och ett rapporterat utfall nu har verifierats. Bekräfta en gemensam tidszon och prova exakta gränser för köp och avbokning med CET och CEST. |

Övriga riskrader, tidigare poäng och R13 som öppen verksamhetsfråga bevaras. [Riskmatris från steg 1](teststrategi.md#riskmatris)
