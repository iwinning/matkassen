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
| G/VG | Sätt inlämningstagg | Efter steg 6 | Ej påbörjat | — | Skapa och verifiera taggen vid slutlig inlämning. | Nej |
| G/VG | Riskmatris med minst åtta risker, sannolikhet, konsekvens och ursprung | 1 | Pågående | [Teststrategi](teststrategi.md) i [d844edf](https://github.com/iwinning/matkassen/commit/d844edf111124c35129f215ed5caa83fb0765855) | Granska poäng och bekräfta villkoren för R13. | Ja |
| G/VG | De viktigaste testfallen med risk, indata, förväntat resultat och gränsvärden | 1 | Pågående | [Teststrategi](teststrategi.md) i [d844edf](https://github.com/iwinning/matkassen/commit/d844edf111124c35129f215ed5caa83fb0765855) | Bekräfta antaganden om tider och granska facit. | Ja |
| G/VG | Vad som inte testas och varför | 1 | Pågående | [Teststrategi](teststrategi.md) i [d844edf](https://github.com/iwinning/matkassen/commit/d844edf111124c35129f215ed5caa83fb0765855) | Ta ställning till avgränsningarna. | Ja |
| G/VG | Vad agenten hittade jämfört med vad studenten själv hittade | 1 | Pågående | [Teststrategi](teststrategi.md) i [d844edf](https://github.com/iwinning/matkassen/commit/d844edf111124c35129f215ed5caa83fb0765855) | R13 är studentens egen fråga. Bekräfta slutlig formulering. | Ja |
| G/VG | Fil och commit | 1 | Verifierat | [Teststrategi](teststrategi.md) i [d844edf](https://github.com/iwinning/matkassen/commit/d844edf111124c35129f215ed5caa83fb0765855) | Inget för utkastets versionshänvisning. | Nej |
| G/VG | Antal tester och körtid per nivå före och efter | 2 | Pågående | [Baslinje](baslinje.md) · [Mall](inlamningsmall.md) | Före-underlag finns. Slutför frågan med eget bevis i steg 2. | Nej |
| G/VG | Enhetstester före och efter | 2 | Pågående | [Baslinje](baslinje.md) · [Mall](inlamningsmall.md) | Före-underlag finns. Slutför frågan med eget bevis i steg 2. | Nej |
| G/VG | Integrationstester före och efter | 2 | Pågående | [Baslinje](baslinje.md) · [Mall](inlamningsmall.md) | Före-underlag finns. Slutför frågan med eget bevis i steg 2. | Nej |
| G/VG | E2E-tester före och efter | 2 | Pågående | [Baslinje](baslinje.md) · [Mall](inlamningsmall.md) | Före-underlag finns. Slutför frågan med eget bevis i steg 2. | Nej |
| G/VG | Ett enhetstest skrivet ur ett krav och dess facit | 2 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 2. | Ja |
| G/VG | Integrationstester ur API-kontraktet och avvikelser | 2 | Pågående | [Baslinje](baslinje.md) · [Mall](inlamningsmall.md) | Före-underlag finns. Slutför frågan med eget bevis i steg 2. | Ja |
| G/VG | Valda E2E-flöden och motivering | 2 | Pågående | [Baslinje](baslinje.md) · [Mall](inlamningsmall.md) | Före-underlag finns. Slutför frågan med eget bevis i steg 2. | Ja |
| G/VG | Tester som flyttats eller tagits bort och varför | 2 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 2. | Ja |
| G/VG | Hooks, händelser och vad som stoppas | 2 | Pågående | [Baslinje](baslinje.md) · [Mall](inlamningsmall.md) | Före-underlag finns. Slutför frågan med eget bevis i steg 2. | Ja |
| G/VG | Bevis för att agenten hindras från att ändra tester | 2 | Pågående | [Baslinje](baslinje.md) · [Mall](inlamningsmall.md) | Före-underlag finns. Slutför frågan med eget bevis i steg 2. | Nej |
| G/VG | CI-flödet och en körning som stannat på rött | 2 | Pågående | [Baslinje](baslinje.md) · [Mall](inlamningsmall.md) | Före-underlag finns. Slutför frågan med eget bevis i steg 2. | Nej |
| G/VG | Generatorns fält, fördelningar och relationer | 3 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 3. | Nej |
| G/VG | Kantfall och deras ursprung | 3 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 3. | Nej |
| G/VG | Seed, antal rader och andel kantfall | 3 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 3. | Nej |
| G/VG | Minst fem procent kantfall | 3 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 3. | Nej |
| G/VG | Fel som testdatan hittade och vilket krav som bröts | 3 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 3. | Ja |
| G/VG | Dataskyddsbedömning | 3 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 3. | Ja |
| G/VG | Vilka uppgifter som är känsliga | 3 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 3. | Ja |
| G/VG | Motivering till syntetisk data | 3 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 3. | Ja |
| G/VG | Åtkomst, lagringstid och borttagning | 3 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 3. | Nej |
| G/VG | Agentens behörigheter och bevis på lässkydd | 3 | Pågående | [Baslinje](baslinje.md) · [Mall](inlamningsmall.md) | Före-underlag finns. Slutför frågan med eget bevis i steg 3. | Nej |
| G/VG | Tester som inte kunde fallera eller hade fel facit | 4 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 4. | Ja |
| G/VG | Hur bristerna upptäcktes och rättades | 4 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 4. | Nej |
| G/VG | Mutationspoäng före | 0 (underlag för 4) | Verifierat | [Baslinje](baslinje.md) · [Mall](inlamningsmall.md) | Ingen för före-värdet. | Nej |
| G/VG | Mutationspoäng efter | 4 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 4. | Nej |
| G/VG | Kvarvarande överlevande mutationer | 4 | Pågående | [Baslinje](baslinje.md) · [Mall](inlamningsmall.md) | Före-underlag finns. Slutför frågan med eget bevis i steg 4. | Nej |
| G/VG | En överlevande mutation som lämnats och varför | 4 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 4. | Ja |
| G/VG | Instabila tester och andelen röda körningar | 0 (underlag för 4) | Verifierat | [Baslinje](baslinje.md) · [Mall](inlamningsmall.md) | Ingen för före-värdet. | Nej |
| G/VG | Orsak, bevis och åtgärd | 4 | Pågående | [Baslinje](baslinje.md) · [Mall](inlamningsmall.md) | Före-underlag finns. Slutför frågan med eget bevis i steg 4. | Ja |
| G/VG | Karantän med orsak, ansvarig och senaste åtgärdsdatum | 4 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 4. | Ja |
| G/VG | Tidslinje med tidpunkt, tjänst, händelse och korrelations-id | 5 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 5. | Nej |
| G/VG | Minst tre hypoteser | 5 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 5. | Ja |
| G/VG | Vad som bekräftar och avfärdar varje hypotes | 5 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 5. | Ja |
| G/VG | Minst ett avfärdat spår | 5 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 5. | Nej |
| G/VG | Verifierad grundorsak | 5 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 5. | Ja |
| G/VG | Hur felet återskapades | 5 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 5. | Nej |
| G/VG | Regressionstest och motivering av testnivå | 5 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 5. | Ja |
| G/VG | Uppdatering av riskmatrisen | 5 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 5. | Ja |
| G/VG | Filer och commit | 5 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 5. | Nej |
| G/VG | Uppgiften ord för ord | 6 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 6. | Nej |
| G/VG | Två varianter med och utan skill | 6 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 6. | Nej |
| G/VG | Minst tre körningar per variant | 6 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 6. | Nej |
| G/VG | Kriterier för form, innehåll och väg | 6 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 6. | Ja |
| G/VG | Godkända resultat per kriterium med skill | 6 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 6. | Nej |
| G/VG | Godkända resultat per kriterium utan skill | 6 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 6. | Nej |
| G/VG | Körningar, tid och kostnad | 6 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 6. | Nej |
| G/VG | En underkänd körning | 6 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 6. | Nej |
| G/VG | Ett granskat sessionsspår | 6 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 6. | Ja |
| G/VG | Beslut om skillens värde och agentens självständighet | 6 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 6. | Ja |
| VG | VG: minst fem rättningsförsök med dolt test | 6 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 6. | Nej |
| VG | Godkända körningar och flaggade ändringar | 6 | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 6. | Nej |
| G/VG | Första steget i ett team på fem personer | 6 / avslut | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 6. | Ja |
| G/VG | Vad som bör vänta | 6 / avslut | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 6. | Ja |
| G/VG | Vad som bör mätas och hur ofta | 6 / avslut | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 6. | Ja |
| G/VG | Vad som skulle förbättras med ytterligare en vecka | 6 / avslut | Ej påbörjat | — | Ta fram bevis enligt frågan i steg 6. | Ja |
