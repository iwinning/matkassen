# Matkassen – teststrategi

Jag samlade 13 risker. AI föreslog R1–R12 och hjälpte till med poängsättning och testdesign. Här beskriver jag vilka risker jag själv hittade och hur de överlappar AI:s förslag.

Jag hittade fyra risker när jag gick igenom Matkassen. Tre av dem fanns också med i AI:s förslag. Det jag själv tog upp utöver förslagen var hur ofta en kund får använda samma kampanjkod.

R3 • Dubbel återbetalning. Jag tänkte på vad som händer om en kund trycker på avboka två gånger innan det första anropet är klart. Båda anropen kan hinna se ordern som betald. Därför ville jag kontrollera hur många gånger betaltjänsten faktiskt anropades.

R5 • Fri frakt. I fraktfunktionen såg jag att summan efter rabatt behövde vara större än 800 kr. Enligt kravet ska exakt 800 kr räcka. Två Snabbkassar för 400 kr styck gjorde det enkelt att se vad felet betydde för kunden. Kunden fick betala 59 kr för mycket.

R6 • Moms. Jag såg att momsen räknades som 12 procent av hela priset trots att den redan ingick. Jag räknade på ett kvitto på 608 kr. Momsdelen ska vara 65,14 kr, men kvittot visade 72,96 kr.

R13 • Upprepad kampanjrabatt. När jag läste src/rabattkoder.ts såg jag att HOST10 och SOMMAR15 hade slutdatum. Då undrade jag om samma kund kunde använda koden hur många gånger som helst. En kod per beställning säger inget om nästa köp. Jag vill därför få kampanjvillkoren bekräftade innan jag kallar det ett fel.

## Så väljer jag vad som testas först

Jag börjar med vad kunden kan förlora och vad köket behöver för att kunna leverera. Om kunden har betalat hjälper det inte att kvittot ser rätt ut om beställningen saknas på plocklistan. Därför följer jag ordern hela vägen till köket. Jag jämför sedan kraven med API-kontraktet och letar efter fall där ett grönt test kan dölja ett fel.

