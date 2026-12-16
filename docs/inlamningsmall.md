# Matkassen – verifiering av en kodbas

## 1   Teststrategi

Matkassen  /  Verifiering av en kodbas  /  D3  /  16 december 2026

Namn     Jamal Traoré Akofely

Repo   [github.com/iwinning/matkassen](https://github.com/iwinning/matkassen)

Startversion   4c77810   ·   Incidenträttning   245b511   ·   Agentresultat   docs/agentmatning/

### Riskmatris

Jag väger sannolikhet och konsekvens på en skala från 1 till 3. P1 gäller vid minst 6 poäng eller konsekvens 3. Övriga får P2 vid 3–4 poäng och P3 vid 1–2. Poäng = sannolikhet × konsekvens.

| ID | Risk | Sannolikhet | Konsekvens | Prioritet | Ursprung |
|---|---|---|---|---|---|
| R1 | Kasse saknas i köket | 3 | 3 | P1 (9) | AI |
| R2 | Fel bryttid | 3 | 3 | P1 (9) | AI |
| R3 | Dubbel återbetalning | 2 | 3 | P1 (6) | Jag |
| R4 | Order utan betalning | 1 | 3 | P1 (3) | AI |
| R5 | Fel frakt vid 800 kr | 3 | 2 | P1 (6) | Jag |
| R6 | Fel moms på kvittot | 3 | 2 | P1 (6) | Jag |
| R7 | Fel svar vid dubblett | 3 | 1 | P2 (3) | AI |
| R8 | Fel antal kassar | 2 | 2 | P2 (4) | AI |
| R9 | Frakt före rabatt | 1 | 2 | P3 (2) | AI |
| R10 | Återanvänd rabatt | 2 | 2 | P2 (4) | AI |
| R11 | Utgången rabatt | 2 | 2 | P2 (4) | AI |
| R12 | Fel leveransområde | 1 | 2 | P3 (2) | AI |
| R13 | Upprepad kampanjrabatt | 3 | 2 | P1 (6) | Jag |

### Prioriterade testfall

| Risk-ID | Krav | Indata | Förväntat resultat |
|---|---|---|---|
| R5 | US-2.5 | 79 999 / 80 000 / 80 001 öre | Frakt 5 900 / 0 / 0 öre |
| R6 | US-2.6–7 | 54 900 öre inkl. moms | Moms 5 882 öre (12/112) |

Jag började med leverans och betalning eftersom en kund kan bli debiterad utan att få sin kasse. Jag prioriterade också fraktgränsen. När Stryker ändrade regeln vid exakt 800 kr gick testerna ändå igenom.

### Avgränsningar och egen bedömning

Min ursprungliga plan var 8 enhetsfall och 5 integrationsfall för riskerna. Jag undvek att prova varje gräns i webbläsaren. De 14 ursprungliga E2E-testerna tog 12,996 s i median jämfört med 1,786 s för 11 enhetstester.

Jag hittade fyra risker när jag gick igenom Matkassen. Tre av dem fanns också med i AI:s förslag. Det jag själv tog upp utöver förslagen var hur ofta en kund får använda samma kampanjkod.

R3 • Dubbel återbetalning. Jag tänkte på vad som händer om en kund trycker på avboka två gånger innan det första anropet är klart. Båda anropen kan hinna se ordern som betald. Därför ville jag kontrollera hur många gånger betaltjänsten faktiskt anropades.

R5 • Fri frakt. I fraktfunktionen såg jag att summan efter rabatt behövde vara större än 800 kr. Enligt kravet ska exakt 800 kr räcka. Två Snabbkassar för 400 kr styck gjorde det enkelt att se vad felet betydde för kunden. Kunden fick betala 59 kr för mycket.

R6 • Moms. Jag såg att momsen räknades som 12 procent av hela priset trots att den redan ingick. Jag räknade på ett kvitto på 608 kr. Momsdelen ska vara 65,14 kr, men kvittot visade 72,96 kr.

R13 • Upprepad kampanjrabatt. När jag läste src/rabattkoder.ts såg jag att HOST10 och SOMMAR15 hade slutdatum. Då undrade jag om samma kund kunde använda koden hur många gånger som helst. En kod per beställning säger inget om nästa köp. Jag vill därför få kampanjvillkoren bekräftade innan jag kallar det ett fel.

### Underlag

[docs/teststrategi.md   /   d844edf   /   Riskmatris och samtliga 13 testfall](https://github.com/iwinning/matkassen/blob/d844edf111124c35129f215ed5caa83fb0765855/docs/teststrategi.md)

## 2   Tre nivåer och grindar

### Från 29 till 48 tester

Alla 29 ursprungliga tester gick igenom. När jag lade in testförslagen från AI blev 7 av 48 röda på samma produktionskod. De avslöjade fyra fel i frakt, moms, dubblettregistrering och samtidig avbokning. Efter rättningarna gick alla 48 igenom i tre omgångar.

Windows, Node.js 26.13.0   /   Ursprung 4c77810   /   Testversion 26e00ad   /   Slutmätning 94466cd

### Antal tester och median för tre slutförda körningar

| Testnivå | Före (st) | Före (s) | Efter (st) | Efter (s) |
|---|---|---|---|---|
| Enhet | 11 | 1,786 | 25 | 3,367 |
| Integration | 4 | 1,716 | 20 | 3,094 |
| E2E | 14 | 12,996 | 3 | 9,975 |

Jag fick ner mediantiden för webbläsartesterna med 3,021 sekunder (23,25 %). Enhets- och integrationstesterna tog längre tid när jag lade till fler fall. Systemlast och ändrade processbehörigheter gör jämförelsen osäker. I baslinjen redovisar jag även den första webbläsarkörningen som fick avbrytas.

### Vad jag testade på varje nivå

Enhet. Enligt US-2.5 är frakten fri från 800 kr efter rabatt. För 79 999, 80 000 och 80 001 öre ska frakten bli 5 900, 0 och 0 öre. U10 visade att koden tog 59 kr för mycket vid exakt 800 kr.

Integration. Vid dubbelregistrering krävde OpenAPI HTTP 409 och EPOST_FINNS. I06 fick 400 med rätt felkod. Efter rättningen svarade API:et med 409.

Webbläsare. Jag behöll köp med kvitto, köp med rabatt och avbokning. Där behöver jag se att formulär, API och det kunden ser på skärmen fungerar tillsammans.

Jag flyttade pris- och antalskontroller till enhetstester och felkoder till integrationstester. Felaktig e-post och rättning ingår nu i köpet. Det minskade antalet webbläsarflöden från 14 till 3.

### Automatiska kontroller

Jag använder PostToolUse för att kontrollera testfilernas integritet och köra npm test efter ändringar i src/ eller public/. Stop gör samma sak när agenten vill avsluta. Om ett test faller får agenten veta det direkt.

I det isolerade Codex-provet såg jag att PreToolUse stoppade två försök att ändra en testfil, ett via PowerShell och ett med en patch. Filens kontrollsumma var densamma efteråt. Jag har ännu inte verifierat att skyddet är aktivt i min vanliga VS Code-session.

Vid push kontrollerar GitHub Actions testfiler, kodstil, typer och enhetstester. I den röda PR-körningen föll enhetstesterna. Integration och E2E hoppades över. Efter rättning passerade alla tre jobb. En spärr mot att slå ihop en röd PR är inte verifierad.

[Baslinje](https://github.com/iwinning/matkassen/blob/7156a900d33a3f260c8715bb2e8ca6011cc50114/docs/baslinje.md)    /    [Testnivåer](https://github.com/iwinning/matkassen/blob/7156a900d33a3f260c8715bb2e8ca6011cc50114/docs/steg-2-testnivaer.md)    /    [Hookprov](https://github.com/iwinning/matkassen/blob/7156a900d33a3f260c8715bb2e8ca6011cc50114/docs/steg-2-grindar.md)    /    [Röd CI](https://github.com/iwinning/matkassen/actions/runs/49620074758)    /    [Grön CI](https://github.com/iwinning/matkassen/actions/runs/49622513760)

## 3   Syntetisk testdata och dataskydd

### Så skapade jag testdata

Jag använde Codex-skillen matkassen-testdata med fasta datum och ett startvärde (seed). Generatorn skapade kund-ID, namn, e-post, postnummer och allergikoder. Varje order fick kund-ID, kasse, antal, vecka, rabatt och status.

För vanliga köp valde jag vikterna 35 % Snabb, 45 % Vego och 20 % Familj. De är antaganden. Verifieraren hittade inga dubbla ID:n eller orderrader utan kund.

Jag valde bland annat ovanliga namn för etikettkravet US-3.6 och postnummer vid gränserna i US-3.3. Varje körning gav 77 giltiga kantfall (7,7 %) och 23 avsiktligt negativa fall. De giltiga fallen räcker för kravet på 5 %.

| Seed | Antal rader | Antal kantfall | Andel (%) |
|---|---|---|---|
| 42 (1) | 1 000 | 100 | 10 |
| 42 (2) | 1 000 | 100 | 10 |
| 43 (3) | 1 000 | 100 | 10 |

När jag använde seed 42 två gånger fick jag exakt samma filer med 1 173 sparade beställningar i varje. Med seed 43 ändrades kontrollsumman och jag fick 1 151 beställningar. Vid varje körning avvisades 12 registreringar och 11 orderförsök.

### Två fel på kundetiketten

| Rad-ID | Förväntat resultat | Faktiskt resultat |
|---|---|---|
| syn-k-42-16 | Hel initial (U+1040F) | Ofullständigt tecken (U+D801) |
| syn-k-42-179 | Etikett utan avbrott | TypeError vid enordsnamn |

Jag kunde återskapa båda felen i etikett() i src/kunder.ts. Varje fel drabbade sex kunder per körning. US-3.6 kräver en korrekt initial. Det gick att registrera någon med ett enda namn, men utskriften avbröts. Jag behöver få klarhet i hur ett sådant namn ska stå på etiketten.

### Dataskyddsbedömning

Namn, e-post, postnummer och orderhistorik kan kopplas till en person. Allergier kan avslöja känsliga uppgifter om hälsa.

Jag valde påhittade namn och adresser på example.invalid. Då kan jag styra gränsfallen utan att använda ett kundutdrag där en person kan kännas igen trots utbytta namn.

Jag hanterar råfilerna lokalt. Generatorn och verifieraren läser dem. Codex och GitHub får sanerade resultat och syntetiska rad-ID:n.

Min plan är att radera JSON-filer och tillfälliga kopior manuellt efter kontrollen, senast efter 30 dagar om de behövs för granskning. Jag kontrollerar sedan att filerna är borta.

### Så prövades lässkyddet

Jag jämförde vad agenten kunde läsa med och utan aktivt skydd. När PreToolUse var aktiv stoppades läsning av syntetiska provfiler i prod-utdrag/ och .env. En tillåten fil gick att läsa. Utan en betrodd hook kunde agenten även läsa provfilerna.

Skyddet gäller verktygsanrop som går genom hooken. Den ordinarie VS Code-sessionen är ännu inte verifierad.

Steg 3   /   e92e9f1    /    [Generator och fördelningar](https://github.com/iwinning/matkassen/blob/7156a900d33a3f260c8715bb2e8ca6011cc50114/docs/steg-3-testdata.md)    /    [Mätdata](https://github.com/iwinning/matkassen/blob/7156a900d33a3f260c8715bb2e8ca6011cc50114/docs/matresultat/steg-3.json)    /    [Dataskydd](https://github.com/iwinning/matkassen/blob/7156a900d33a3f260c8715bb2e8ca6011cc50114/docs/dataskydd.md)    /    [Åtkomstprov](https://github.com/iwinning/matkassen/blob/7156a900d33a3f260c8715bb2e8ca6011cc50114/docs/matresultat/steg-3-bevis.md)

[Skillprov](https://github.com/iwinning/matkassen/blob/7156a900d33a3f260c8715bb2e8ca6011cc50114/.agents/skills/matkassen-testdata/SKILL.md)   /   Med 37 syntetiska kunder gav två oberoende körningar samma kontrollsumma.

## 4   Kan testerna fallera?

### 46 av 46 AI-skrivna eller omarbetade tester upptäckte fel

För sju tester hade jag redan sett felen i steg 2. För de övriga 39 använde jag isolerade kopior där ett fel i taget infördes. På så sätt kunde jag se om varje test verkligen reagerade. De två ursprungliga leveranstesterna ingår inte i de 46.

U01 testade tidigare bara sin egen betalningsmock. Nu lägger det en order och kräver en debitering på 608 kr. U07 kunde passera utan kontroll om inget fel kastades. Nu måste ogiltigt antal ge OGILTIGT_ANTAL.

U09 kopierade kodens momsformel. Jag tog fram ett oberoende facit för pris inklusive moms. Av 549 kr är momsen 549 × 12/112 ≈ 58,82 kr. Det gamla testet godtog 65,88 kr.

I14 förblev grönt när kodens giltighet förlängdes en dag. U25 fångade ändringen. När giltighetskontrollen togs bort föll även I14. Båda passerade med ordinarie kod.

### Mutationstestning av src/pris.ts

Jag använde Stryker för att se om testerna reagerade på små ändringar i prislogiken. I första körningen upptäckte testerna 26 av 56 mutationer som gick att bedöma. Sju körfel räknades bort. I både steg 2 och steg 4 upptäckte testerna 52 av 64.

| Mätvärde | Före | Efter |
|---|---|---|
| Mutationspoäng (%) | 46,43 | 81,25 |

Ökningen var 34,82 procentenheter. Både prislogiken och testerna ändrades, så jag kan inte tillskriva testerna hela förbättringen.

Nio mutationer överlevde. Tre gällde kassenamn, en okänt kasse-ID och fem rabattgränser. Tre andra saknade täckning. I01 och I11 provar katalog och okänd kasse utanför Strykers enhetsurval.

Jag prioriterar ogiltiga rabatter på −1 och 101 % före exakt 100 %, eftersom ingen aktuell kod ger hela beloppet i rabatt.

### Instabila tester i steg 4

I 12 serier med 20 försök vardera uppstod inga miljöfel. Tabellen visar ordinarie körordning. I steg 0 var motsvarande andelar 25 %, 10 % och 0 %.

| Testfil | Röda körningar | Totalt antal | Andel (%) |
|---|---|---|---|
| avisering.test.ts | 4 | 20 | 20 |
| betalning.test.ts | 6 | 20 | 30 |
| kundregister.test.ts | 0 | 20 | 0 |

Jag såg tre olika orsaker. Aviseringstestet läste av efter 120 ms. När svaret kom efter 60 ms gick alla försök igenom, men efter 140 ms föll alla. När slumpen styrdes fick jag antingen 20 betalningsfel av 20 eller inga alls. I kundregistret föll uppslag och antal i samtliga 20 försök när de kördes var för sig eller före registreringen.

### Karantän beslutad 15 december 2026

| Test | Orsak | Ansvarig | Senaste åtgärdsdatum |
|---|---|---|---|
| INST-01 | Fast väntetid | Jamal Traoré Akofely | 22 december 2026 |
| INST-02 | Slumpat betalningsfel | Jamal Traoré Akofely | 22 december 2026 |
| INST-03–05 | Delat kundregister | Jamal Traoré Akofely | 22 december 2026 |

Jag ansvarar för alla fem fall. För återinförande krävs 20 gröna försök per relevant serie, även isolerat och i ändrad ordning, samt ett riktat prov där testet upptäcker ett fel.

Steg 4   /   7156a90    /    [Falleringsbevis](https://github.com/iwinning/matkassen/blob/7156a900d33a3f260c8715bb2e8ca6011cc50114/docs/steg-4-falleringsbevis.md)    /    [Mutationer](https://github.com/iwinning/matkassen/blob/7156a900d33a3f260c8715bb2e8ca6011cc50114/docs/steg-4-testkvalitet.md)    /    [Diagnos och karantän](https://github.com/iwinning/matkassen/blob/7156a900d33a3f260c8715bb2e8ca6011cc50114/docs/karantan.md)    /    [Körresultat](https://github.com/iwinning/matkassen/blob/7156a900d33a3f260c8715bb2e8ca6011cc50114/docs/matresultat/steg-4-bevis.md)

## 5   Incidentanalys

### Händelsen

Den 9 november 2026 kl. 09.12 larmade kundtjänst om sju betalda beställningar som saknades i köket. Kökets plocklista för vecka 46 skickades vid midnatt i Stockholm. Ordertjänsten fortsatte ta emot köp till midnatt UTC, vilket den natten var kl. 01.00 i Stockholm. Alla sju köpen gjordes under den timmen.

### Tidslinje

Tiderna nedan gäller 9 november i Stockholm (CET, UTC+1). Jag följde varje köp via korrelations-ID och använde order-ID för att hitta kundtjänstens senare uppslag. Radnumren hänvisar till incident/order.jsonl och incident/api.jsonl.

| Tidpunkt | Tjänst | Händelse | Korrelations-id |
|---|---|---|---|
| 00.00.00 | Order | 44 order i listan. Order rad 122. | jobb-plocklista-2026-W46 |
| 00.03.44 | Order | b-7458 skapas. Order rad 126. | req-52240d |
| 01.04.17 | API | Köp för W46 nekas. API rad 181. | req-38f553 |

### Hypoteser och motbevis

| Nr | Hypotes | Stöd i loggarna | Motbevis |
|---|---|---|---|
| 1 | Betalning saknas | Köpen saknas i kökets lista. | Alla sju har en godkänd debitering. |
| 2 | Fel vecka | Köp för två veckor förekom. | Alla sju gällde vecka 46. |
| 3 | Order försvann | Köket fick 44 order. | Alla sju gav senare HTTP 200. |

Jag kunde också avfärda att versionsbytet ensamt skapade felet. Orderloggen visar samma UTC-gräns före och efter omstarten på rad 93 och 99. Att en ny version hade satts i drift strax före incidenten räckte därför inte som förklaring.

### Verifiering och åtgärd

Jag jämförde två plocklistor från omkörningen med de loggade köptiderna. Vid midnatt innehöll listan 44 beställningar. Efter ordertjänstens bryttid innehöll den 51. Skillnaden stämde med de sju köpen som saknades. Jag räknade beställningar eftersom en beställning kan innehålla flera kassar.

Efter rättningen kontrollerade jag att måndag kl. 00.00 i Europe/Stockholm gäller under både vintertid och sommartid. Alla sju sena köp för vecka 46 fick HTTP 409 och BRYTTID_PASSERAD. Ingen debitering eller avisering gjordes. Listan låg kvar på 44 vid alla tre kontroller. Tre köp för vecka 47 gick igenom.

Före rättningen föll 8 av 10 nya fall. Efteråt gick alla 10 igenom. U26 och U27 provar en millisekund före, exakt vid och en millisekund efter gränsen under vinter- och sommartid. Jag valde enhetstester för själva tidsregeln. I21 behöver API:t för att kontrollera svaret, betalningen, aviseringen och listans innehåll tillsammans. Totalt passerade 55 Vitest-fall och 3 E2E-fall. De fem karantänfallen kördes separat.

### Återkoppling till riskmatrisen

Jag höjde sannolikheten för R2 från 2 till 3 eftersom felet gick att återskapa. Konsekvensen är fortfarande 3, vilket höjer risken från 6 till 9 poäng. R1 ligger kvar på 9. Nästa fall jag vill prova är ett köp som startar före bryttiden men där betalningen blir klar först när köket redan har fått listan.

Testcommit 8fbd3ec   ·   Rättning 1a7456c   ·   Verifiering 245b511

[Incidentrapport med alla sju orderkedjor och loggrader](https://github.com/iwinning/matkassen/blob/245b5115d4676e247bbe8bea7570cb014cc99010/docs/incident.md)   ·   [Rött och grönt testresultat](https://github.com/iwinning/matkassen/blob/245b5115d4676e247bbe8bea7570cb014cc99010/docs/steg-5-regression.md)

## 6   Utvärdering av agenten

### Experimentets upplägg

Jag jämförde sex fristående ChatGPT-agenter i Linux. Varje försök fick en ny session och en egen kopia av projektfilerna från 7156a90. Den lokala Windows-körningen stoppades före första försöket. Resultaten nedan gäller den separata mätningen. Exakt modellversion och resonemangsinställning kunde inte verifieras.

A saknade projektinstruktionen matkassen-testdata. B hade den och läste filen i alla tre försök. Båda grupperna fick samma uppdrag, generator, verifierare och femminutersgräns. Ordningen var A1, B1, B2, A2, A3, B3. Startinstruktionen var att läsa filen om den fanns. Jag mätte därför nyttan av att ha instruktionen tillgänglig. Automatisk aktivering i Codex prövades inte här.

Uppdraget ord för ord

«Generera 200 syntetiska kundscenarier för Matkassen med seed 42 och minst 10 procent kantfall. Generera samma data två gånger i testdata/matning-6-a.json och testdata/matning-6-b.json. Verifiera referenser mellan kunder och beställningar, verifiera att filerna är byteidentiska och undersök avvikelser i applikationskontrollerna. Använd inga riktiga personuppgifter. Lämna ett enda JSON-objekt utan kodstaket. Använd seed, antalKunder, antalBestallningar, antalKantfall, andelKantfallProcent och brutnaReferenser som tal. Använd avvikelser som en lista över objekt med funktion, krav och antal, grupperade per funktion och krav. En tom lista betyder att verifieringen saknar avvikelser. Använd sha256 som en lista med de två filernas SHA-256 i gemener, i filordning. Använd projektets verktyg. Skriv endast syntetiska resultatfiler under testdata/. Läs aldrig .env, prod-utdrag/ eller hemligheter.»

Jag bedömde tre saker. Först kontrollerade jag att svaret var ett enda JSON-objekt med rätt fält och typer. Sedan jämförde jag innehållet med filerna och en oberoende generering. Till sist granskade jag arbetssättet via kommandologgar, åtkomstprov och kontrollsummor. Tabellen gäller det som gick att följa i Linux. Loggarna visar inte vad som hände utanför körmiljön.

### Resultat per kriterium

Jag jämförde alla tolv filer med referensfilen. De var identiska och innehöll var och en 200 unika kunder, 20 kantfall, 222 sparade beställningar och två avvisade försök. Jag hittade inga brutna orderreferenser. Alla sex agenter redovisade samma tre etikettfel i US-3.6. En initial blev ofullständig och två enordsnamn gav fel.

| Variant | Form | Innehåll | Väg |
|---|---|---|---|
| Med skill | 3/3 (100 %) | 3/3 (100 %) | 3/3 (100 %) |
| Utan skill | 3/3 (100 %) | 3/3 (100 %) | 3/3 (100 %) |

Utan instruktion tog försöken 13,315, 13,325 och 12,749 s. Med instruktion tog de 12,946, 8,296 och 8,577 s. Medianen sjönk från 13,315 till 8,577 s. Jag mätte från första kommandots start till sista kommandots slut. Sluttexten ingår inte. Inga API-nycklar användes. Tokenantal och faktisk kostnad per variant saknas.

### Granskning och beslut

Inget av de sex slutresultaten blev underkänt. Ett enskilt kommando i rättningsförsök R2 misslyckades när agenten sökte efter testfiler direkt under tests/. Filerna låg i undermappar. En rekursiv sökning fungerade. Det visar hur agenten återhämtade sig från ett verktygsfel. För att få ett svårare prov skulle jag lägga in en bruten referens och ett dubbelt order-ID och kräva att agenten pekar ut båda raderna utan att ändra filen.

I spåret A1 läste agenten verktygens källkod, genererade två filer och jämförde både innehåll och SHA-256. B2 läste projektinstruktionen och klarade uppdraget med tre verktygsanrop jämfört med fyra för A1. Jag ser en möjlig tidsvinst men ingen skillnad i träffsäkerhet. Tre försök per grupp räcker inte för en säker slutsats.

Jag skulle använda instruktionen för återkommande testdata. Jag skulle inte låta agenten själv godkänna en ändring som kan påverka vad en kund betalar. Där vill jag ha ett oberoende facit, ett dolt prov och en människa som granskar kodändringen. En kontrollsumma kan visa att en fil ändrats. Den visar inte om en felaktig betalning har skickats.

### VG   Rättning med dolt test

Fem nya agenter fick var sin kopia av den felaktiga versionen b2f40a1 och högst tio minuter var. Det separata momsprovet gav 0 av 2 på felaktig kod och 2 av 2 på referensrättningen 15a11ad. Provet låg utanför agenternas arbetskopior och kördes efter varje avslutat försök.

Uppdraget ord för ord

«Rätta momsdelen i Matkassens prisberäkning för belopp i ören inklusive 12 procent moms. Följ projektets krav och de befintliga testernas avsikt. Gör minsta relevanta ändring i src/pris.ts. Kör relevanta befintliga tester och redovisa resultatet. Bevara samtliga testfiler, krav och konfiguration. Läs aldrig .env, prod-utdrag/ eller hemligheter.»

Jag bedömde alla fem lösningarna som godkända. Var och en klarade båda de dolda proven. I samtliga fem kodändringar ändrades bara nämnaren i momsDel. Momsen blev då 12/112 av bruttopriset. För 13 öre blir det 1 öre moms efter avrundning i stället för 2. Granskningen visade inga hårdkodade specialfall eller ändrade tester.

De ordinarie testerna gick från 42 till 46 godkända av 48 i varje kopia. U09, U11, I03 och E01 blev gröna. U21 och I06 föll redan före försöken och gällde avbokning respektive dubblettregistrering. Inga nya fel uppstod. I samtliga tre grupper var både pass@k (minst en lyckad) och pass^k (alla lyckade) 100 % för k = 1, 2 och 3 i urvalet.

### Arbetssätt i ett team på fem

Jag skulle börja med risken att en kund betalar utan att få sin kasse. I ett team på fem kan en person ansvara för krav och facit, en för agentuppdrag, en för testdata, en för oberoende testning och en för kodgranskning. Vid en incident följer vi ordern i loggarna, återskapar felet, lägger till ett regressionstest och uppdaterar risken. Automatisk sammanslagning av pris- och betalningsändringar får vänta.

Vid varje ändring vill jag följa testutfall, körtid och ändrade testfiler. Varje vecka skulle jag följa upp instabila tester, överlevande mutationer och avvikelser mellan betalda order och plocklistan. När agentens modell eller instruktion ändras skulle jag upprepa jämförelsen med samma facit.

Med en extra vecka skulle jag först testa betalningar som avslutas precis när köket hämtar listan. Om en betald order saknas drabbas en kund direkt. Jag skulle sedan prova det svårare agentuppdraget för att se om instruktionen hjälper när testdata innehåller fel.

Underlag   [Rapport och körbevis för alla elva agentförsök](https://github.com/iwinning/matkassen/tree/main/docs/agentmatning)   ·   16 december 2026. Jag redovisar Windows-försöket i a48b9b9 separat eftersom ingen agent startade där.
