# Steg 4 – kan testerna fallera?

Arbetsgrenen `feature/steg-4-testkvalitet` utgår från `e92e9f1`. Baslinje, nuvarande krav och OpenAPI-kontraktet användes vid bedömningen. [Baslinje](baslinje.md) · [Krav](../krav/user-stories.md) · [Kontrakt](../openapi.yaml) · [Teststrategi](teststrategi.md)

## Resultat

Falleringsbevis finns för **46 av 46** AI-genererade eller AI-omarbetade testfall. Sju bevis återanvändes från steg 2 och 39 verifierades med isolerade prov. U06 och U08 ingår som omarbetade testfall med oförändrat numeriskt facit. De två ursprungliga leveranstesterna räknas till den ordinarie svitens 48 men ligger utanför AI-inventeringen. [Individuella bevis](steg-4-falleringsbevis.md)

## Tidigare svaga tester

Git-jämförelsen utgår från `4c77810fa3801081a5507a46fc1f1a822e919c5c`. Den ursprungliga testkoden saknade ID:n i testnamnen. ID:n i tabellen kommer från testinventeringen och den senare sviten. Testförslagen fanns i den separata patchen `e4629a6`. Studenten tillämpade patchen, som sedan sparades i commit `26e00adefef9afc59e236e7544668b29bb9f14cf`, med produktionsfelen kvar så att röd fas kunde mätas. Git-jämförelsen mellan `26e00ad` och `e92e9f1` har tom diff för `tests/`. [Ursprung](https://github.com/iwinning/matkassen/commit/4c77810fa3801081a5507a46fc1f1a822e919c5c) · [Patch](https://github.com/iwinning/matkassen/commit/e4629a6d7985ab75fa5fe5e021c70601e7eadd05) · [Studentens commit](https://github.com/iwinning/matkassen/commit/26e00adefef9afc59e236e7544668b29bb9f14cf)

| Ursprungligt test i `4c77810` | Svaghet och hur den påvisades | Studentens ändring i `26e00ad` | Verifiering |
| --- | --- | --- | --- |
| ”kunden debiteras när beställningen läggs”, `tests/enhet/bestallningar.test.ts:4` | Git visar direkt anrop till den egna mocken med 54 900 öre. Assertionerna berör enbart mocken. Ett borttaget debiteringsanrop i `Bestallningar.lagg` hade därför ingen effekt på ursprungstestet. | U01 anropar `Bestallningar.lagg` och verifierar exakt en debitering på 60 800 öre, rätt referens, lagrad order och leveransavisering. US-1.1/R4. | [Riktat felprov för U01](steg-4-falleringsbevis.md). |
| ”noll kassar går inte att beställa”, `tests/enhet/pris.test.ts:20` | Assertionen ligger i `catch`. Vid uteblivet kast passerar testet utan assertion. Stryker ID 22 och 33 överlevde i baslinjen. | U07 kräver undantag med `OGILTIGT_ANTAL`/400 för −1, 0, 4 och 1,5. U13 verifierar delsummor för 1–3. US-1.1–2/R8. | I steg 4 dödade U07 ID 22 och 33 samt den tömda felkoden i ID 35. U13 dödade ID 31, som avvisar exakt tre kassar. |
| ”momsen räknas på beloppet”, `tests/enhet/pris.test.ts:32` | Git visar att testet återanvände produktionskonstanten och samma felaktiga uttryck `brutto × 12 / 100`. Därför kunde båda ge 6 588 öre i momsdelen vid 54 900 öre inklusive moms. | U09 använder hårdkodade facit från `brutto × 12 / 112` och kontrollerar även avrundning. US-2.6–7/R6. | U09 blev rött med 1 344 öre mot väntade 1 200 på 11 200 öre i steg 2. Det blev grönt efter momsrättningen `15a11ad`. |
| ”en beställning går att summera”, `tests/enhet/pris.test.ts:41` | Källan använde `toBeDefined()`. Ett objekt med fel belopp passerar. Det riktiga momsfelet uppvisade den luckan. | U11 jämför hela objektet med självständiga facit för delsumma, rabatt, frakt, totalbelopp och moms. US-2.6–7/R6. | U11 blev rött med moms 7 296 mot väntade 6 514 öre i steg 2 och grönt efter `15a11ad`. |
| ”frakten är 59 kr för små beställningar och fri för stora”, `tests/enhet/pris.test.ts:36` | 50 000 och 100 000 öre säger inget om likhetsfallet vid 80 000. Baslinjens mutant 55 ändrade `>` till `>=` och överlevde. | U10 provar 79 999, 80 000 och 80 001 öre med facit 5 900, 0 och 0 öre. US-2.5/R5. | I steg 2 gav 80 000 felaktigt 5 900 öre och sedan 0 efter `b2f40a1`. I steg 4 dödade U10 mutant 55 när den återinförde det gamla `>`-beteendet. |
| ”momsen visas på kvittot”, E14, `tests/e2e/pris.spec.ts:44` | Källan förväntade 72,96 kr, samma felaktiga belopp som visades. Korrekt andel av 608 kr inklusive moms är `608 × 12 / 112`, avrundat till 65,14 kr. | E01 slog ihop det kompletta kvittot med registrering och beställning. Momsfacit blev 65,14 kr. US-2.6/R6. | E01 blev rött med 72,96 kr mot väntade 65,14 kr i steg 2 och grönt efter `15a11ad`. |
| ”POST /bestallningar skapar en betald beställning”, `tests/integration/api.test.ts:35` | Källan kontrollerade HTTP 201, `BETALD` och totalen 109 800 öre. Fel moms kunde nå HTTP-klienten eftersom payloadens moms saknades i assertionerna. | I03 verifierar hela betalda ordern och serverns sparade representation, inklusive moms. US-2.6–7/R6. | I03 blev rött med 13 176 öre mot väntade 11 764 öre i steg 2 och grönt efter `15a11ad`. |

[Steg 0](matresultat/baslinje-bevis.md#mutationstestning) · [Röda och gröna körningar i steg 2](matresultat/steg-2-bevis.md)

## Mutationstestning

Stryker kördes på `e92e9f1a62a1b3da38d267be57e3810b0079d21b` i en separat kopia av spårade projektfiler. Befintlig `stryker.config.json` muterar `src/pris.ts` och använder enhetsurvalet `tests/enhet/**/*.test.ts` i `vitest.mutation.config.ts`. Körningen använde StrykerJS 10.1.1 och TypeScript 6.0.3. Den initiala körningen genomförde 17 tester med tidsåtgång 36,703 ms för testerna. Testintegritetskontrollen gav godkänt för 14 filer både före och efter körningen.

```powershell
npm.cmd run test:mutation -- --reporters clear-text,progress,html,json --ignorePatterns incident,sessions,prod-utdrag,.env,.env.*,testdata,docs,.aws,.codex,Matkassen-2B.patch
```

Tid 20:02:55.011–20:03:29.047 UTC den 15 december 2026, 34,027 s, exitkod 0. Resultatet från steg 4 har samma nio överlevare och tre utan täckning som steg 2.

| Underlag | Totalt | Upptäckta | Överlevde | Utan täckning | Timeout | Körfel | Poänggrundande | Poäng | Poäng bland täckta |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Steg 0](matresultat/baslinje.json), `4c77810` | 63 | 26 | 27 | 3 | 0 | 7 | 56 | 46,43 % | 49,06 % |
| [Steg 2](matresultat/steg-2.json) | 64 | 52 | 9 | 3 | 0 | 0 | 64 | 81,25 % | 85,25 % |
| Steg 4, `e92e9f1` | 64 | 52 | 9 | 3 | 0 | 0 | 64 | 81,25 % | 85,25 % |

I steg 0 kastades `OKAND_KASSE` under testfilens inläsning för sju mutanter. Filen anropade `hittaKasse('vego')` på modulnivå. Stryker räknade bort dessa sju körfel och gav 26/56. Studentens uppslag sker i testkropparna. Produktionsrättningarna ändrade också källan, bland annat genom `100 + MOMS_PROCENT` i nämnaren, vilket gav ett nytt uttryck för en aritmetisk mutation. Skillnaden från steg 0 är +34,82 procentenheter och från steg 2 är den 0,00. Jämförelsen från steg 0 beskriver två mätningar med olika underlag, där både testsvit och produktionskod hade ändrats. Enskilda bevis kan jämföras efter beteende. Till exempel överlevde borttagen antalskontroll i steg 0 och fångades av U07 i steg 4. [Baslinje](baslinje.md#12-mutationstestning) · [Körbevis från steg 2](matresultat/steg-2-bevis.md#stryker) · [Körbevis från steg 4](matresultat/steg-4-bevis.md#mutationstestning)

### Samtliga nio överlevare

| Mutant och plats | Ursprung och mutation | Varför den överlevde | Verksamhetsrisk | Rekommendation |
| --- | --- | --- | --- | --- |
| 3 · `src/pris.ts:18` | `'Snabbkassen'` blir `""`. | Det statiska katalogvärdet provades med alla 17 tester. Enhetskontrollerna använder pris och ID men jämför inget kassnamn. | Tomt namn för Snabbkassen i katalogen och i kundens leveransavisering. | Behåll katalogkontraktet i I01. |
| 6 · `src/pris.ts:19` | `'Vegokassen'` blir `""`. | U01 jämför kund och leveransens veckodag/vecka i aviseringen. Katalogens namn ingår inte i dess facit. | En betald Vegokasse kan sakna namn i katalogen och kundens avisering. | Behåll hela katalogposten i I01. Överväg att även kontrollera `Vegokassen` i U01 om aviseringens produktnamn ska följas upp. |
| 9 · `src/pris.ts:20` | `'Familjekassen'` blir `""`. | Det statiska värdet provades med alla 17 tester. U14/U15 kontrollerar belopp för familjekassen. | Tomt namn för Familjekassen i katalogen och i kundens avisering. | Behåll katalogkontraktet i I01. |
| 17 · `src/pris.ts:25` | `!kasse` blir `false` så uppslag utan träff kan returnera `undefined`. | Tolv enhetstester använder uppslaget med kända ID:n. Det okända ID:t provas i I11 utanför Stryker-urvalet. | Ordervägen kan ge internt fel i stället för HTTP 400 och `OKAND_KASSE`, vilket ger kunden en missvisande återkoppling. | Behåll API-kontraktet i I11. Lägg bara till ett enhetsprov om uppslagets `Fel`-kontrakt behöver eget skydd. |
| 39 · `src/pris.ts:39` | `procent < 0 \|\| procent > 100` blir `false`. | Enhetstesterna använde bara procentsatser inom intervallet. | En eventuell felkonfigurerad procentsats kan höja priset eller ge rabatt över delsumman och därmed fel belopp. | Prova −1 och 101 mot `OGILTIG_RABATT` direkt i hjälpfunktionen. |
| 40 · `src/pris.ts:39` | `procent < 0 \|\| procent > 100` blir `procent < 0 && procent > 100`. | Ingen procentsats kan bryta mot båda gränserna samtidigt. Testerna hade ingen ogiltig procentsats som behövde avvisas. | Felkonfiguration på endera sidan kan ge fel belopp när ordern summeras. | Samma två gränsprov som för 39. |
| 41 · `src/pris.ts:39` | `procent < 0` blir `false`. Övre kontrollen finns kvar. | Inget enhetstest använder negativ procentsats. | En negativ rabatt ökar beloppet kunden ska betala. | Prova −1 mot `OGILTIG_RABATT`. |
| 44 · `src/pris.ts:39` | `procent > 100` blir `false`. Nedre kontrollen finns kvar. | Inget enhetstest använder en procentsats över 100. | En felaktig rabatt kan överstiga delsumman och ge fel betalningsbelopp. | Prova 101 mot `OGILTIG_RABATT`. |
| 45 · `src/pris.ts:39` | `procent > 100` blir `procent >= 100`. | Enhetstesterna använder inga anrop med exakt 100 %. Ordervägen levererar bara 0, 10, 15 eller 20 %. | Om kassan får stöd för en 100-procentskod kan rabatten felaktigt avvisas. | Lämna i nuläget. Lägg till ett gränsprov i hjälpfunktionen när en full rabatt blir ett verksamhetsfall eller hjälpfunktionen får en konsument som använder den. |

Mutation 45 är möjlig att lämna eftersom dagens konfigurerade rabattkoder och normalfallet utan kod ger 0, 10, 15 eller 20 %. Hjälpfunktionen har fortsatt det dokumenterade intervallet 0–100 %. R13 om upprepad kampanjrabatt är en öppen verksamhetsfråga. [Rabattkoder](../src/rabattkoder.ts) · [Hjälpfunktion](../src/pris.ts#L37) · [Riskmatris](teststrategi.md)

ID 19, 47 och 49 har status `NoCoverage`. 19 ändrar felkoden i kasseuppslagets felgren, 47 tar bort felkastet för ogiltig rabatt och 49 ändrar felkoden i den grenen. I11 täcker `OKAND_KASSE` via API och hjälpfunktionens föreslagna gränsprov skulle täcka `OGILTIG_RABATT`. I01 och I11 kördes inte som del av Stryker. Bedömningen att de fångar katalog- och kassefelen bygger på deras befintliga assertioner. [I01](../tests/integration/api.test.ts#L65) · [I11](../tests/integration/api.test.ts#L199)

## Instabila tester och beslut

Steg 0 gav 5/20 röda för avisering, 2/20 för betalning, 0/20 för kundregister som hel fil och 20/20 för det isolerade antalsprovet. Steg 4 kontrollerade samma beteenden och kompletterade med både ordningsprov och styrda simulatorvärden. [Baslinjens stickprov](baslinje.md#13-instabila-tester) · [Diagnos, utfall och karantän](karantan.md)

De instabila testerna hör fortsatt till den separata sviten. Målet med återinförandet är att skydda beställningsavisering, betalning och register på deterministiska villkor. Andelar från 20 körningar beskriver stickprovet. Kontroller med samma förutsättningar i varje körning ger starkare bevis för orsaken än skillnaden i observerad frekvens mellan två stickprov. [Vitest-konfiguration](../vitest.instabila.config.ts) · [Samtliga mätningar](matresultat/steg-4.json)

Serierna använder lokala simulatorer. De mäter varken en betalleverantörs svarsfrekvens eller verklig aviseringstid. Vissa oberoende serier kördes parallellt. Processernas tider bör därför läsas som körbevis för denna miljö. Kontrollserierna avsiktligt varierade endast väntetid, slumptal eller testurval och ordning för de aktuella hypoteserna. [Sanerade körbevis](matresultat/steg-4-bevis.md#instabila-tester)

## Prioriteringar och kvarvarande risker

- Enskilda röda assertions för orderbelopp, betalning, avbokning och validering har hög prioritet. Fel i de vägarna kan påverka debitering, återbetalning eller en beställnings tillstånd. Den ordinarie svitens gröna helkörning ger slutkontroll efter de riktade proven.
- Kvarvarande luckor i prisfilens enhetsurval bedöms utifrån kundpåverkan och om de redan fångas på annan nivå. Rabattregler som kräver ett verksamhetsbeslut lämnas öppna. R13 kvarstår enligt befintlig riskmatris. [Riskmatris](teststrategi.md)
- Prov med kontrollerade produktionsfel ger bevis för de observerade regressionerna. De säger inget om andra tänkbara fel i samma funktion. Steg 4 använder befintliga test- och kvalitetsgrindar. [Testnivåer](steg-2-testnivaer.md) · [Grindar](steg-2-grindar.md)
- Den separata karantänsviten kan återinföras efter studentens ändringar och verifiering av de dokumenterade villkoren. Ansvarig och sista åtgärdsdatum behöver studentens godkännande. Den avslutande kursbedömningen omfattar även de senare stegen. [Karantän](karantan.md) · [Kravchecklista](kravchecklista.md)