Underlag vid [595c551](https://github.com/iwinning/matkassen/tree/595c551f9484c2691e267a986d876a8c13e386de) är [kraven](../krav/user-stories.md), [API-kontraktet](../openapi.yaml), [incidenten](../incident/README.md), [baslinjen](baslinje.md) och [pristesterna](../tests/enhet/pris.test.ts). Jag använder kraven som facit för affärsregler och API-kontraktet för HTTP-status. Kod och tester visar var det kan finnas luckor.

## Riskmatris

Jag bedömer sannolikheten för att felet visar sig i det beskrivna scenariot. S = 1 när det finns en tydlig kontroll, 2 när en lucka eller ett oklart villkor kan leda till fel och 3 när det finns en rapporterad händelse eller en direkt avvikelse i koden. Det är en bedömning, inte uppmätt frekvens.

K = 1 för missvisande återkoppling, 2 för fel belopp, kvitto eller nekad tjänst och 3 för utebliven leverans, felaktig återbetalning eller en order utan säkerställd betalning. Poäng = S × K. Jag testar först alla med minst 6 poäng eller K = 3 (P1), sedan övriga med 3–4 poäng (P2) och sist 1–2 poäng (P3). R4 hamnar därför i P1 trots 3 poäng.

| ID | Risk | S | K | Poäng | Prioritet | Ursprung | Källa |
|---|---|---:|---:|---:|---|---|---|
| R1 | Betald kasse saknas | 3 | 3 | 9 | P1 | AI | incident/README.md, plocklista() |
| R2 | Fel bryttid | 3 | 3 | 9 | P1 | AI | US-1.3, US-4.2, [incidentanalysen](incident.md#grundorsak-och-reproduktion) |
| R3 | Dubbel återbetalning | 2 | 3 | 6 | P1 | Jag och AI | US-4.3, avboka() |
| R4 | Order utan betalning | 1 | 3 | 3 | P1 | AI | US-1.4, lagg() |
| R5 | Fel frakt vid 800 kr | 3 | 2 | 6 | P1 | Jag och AI | US-2.5, frakt() |
| R6 | Fel moms på kvittot | 3 | 2 | 6 | P1 | Jag och AI | US-2.6–7, momsDel() |
| R7 | Fel svar vid dubblett | 3 | 1 | 3 | P2 | AI | US-3.4, POST /kunder, registrera() |
| R8 | Fel antal kassar | 2 | 2 | 4 | P2 | AI | US-1.1–2, delsumma() |
| R9 | Frakt före rabatt | 1 | 2 | 2 | P3 | AI | US-2.2 och 2.5, summera() |
| R10 | Återanvänd rabatt | 2 | 2 | 4 | P2 | AI | US-2.3, rabattprocent() |
| R11 | Utgången rabatt | 2 | 2 | 4 | P2 | AI | US-2.4, src/rabattkoder.ts |
| R12 | Fel leveransområde | 1 | 2 | 2 | P3 | AI | US-3.2–3, arILeveransomrade() |
| R13 | Upprepad kampanjrabatt | 3 | 2 | 6 | P1 | Studenten | US-2.2–4, src/rabattkoder.ts |

## Motivering per risk

- **R1** Sju kunder saknades enligt incidentrapporten. Kunden har betalat men köket saknar underlag. Orsaken utreds i steg 5.
- **R2** Höjd från 6 till 9 poäng den 15 december 2026. Kunden kunde beställa under timmen mellan kökets Stockholmsschema och orderkodens gräns i UTC. Det godkända beslutsunderlaget är en gemensam gräns i Europe/Stockholm för köp, avbokning och plocklista. [Incidentanalys](incident.md#grundorsak-och-reproduktion)
- **R3** Två avbokningar kan hinna läsa BETALD innan första återbetalningen är klar. Risken gäller samtidiga anrop och behöver reproduceras.
- **R4** En order utan bekräftad betalning kan leda till att köket packar gratis. Koden väntar på debitering innan ordern sparas, vilket sänker sannolikheten.
- **R5** Två Snabbkassar når gränsen exakt. Jämförelsen > utesluter 800 kr. Kunden riskerar att betala 59 kr för mycket. Mutant 55 överlevde.
- **R6** Priset inkluderar moms. Både funktionen och testet multiplicerar hela beloppet med 12/100. Därför kan kvittot visa fel moms trots ett grönt test.
- **R7** Kontraktet anger HTTP 409. Kundregistret kastar 400 och appen skickar vidare statusen. Klienten kan då visa fel vägledning.
- **R8** Ett test av noll kassar kontrollerar bara felet om ett undantag kastas. Om kontrollen försvinner kan testet fortfarande passera.
- **R9** Om frakten räknas före rabatten kan kunden få fri frakt trots att nettosumman är för låg. Nuvarande ordning i summera() minskar risken.
- **R10** En återkommande kund kan få förstarabatt om tidigare betalda ordrar räknas fel. Det ger för låg intäkt.
- **R11** En rabatt kan sluta gälla för tidigt eller för sent vid dygnsskiftet. Koden använder UTC. Vilken tidszon gäller för kampanjen?
- **R12** En felaktig gräns kan neka en giltig kund eller släppa igenom en adress utanför området. Båda gränserna kontrolleras i koden.
- **R13** När jag läste [rabattkoder.ts](../src/rabattkoder.ts) såg jag att HOST10 och SOMMAR15 har slutdatum men ingen gräns per kund. Om kampanjbudgeten bygger på en rabatt per kund kan kostnaden bli högre än planerat. S = 3 avser möjligheten till upprepad rabatt enligt koden. K = 2 gäller om verksamheten avsett en begränsning. Prioriteten är preliminär tills kampanjvillkoren är bekräftade.

## Prioriterade testfall

Jag använder en fast klocka, syntetiska kunder och simulerad betalning. Övriga uppgifter är giltiga och varje fall börjar med eget tillstånd. För R2 är Europe/Stockholm och hela söndagens sista minut bekräftade. För R11 antar jag Europe/Stockholm och att hela sista minuten ingår. Båda antagandena för R11 behöver bekräftas innan de används som slutligt facit.

| Test | Risk | Lägsta planerade nivå | Indata och steg | Förväntat resultat |
|---|---|---|---|---|
| T1 | R1 | Integration | Betald order A för 2026-W46, avbokad B för samma vecka och betald C för W47. Hämta plocklistan för W46. | Exakt A finns med en gång. B och C saknas. Komplettera i steg 5 med det verkliga händelseförloppet. |
| T2 | R2 | Enhet, kompletterat med integration | Prova precis före, vid och efter den lokala gränsen, både i CET och CEST. Kontrollera även att köp via API:t följer gränsen. | Sista millisekunden före måndag kl. 00.00 godkänns. Från och med midnatt nekas köp och avbokning. Köpprovet ger 409 BRYTTID_PASSERAD före debitering eller avisering. |
| T3 | R3 | Enhet | Samma betalda order före bryttiden. Avboka två gånger i följd. Upprepa i separat fall med två överlappande anrop där första återbetalningen hålls öppen. | Exakt ett återbetalningsanrop för betalningsreferensen i varje fall. Slutstatus AVBOKAD. Samtidighet är en föreslagen utvidgning av US-4.3. |
| T4 | R4 | Integration | Simulera uteblivet svar från betaltjänsten vid en giltig order. | HTTP 502, BETALTJANST_SVARAR_INTE. Antalet ordrar är oförändrat och ingen bekräftelse skickas. |
| T5 | R5 | Enhet | Anropa frakt med 79 999, 80 000 och 80 001 öre efter rabatt. Kontrollera även två Snabbkassar utan rabatt. | Frakt i samma ordning 5 900, 0 och 0 öre. Två Snabbkassar kostar totalt 80 000 öre. |
| T6 | R6 | Enhet | Pröva momsDel med 54 900 öre inklusive moms och med 11 200 öre som jämnt kontrollfall. | 5 882 respektive 1 200 öre. Jag räknar 54 900 × 12 / 112 och avrundar till närmaste öre. |
| T13 | R13 | Integration | Låt samma kund göra två separata köp av en Snabbkasse för 400 kr den 1 juli 2026 med giltig leveransvecka. Använd HOST10 vid båda köpen. Upprepa med SOMMAR15 i ett separat fall. | Förväntat enligt nuvarande kod är 40 kr rabatt per köp med HOST10 och 60 kr med SOMMAR15. Kontrollera rabattbeloppet på båda kvittona. Kraven saknar en gräns per kund, så en andra rabatt bevisar inget kravbrott. |
| T7 | R7 | Integration | Registrera samma giltiga syntetiska kund två gånger med test@example.invalid, postnummer 11455 och namn Test Kund. | Först HTTP 201. Sedan HTTP 409 och EPOST_FINNS. Endast en kund sparas. |
| T8 | R8 | Enhet | Snabbkassen med 0, 1, 2, 3 och 4 kassar. | 0 och 4 ger OGILTIGT_ANTAL. Delsummorna för 1–3 blir 40 000, 80 000 och 120 000 öre. |
| T10 | R10 | Enhet | Använd VALKOMMEN20 med noll respektive en tidigare betald order. | Första fallet ger 20 %. Det andra ger RABATTKOD_BARA_FORSTA. |
| T11 | R11 | Enhet | Prova HOST10 den 31 december 2026 kl. 23.59.59 och 1 januari 2027 kl. 00.00.00. Upprepa med SOMMAR15 vid skiftet 31 augusti/1 september 2026. | Med svensk tid som antagande gäller respektive 10 % och 15 % sista sekunden. Vid midnatt ger båda RABATTKOD_UTGANGEN. |
| T9 | R9 | Enhet | Två Snabbkassar med 10 % rabatt. | 800 − 80 = 720 kr. Frakt 59 kr ger 779 kr att betala. |
| T12 | R12 | Enhet | Registrera separata kunder med 09999, 10000, 19999, 20000, 9999 och 100000 som text. | 10000 och 19999 godkänns. 09999 och 20000 ger UTANFOR_LEVERANSOMRADE. Fyra och sex siffror ger OGILTIGT_POSTNUMMER. |

## Avgränsningar

Jag prioriterar 7 risker i P1, 4 i P2 och 2 i P3. Jag planerar 8 fall på enhetsnivå och 5 på integrationsnivå. Jag väljer bort att köra varje gränsvärde i webbläsaren. I baslinjen tog 14 E2E-tester 12,996 s i median jämfört med 1,786 s för 11 enhetstester. I steg 2 vill jag behålla tre sammanhängande flöden i webbläsaren – köp med kvitto, köp med rabatt och avbokning. Jag testar inte bankens riktiga utbetalningar, eftersom antalet anrop går att kontrollera utan riktiga pengar. Ett sådant prov visar inte hur banken hanterar en faktisk transaktion.

## Egen granskning

AI tog upp välkomstrabatten och utgångna koder i R10 och R11. Min fråga var om samma kund kan använda en kampanjkod hur många gånger som helst medan den gäller. US-2.2 begränsar antalet koder på en beställning. Jag hittar ingen motsvarande gräns för hur många olika beställningar samma kund får rabatt på. Därför vill jag fråga den kampanjansvariga om rabatten ska gälla varje köp eller bara en gång per kund.
