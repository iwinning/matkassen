# Inlämningsmall för Matkassen

Arbetsversion efter steg 0. Före-värden kommer från baslinjen. Studenten fyller i sin identitet och sin egen bedömning inför inlämningen.

## Namn

Ej genomfört ännu – studenten fyller i vid slutlig inlämning.

## Kodbas

Matkassen, ett kursprojekt i TypeScript på Node.js med ett API och ett beställningsgränssnitt. Baslinjen mättes på commit `4c77810fa3801081a5507a46fc1f1a822e919c5c`. [Projektbeskrivning](../README.md) · [Baslinje](baslinje.md)

## Repo och tagg

[Iwinning/matkassen på GitHub](https://github.com/iwinning/matkassen). Baslinjen utgår från `main` och commit `4c77810fa3801081a5507a46fc1f1a822e919c5c`. Taggen `inlamning` – Ej genomfört ännu, skapas vid slutlig inlämning efter steg 6.

## 1. TESTSTRATEGI – SIDA 4

- **Riskmatris med minst åtta risker, sannolikhet, konsekvens och ursprung.** Ej genomfört ännu – steg 1.
- **De viktigaste testfallen med risk, indata, förväntat resultat och gränsvärden.** Ej genomfört ännu – steg 1.
- **Vad som inte testas och varför.** Ej genomfört ännu – steg 1.
- **Vad agenten hittade jämfört med vad studenten själv hittade.** AI-agentens observationer från steg 0 finns i [baslinjen](baslinje.md) och [sessionsloggen](../sessions/2026-12-15-steg-0-baslinje-4c77810.md). Ej genomfört ännu för studentens egen jämförande analys i steg 1.
- **Fil och commit.** Kravunderlag för steg 1 finns i [user stories](../krav/user-stories.md) och [API-kontraktet](../openapi.yaml), vid baslinjecommitten `4c77810fa3801081a5507a46fc1f1a822e919c5c`. Ej genomfört ännu för riskanalysens fil och commit i steg 1.

## 2. TRE NIVÅER OCH GRINDAR – SIDA 5

- **Antal tester och körtid per nivå före och efter.** 29 ordinarie tester i baslinjen och 48 efter steg 2. Alla 48 passerade i eftermätningen. Medianerna bygger på tre körningar per nivå. [Baslinje](baslinje.md#10-körtider-per-testnivå) · [Eftermätning](steg-2-testnivaer.md)
- **Enhetstester före och efter.** 11 till 25 tester. Medianen gick från 1,786 till 3,367 sekunder. [Enhetssvit](../tests/enhet) · [Körningar](matresultat/steg-2.json)
- **Integrationstester före och efter.** 4 till 20 tester. Medianen gick från 1,716 till 3,094 sekunder. [Integrationssvit](../tests/integration) · [Körningar](matresultat/steg-2.json)
- **E2E-tester före och efter.** 14 till 3 tester. Medianen gick från 12,996 till 9,975 sekunder. Det avbrutna försöket finns kvar i baslinjens körbevis. [E2E-svit](../tests/e2e) · [Baslinjemätning](matresultat/baslinje.json) · [Körningar](matresultat/steg-2.json)
- **Ett enhetstest skrivet ur ett krav och dess facit.** U10 följer US-2.5 om fri frakt från 800 kr efter rabatt. Vid 79 999 öre är facit 5 900 öre frakt. Vid 80 000 och 80 001 öre är facit noll. U10 föll på gränsen före rättning och passerade efter den. [Enhetstest U10](../tests/enhet/pris.test.ts) · [Krav](../krav/user-stories.md#us-2-pris-rabatt-och-frakt) · [Körbevis](matresultat/steg-2-bevis.md)
- **Integrationstester ur API-kontraktet och avvikelser.** I06 provar HTTP-status och felkod för en redan använd e-postadress. Före rättning gav koden 400 med `EPOST_FINNS`. Efter rättning passerade testet med kontraktets 409. I03 provar hela det betalda kvittot och fångade den felaktiga momsdelen före rättning. [API-tester](../tests/integration/api.test.ts) · [API-kontrakt](../openapi.yaml) · [Körbevis](matresultat/steg-2-bevis.md)
- **Valda E2E-flöden och motivering.** Köp med komplett kvitto, köp med rabattkod samt avbokning skyddar tre användarresor där gränssnitt, HTTP och tillstånd behöver samverka. [Beställningsflöden](../tests/e2e/bestall.spec.ts) · [Rabattflöde](../tests/e2e/pris.spec.ts)
- **Tester som flyttats eller tagits bort och varför.** Pris- och mängdfall flyttades till enhet. Valideringens HTTP-status och felkoder provas i integration, inklusive ett separat prov av gränssnittets feltexter. Moms, frakt och delsumma ingår i samlade kvitto- och kontraktsprov. [Disposition för tidigare tester](steg-2-testnivaer.md)
- **Hooks, händelser och vad som stoppas.** Projektet konfigurerar `PreToolUse` för kontroll före skrivning, `PostToolUse` för testkörning efter kodredigering och `Stop` för testkörning vid avslut. Samtliga tre händelser utlöstes i den medföljande Codex CLI:n i en isolerad Windows-körning. Ett Git-hook kontrollerar index före commit. Aktivering och körning i den faktiska VS Code-sessionen återstår. [Grindar](steg-2-grindar.md)
- **Bevis för att agenten hindras från att ändra tester.** En isolerad Codex CLI-körning nekade försök att redigera en syntetisk testfil före skrivning och filens innehåll bevarades. Git-hooken fångade också en syntetisk ändring i index. Alla 14 riktiga testfiler hade samma SHA-256 vid start och slutkontroll. Praktiskt bevis för agenthooken via VS Code återstår. [Grindar och spärrbevis](steg-2-grindar.md) · [Testfilernas kontrollsummor](matresultat/steg-2.json)
- **CI-flödet och en körning som stannat på rött.** I PR-körningen på `26e00ad` passerade lint och typkontroll. Enhetstesterna blev röda och de beroende integrations- och E2E-jobben hoppades över. Efter rättningarna och efter den nya testintegritetskontrollen blev samtliga tre jobb gröna. En verkställd merge-spärr är inte verifierad. [Workflow](../.github/workflows/test.yml) · [Röd CI-körning](https://github.com/iwinning/matkassen/actions/runs/49620074758) · [Grön CI med integritetskontroll](https://github.com/iwinning/matkassen/actions/runs/49621143553) · [Pull request #1](https://github.com/iwinning/matkassen/pull/1)

## 3. SYNTETISK TESTDATA – SIDA 6

- **Generatorns fält, fördelningar och relationer.** Kund- och order-ID, konstruerade namn och testadresser, postnummer, syntetiska allergikoder, kasse, antal, leveransvecka, tid, rabatt och status. Fördelningarna är syntetiska antaganden. Samtliga orderrader pekade på en kund. [Generator och fördelningar](steg-3-testdata.md)
- **Kantfall och deras ursprung.** Sjutton namngivna kategorier kommer från namnkravet, områdesgränserna samt frakt-, köp- och rabattregler i krav och riskmatris. [Kantfall per körning](steg-3-testdata.md#kantfall-per-körning)
- **Seed, antal rader och andel kantfall.** 1 000 kundscenarier per körning. Seed 42 användes två gånger och seed 43 en gång. Seed 42 gav 1 173 sparade beställningar och seed 43 gav 1 151. Varje körning hade 11 avvisade orderförsök och 100 kantfall. Samma seed gav byteidentiska filer. [Tre körningar och SHA-256](steg-3-testdata.md#körningar-och-reproducerbarhet)
- **Minst fem procent kantfall.** 10 % i varje körning. Giltiga kantfall stod för 7,7 % och avsiktligt negativa för 2,3 %. [Mätresultat](matresultat/steg-3.json)
- **Fel som testdatan hittade och vilket krav som bröts.** Två reproducerade etikettfel under US-3.6. En internationell initial blev en ensam UTF-16-kodenhet och registrerade enordsnamn gav `TypeError`. Det exakta etikettformatet för ett enordsnamn behöver klargöras. [Reproduktion och konsekvens](steg-3-testdata.md#faktiska-avvikelser-i-etikettfunktionen)
- **Dataskyddsbedömning.** Reproducerbar syntetisk data från kod och seed. Sanerade mätvärden och syntetiska rad-ID:n utgör det delade beviset. [Dataskydd](dataskydd.md)
- **Vilka uppgifter som är känsliga.** Uppgifter om en identifierbar persons allergier är hälsouppgifter. [Uppgifter som hanteras](dataskydd.md#uppgifter-som-hanteras)
- **Motivering till syntetisk data.** Konstruerade rader ger styrbara gränsfall och testbara relationer utan tillgång till verkliga kunduppgifter. [Val av data](dataskydd.md#val-av-data)
- **Åtkomst, lagringstid och borttagning.** Råfiler ligger lokalt i `testdata/`. Förslaget är manuell radering efter verifieringen, senast efter 30 dagar om filerna behöver bevaras för granskning. [Åtkomst och gallring](dataskydd.md#åtkomst-förvaring-och-radering)
- **Agentens behörigheter och bevis på lässkydd.** Installerad Codex CLI nekade läsning av syntetiska filer vid `prod-utdrag/` och `.env` innan verktyget fick läsa. En tillåten läsning passerade och en syntetisk testskrivning nekades. Den ordinarie VS Code-sessionens aktivering ingick inte i det isolerade provet. [Lässkydd och verifiering](matresultat/steg-3-bevis.md#lässkydd)

## 4. KAN TESTERNA FALLERA? – SIDA 7

- **Tester som inte kunde fallera eller hade fel facit.** Historiken visar exempel på en villkorlig assertion, ett test av den egna mocken, ytlig kvittokontroll och felaktigt eller otillräckligt prisfacit. [Historisk granskning](steg-4-testkvalitet.md#tidigare-svaga-tester)
- **Hur bristerna upptäcktes och rättades.** Studenten införde 2B-patchen i `26e00ad`. Steg 4 kombinerar de röda proven från steg 2 med nya, riktade röda och återställda gröna prov. [Bevismatris](steg-4-falleringsbevis.md)
- **Mutationspoäng före.** 46,43 % för `src/pris.ts`. 26 upptäckta och 27 överlevande. [Stryker-resultat](baslinje.md#12-mutationstestning)
- **Mutationspoäng efter.** 81,25 % i steg 2 och steg 4. Det är 52 av 64 och +34,82 procentenheter från baslinjen. Koden, testsviten och antalet poänggrundande mutanter förändrades sedan baslinjen. [Jämförelse](steg-4-testkvalitet.md#mutationstestning)
- **Kvarvarande överlevande mutationer.** Nio överlevande och tre utan täckning i `src/pris.ts`. Analysen kopplar varje överlevare till befintligt testurval, risk och åtgärd. [Analys](steg-4-testkvalitet.md)
- **En överlevande mutation som lämnats och varför.** Den exakta gränsen 100 % kan bevakas eftersom dagens rabattkoder använder 10, 15 eller 20 %. Ett framtida sådant rabattvärde motiverar ett gränsprov. [Motivering](steg-4-testkvalitet.md)
- **Instabila tester och andelen röda körningar.** I steg 4 föll avisering i 4/20, betalning i 6/20 och registret i 0/20 helfiler. Kunduppslag och antal föll i 20/20 isolerade körningar vardera. [Mätfil](matresultat/steg-4.json)
- **Orsak, bevis och åtgärd.** Styrd väntetid och betalningsslump samt isolering och ändrad registerordning prövar de tre orsakerna var för sig. [Diagnos](karantan.md)
- **Karantän med orsak, ansvarig och senaste åtgärdsdatum.** Testfallen ligger i den separata sviten med återinförandevillkor. Föreslagen ansvarig och ett åtgärdsdatum ska bekräftas av studenten. [Karantän](karantan.md)

## 5. INCIDENTANALYS – SIDA 8

- **Tidslinje med tidpunkt, tjänst, händelse och korrelations-id.** Ej genomfört ännu – steg 5.
- **Minst tre hypoteser.** Ej genomfört ännu – steg 5.
- **Vad som bekräftar och avfärdar varje hypotes.** Ej genomfört ännu – steg 5.
- **Minst ett avfärdat spår.** Ej genomfört ännu – steg 5.
- **Verifierad grundorsak.** Ej genomfört ännu – steg 5.
- **Hur felet återskapades.** Ej genomfört ännu – steg 5.
- **Regressionstest och motivering av testnivå.** Ej genomfört ännu – steg 5.
- **Uppdatering av riskmatrisen.** Ej genomfört ännu – steg 5.
- **Filer och commit.** Ej genomfört ännu – steg 5.

## 6. UTVÄRDERING AV AGENTEN – SIDA 9

- **Uppgiften ord för ord.** Uppdrag för testdata och historisk momsrättning i [låst protokoll](../matning/protokoll.json).
- **Två varianter med och utan skill.** Lokalt App Server-prov visade att skillen saknas i A och är aktiv i B. [Körbevis](matresultat/steg-6-bevis.md#arbetskopior-och-skill)
- **Minst tre körningar per variant.** Ordning, avgränsade kopior och automatisk journal är förberedda. 0 av 6 försök startades. Körläget stoppade före start eftersom 0 kr i extra kostnad inte kunde säkerställas. [Mätstatus](matning.md#resultat-och-kostnadsgräns)
- **Kriterier för form, innehåll och väg.** Fastställda före försöken och provade med en lokal verifieringsfixtur. [Protokoll](../matning/protokoll.json) · [Bedömarkod](../matning/bedom.mjs)
- **Godkända resultat per kriterium med skill.** Ej tillgängliga med noll startade agentförsök. [Mätfil](matresultat/steg-6.json)
- **Godkända resultat per kriterium utan skill.** Ej tillgängliga med noll startade agentförsök. [Mätfil](matresultat/steg-6.json)
- **Körningar, tid och kostnad.** Noll modellturer. Modellkostnad och tider per agentförsök är ej tillgängliga. Lokala körbevis redovisas separat. [Körbevis](matresultat/steg-6-bevis.md)
- **En underkänd körning.** Kräver ett verkligt agentutfall enligt det förregistrerade protokollet.
- **Ett granskat sessionsspår.** Förkontrollens App Server-spår finns. Autentiskt agentspår återstår. [Förkontroll](../matning/spar/forprov.json)
- **Beslut om skillens värde och agentens självständighet.** Faktiskt värde kräver A/B-mätning. [Förslag för teamet](matning.md#förslag-till-arbetssätt-i-ett-team-på-fem)
- **VG med minst fem rättningsförsök med dolt test.** Två röda och två gröna prov är historisk kalibrering. För de fem agentförsöken krävs kostnadsskydd och verifierad tillgång till det kvalificerade originalprovet i den separata utvärderaren. [Historisk kalibrering och automationsprov](matresultat/steg-6-bevis.md)
- **Godkända körningar och flaggade ändringar.** Diffkontrollen är provad med lokala fixturer. Kandidatdiffar behöver mätas och granskas. [Bedömare](../matning/bedom.mjs)

## ARBETSSÄTT I TEAM

- **Första steget i ett team på fem personer.** Koppla risker och krav till snabba kvalitetsgrindar och inför roterande granskning. [Teamförslag](matning.md#förslag-till-arbetssätt-i-ett-team-på-fem)
- **Vad som bör vänta.** Bred mutationstestning och extern agentutvärdering tills basgrindar, mätmiljö och kostnadsskydd kan verifieras. [Teamförslag](matning.md#förslag-till-arbetssätt-i-ett-team-på-fem)
- **Vad som bör mätas och hur ofta.** Grindutfall och körtid per PR, risk- och karantänmått varje vecka och agentmått per serie. [Teamförslag](matning.md#förslag-till-arbetssätt-i-ett-team-på-fem)
- **Vad som skulle förbättras med ytterligare en vecka.** Integrera steg 5, verifiera valda regressioner och karantänåtgärder och slutför den förregistrerade agentserien. Studenten tar ställning till prioriteringen. [Teamförslag](matning.md#förslag-till-arbetssätt-i-ett-team-på-fem)
