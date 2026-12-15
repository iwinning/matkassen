# Steg 2 – testnivåer, rättningar och slutmätning

## Utgångsläge

Studenten applicerade själv den AI-genererade `Matkassen-2B.patch`. Arbetskopian startade på [e4629a6](https://github.com/iwinning/matkassen/commit/e4629a6d7985ab75fa5fe5e021c70601e7eadd05). Patchen kontrollerades med `git apply --reverse --check` och dokumenterades oförändrad i [26e00ad](https://github.com/iwinning/matkassen/commit/26e00adefef9afc59e236e7544668b29bb9f14cf). Steg 0 mättes på [4c77810](https://github.com/iwinning/matkassen/commit/4c77810fa3801081a5507a46fc1f1a822e919c5c). [Krav](../krav/user-stories.md) · [Teststrategi](teststrategi.md) · [Baslinje](baslinje.md) · [Mätfil](matresultat/steg-2.json)

## Röd före rättning

Studenten rapporterade 41 godkända och 7 underkända. Studentens E2E-körningar tog 14,0 och 12,3 s med samma momsfel. Codex återskapade samma sju fel på studentcommitten. Följande tider är Codex lokala mätningar.

| Nivå | Antal | Godkända | Underkända | Sekunder | Exit |
| --- | --- | --- | --- | --- | --- |
| Enhet | 25 | 21 | 4 | 5,385 | 1 |
| Integration | 20 | 18 | 2 | 2,327 | 1 |
| E2E | 3 | 2 | 1 | 14,887 | 1 |

| Test | Fil / rad | Krav / risk | Förväntat | Faktiskt | Grundorsak | Röd commit | Exit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| U09 | `tests/enhet/pris.test.ts:22` · assertion 23 | US-2.6–7 / R6 | 1 200 öre i 11 200 öre inklusive moms | 1 344 öre | Momsen beräknades med 12/100 av bruttot. | [26e00ad](https://github.com/iwinning/matkassen/commit/26e00adefef9afc59e236e7544668b29bb9f14cf) | 1 |
| U10 | `tests/enhet/pris.test.ts:28` · assertion 30 | US-2.5 / R5 | 0 öre vid 80 000 öre | 5 900 öre | Frigränsen jämfördes med > i stället för >=. | [26e00ad](https://github.com/iwinning/matkassen/commit/26e00adefef9afc59e236e7544668b29bb9f14cf) | 1 |
| U11 | `tests/enhet/pris.test.ts:34` · assertion 35 | US-2.6–7 / R6 | 6 514 öre moms på kvittot | 7 296 öre | summeringen använde den felaktiga momsdelen. | [26e00ad](https://github.com/iwinning/matkassen/commit/26e00adefef9afc59e236e7544668b29bb9f14cf) | 1 |
| U21 | `tests/enhet/bestallningar.test.ts:99` · assertion 119 | US-4.3, samtidighetsprov / R3 | 1 återbetalningsanrop | 2 återbetalningsanrop | Båda anropen såg BETALD medan första återbetalningen väntade. | [26e00ad](https://github.com/iwinning/matkassen/commit/26e00adefef9afc59e236e7544668b29bb9f14cf) | 1 |
| I03 | `tests/integration/api.test.ts:131` · assertion 160 | US-2.6–7 / R6 | 11 764 öre moms i HTTP-svaret | 13 176 öre | API-svaret återgav den felaktiga momsdelen från summeringen. | [26e00ad](https://github.com/iwinning/matkassen/commit/26e00adefef9afc59e236e7544668b29bb9f14cf) | 1 |
| I06 | `tests/integration/api.test.ts:96` · assertion 102 | US-3.4, POST /kunder / R7 | HTTP 409 EPOST_FINNS | HTTP 400 EPOST_FINNS | Kundregistret kastade rätt felkod med status 400. | [26e00ad](https://github.com/iwinning/matkassen/commit/26e00adefef9afc59e236e7544668b29bb9f14cf) | 1 |
| E01 | `tests/e2e/bestall.spec.ts:4` · assertion 26 | US-2.6 / R6 | 65,14 kr moms i kvittot | 72,96 kr | Webbsidan visade momsdelen som ordern innehöll. | [26e00ad](https://github.com/iwinning/matkassen/commit/26e00adefef9afc59e236e7544668b29bb9f14cf) | 1 |

Den röda PR-körningen [49620074758](https://github.com/iwinning/matkassen/actions/runs/49620074758) nådde lint och typkontroll, sedan underkändes enhetsteststeget. Integration och E2E hoppades över i CI. Deras underkända tester verifierades med separata lokala kommandon. [Körbevis](matresultat/steg-2-bevis.md#rött-utgångsläge)

## Rättningar och riktad verifiering

| Område | Ändring | Riktat resultat | Commit |
| --- | --- | --- | --- |
| Frakt | Fri frakt från och med 80 000 öre efter rabatt. | U10 grön. 3,178 s, exit 0 | [b2f40a1](https://github.com/iwinning/matkassen/commit/b2f40a1cb4500d799c8145fd1f479ea4c85a75d9) |
| Moms | Momsdelen beräknas som inklusive belopp × 12 / 112, med befintlig sats och avrundning. | U09, U10, U11, I03 gröna. 3,777 s, exit 0. E01 grön. 10,634 s, exit 0 | [15a11ad](https://github.com/iwinning/matkassen/commit/15a11ada95de7b9b48617ec8ab01f5d126016235) |
| Dubblett | EPOST_FINNS ger HTTP 409 enligt OpenAPI. | I06 och åtta kompletterande kundfall gröna. 3,982 s, exit 0 | [e64f361](https://github.com/iwinning/matkassen/commit/e64f361c167a8efbe1a5e6177b0ccff5ce39a310) |
| Avbokning | Pågående återbetalning delas per order i samma Bestallningar-instans. Status ändras efter lyckad betalningsåterföring. | U18–U21, I16 och I17 gröna. 2,598 s, exit 0 | [64b4e01](https://github.com/iwinning/matkassen/commit/64b4e010b0d31736457ed19f53b3e43d5c4d79d2) |

Avbokningen registrerar ett delat löfte innan betalningsanropet startar. Vid avvisad återbetalning lämnas status BETALD och den pågående posten rensas. Ett isolerat prov bekräftade ett gemensamt felutfall för två samtidiga anrop, lyckad separat order under väntan och lyckad omkörning efter ett verifierat avslag. Skyddet ligger i minnet och gäller en instans i en process. En extern timeout med okänt ekonomiskt utfall behöver avstämning, beständig status och en idempotensnyckel hos betalningsleverantören före säkert återförsök. [Avbokningskod](../src/bestallningar.ts#L74) · [Sanerat körbevis](matresultat/steg-2-bevis.md#riktade-rättningsprov)

## Testnivå och kravfacit

- **Enhet.** U10 använder 79 999, 80 000 och 80 001 öre. Facit 5 900, 0 och 0 kommer direkt från US-2.5. Provet isolerar gränsvärdet och behöver varken HTTP eller webbläsare. [U10](../tests/enhet/pris.test.ts#L28)
- **Integration.** I06 registrerar en kund och kräver 409 och EPOST_FINNS vid dubblett enligt OpenAPI. I18 följer betalda och avbokade ordrar till kökets plocklista. [Kontrakt](../openapi.yaml#L36) · [API-proven](../tests/integration/api.test.ts)
- **E2E.** E01 behåller återhämtning efter felaktig e-post och hela kvittot. E13 kontrollerar att rabatt från formuläret når kvittot. E02 kontrollerar att samma order går från Betald till Avbokad genom användarens klick. Återbetalningen verifieras på lägre nivå. [Beställningsflöden](../tests/e2e/bestall.spec.ts) · [Rabattflöde](../tests/e2e/pris.spec.ts)

| Tidigare E2E | Placering i studentpatchen |
| --- | --- |
| Köp, avbokning och rabatt (E01, E02, E13) | Tre sammanhängande flöden behölls. |
| Felaktig e-post (E03) | Fel och rättning ingår i E01. Status/kod i I07, texter i I20. |
| Fel område, fyra kassar, okänd rabattkod (E04–E06) | I08, I10 och I13 provar HTTP. I20 provar formulärets feltexter. |
| Priser och antal (E07–E11) | U06, U11, U13, U14 och U15 håller fast pris- och antalsfacit. E01 visar kvittot i Chromium. |
| Fri frakt och moms (E12, E14) | I03 kontrollerar fraktfältet. U10 provar gränsen. U09, U11, I03 och E01 ger oberoende momsfacit. |

## Fördelning och körtid före och efter

| Nivå | Antal före | Antal efter | Förändring | Relativt | Andel före | Andel efter | Skillnad, procentenheter |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Enhet | 11 | 25 | +14 | +127,27 % | 37,93 % | 52,08 % | +14,15 |
| Integration | 4 | 20 | +16 | +400 % | 13,79 % | 41,67 % | +27,87 |
| E2E | 14 | 3 | −11 | −78,57 % | 48,28 % | 6,25 % | −42,03 |

Antalet ordinarie tester gick från 29 till 48 (+19, +65,52 %). Fördelningsverktygets 25, 20 och 3 stämde med det faktiskt upptäckta antalet i varje omgång. De 45 fallen i `npm test` är de redan räknade enhets- och integrationstesterna. Alla tre slutförda efteromgångar var gröna, totalt 48 av 48 per omgång.

| Nivå | Varv 1, s | Varv 2, s | Varv 3, s | Median före, s | Median efter, s | Skillnad, s | Relativt |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Enhet | 3,367 | 2,107 | 4,788 | 1,786 | 3,367 | +1,581 | +88,52 % |
| Integration | 3,094 | 2,457 | 3,346 | 1,716 | 3,094 | +1,378 | +80,3 % |
| E2E | 10,524 | 8,107 | 9,975 | 12,996 | 9,975 | −3,021 | −23,25 % |
| npm test (enhet + integration) | 2,552 | 2,581 | 4,287 | 2,494 | 2,581 | +0,087 | +3,49 % |

Mätningen följde steg 0:s seriella ordning med väggklocktid för hela kommandot. Lokal miljö var Windows och Node 26. CI kör Ubuntu och Node 22. Steg 0 bytte processmiljö efter ett avbrutet E2E-försök och första omgången kunde påverkas av annan last. Tre mätningar per nivå gör medianen beskrivande. Fler HTTP- och domänfall kan förklara att integration och enhet tog längre tid. Färre webbläsarflöden kan förklara nedgången för E2E, även om serverstart och avstängning fortfarande kostar tid. [Metod i steg 0](baslinje.md#5-metod-och-mätprotokoll)

## Kodtäckning och mutationer

| V8-mått | Före | Efter | Efter, täckta / totalt | Skillnad, procentenheter |
| --- | --- | --- | --- | --- |
| statements | 66,52 % | 84,08 % | 206 / 245 | +17,56 |
| branches | 51,17 % | 76,74 % | 132 / 172 | +25,57 |
| functions | 74 % | 76,47 % | 39 / 51 | +2,47 |
| lines | 71,92 % | 86,25 % | 182 / 211 | +14,33 |

V8 körde de 45 enhets- och integrationstesterna på 3,482 s, exit 0. Nämnarna ändrades samtidigt som sviten och produktionskoden ändrades. Högre täckning visar att mer kod passerades i denna konfiguration. Den säger mindre om vilka fel en assertion kan upptäcka. Betalning och avisering verifieras bland annat med injicerade dubblar, vilket påverkar täckningen av simulatorerna.

| Stryker för src/pris.ts | Före | Efter |
| --- | --- | --- |
| Mutationspoäng | 46,43 % | 81,25 % |
| Totalt | 63 | 64 |
| Killed | 26 | 52 |
| Survived | 27 | 9 |
| No coverage | 3 | 3 |
| Timeout | 0 | 0 |
| Runtime error | 7 | 0 |

Skillnaden är **+34,82 procentenheter**. Efterpoängen är 52 av 64 och kommer från Strykers rapport. Den första kontrollen i Stryker körde 17 tester med enhetskonfigurationen. Sju körfel var exkluderade ur nämnaren före. Efter fanns inga sådana fel. Prisfilens kod och enhetsproven ändrades mellan mätpunkterna. Skillnaden går därför inte att tillskriva en enda rättning. Samtliga nio överlevande och tre utan täckning finns i [körbeviset](matresultat/steg-2-bevis.md#stryker) och [JSON](matresultat/steg-2.json).

## Kvar till examinationen

CI gick från röd [49620074758](https://github.com/iwinning/matkassen/actions/runs/49620074758) till grön efter rättningar [49621003813](https://github.com/iwinning/matkassen/actions/runs/49621003813) och grön med testintegritet [49621143553](https://github.com/iwinning/matkassen/actions/runs/49621143553). Studentens egen bedömning bör förklara varför ett grönt mocktest kan missa ett uteblivet produktionsanrop, hur fraktens gränsvärde kommer ur kravet och varför en återbetalning per order kräver ett annat bevis än avbokningsstatus i webbsidan. R13:s kampanjvillkor är en öppen verksamhetsfråga. Händelser i den ordinarie VS Code-sessionen och verifiering av merge-spärr redovisas i [grindrapporten](steg-2-grindar.md).
