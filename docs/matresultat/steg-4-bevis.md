# Steg 4 – sanerade körbevis

Undersökt version `e92e9f1a62a1b3da38d267be57e3810b0079d21b`. [GitHub-commit](https://github.com/iwinning/matkassen/commit/e92e9f1a62a1b3da38d267be57e3810b0079d21b) · [Grön pushkörning från steg 3](https://github.com/iwinning/matkassen/actions/runs/49627408963)

## Falleringsprov

Steg 2:s röda prov gäller studentens applicerade patch i `26e00ad`. Det lokala beviset innehåller enhets-, integrations- och E2E-resultat. Den röda PR-körningen kom fram till enhetsjobbet och hoppade sedan över de två beroende jobben. Efter produktionsrättningarna passerade den fulla PR-körningen. [Sanerade resultat från steg 2](steg-2-bevis.md) · [Röd PR](https://github.com/iwinning/matkassen/actions/runs/49620074758) · [Grön PR](https://github.com/iwinning/matkassen/actions/runs/49621003813)

För de nya proven innehåller falleringsmatrisen förväntat och observerat fel per test. Endast ett observerat fel i avsedd kontroll, följt av ett godkänt prov med återställd kod, räknas. [Falleringsmatris](../steg-4-falleringsbevis.md)

## Mutationstestning

Steg 4 använde samma konfiguration och samma extra rapportflaggor som steg 2. Den separata kopian utgick från versionshanterat innehåll. Stryker körde 17 tester i den inledande enhetskontrollen. Körningen avslutades med exit 0.

```text
start UTC 2026-12-15T20:02:55.011Z
slut  UTC 2026-12-15T20:03:29.047Z
src/pris.ts   total 64   upptäckta 52   överlevande 9   utan täckning 3
timeout 0   körfel 0   kompileringsfel 0   poäng 81,25 %   bland täckta 85,25 %
```

[Stryker-konfiguration](../../stryker.config.json) · [Strykers testurval](../../vitest.mutation.config.ts) · [Baslinje](baslinje.json) · [Steg 2](steg-2.json)

## Instabila tester

Det gröna rapporteringsförprovet och de 240 försöken redovisas individuellt i mätfilen. De formella serierna gav 130 gröna, 110 testfel och 0 miljöfel. Många röda utfall var avsedda i de styrda serierna. [Mätvärden](steg-4.json) · [Diagnos och karantän](../karantan.md)

| Serie | Röda av 20 | Kontroll |
| --- | ---: | --- |
| Avisering, ordinarie simulator | 4 | Stickprov av tidsfördelningen |
| Betalning, ordinarie simulator | 6 | Stickprov av felsimulatorn |
| Register, hela filen | 0 | Registrering → uppslag → antal |
| Register, isolerad registrering | 0 | Egen kund registreras |
| Register, isolerat uppslag | 20 | Ingen kund i registret |
| Register, isolerat antal | 20 | Antalet är 0 i stället för 1 |
| Register, seed 1 | 0 | Samma observerade ordning som helfilen |
| Register, seed 3 | 20 | Antal → uppslag → registrering. Registrering passerar |
| Avisering, styrd till 60 ms | 0 | Meddelandet hinner före kontrollen |
| Avisering, styrd till 140 ms | 20 | Ingen avisering vid kontrollen efter 120 ms |
| Betalning, styrt slumptal 0 | 20 | Betalsimulatorns undantag med 502 |
| Betalning, styrt slumptal 0,99 | 0 | Betald order och referens |

Med 140 ms jämfördes en tom aviseringslista med väntad längd 1. I det omordnade kundregistret gav uppslaget `undefined` och antalet 0. Den första saneringen märkte siffran `+0` i några Vitest-meddelanden som `annat-fel`. Utfallen och exitkoderna påverkades inte. Rapportens verifierade Vitest-feltexter skiljs från verktygets ursprungliga etiketter i mätfilen.

## Ordinarie kvalitetskontroller

| Kommando | Utfall | Sekunder |
| --- | --- | ---: |
| `npm.cmd test` | 45 av 45 gröna, exit 0 | 6,329 |
| `npm.cmd run test:e2e` med `CI=true` | 3 av 3 gröna, exit 0 | 12,541 |
| `npm.cmd run typecheck` | Exit 0 | 7,901 |
| `npm.cmd run lint`, första provet | Exit 1, 15 ESLint-fel i det nya falleringsverktyget | 10,131 |
| `npm.cmd run lint`, slutprov | Exit 0 | 8,446 |
| `node verktyg/verifiera-testintegritet.mjs --index` | 14 filer godkända, exit 0 | |

Det första lintprovet hittade implicita Node-globala namn och en kontrollkod i en reguljäruttrycksliteral. Verktyget fick uttryckliga Node-importer och använder nu Node:s funktion för att ta bort terminalens styrsekvenser. Filerna i den ordinarie test- och produktionssviten hade identiska SHA-256 vid start och slut. Totalt jämfördes 40 filer, inklusive de 14 testfilerna, centrala skydds- och konfigurationsfiler samt tidigare resultat. Git-diffen för skyddade sökvägar var tom och `core.hooksPath` pekade på `.githooks`. [SHA-256 och kommandon](steg-4.json)

På en vanlig push kör GitHub Actions integritet, lint, typkontroll och enhetstest. De två följande jobben kräver en PR-händelse. Integrations- och E2E-resultat för steg 4 finns i den lokala mätningen ovan. [Workflow](../../.github/workflows/test.yml)
