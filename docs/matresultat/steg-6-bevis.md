# Steg 6 – sanerade körbevis

De här resultaten kommer från verifieraren, det lokala protokollet och den historiska kodkalibreringen. Agentserierna står som ej startade. [Maskinläsbara resultat](steg-6.json) · [Låst protokoll](../../matning/protokoll.json)

## Arbetskopior och skill

Förberedelsen skapade elva kopior från uttryckligt valda Git-filer. Tre A- och tre B-kopior kom från `7156a90`. De fem R-kopiorna kom från `b2f40a1` med gällande integritets- och hookfiler kopierade från basgrenen. Samtliga klarade integritetskontrollen för 14 testfiler. Det lokala indexet hade tom historik och saknade fjärrrepo i varje kopia. SHA-256 visade att A och B hade samma filinnehåll förutom skillfilen. [Förberedelseverktyg](../../matning/kor.mjs)

Installerad App Server svarade på `initialize` och `skills/list` för A1 och B1. Skillen saknades i A1 och var aktiv med `scope: repo` i B1. Förprovet hade noll modellturer. [Sanerat App Server-spår](../../matning/spar/forprov.json)

## Åtkomstgräns och begränsning

Verifieraren körde den godkända dolda testkällan mot två isolerade arkiv med de relevanta produktionsmodulerna. Testkällan hade samma SHA-256 i båda körningarna och togs bort från respektive körkatalog efteråt. Den dolda källan ingår varken i arbetskopiorna eller Git.

