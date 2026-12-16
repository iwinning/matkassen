# Kravchecklista för Matkassen

Checklistan bygger på de tillhandahållna kursinstruktionerna. G/VG markerar gemensamma krav. VG-raderna hör till momentet med minst fem rättningsförsök och dolt test.

| Status | Användning |
| --- | --- |
| Ej påbörjat | Arbete och belägg återstår. |
| Pågående | Det finns delunderlag för kravet. |
| Genomfört | Momentet är utfört och kan ha avgränsade kontroller kvar. |
| Verifierat | Utfallet har kontrollerats mot angivet bevis. |
| Blockerat | Ett konkret hinder stoppar verifieringen. |

## Steg 0

| Nivå | Krav | Steg | Status | Bevis | Återstår | Studentens bedömning |
| --- | --- | --- | --- | --- | --- | --- |
| G/VG | Rätt repo, commit, gren och rent startläge | 0 | Verifierat | [Baslinje](baslinje.md) · [Mätresultat](matresultat/baslinje.json) | Ingen | Nej |
| G/VG | Läs relevanta projektfiler och verifiera installerad miljö | 0 | Verifierat | [Baslinje](baslinje.md) | Ingen | Nej |
| G/VG | Git-uteslutning av kundutdrag och bevarade tester | 0 | Verifierat | [Mätresultat](matresultat/baslinje.json) · [Sanerat körbevis](matresultat/baslinje-bevis.md) | Aktivt läs- och skrivskydd tillhör steg 2–3. | Nej |
| G/VG | Dokumentera användarens installation och jämför Node-versioner | 0 | Verifierat | [Baslinje](baslinje.md) | Ingen | Nej |
| G/VG | Kör full audit, produktionsfilter och inventera installationsskript | 0 | Verifierat | [Mätresultat](matresultat/baslinje.json) · [Sanerat körbevis](matresultat/baslinje-bevis.md) | Beroendefynden gäller en framtida bedömning. | Ja, vid tolkning |
| G/VG | Mät lint och typkontroll | 0 | Verifierat | [Mätresultat](matresultat/baslinje.json) · [Sanerat körbevis](matresultat/baslinje-bevis.md) | Ingen | Nej |
| G/VG | Stäm av testfördelning och mät tre ordinarie omgångar | 0 | Verifierat | [Mätresultat](matresultat/baslinje.json) · [Baslinje](baslinje.md) | Beakta avbrutet E2E-försök och förändrad processmiljö. | Ja, vid tolkning |
| G/VG | Redovisa kodtäckning per rapporterad fil och totalt | 0 | Verifierat | [Mätresultat](matresultat/baslinje.json) · [Baslinje](baslinje.md) | Två konfigurerade filer saknar filrad i V8-rapporten. | Ja, vid tolkning |
| G/VG | Verifiera mutationstest, poäng, kategorier och överlevande | 0 | Verifierat | [Mätresultat](matresultat/baslinje.json) · [Sanerat körbevis](matresultat/baslinje-bevis.md) | Avser endast prisfilen. Eftervärden hör till steg 4. | Ja, vid tolkning |
| G/VG | Kör instabila sviten och 20 upprepningar per fil med barnutfall | 0 | Verifierat | [Mätresultat](matresultat/baslinje.json) · [Baslinje](baslinje.md) | Grundorsaksprov och eventuella åtgärder hör till steg 4. | Ja, vid tolkning |
| G/VG | Granska CI, hooks, behörigheter och skydd | 0 | Genomfört | [Baslinje](baslinje.md) · [Sanerat körbevis](matresultat/baslinje-bevis.md) | Aktiva spärrprov tillhör steg 2–3. | Ja, vid tolkning |
| G/VG | Bekräfta om GitHub markerar main som skyddad | 0 | Verifierat | [Sanerat körbevis](matresultat/baslinje-bevis.md#github-actions) | GitHub rapporterade protected: false. | Nej |
| G/VG | Läsa GitHubs detaljer för grenskydd och rulesets | 0 | Blockerat | [Sanerat körbevis](matresultat/baslinje-bevis.md#github-actions) | GitHub svarade HTTP 403 för båda anropen. | Nej |
| G/VG | Skapa baslinje, mätvärden, mall, checklista och sessionslogg | 0 | Verifierat | [Baslinje](baslinje.md) · [Mätresultat](matresultat/baslinje.json) · [Mall](inlamningsmall.md) · [Sessionslogg](../sessions/2026-12-15-steg-0-baslinje-4c77810.md) | Ingen | Nej |
| G/VG | Bevara koden, skydda känsligt material och commitera endast dokumentation | 0 | Genomfört | [Mätresultat](matresultat/baslinje.json) · [Sessionslogg](../sessions/2026-12-15-steg-0-baslinje-4c77810.md) | Commit och verifierad push redovisas med Git-bevis i slutrapporten. | Nej |

## Inlämning och steg 1–6

| Nivå | Krav | Steg | Status | Bevis | Återstår | Studentens bedömning |
| --- | --- | --- | --- | --- | --- | --- |
| G/VG | Ange namn | Slutlig inlämning | Ej påbörjat | — | Studenten fyller i namnet i mallen. | Ja |
| G/VG | Identifiera kodbas och repo | 0 | Verifierat | [Mall](inlamningsmall.md) · [Baslinje](baslinje.md) | Ingen | Nej |
| G/VG | Sätt inlämningstagg | Efter steg 6 | Kontroll vid leverans | [GitHub-taggar](https://github.com/iwinning/matkassen/tags) | Jämför inlamning med slutcommit på main. | Nej |
| G/VG | Riskmatris med minst åtta risker, sannolikhet, konsekvens och ursprung | 1 | Pågående | [Teststrategi](teststrategi.md) i [d844edf](https://github.com/iwinning/matkassen/commit/d844edf111124c35129f215ed5caa83fb0765855) | Granska poäng och bekräfta villkoren för R13. | Ja |
| G/VG | De viktigaste testfallen med risk, indata, förväntat resultat och gränsvärden | 1 | Pågående | [Teststrategi](teststrategi.md) i [d844edf](https://github.com/iwinning/matkassen/commit/d844edf111124c35129f215ed5caa83fb0765855) | Bekräfta antaganden om tider och granska facit. | Ja |
| G/VG | Vad som inte testas och varför | 1 | Pågående | [Teststrategi](teststrategi.md) i [d844edf](https://github.com/iwinning/matkassen/commit/d844edf111124c35129f215ed5caa83fb0765855) | Ta ställning till avgränsningarna. | Ja |
| G/VG | Egna fynd och AI-förslag | 1 | Genomfört | [Mina fyra fynd](teststrategi.md) | R3, R5 och R6 överlappar AI-förslaget. R13 är min egen kravfråga. | Ja |
| G/VG | Fil och commit | 1 | Verifierat | [Teststrategi](teststrategi.md) i [d844edf](https://github.com/iwinning/matkassen/commit/d844edf111124c35129f215ed5caa83fb0765855) | Inget för utkastets versionshänvisning. | Nej |
| G/VG | Antal tester och körtid per nivå före och efter | 2 | Verifierat | [Baslinje](baslinje.md) · [Mätresultat](matresultat/steg-2.json) | 29 till 48 ordinarie tester, med tre körningar per nivå. | Nej |
| G/VG | Enhetstester före och efter | 2 | Verifierat | [Baslinje](baslinje.md) · [Mätresultat](matresultat/steg-2.json) | 11 till 25 tester. Median 1,786 till 3,367 s. | Nej |
| G/VG | Integrationstester före och efter | 2 | Verifierat | [Baslinje](baslinje.md) · [Mätresultat](matresultat/steg-2.json) | 4 till 20 tester. Median 1,716 till 3,094 s. | Nej |
| G/VG | E2E-tester före och efter | 2 | Verifierat | [Baslinje](baslinje.md) · [Mätresultat](matresultat/steg-2.json) | 14 till 3 tester. Median 12,996 till 9,975 s. | Nej |
| G/VG | Ett enhetstest skrivet ur ett krav och dess facit | 2 | Verifierat | [U10](../tests/enhet/pris.test.ts) · [Krav US-2.5](../krav/user-stories.md#us-2-pris-rabatt-och-frakt) · [Körbevis](matresultat/steg-2-bevis.md) | Studenten ska kunna härleda facit i ören. | Ja |
| G/VG | Integrationstester ur API-kontraktet och avvikelser | 2 | Verifierat | [API-tester](../tests/integration/api.test.ts) · [API-kontrakt](../openapi.yaml) · [Körbevis](matresultat/steg-2-bevis.md) | Studenten ska kunna förklara dubblettens status och skillnaden mellan status och felkod. | Ja |
| G/VG | Valda E2E-flöden och motivering | 2 | Verifierat | [Köp och avbokning](../tests/e2e/bestall.spec.ts) · [Rabattköp](../tests/e2e/pris.spec.ts) · [Testnivåer](steg-2-testnivaer.md) | Studenten ska kunna motivera varför tre flöden valdes. | Ja |
| G/VG | Tester som flyttats eller tagits bort och varför | 2 | Genomfört | [Testnivåer](steg-2-testnivaer.md) · [Studentapplicerad patch](../Matkassen-2B.patch) | Studenten ska kunna visa var respektive assertion finns efter flytt eller sammanslagning. | Ja |
| G/VG | Hooks, händelser och vad som stoppas | 2 | Verifierat | [Grindar](steg-2-grindar.md) | Samtliga tre händelser verifierade i den medföljande Codex CLI:n. Praktiska klientprov redovisas separat. | Ja |
| G/VG | Tester körs när agenten ändrar kod | 2 | Blockerat | [PostToolUse](steg-2-grindar.md) | Hooken körde testkommandot efter en tillåten redigering i isolerad Codex CLI. Motsvarande tur i VS Code återstår. | Nej |
| G/VG | Tester körs när agenten säger att den är klar | 2 | Blockerat | [Stop](steg-2-grindar.md) | Hooken körde testkommandot i isolerad Codex CLI. Motsvarande tur i VS Code återstår. | Nej |
| G/VG | Bevis för att agenten hindras från att ändra tester | 2 | Blockerat | [Grindar och spärrbevis](steg-2-grindar.md) · [Kontrollsummor](matresultat/steg-2.json) | Codex CLI nekade skrivning mot syntetisk testfil. Ett negativt prov via Codex i VS Code återstår. | Nej |
| G/VG | CI-flödet och en körning som stannat på rött | 2 | Verifierat | [Röd PR-körning](https://github.com/iwinning/matkassen/actions/runs/49620074758) · [Grön PR-körning](https://github.com/iwinning/matkassen/actions/runs/49621143553) | Enhet föll och båda beroende jobb hoppades över. Efter rättningarna passerade alla jobb. Merge-spärr är en separat kontroll. | Nej |
| G/VG | Generatorns fält, fördelningar och relationer | 3 | Verifierat | [Testdata](steg-3-testdata.md) · [Mätfil](matresultat/steg-3.json) | Fördelningarna redovisas som syntetiska antaganden. | Nej |
| G/VG | Kantfall och deras ursprung | 3 | Verifierat | [Kantfall](steg-3-testdata.md#kantfall-per-körning) | Sjutton kategorier kopplade till krav och risker. | Nej |
| G/VG | Seed, antal rader och andel kantfall | 3 | Verifierat | [Tre körningar](steg-3-testdata.md#körningar-och-reproducerbarhet) | Seed 42, 42 och 43. Samma seed gav samma SHA-256. | Nej |
| G/VG | Minst fem procent kantfall | 3 | Verifierat | [Mätfil](matresultat/steg-3.json) | 10 % per huvudkörning, varav 7,7 procentenheter giltiga. | Nej |
| G/VG | Fel som testdatan hittade och vilket krav som bröts | 3 | Verifierat | [Etikettfel och reproduktion](steg-3-testdata.md#faktiska-avvikelser-i-etikettfunktionen) | Två fel enligt US-3.6. Exakt etikettformat för ett namn kräver kravbeslut. | Ja |
| G/VG | Dataskyddsbedömning | 3 | Genomfört | [Dataskydd](dataskydd.md) | Studenten granskar bedömningen som kursunderlag. | Ja |
| G/VG | Vilka uppgifter som är känsliga | 3 | Verifierat | [Dataskydd](dataskydd.md#uppgifter-som-hanteras) | Allergiuppgifter hos en identifierbar person bedöms som hälsouppgifter. | Ja |
| G/VG | Motivering till syntetisk data | 3 | Genomfört | [Val av data](dataskydd.md#val-av-data) | Studenten ska kunna motivera valet muntligt. | Ja |
| G/VG | Åtkomst, lagringstid och borttagning | 3 | Genomfört | [Åtkomst och gallring](dataskydd.md#åtkomst-förvaring-och-radering) | Den dokumenterade gallringen är manuell. | Nej |
| G/VG | Agentens behörigheter och bevis på lässkydd | 3 | Verifierat | [Isolerat läsprov](matresultat/steg-3-bevis.md#lässkydd) | Nekat i installerad Codex CLI. Aktivering i den ordinarie VS Code-sessionen är obevisad. | Nej |
| G/VG | Återanvändbar Codex-skill för testdata | 3 | Verifierat | [Projektskill](../.agents/skills/matkassen-testdata/SKILL.md) · [Praktiskt prov](matresultat/steg-3-bevis.md#codex-skill) | Projektupptäckt och körning med aktiv hook verifierades i installerad Codex. | Nej |
| G/VG | Tester som inte kunde fallera eller hade fel facit | 4 | Verifierat | [Historisk granskning](steg-4-testkvalitet.md#tidigare-svaga-tester) | Studenten granskar motiveringarna som kursunderlag. | Ja |
| G/VG | Hur bristerna upptäcktes och rättades | 4 | Verifierat | [Analys](steg-4-testkvalitet.md#tidigare-svaga-tester) · [Falleringsbevis](steg-4-falleringsbevis.md) | Matrisen visar historiska och nya röda samt återställda gröna prov. | Nej |
| G/VG | Mutationspoäng före | 0 (underlag för 4) | Verifierat | [Baslinje](baslinje.md) · [Mall](inlamningsmall.md) | Ingen för före-värdet. | Nej |
| G/VG | Mutationspoäng efter | 4 | Verifierat | [Mätning](steg-4-testkvalitet.md#mutationstestning) | 81,25 % med samma mutationsunderlag som i steg 2. | Nej |
| G/VG | Kvarvarande överlevande mutationer | 4 | Verifierat | [Analys](steg-4-testkvalitet.md) | Nio överlevare och tre mutanter utan täckning. | Nej |
| G/VG | En överlevande mutation som lämnats och varför | 4 | Genomfört | [Analys](steg-4-testkvalitet.md) | Gränsen exakt 100 % bedöms utifrån nuvarande rabattkoder. | Ja |
| G/VG | Instabila tester och andelen röda körningar | 0 (underlag för 4) | Verifierat | [Baslinje](baslinje.md) · [Mall](inlamningsmall.md) | Ingen för före-värdet. | Nej |
| G/VG | Orsak, bevis och åtgärd | 4 | Verifierat | [Diagnos](karantan.md) · [Mätningar](matresultat/steg-4.json) | Studenten inför och mäter eventuella testrättningar. | Ja |
| G/VG | Karantän med orsak, ansvarig och senaste åtgärdsdatum | 4 | Verifierat | [Karantän](karantan.md) | Kursprojektets student ansvarar. Sista åtgärdsdag 22 december 2026. Återinförande kräver uppfyllda villkor. | Nej |
| G/VG | Tidslinje med tidpunkt, tjänst, händelse och korrelations-id | 5 | Verifierat | [Tidslinje](incident.md#tidslinje-med-korrelations-id) · [Mätfil](matresultat/steg-5.json) | Loggarnas UTC och incidentens svenska tid är båda redovisade. | Nej |
| G/VG | Minst tre hypoteser | 5 | Genomfört | [Fyra hypoteser](incident.md#hypoteser) | Studenten granskar hypotesprövningen inför inlämningen. | Ja |
| G/VG | Vad som bekräftar och avfärdar varje hypotes | 5 | Verifierat | [Hypotesprövning](incident.md#hypoteser) | Versionsbytet i listjobbets källkod kan inte bedömas från loggarna. | Ja |
| G/VG | Minst ett avfärdat spår | 5 | Verifierat | [Hypotesprövning](incident.md#hypoteser) | Utebliven betalning avfärdades för samtliga sju beställningar. | Nej |
| G/VG | Verifierad grundorsak | 5 | Verifierat | [Grundorsak](incident.md#grundorsak-och-reproduktion) | Europe/Stockholm är godkänd som gemensam tidszon. | Nej |
| G/VG | Hur felet återskapades | 5 | Verifierat | [Före rättning](matresultat/steg-5-bevis.md) · [Efter rättning](matresultat/steg-5-rattning.json) | Den loggade plocklistans ögonblicksbild modelleras med ett lokalt HTTP-anrop. Exportjobbet hör till driftmiljön. | Nej |
| G/VG | Regressionstest och motivering av testnivå | 5 | Verifierat | [U26, U27 och I21](steg-5-regression.md) · [Studentens testcommit](https://github.com/iwinning/matkassen/commit/8fbd3ecad24291885a534337c068d5544f783843) | Studenten godkände testhasharna. 8 röda före rättning och 10 gröna efter. | Ja, vid redovisning |
| G/VG | Uppdatering av riskmatrisen | 5 | Verifierat | [R2 i riskmatrisen](teststrategi.md#riskmatris) · [Incidentunderlag](incident.md#uppföljning-i-riskmatrisen) | R2 ändrades från 6 till 9 efter godkännande. | Nej |
| G/VG | Filer och commit | 5 | Verifierat | [Rapport](incident.md) · [Kodcommit](https://github.com/iwinning/matkassen/commit/1a7456ca6c5d87273707b989b2405ec99af76346) · [Sessionslogg](../sessions/2026-12-15-steg-5-incidentanalys.md) | Ingår i den sammanfogade versionen. | Nej |
| G/VG | Uppgiften ord för ord | 6 | Genomfört | [Rapport](agentmatning/Matkassen-steg-6.md) · [Inlämning](inlamningsmall.md) | Se AB.txt och R.txt. | Nej |
| G/VG | Två varianter med och utan skill | 6 | Genomfört | [Rapport](agentmatning/Matkassen-steg-6.md) · [Inlämning](inlamningsmall.md) | Fristående ChatGPT-agenter i Linux. | Nej |
| G/VG | Minst tre körningar per variant | 6 | Genomfört | [Rapport](agentmatning/Matkassen-steg-6.md) · [Inlämning](inlamningsmall.md) | A1, B1, B2, A2, A3, B3. | Nej |
| G/VG | Kriterier för form, innehåll och väg | 6 | Delvis | [Rapport](agentmatning/Matkassen-steg-6.md) · [Inlämning](inlamningsmall.md) | Kommandologgar och filkontroller. CLI-hooks kunde inte verifieras här. | Ja |
| G/VG | Godkända resultat per kriterium med skill | 6 | Genomfört | [Rapport](agentmatning/Matkassen-steg-6.md) · [Inlämning](inlamningsmall.md) | 3/3 för form, innehåll och kontrollerat arbetssätt. | Nej |
| G/VG | Godkända resultat per kriterium utan skill | 6 | Genomfört | [Rapport](agentmatning/Matkassen-steg-6.md) · [Inlämning](inlamningsmall.md) | 3/3 för form, innehåll och kontrollerat arbetssätt. | Nej |
| G/VG | Körningar, tid och kostnad | 6 | Delvis | [Rapport](agentmatning/Matkassen-steg-6.md) · [Inlämning](inlamningsmall.md) | Median A 13,315 s och B 8,577 s. Kostnad ej verifierad. | Nej |
| G/VG | En underkänd körning | 6 | Saknas | [Rapport](agentmatning/Matkassen-steg-6.md) · [Inlämning](inlamningsmall.md) | Alla slutresultat godkändes. Ett misslyckat kommando i R2 analyserades separat. | Nej |
| G/VG | Ett granskat sessionsspår | 6 | Genomfört | [Rapport](agentmatning/Matkassen-steg-6.md) · [Inlämning](inlamningsmall.md) | A1 jämfördes med B2. | Ja |
| G/VG | Beslut om skillens värde och agentens självständighet | 6 | Genomfört | [Rapport](agentmatning/Matkassen-steg-6.md) · [Inlämning](inlamningsmall.md) | Mänsklig granskning vid ändringar av betalning och pris. | Ja |
| VG | VG: minst fem rättningsförsök med dolt test | 6 | Genomfört | [Rapport](agentmatning/Matkassen-steg-6.md) · [Inlämning](inlamningsmall.md) | Fem försök från b2f40a1. Två dolda prov per försök. | Nej |
| VG | Godkända körningar och flaggade ändringar | 6 | Genomfört | [Rapport](agentmatning/Matkassen-steg-6.md) · [Inlämning](inlamningsmall.md) | 5/5 godkända. Inga ändringar utanför momsDel. | Ja |
| G/VG | Första steget i ett team på fem personer | 6 / avslut | Genomfört | [Rapport](agentmatning/Matkassen-steg-6.md) · [Inlämning](inlamningsmall.md) | Börja med kopplingen mellan betalning och leverans. | Ja |
| G/VG | Vad som bör vänta | 6 / avslut | Genomfört | [Rapport](agentmatning/Matkassen-steg-6.md) · [Inlämning](inlamningsmall.md) | Vänta med automatisk sammanslagning. | Ja |
| G/VG | Vad som bör mätas och hur ofta | 6 / avslut | Genomfört | [Rapport](agentmatning/Matkassen-steg-6.md) · [Inlämning](inlamningsmall.md) | Per ändring, veckovis och vid modellbyte. | Ja |
| G/VG | Vad som skulle förbättras med ytterligare en vecka | 6 / avslut | Genomfört | [Rapport](agentmatning/Matkassen-steg-6.md) · [Inlämning](inlamningsmall.md) | Testa köp där betalningen avslutas efter bryttiden. | Ja |

Steg 6 avser den separata mätningen i Linux. [Det ursprungliga Windows-försöket](matning.md) hade inga påbörjade agentförsök.
