# Matkassen – baslinje för steg 0

## 1. Syfte och avgränsning

Baslinjen beskriver projektets kvalitet före kursens förbättringar. Den omfattar statisk kontroll, tre ordinarie testnivåer, kodtäckning, prisfunktionens mutationstest och experiment med de separat konfigurerade instabila testerna. Produktionskod, tester, beroenden och projektkonfiguration bevarades.

## 2. Datum och tid

15 december 2026, kl. 18:02:55–18:12:51 CET (Europe/Stockholm) för mätningarna. Miljö- och Git-kontroller gjordes före första kommandot. Efter experimenten kontrollerades arbetskopian på nytt. [Kommandon, UTC-tider och exit codes](matresultat/baslinje.json)

## 3. Git-commit som mätningarna utgår från

Commit `4c77810fa3801081a5507a46fc1f1a822e919c5c` på `main`. Arbetskopian var ren före mätningarna. Lokalt `origin/main` och GitHubs fjärrgren pekade på samma commit. Git hade två commits i historiken vid start. Namnet i manifestet och fjärrkontrollen stämde överens med projektet. [Baslinjecommit på GitHub](https://github.com/iwinning/matkassen/commit/4c77810fa3801081a5507a46fc1f1a822e919c5c)

## 4. Utvecklingsmiljö

| Del | Verifierad miljö |
| --- | --- |
| Operativsystem | Windows 10 x64, build 19045 |
| Terminal | Windows PowerShell 5.1.19041.6456 |
| Node.js och npm | 26.13.0 / 11.20.0 |
| Git | 2.53.0.windows.1 |
| Playwright | 1.65.1, Chromium 1255 och Chromium Headless Shell 1255 |
| GitHub Actions | Ubuntu via `ubuntu-latest`, Node 22 enligt workflow |

PowerShell blockerade start via `npm.ps1`. Alla mätkommandon använde samma npm-installations Windows-startfil `npm.cmd` utan ändring av PowerShells körpolicy. CI:s operativsystem, Node-huvudversion, processhantering och maskinlast kan påverka resultat och körtider. Använd samma miljö för en strikt tidjämförelse. [Workflow](../.github/workflows/test.yml)

## 5. Metod och mätprotokoll

Fördelningen kördes först. Protokollet var tre omgångar i ordningen `npm test`, enhet, integration, E2E, med en testnivå i taget. Väggklockan inkluderar npm, testverktyg, eventuell serverstart och nedstängning. Medianen är mittvärdet av tre slutförda körningar. Det avbrutna E2E-försöket ligger kvar separat med tiden till avbrott, eftersom kommandot saknar ett slutfört tidsvärde. Lint, typkontroll och audit överlappade delar av första omgången. Återstarten och följande ordinarie kommandon kördes med bredare processbehörighet. Tiderna bör därför jämföras med hänsyn till körmiljön.

Täckningsmätningen kördes efter de ordinarie nivåerna. Stryker fick skriva en JSON-rapport utöver befintliga rapporter och uteslöt incident-, sessions-, konfigurations- och datamappar som saknar betydelse för pristesterna. Det första mutationstestet skrev rapporten före ett Windows-fel vid processavslut. Instabilitet mättes med tre serier om 20 färska Vitest-processer och ett separat filterprov för delat registertillstånd.

| Klassning | Tolkning |
| --- | --- |
| PASS | Kommandot slutfördes med förväntat utfall. |
| FAIL | Ett verifierat testfel eller ett rapporterat beroendefynd gav röd signal. Upprepningsverktyget kan ge exit code 0 trots röda barnkörningar. |
| BLOCKED | Miljön hindrade fullständig körning, nedstängning eller avläsning. |

## 6. Installation och beroenden

Användaren rapporterade en tidigare körning av `node -v`, `npm -v`, `npm ci` och `npx playwright install chromium`. Då rapporterades Node v26.13.0, npm 11.20.0, 313 installerade paket, 314 granskade paket, fem måttliga och en kritisk sårbarhet, en skriptvarning för `esbuild@0.28.2` samt installerade Chromium och Chrome Headless Shell.

Steg 0 verifierade versionsnummer, 12 installerade direkta utvecklingsberoenden med `npm ls --depth=0 --json`, 313 installerade poster från låsfilen samt båda webbläsarkomponenterna via Playwrights `install --list`. Talet 314 tillhör användarens tidigare installation. npm:s nya audit-JSON redovisade 369 beroendeposter enligt sin egen metadata och låsfilen har 369 paketposter exklusive roten. [Manifest](../package.json) · [Låsfil](../package-lock.json)

## 7. Säkerhetsvarningar

| Kommando | Start, CET | Sekunder | Exit code | Status |
| --- | --- | --- | --- | --- |
| `npm.cmd audit` | 18:03:20 | 5,984 | 1 | BLOCKED |
| `npm.cmd audit --omit=dev` | 18:03:26 | 6,047 | 0 | PASS |
| `npm.cmd install-scripts ls` | 18:03:32 | 8,677 | 0 | PASS |
| `npm.cmd audit --json` | 18:03:41 | 7,504 | 1 | BLOCKED |
| `npm.cmd audit --omit=dev --json` | 18:03:48 | 10,737 | 0 | PASS |
| `npm.cmd audit` | 18:05:07 | 9,542 | 1 | FAIL |
| `npm.cmd audit --json` | 18:05:16 | 6,838 | 1 | FAIL |

Den fullständiga granskningen rapporterade 6 paketfynd, 5 måttliga och 1 kritiskt. Produktionsfiltret rapporterade 0, och manifestet deklarerar enbart utvecklingsberoenden. De första fullständiga anropen i sandlådan fick registerfel. Omkörningen med nätverksåtkomst gav paket och rekommendationsstatus. Underliggande advisories och indirekta följdfynd kan ingå i samma totalsiffra.

| Paket | Installerad version | Allvar | Beroende | Vad rapporten betyder |
| --- | --- | --- | --- | --- |
| `@stryker-mutator/core` | 10.1.1 | Måttlig | Direkt, utveckling | Följdfynd via minimatch inom mutationsverktyget. |
| `@stryker-mutator/vitest-runner` | 10.1.1 | Måttlig | Direkt, utveckling | Följdfynd via Strykers kärnpaket. |
| `cross-spawn` | 7.0.6 | Kritisk | Indirekt, utveckling | Varningar för osäker process- och argumenthantering i Windows. Projektkedjan går via execa och Stryker. |
| `minimatch` | 11.0.9, 10.2.6 | Måttlig | Indirekt, utveckling | Varningar för mönstermatchning och resursanvändning. Installerat via bland annat ESLint, TypeScript-ESLint och Stryker. |
| `qs` | 6.15.1 | Måttlig | Indirekt, utveckling | Varningar kring behandling av frågesträngar och resursförbrukning. Ingår via typed-rest-client i Stryker. |
| `typed-rest-client` | 2.3.1 | Måttlig | Indirekt, utveckling | Följdfynd via qs. |

`npm install-scripts ls` flaggade utvecklingsberoendet `esbuild@0.28.2` med ett `postinstall`-skript, `node install.js`, utanför `allowScripts`. Det innebär en fråga om tillåtelse att köra installationskod. Paketverktyget rapporterade den separat från advisories. Under mätningen gjordes inga godkännanden eller ändringar.

Fynden gäller beroenden. Utnyttjbarhet i applikationens egna flöden undersöktes inte. Prioritera en senare manuell bedömning av `cross-spawn` i Windows, granska beroendekedjan och verifiera eventuell uppdatering med testsviten. npm angav en tillgänglig åtgärd för `cross-spawn`, `qs` och följdfyndet `typed-rest-client`. Rapporten angav ingen tillgänglig åtgärd för `minimatch` och de två berörda Stryker-paketen. Granska esbuild-skriptets innehåll först när skriptpolicyn ska beslutas. Advisories kan ändras över tid. [Auditdata och rådgivningslänkar](matresultat/baslinje.json) · [Sanerat körbevis](matresultat/baslinje-bevis.md)

## 8. Lint och typkontroll

| Kommando | Fel | Varningar | Berörda filer | Sekunder | Exit code | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `npm.cmd run lint` | 0 | 0 | Inga diagnostikfiler | 13,956 | 0 | PASS |
| `npm.cmd run typecheck` | 0 | 0 | Inga diagnostikfiler | 16,728 | 0 | PASS |

Lint granskar valda kodregler och typkontrollen jämför TypeScript-typer. Ett grönt utfall visar att dessa kontroller passerar.

## 9. Testfördelning

| Nivå | Statiskt antal | Faktiskt antal per slutförd körning | Andel av 29 | Verktygets avrundning |
| --- | --- | --- | --- | --- |
| Enhet | 11 | 11 | 37,93 % | 38 % |
| Integration | 4 | 4 | 13,79 % | 14 % |
| E2E | 14 | 14 | 48,28 % | 48 % |

Totalt 29 unika ordinarie tester. Enhet provar mindre koddelar, integration provar hur delar samverkar genom API:t och E2E provar användarflöden genom Chromium. `npm test` kör de 15 enhets- och integrationstesterna tillsammans och ingår redan i totalsumman. Fördelningsverktygets regex räknar rader som börjar med `test(` i testfiler direkt under varje nivåmapp. Här matchade den statiska räkningen samtliga tre rapporterade nivåantal. [Fördelningsverktyg](../verktyg/fordelning.ts) · [Vitest](../vitest.config.ts) · [Playwright](../playwright.config.ts)

## 10. Körtider per testnivå

| Nivå | Omgång | Antal | Godkända | Underkända | Överhoppade | Start, CET | Sekunder | Exit code | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Enhet + integration | 1 | 15 | 15 | 0 | 0 | 18:03:02 | 5,937 | 0 | PASS |
| Enhet | 1 | 11 | 11 | 0 | 0 | 18:03:08 | 6,73 | 0 | PASS |
| Integration | 1 | 4 | 4 | 0 | 0 | 18:03:15 | 8,79 | 0 | PASS |
| E2E | 1, avbruten | 14 | 14 | — | — | 18:03:23 | — | — | BLOCKED |
| E2E | 1 | 14 | 14 | 0 | 0 | 18:07:07 | 13,373 | 0 | PASS |
| Enhet + integration | 2 | 15 | 15 | 0 | 0 | 18:07:20 | 2,494 | 0 | PASS |
| Enhet | 2 | 11 | 11 | 0 | 0 | 18:07:23 | 1,786 | 0 | PASS |
| Integration | 2 | 4 | 4 | 0 | 0 | 18:07:25 | 1,7 | 0 | PASS |
| E2E | 2 | 14 | 14 | 0 | 0 | 18:07:26 | 11,103 | 0 | PASS |
| Enhet + integration | 3 | 15 | 15 | 0 | 0 | 18:07:37 | 1,958 | 0 | PASS |
| Enhet | 3 | 11 | 11 | 0 | 0 | 18:07:39 | 1,632 | 0 | PASS |
| Integration | 3 | 4 | 4 | 0 | 0 | 18:07:41 | 1,716 | 0 | PASS |
| E2E | 3 | 14 | 14 | 0 | 0 | 18:07:43 | 12,996 | 0 | PASS |

| Nivå | Median, sekunder |
| --- | --- |
| Enhet | 1,786 |
| Integration | 1,716 |
| E2E | 12,996 |
| Enhet + integration | 2,494 |

Playwrights första försök skrev ut 14 individuella `ok` men fastnade i nedstängningen. Efter 203,075 s avslutades mätningens processträd. Processens slutsummering och ordinarie exit code saknas. Omkörningen med bredare processbehörighet fick normalt avslut. [Sanerat körbevis](matresultat/baslinje-bevis.md)

## 11. Kodtäckning

V8 mätte enhets- och integrationstester tillsammans. 15 tester passerade på 2,511 s, exit code 0. Konfigurationen inkluderar `src/**/*.ts` och undantar `src/server.ts`. E2E och de instabila testerna kördes utanför mätningen. V8-tabellen listade åtta filer. `src/avisering.ts` och `src/fel.ts` saknade egna rapporterade värden, som därför behandlas som okända.

| Mått | Täckning | Täckta / totalt |
| --- | --- | --- |
| statements | 66,52 % | 157 / 236 |
| branches | 51,17 % | 87 / 170 |
| functions | 74 % | 37 / 50 |
| lines | 71,92 % | 146 / 203 |

| Produktionsfil | Statements | Branches | Functions | Lines | Otäckta rader i utskriften |
| --- | --- | --- | --- | --- | --- |
| `src/app.ts` | 65,21 % | 54,44 % | 71,42 % | 67,74 % | ...114,146-147,150 |
| `src/bestallningar.ts` | 57,14 % | 20 % | 44,44 % | 65,51 % | 74-81,87,96-97 |
| `src/betalning.ts` | 75 % | 60 % | 80 % | 77,77 % | 31,37 |
| `src/kunder.ts` | 79,41 % | 59,09 % | 85,71 % | 96,29 % | 65 |
| `src/leverans.ts` | 44,82 % | 40 % | 60 % | 48,14 % | 26-32,49-58 |
| `src/logg.ts` | 83,33 % | 100 % | 66,66 % | 83,33 % | 14 |
| `src/pris.ts` | 92 % | 84,61 % | 100 % | 95,65 % | 40 |
| `src/rabattkoder.ts` | 21,42 % | 14,28 % | 50 % | 20 % | 29-39 |
| `src/avisering.ts` | — | — | — | — | Ingen rapporterad filrad |
| `src/fel.ts` | — | — | — | — | Ingen rapporterad filrad |
| `src/server.ts` | — | — | — | — | Undantagen i konfigurationen |

Av de uppmätta filerna hade `rabattkoder.ts` lägst täckning för statements, branches och lines, samt `bestallningar.ts` lägst funktionstäckning. Komplettera senare genom att undersöka rabattkoders valideringsgrenar, beställningens felvägar och avbokning samt gränsfall i `leverans.ts`. Kodtäckning visar vilken kod som kördes. Ett test kan köra en rad utan att kontrollera att dess resultat blev rätt. [Täckningskonfiguration](../vitest.config.ts) · [V8-rapport](matresultat/baslinje-bevis.md#kodtäckning)

## 12. Mutationstestning

Strykers faktiska sammanställning och JSON-rapport gav **46,43 %** i mutationspoäng för `src/pris.ts` och 49,06 % bland täckta, poänggrundande mutanter. Mutationstestkonfigurationen använder enhetssviten. Den initiala kontrollen körde 6 tester. Rapporten pekade på `tests/enhet/pris.test.ts`. Stryker bedömer om testerna reagerar på små kodförändringar i den filen. [Stryker-konfiguration](../stryker.config.json) · [Vitest för mutationer](../vitest.mutation.config.ts) · [Rapportutdrag](matresultat/baslinje-bevis.md#mutationstestning)

| Körning | Sekunder | Exit code | Status för körning | Totalt | Killed | Survived | No coverage | Timeout | Runtime error | Övriga |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| mutation | 16,633 | 1 | BLOCKED | 63 | 26 | 27 | 3 | 0 | 7 | 0 |
| mutation-slut | 14,995 | 0 | PASS | 63 | 26 | 27 | 3 | 0 | 7 | 0 |

Poängen 46,43 % motsvarar 26 upptäckta av 56 poänggrundande mutanter. Stryker undantog sju `RuntimeError` från nämnaren. Samtliga utlöste `OKAND_KASSE` utanför ett testfall i samband med att `tests/enhet/pris.test.ts` lästes in. Det första kommandot gav exit code 1 efter rapporten eftersom Windows nekade `taskkill`. Omkörningen gav samma antal och poäng, samt exit code 0.

### Överlevande mutationer

| ID | Fil, rad och kolumn (1-baserade) | Ursprung → förändring | Möjlig betydelse |
| --- | --- | --- | --- |
| 1 | `src/pris.ts:18:3` | `{ id: 'snabb', namn: 'Snabbkassen', prisOre: 40000, portioner: 2 }` → `{}` | Kassans katalogdata kan saknas eller ändras utan att enhetssviten blir röd. |
| 2 | `src/pris.ts:18:9` | `'snabb'` → `""` | Kassans katalogdata kan saknas eller ändras utan att enhetssviten blir röd. |
| 3 | `src/pris.ts:18:24` | `'Snabbkassen'` → `""` | Kassans katalogdata kan saknas eller ändras utan att enhetssviten blir röd. |
| 6 | `src/pris.ts:19:23` | `'Vegokassen'` → `""` | Kassans katalogdata kan saknas eller ändras utan att enhetssviten blir röd. |
| 7 | `src/pris.ts:20:3` | `{ id: 'familj', namn: 'Familjekassen', prisOre: 69900, portioner: 4 }` → `{}` | Kassans katalogdata kan saknas eller ändras utan att enhetssviten blir röd. |
| 8 | `src/pris.ts:20:9` | `'familj'` → `""` | Kassans katalogdata kan saknas eller ändras utan att enhetssviten blir röd. |
| 9 | `src/pris.ts:20:25` | `'Familjekassen'` → `""` | Kassans katalogdata kan saknas eller ändras utan att enhetssviten blir röd. |
| 17 | `src/pris.ts:25:7` | `!kasse` → `false` | En okänd kasse kan passera utan det avsedda felet. |
| 22 | `src/pris.ts:31:7` | `!Number.isInteger(antal) &#124;&#124; antal < 1 &#124;&#124; antal > MAX_KASSAR` → `false` | Valideringen av antal eller den förväntade felkoden kan avvika. |
| 23 | `src/pris.ts:31:7` | `!Number.isInteger(antal) &#124;&#124; antal < 1 &#124;&#124; antal > MAX_KASSAR` → `(!Number.isInteger(antal) &#124;&#124; antal < 1) && antal > MAX_KASSAR` | Valideringen av antal eller den förväntade felkoden kan avvika. |
| 24 | `src/pris.ts:31:7` | `!Number.isInteger(antal) &#124;&#124; antal < 1` → `false` | Valideringen av antal eller den förväntade felkoden kan avvika. |
| 25 | `src/pris.ts:31:7` | `!Number.isInteger(antal) &#124;&#124; antal < 1` → `!Number.isInteger(antal) && antal < 1` | Valideringen av antal eller den förväntade felkoden kan avvika. |
| 27 | `src/pris.ts:31:35` | `antal < 1` → `false` | Valideringen av antal eller den förväntade felkoden kan avvika. |
| 30 | `src/pris.ts:31:48` | `antal > MAX_KASSAR` → `false` | Valideringen av antal eller den förväntade felkoden kan avvika. |
| 31 | `src/pris.ts:31:48` | `antal > MAX_KASSAR` → `antal >= MAX_KASSAR` | Valideringen av antal eller den förväntade felkoden kan avvika. |
| 33 | `src/pris.ts:31:68` | `{ throw new Fel('OGILTIGT_ANTAL', 400); }` → `{}` | Valideringen av antal eller den förväntade felkoden kan avvika. |
| 35 | `src/pris.ts:32:19` | `'OGILTIGT_ANTAL'` → `""` | Valideringen av antal eller den förväntade felkoden kan avvika. |
| 39 | `src/pris.ts:39:7` | `procent < 0 &#124;&#124; procent > 100` → `false` | Kontrollen av ogiltiga rabattsatser kan försvagas. |
| 40 | `src/pris.ts:39:7` | `procent < 0 &#124;&#124; procent > 100` → `procent < 0 && procent > 100` | Kontrollen av ogiltiga rabattsatser kan försvagas. |
| 41 | `src/pris.ts:39:7` | `procent < 0` → `false` | Kontrollen av ogiltiga rabattsatser kan försvagas. |
| 44 | `src/pris.ts:39:22` | `procent > 100` → `false` | Giltigheten kring 100 procents rabatt kan avvika. |
| 45 | `src/pris.ts:39:22` | `procent > 100` → `procent >= 100` | Giltigheten kring 100 procents rabatt kan avvika. |
| 55 | `src/pris.ts:47:7` | `summaEfterRabattOre > FRI_FRAKT_FRAN_ORE` → `summaEfterRabattOre >= FRI_FRAKT_FRAN_ORE` | Vid exakt 800 kr väljer den ändrade gränsen fri frakt, i linje med US-2.5. |
| 62 | `src/pris.ts:70:26` | `delsummaOre - rabattOre` → `delsummaOre + rabattOre` | Frakten kan bedömas utifrån priset före korrekt avdrag. |
| 63 | `src/pris.ts:71:24` | `delsummaOre - rabattOre + fraktOre` → `delsummaOre - rabattOre - fraktOre` | Att betala kan beräknas utan frakttillägg, med avdragen frakt eller med rabatten adderad. |
| 64 | `src/pris.ts:71:24` | `delsummaOre - rabattOre` → `delsummaOre + rabattOre` | Att betala kan beräknas utan frakttillägg, med avdragen frakt eller med rabatten adderad. |
| 65 | `src/pris.ts:72:10` | `{ delsummaOre, rabattOre, fraktOre, attBetalaOre, momsOre: momsDel(attBetalaOre), }` → `{}` | Kvittots fält kan utebli utan att enhetssviten blir röd. |

Mutant 55 är ett konkret exempel inför examinationen. Stryker ändrade `>` till `>=` vid 80 000 öre utan rött testutfall. US-2.5 anger fri frakt från och med 800 kr. Observationen kan följas upp med ett gränsvärdesprov i ett senare steg. [Krav US-2](../krav/user-stories.md#us-2-pris-rabatt-och-frakt) · [Prisberäkning](../src/pris.ts)

## 13. Instabila tester

Den separata Vitest-sviten innehåller ett aviseringstest, ett betalningstest och tre kundregistertester. Hela sviten gav 4 godkända och 1 underkänt av 5, på 1,978 s och exit code 1. Aviseringstestet förväntade ett meddelande och fick noll.

| Fil / prov | Körningar | Gröna | Röda | Varav testfel | Varav processfel | Röda | Sekunder | Exit code | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `tests/instabila/avisering.test.ts` | 20 | 15 | 5 | 5 | 0 | 25 % | 56,929 | 0 | FAIL |
| `tests/instabila/betalning.test.ts` | 20 | 18 | 2 | 2 | 0 | 10 % | 56,279 | 0 | FAIL |
| `tests/instabila/kundregister.test.ts` | 20 | 20 | 0 | 0 | 0 | 0 % | 53,242 | 0 | PASS |
| `tests/instabila/kundregister.test.ts` · isolerat test | 20 | 0 | 20 | 20 | 0 | 100 % | 56,936 | 0 | FAIL |

En tillfällig kommandowrapper sparade Vitest-utdata och exit code för varje barnprocess medan `verktyg/upprepa.ts` körde oförändrat. 80 barnloggar visade att Vitest startade. `npx` körde offline med lokala beroenden för att undvika paketinstallation. Mätningen av kundregisterfilen avser hela filen med tre testfall. Filtrets andel avser ett eget prov där övriga testfall hoppades över. [Upprepningsverktyg](../verktyg/upprepa.ts) · [Samtliga barnutfall](matresultat/baslinje.json)

| Test | Observerad signal | Möjlig förklaring inför steg 4 |
| --- | --- | --- |
| `avisering.test.ts:30` | AssertionError: expected [] to have a length of 1 but got +0 | Testet väntar 120 ms medan simulatorns standardfördröjning varierar mellan 60 och 140 ms. Beställningen väntar inte på att aviseringen skickas. Verifiera med styrd tid. |
| `betalning.test.ts` | Fel: BETALTJANST_SVARAR_INTE | Testet använder betalningssimulatorns standardläge som kan ge fel med 15 procents sannolikhet. Bekräfta med en styrd slumpkälla eller kontrollerad testdubbel. |
| `kundregister.test.ts:21` | AssertionError: expected +0 to be 1 // Object.is equality | Filen delar standardregistret. Registreringen sker i ett tidigare test. Prova kontrollerad ordning och separat uppsättning för varje fall i steg 4. |

En röd andel i 20 körningar beskriver stickprovet. Avisering och betalning visade både grön och röd signal. För registret visar filterprovet beroendet av föregående test trots grön helfil i mätserien. Något beslut om karantän eller ändring hör till steg 4. [Aviseringssimulator](../src/avisering.ts) · [Betalningssimulator](../src/betalning.ts) · [Kundregistertest](../tests/instabila/kundregister.test.ts)

## 14. Befintliga kvalitetskontroller

| Kontroll | Konfigurerat | Praktiskt verifierat eller kvar att bevisa |
| --- | --- | --- |
| GitHub Actions | Det aktiva arbetsflödet kör snabba jobbet vid push och PR. PR kör integration efter snabba och sedan E2E efter integration. | Pushkörning 49592610303 på baslinjecommitten visade grön lint, typkontroll och enhet. Integration och E2E var överhoppade för push. Ingen PR-körning för committen hittades. |
| Grenregler och röd CI-grind | GitHubs grenmetadata visade `protected: false` för `main`. Endpunkterna för detaljerat grenskydd och rulesets svarade HTTP 403. | En körning där en grind faktiskt stoppar senare jobb återstår i steg 2. |
| Git-hooks | Klonen hade endast medföljande .sample-filer och Git gav ingen inställd core.hooksPath. | Ingen aktiv projekthook observerades. Praktiskt spärrprov återstår i steg 2. |
| Skrivskydd för tester | Ingen projektspecifik testskrivspärr observerades bland granskade regler. | 12 SHA-256-värden överensstämde före och efter, och diff mot HEAD för tests/ var tom. En framtida spärr behöver ett eget prov. |
| Produktionsdata | Git ignorerar prod-utdrag/ och .env. .claude/settings.json innehåller Read-nekanden för dessa två sökvägar i Claude Code. | git check-ignore matchade båda mönstren och git ls-files visade inga spårade filer i prod-utdrag/. Katalogen och .env saknades i arbetskopian. Tekniskt lässkydd för Codex behöver provas med syntetisk fil. |
| Codex och agentmätning | Codex körs med sessionens Windows-behörigheter. Repo saknade en projektspecifik Codex-instruktion. verktyg/matning.ts anropar Claude Code och förväntar sig matning/uppgifter.json. | Codex körde lokala mätkommandon och dokumenterade resultaten. Sessionens nätverksbegränsning observerades praktiskt. Kursens jämförelse med och utan skill för Codex återstår i steg 6. |

Claude Codes `.claude/settings.json` har en allow-lista för testkommandon, lint, typkontroll och fördelning, samt läsregler för två sökvägar. Codex läser egna instruktioner såsom `AGENTS.md` och styr teknisk åtkomst genom sin aktiva behörighetsprofil. Git-ignore påverkar vad Git normalt tar med. Ett faktiskt lässkydd kräver egen behörighetskontroll och prov. [Projektets Claude-regler](../.claude/settings.json) · [CI-körning](https://github.com/iwinning/matkassen/actions/runs/49592610303) · [OpenAI om instruktioner](https://learn.chatgpt.com/docs/agent-configuration/agents-md) · [OpenAI om Windows-behörigheter](https://learn.chatgpt.com/docs/windows/windows-sandbox)

## 15. Begränsningar och osäkerheter

- De lokala resultaten gäller Windows och Node 26. CI:s Node 22 och Ubuntu har en annan körmiljö. De tre slutförda E2E-tiderna använder samma bredare Windows-processbehörighet. Vitest-tiderna i omgång 1 inkluderar möjlig samtidig systemlast från statiska kontroller och nätverksgranskning.
- Stryker mätte endast prisfilen och rapporterade sju körfel som exkluderades från poängen. Täckningen inkluderar de nivåer och filer som redovisas ovan.
- De observerade röda andelarna gäller 20 rundor per experiment. De påverkas av slump, ordning och processmiljö.
- Verifieringen gäller tillgänglig Git-historik, den observerade pushkörningen och denna arbetskopia. GitHub begränsade åtkomsten till detaljerade grenregler. Codex-lässkydd för en syntetisk provfil återstår. Git varnade för åtkomst till en global ignore-fil. Projektets egna ignore-regler gick att kontrollera.

## 16. Sammanfattning

Steg 0 ger en dokumenterad baslinje. Lint, typkontroll och 29 ordinarie tester passerade i slutförda mätningar. Baslinjen bevarar avbruten E2E, det första Stryker-försöket med fel vid nedstängning, rött resultat i instabila sviten och samtliga upprepade utfall. Kontrollsummorna för alla 12 testfiler, inklusive hjälpfiler, var lika före och efter. Kontrollerna jämförde även produktionsfiler, verktyg, konfiguration och låsfil. [Maskinläsbara kontrollsummor](matresultat/baslinje.json)

## 17. Rekommenderade nästa steg

Använd baslinjen som ingång till steg 1. Låt studenten granska acceptanskriterierna, tolka vilka fel de befintliga testerna kan missa och dokumentera sin egen bedömning. När respektive kurssteg startar kan testgrindar och dataåtkomst verifieras med egna prov, och mätprotokollet återanvändas för före–efter-jämförelsen. [Kravchecklista](kravchecklista.md) · [Inlämningsmall](inlamningsmall.md)
