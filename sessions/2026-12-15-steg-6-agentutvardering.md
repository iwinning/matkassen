# Sessionslogg – steg 6, agentutvärdering

Studenten godkände att steg 6 bygger på `feature/steg-4-testkvalitet` vid `7156a90`. Steg 5 behöver integreras separat inför inlämningen. Protokollet låstes i `e4646f1`, med tre A-, tre B- och fem rättningsförsök, tidsgränser på fem och tio minuter och högst 80 modellminuter. Extra kostnad får vara 0 kr. [Protokoll](../matning/protokoll.json)

1. Installerad Codex CLI undersöktes med lokala kommandon. Lokalt App Server-prov visade aktiv projektskill i B och ingen motsvarande skill i A. Elva isolerade källkopior skapades med nya Git-index och ordinarie testintegritet.
2. Kvalificerade det av studenten godkända dolda testet i separata utvärderarkopior. `b2f40a1` gav två röda prov och `15a11ad` två gröna. Den historiska ordinarie sviten gav 42/48 respektive 46/48. C: blev tillfälligt full och ett arkivförsök stoppades före teststart. Kalibreringen kördes när utrymme åter fanns.
3. Prövade en tillfällig sandlådeprofil med en tillåten arbetsfil och en nekad markör utanför arbetskopian. Bedömarens lokala fixtur kontrollerade data, facit och diff-flaggor utan att räknas som ett agentförsök.
4. CLI-inloggningen var utloggad och spärr mot extra debitering och kredituttag kunde inte verifieras. A/B- och rättningsförsöken stannade före modellturer. Beslut om skillens effekt behöver verkliga mätningar. [Mätstatus och teamförslag](../docs/matning.md)

Granskningsunderlaget innehåller sanerade tekniska förprov, historiska körningar och kontroller av den ordinarie arbetskopian. [Körbevis](../docs/matresultat/steg-6-bevis.md) · [Mätfil](../docs/matresultat/steg-6.json)

## Återupptagning

Efter studentens diskrensning verifierades cirka 14,90 GB ledigt, en ren arbetsgren på det publicerade förarbetet och godkänd testintegritet. Ytterligare lokala prov verifierade läsgränserna mot fem externa kataloger och testhookens beslut. Skillen kontrollerades i samtliga A- och B-kopior i en separat uppsättning. Den publika rättningsbedömaren godkände den kända momsrättningen och underkände den oförändrade historiska kontrollen. Codex CLI rapporterade fortsatt utloggad och kostnadsspärren kunde inte verifieras, så modellförsöken förblev ej startade. [Kompletterande körbevis](../docs/matresultat/steg-6-bevis.md#återupptagning-efter-diskrensning)

## Efter studentens ChatGPT-inloggning

Den angivna CLI:n `0.171.0-alpha.13.2` gav exit 0 för ChatGPT-inloggning i den inloggade Windows-kontexten. Samma autentisering bekräftades i experimentprofilens A-, B- och rättningskopior. App Server redovisade tillgänglig inkluderad användning och noll kreditsaldo vid mättillfället. Automatisk påfyllning kunde inte verifieras, och alla elva modellförsök stod kvar som ej startade. Uppdrag, kriterier och modellförsökens ordning i protokollet bevarades. [Verifiering](../docs/matresultat/steg-6-bevis.md#förkontroll-efter-chatgpt-inloggning)

## 16 december 2026 – serieverktyg

1. Återupptog `feature/steg-6-agentutvardering` vid `922c21a`. Steg 5 var verifierat separat vid `245b511`. Protokollet och de tidigare mätposterna bevarades.
2. Förberedde seriell körning, låst journal, efemär insamling, åtkomstprov och separat rättningsbedömning. Lokala kontroller verifierade spärr mot omkörning och stopp före något modellanrop när 0 kr extra saknade teknisk garanti. ChatGPT-inloggningens tidigare förprov återanvändes.
3. Behöll de historiska dolda resultaten 0/2 och 2/2 som kalibrering. Den gamla verifieraren kräver de kvalificerade källbyten via stdin. Själva källan kunde inte styrkas i de tillgängliga utvärderarkatalogerna.
4. Verifierade 11 källkopior, 45 ordinarie Vitest-fall, lint, typkontroll och 14 skyddade testfiler. Antalet autentiska agentförsök är 0. [Körbevis och kvarvarande villkor](../docs/matresultat/steg-6-bevis.md#automatisering-utan-modellturer)
