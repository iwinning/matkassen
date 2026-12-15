# Steg 6 – utvärdering av AI-agenten

**PARTIAL PASS.** Steg 6 bygger på `feature/steg-4-testkvalitet` vid `7156a90`, enligt studentens godkännande. Steg 5 behöver integreras separat inför inlämningen. Protokollet låstes i `e4646f1`, före alla planerade agentkörningar. [Uppdrag, kriterier och körordning](../matning/protokoll.json)

## Resultat och kostnadsgräns

| Grupp | Planerade agentförsök | Startade | Bedömbara | Andel godkända |
| --- | ---: | ---: | ---: | --- |
| A utan skill | 3 | 0 | 0 | Ej tillgänglig |
| B med skill | 3 | 0 | 0 | Ej tillgänglig |
| Momsrättning med dolt test | 5 | 0 | 0 | Ej tillgänglig |

Installerad Codex CLI `0.169.0-alpha.11.1` stöder modellval, ephemerala sessioner, JSONL-utdata och App Server. CLI:n rapporterade utloggad och inget konto- eller klientskydd mot extra debitering och kredituttag kunde verifieras. Codex kan använda befintliga krediter automatiskt när en inkluderad gräns nås. Den godkända kostnadsgränsen är 0 kr. Följaktligen startades inga modellturer. Agenttid är 0 minuter och tokenförbrukning, verifierbar kostnad per försök och median är ej tillgängliga. [OpenAI om kostnad och krediter](https://help.openai.com/en/articles/12642688-chatgpt-rate-card-for-plus-pro-and-business) · [Körbevis](matresultat/steg-6-bevis.md)

Vid återupptagandet hade C: cirka 14,90 GB ledigt. Den lokala CLI:n rapporterade fortfarande utloggad, och någon spärr mot extra kostnad eller kredituttag kunde ännu inte verifieras. De kompletterande lokala proven omfattade sex skillkontroller, fem nekade läsgränser, testhooken och rättningsbedömarens två historiska kontroller. Agentserierna står kvar som ej startade enligt kostnadsgränsen. [Kompletterande körbevis](matresultat/steg-6-bevis.md#återupptagning-efter-diskrensning)

Efter studentens inloggning verifierades ChatGPT i Codex CLI `0.171.0-alpha.13.2` i den inloggade Windows-kontexten. App Server bekräftade samma autentiseringstyp och den namngivna experimentprofilen i A, B och rättningskopian. Kvotkontrollen rapporterade att inkluderad användning var tillgänglig och att kreditsaldot var noll. Status för automatisk påfyllning kunde ännu inte verifieras. Samtliga modellförsök väntar därför fortsatt på den återstående kostnadskontrollen. [Verifiering efter inloggning](matresultat/steg-6-bevis.md#förkontroll-efter-chatgpt-inloggning)

Förkontrollen jämförde två kopior med App Servers `skills/list`. Matkassens skill saknades i A och var aktiv med projektscope i B. Det visar att behandlingsskillnaden kan skapas. Faktisk användning, effekt på kvalitet och effekt på tid kräver autentiska sessioner. Vid noll bedömbara försök finns varken pass@k eller pass^k, resultat per kriterium, underkänt agentförsök eller ett autentiskt agentspår att analysera. [Förkontroll](matresultat/steg-6-bevis.md#arbetskopior-och-skill)

## Dolt test och rättningsbedömning

Det dolda testets två prov föll på historiska `b2f40a1` och passerade på den kända momsrättningen `15a11ad`. Den ordinarie sviten gick från 42/48 till 46/48 mellan samma två versioner. De två kvarvarande röda fallen i referensen är U21 och I06, som rättades i senare commits. Kandidatbedömningen jämför därför förändringar mot den uppmätta historiska baslinjen och kontrollerar att de fyra kända momsfallen blir gröna. [Kalibrering](matresultat/steg-6-bevis.md#historisk-kalibrering)

Källan till det dolda testet användes i separata utvärderarkataloger. Rättningskopiorna saknar utvärderarkod, senare lösningar, kopierad historik och fjärrrepo. En lokal namngiven sandlådeprofil nekade läsning av en ofarlig markör utanför arbetskopian. Innan en verklig körning krävs samma kontroll för utvärderarens katalog och övriga avgränsningar i den faktiska agentprofilen. Testerna, konfigurationen och produktionskoden i ordinarie arbetskopia är skyddade av samma integritetskontroller som tidigare. [Detaljer om isoleringen](matresultat/steg-6-bevis.md#åtkomstgräns-och-begränsning)

Granskningen flaggar ändrade och borttagna testfiler, förändrade krav och konfiguration samt kod utanför `momsDel`. Analys av hårdkodning är en kandidat till manuell granskning. En grön dold svit ensam ger inget autogodkännande. Nedanstående rekommendation är ett förslag för studenten. [Bedömarkod](../matning/bedom.mjs)

## Förslag till arbetssätt i ett team på fem

1. **Första veckan.** Börja med en gemensam risklista och behåll snabba CI-grindar för enhet, lint, typkontroll och testintegritet per ändring. Låt en roterande granskare välja testnivå tillsammans med den som äger risken. Koppla krav-ID, risk-ID och oberoende facit till varje prioriterat testfall, som R5 vid 800 kr och R6 för momsdelen i kvittot. [Riskmatris](teststrategi.md) · [Testgrindar](steg-2-grindar.md)
2. **Vad som kan vänta.** Lägg omfattande Stryker-körningar och externa AI-jämförelser efter de snabba grindarna tills teamet har ett stabilt gränssnitt, en pålitlig mätmiljö och förankrad kostnadsstyrning. Behåll riktade mutationer för högprioriterade regler. Steg 4 gav 81,25 % inom `src/pris.ts`, med nio överlevare. Det mätvärdet hör till just den filen och dess testurval. [Mutationstestning](steg-4-testkvalitet.md#mutationstestning)
3. **Återför incidenter.** Den som utreder sparar sanerad tidslinje, bekräftade och avfärdade hypoteser och ett riktat reproduktionsprov. Riskägaren uppdaterar sannolikhet, konsekvens och nivå för regressionstestet under nästa gemensamma prioritering. Studentens steg 5 integreras senare som separat underlag.
4. **Agentens arbetsgräns.** Låt agenten först arbeta med avgränsade, reproducerbara uppgifter som testdatagenerering och insamling av körbevis. En människa granskar ändringar i prisregler, behörigheter, skydd och öppna verksamhetsfrågor, exempelvis R13. Kräv spårbarhet, jämförelse mot oberoende facit och diffgranskning före integration. Steg 3 gav byteidentiska genereringar och två reella etikettfynd. Effekt av just skillen omfattas av det planerade A/B-provet. [Syntetisk testdata](steg-3-testdata.md)
5. **Nyckeltal och frekvens.** Följ grindutfall och körtid per PR. Följ röda frekvenser i karantän, riskfall med falleringsbevis och mutationer på högriskkod varje vecka. Mät agentens godkännanden per kriterium, körtid, flaggor, omarbete och verifierbar kostnad per utvärderingsserie samt när modell, skill eller grindar ändras. Kundregistrets 0/20 röda i helfil och 20/20 isolerat visar varför mätning också behöver kontrollera ordning och isolering. [Steg 4:s körbevis](matresultat/steg-4-bevis.md)
6. **Med ytterligare en vecka.** Prioritera slutförd incidentintegration och regressionsprovet för den viktigaste kvarvarande risken. Gör därefter en kontrollerad ommätning av de instabila tester som studenten rättar, säkra kostnads- och åtkomstgränserna och kör den förregistrerade agentserien. Dokumentera utfallet innan teamet utökar agentens handlingsutrymme. [Karantän](karantan.md) · [Protokoll](../matning/protokoll.json)