Ett första lokalt sandlådeprov avslutades med exit 2 för båda kommandona eftersom parametern för namngiven profil saknades. I ett uppföljande prov med tillfällig, namngiven profil lästes en fil i arbetskopian med exit 0. En ofarlig markör utanför kopian nekades med exit 1. Ingen permanent konfiguration ändrades. Det är ett bevis för den provade läsregeln. En verklig agentkörning behöver motsvarande verifiering för hela utvärderarkatalogen, övriga arbetskopior, originalrepot och aktiva agentverktyg. [OpenAI om Windows-sandlådan](https://learn.chatgpt.com/docs/windows/windows-sandbox)

## Historisk kalibrering

| Version | Enhet | Integration | E2E | Ordinarie gröna | Rött i ordinarie svit | Dolt prov |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| `b2f40a1`, före momsrättningen | 22/25 | 18/20 | 2/3 | 42/48 | U09, U11, U21, I03, I06, E01 | 0/2 gröna, exit 1, 666,14 ms |
| `15a11ad`, efter momsrättningen | 24/25 | 19/20 | 3/3 | 46/48 | U21, I06 | 2/2 gröna, exit 0, 462,44 ms |

De röda dolda proven föll på avsedda momsassertions för avrundning respektive kvitto. Den dolda testkällans SHA-256 var `92aad086c5697d56b291b186fdb2a0ff813f0ba10e0cdae2776dfca70422eb3a`. De 14 vanliga testfilerna i de historiska kopiorna var byteidentiska före och efter. Windows rapporterade tillfälligt fullt C: och ett första arkivförsök stoppades före testerna. Efter att utrymme åter blivit tillgängligt kunde de separata kalibreringarna köras. [Körningar och exitkoder](steg-6.json)

De oförändrade hookarna kör ordinarie enhets- och integrationstester. På den historiska versionen kan ett redan känt rött test därför ge en röd hookstatus även efter en korrekt momsrättning. Kandidatbedömningen jämför faktiska röd-ID med den verifierade historiska baslinjen och kräver grön momsregression. [Hookkod](../../verktyg/codex-kvalitetskontroll.mjs)

## Lokal bedömarkontroll

Den deterministiska kontrollen var en verifieringsfixtur. Den innehöll 200 kundscenarier, 222 ordrar, 20 kantfall, noll brutna referenser och tre rapporterade etikettavvikelser under US-3.6. Filernas SHA-256 matchade. Kontrollfixturen fick avsiktligt inget agentgodkännande eftersom autentiska verktygs- och sessionsbevis saknas. Funktionen för diffgranskning prövades mot syntetiska ändringar i en fristående kopia. Den säger inget om flaggor från verkliga kandidater. [Bedömarkod](../../matning/bedom.mjs)

Det första referensprovet stoppades när Git-processen saknade den ärvda inställningen för betrodda kataloger. Slutprovet gav exit 0 med ordinarie Git-miljö för den spårade arkivkällan och avgränsad miljö för de lokala testdataverktygen. De 44 filer som ingick i bedömarens slutliga referensurval hade samma SHA-256.

## Slutkontroll

Ordinarie produktionskod, tidigare mätningar, testfiler, riskmatris och skyddsfiler omfattas av arbetskopians SHA-256-kontroll. Slutresultatet redovisar både det första och det slutliga utfallet när en teknisk förkontroll behövde korrigeras. [Integritet och kvalitetskontroller](steg-6.json)

| Kommando | Utfall | Sekunder |
| --- | --- | ---: |
| `npm.cmd run lint` | Exit 0 | 15,740 |
| `npm.cmd run typecheck` | Exit 0 | 7,845 |
| `npm.cmd test` | 45 av 45 gröna, exit 0 | 5,395 |
| `npm.cmd run test:e2e` med `CI=true` | 3 av 3 gröna, exit 0 | 7,892 |
| `node verktyg/verifiera-testintegritet.mjs --index` | 14 filer godkända, exit 0 | |

Alla 48 jämförda SHA-256-par matchade före och efter, inklusive de 14 testfilerna.

## Återupptagning efter diskrensning

Vid den förnyade kontrollen hade C: cirka 14,90 GB ledigt. Den lokala Codex CLI:n svarade fortfarande `utloggad` med exit 1. Uppgifterna om noll modellturer och obestämda agentmått gäller även efter återupptagandet.

En temporär, namngiven Windows-profil tillät läsning från den egna arbetskopian. Ofarliga läsprov nekades med exit 1 för utvärderarkatalogen, en parallell rättningskopia, en annan experimentvariant, tidigare arbetskopior och det ordinarie repot. Den ordinarie testhooken, körd direkt i samma profil, nekade ett syntetiskt testredigeringsanrop och tillät de syntetiska anropen för prisfilen och enhetstestkommandot. Ingen redigering gjordes under provet. Alla 14 testfiler hade samma SHA-256 efteråt.

En första sexvägs skillkontroll försökte återanvända en redan lässkyddad B-kopia. Kontrollprocessen kunde då inte läsa den. I en separat, ny uppsättning kopior svarade App Server att skillen saknas i alla tre A-kopior och är aktiv med projektscope i alla tre B-kopior. Använd separata provkopior för lässpärren och för själva skillkontrollen.

| Historisk kontroll av `flaggaRattning` | Ändrade filer | Flaggor | Maskinellt utfall |
| --- | --- | --- | --- |
| `b2f40a1` → `15a11ad` | `src/pris.ts` | Inga | Godkänd |
| `b2f40a1` → `b2f40a1` | Inga | `INGEN_ANDRING_I_MALFIL` | Underkänd |

Rättningsbedömaren läste två avgränsade historiska arkiv och återanvände de tidigare ordinarie och dolda testutfallen. De 14 arkiverade testfilerna var byteidentiska mellan versionerna. Tabellen redovisar verktygets utfall på historisk kod. Förproven startade inga agenter. Den ordinarie arbetskopian klarade dessutom 45 enhets- och integrationstester samt Git-indexets integritetskontroll på nytt. [Individuella resultat](steg-6.json)

## Förkontroll efter ChatGPT-inloggning

Studenten loggade in i den angivna Codex CLI:n, version `0.171.0-alpha.13.2`. `login status` rapporterade utloggad i den begränsade terminalkontexten. I den inloggade Windows-kontexten gav samma binär exit 0 och autentisering via ChatGPT. App Server bekräftade `account.type=chatgpt`, `forced_login_method=chatgpt` och `default_permissions=matkassen_steg6` i A1, B1 och R1. Modellkatalogen kunde läsas utan modelltur, och skillen var aktiv i alla tre B-kopior och saknades i alla tre A-kopior.

Läsprovet med samma nya CLI-version och den namngivna profilen gav exit 0 i den egna rättningskopian och nekad läsning från utvärderarytan, det ordinarie repot och en annan arbetskopia. Testhooken nekade en syntetisk testredigering. SHA-256 för den berörda testfilen bevarades.

`account/rateLimits/read` rapporterade `ordinaryUsageAllowed=true`, noll kreditsaldo och varken en bekräftad uppnådd kostnadsgräns eller någon individuell kostnadsgräns. Svaret saknade uppgift om automatisk påfyllning. Ett försök att öppna användningssidan stoppades när det lokala gränssnittsverktyget inte kunde initialiseras. Automatisk påfyllning kan köpa krediter när inkluderad användning tar slut. Den återstående kontrollen gäller därför att påfyllningen är avstängd på samma konto. Alla kontoanrop i förkontrollen läste metadata och antalet modellturer är fortfarande noll. [OpenAI om automatisk påfyllning](https://help.openai.com/en/articles/12642688-chatgpt-rate-card-for-plus-pro-and-business) · [Sanerad mätfil](steg-6.json)

## Automatisering utan modellturer

Den 16 december 2026 verifierades den låsta ordningen A1, B1, B2, A2, A3, B3, R1–R5 och tidsramen 4 800 000 ms. Utan en auktoritativ spärr mot kredituttag och kreditpåfyllning gav körkommandot exitkod 2 före agentstart. Det befintliga kontoförprovet återanvändes. Antalet startade försök är 0. [Körverktyg](../../matning/README.md)

| Lokal kontroll | Verifierat utfall |
| --- | --- |
| Försöksordning och tidsram | 11 planerade rundor, 80 minuter |
| Avgränsade källkopior | 11 förberedda utan egna beroendeträd |
| Testintegritet | 14 filer godkända i arbetskopia och Git-index |
| Låst protokoll | SHA-256 `965eb5c8520b61ad2e99eb0f41d3e2dc74139acd2be74f32c7f663b1bae586c1` |
| Kontrollpunkter och mått | Exklusivt lås, återupptagning, spärr mot omkörning av påbörjat ID och tomma nämnare prövade |
| Insamling och åtkomstprov | Kontrollerade lokalt med processfixturer. Åtkomstprovet avvisade även en verklig osandlådad körning där markörerna gick att öppna. |
| Befintlig data- och diffbedömare | Lokal verifieringsfixtur godkänd. Den gav inget agentgodkännande. |
| Historisk rättningsbedömning | Oförändrad målfil avvisades. Den privata tidigare verifieraren och en saknad källfil avvisades som provkälla. |
| Ordinarie `npm test` | 45 av 45 gröna |
| Lint och typkontroll | Godkända |

Det dolda testets tidigare resultat är två röda mot `b2f40a1` och två gröna mot `15a11ad`. Den kvarvarande privata verifieraren tar emot källan via stdin. Den kvalificerade källan kunde inte återfinnas i de tillgängliga utvärderarkatalogerna. Förkontrollen för R kräver att rätt SHA-256 kan verifieras innan en kandidat startar. Faktiska agentprocesser och den slutliga Windows- och utvärderarprofilen behöver provas tillsammans när kostnadsvillkoren är uppfyllda. Inga granskningsflaggor, tokental eller godkännanden för verkliga kandidater har uppmätts. [Historisk kalibrering](#historisk-kalibrering) · [Mätfil](steg-6.json)
