# Karantän för instabila tester

De fem testfallen ligger sedan tidigare i den separata sviten `npm run test:instabila`. Under steg 4 dokumenterades utfallet för varje test. Hela sviten behåller sin nuvarande plats tills rättningarna kan granskas och mätas. [Konfiguration för ordinarie tester](../vitest.config.ts) · [Konfiguration för instabila tester](../vitest.instabila.config.ts)

| Test-ID | Fil och testfall | Verifierad orsak | Andel röda i steg 4 | Konsekvens |
|---|---|---|---|---|
| INST-01 | `avisering.test.ts`, kunden får ett meddelande | Beställningen returneras medan aviseraren arbetar. Testet avläser `skickade` efter 120 ms, medan simulatorn kan ta längre tid. | 4/20 (20 %) med ordinarie tidsfördelning, 0/20 vid 60 ms och 20/20 vid 140 ms. | Ett meddelande kan komma efter kontrollen. Den röda signalen kan därför förväxlas med utebliven avisering. |
| INST-02 | `betalning.test.ts`, beställningen blir betald och får referens | Betalsimulatorns standardinställning kan kasta `BETALTJANST_SVARAR_INTE`. Testet använder den inställningen trots att det förväntar sig en lyckad betalning. | 6/20 (30 %) med ordinarie simulator, 20/20 vid slumptal 0 och 0/20 vid slumptal 0,99. | Betalningstestet kan falla på simulatorns avsedda 502-väg medan den lyckade vägen fungerar. |
| INST-03 | `kundregister.test.ts`, en ny kund registreras | Registreringsfallet är självgående i diagnosen. Det sätter samtidigt tillstånd i `standardregister` som de två andra testfallen behöver. | 0/20 i helfil. | Sviten förutsätter testordning för att verifiera uppslag och antal. Registreringstestet kan flyttas separat efter att beroendet av det har tagits bort. |
| INST-04 | `kundregister.test.ts`, kunden går att hitta via sin e-postadress | Fallet läser från samma register som registreringsfallet fyller. Det skapar ingen egen kund. | 0/20 i ordinarie helfil, 20/20 isolerat och 20/20 med seed 3. | Det gröna helfilsutfallet döljer att fallet saknar egen testdata. Uppslag kan falla enbart på testordningen. |
| INST-05 | `kundregister.test.ts`, registret innehåller en kund | Fallet räknar kunderna i registret som registreringsfallet fyller. Det skapar ingen egen kund. | 0/20 i ordinarie helfil, 20/20 isolerat och 20/20 med seed 3. | Det gröna helfilsutfallet döljer beroendet av delat testtillstånd. Vid isolering handlar det röda utfallet om ett tomt register. |

[Testfiler](../tests/instabila) · [Individuella körresultat](matresultat/steg-4.json)

## Genomförda jämförelser

Varje serie hade 20 försök i färska Vitest-processer. Aviserings- och betalningsfilerna innehåller ett test vardera, så helfilsproven isolerade redan de två fallen. För kundregistret kördes varje test enskilt och helfilen kördes även med två ordningsfrön. Seed 1 bevarade ordningen registrering → uppslag → antal och gav 0/20 röda. Seed 3 gav antal → uppslag → registrering och 20/20 röda, med samma två fel i varje försök.

Tidsprovet styrde aviserarens väntan på båda sidor om testets fasta 120 ms. Betalningsprovet styrde slumptalet på båda sidor om simulatorns felgräns 0,15. Båda simulatorerna arbetade lokalt. Skillnaderna verifierar testuppläggets känslighet för tid, slump och delat tillstånd. Alla 240 försök gav bedömbart testutfall och inga miljöfel.

## Uppföljning

**Ansvarig och sista åtgärdsdatum för INST-01–INST-05:** öppna för studentens godkännande. Förslaget är att kursprojektets student äger åtgärderna och sätter sista åtgärdsdatum när rättningspasset planeras. Senaste utförda åtgärd i denna rapport är diagnosen den 15 december 2026.

| Test-ID | Villkor för återinförande |
|---|---|
| INST-01 | Testet inväntar själva aviseringen och verifierar mottagare, antal och innehåll. Godkänt i 20 nya processer och rött om aviseringen avsiktligt uteblir. |
| INST-02 | Testet styr simulatorn så att lyckad betalning är deterministisk och verifierar status och referens. Godkänt i 20 nya processer och rött om betalningsreferensen försvinner. Den separata felvägen täcks fortfarande. |
| INST-03–INST-05 | Varje fall skapar ett eget register och den data det behöver. Godkänt i 20 nya processer per fall isolerat och 20 för helfilen med ändrad ordning. Kontrollera även att varje påstående reagerar på motsvarande registerfel. |

Alla försök ingår i nämnaren för respektive serie. Ett testfel kräver slutförd rapport med förväntat antal testfall och överensstämmande exitkod. Vid körfel redovisas ett separat utfall. [Reproducerbart mätverktyg](../verktyg/diagnostisera-instabila.mjs) · [Historisk baslinje](baslinje.md)
