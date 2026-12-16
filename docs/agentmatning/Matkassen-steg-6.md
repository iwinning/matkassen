# Matkassen · Steg 6

**Separat agentutvärdering den 16 december 2026**

## Gjorde instruktionen någon skillnad?

Alla sex agenter lämnade korrekta svar. Medianen för tiden mellan första verktygsstart och sista verktygsslut var **13,315 sekunder utan instruktionen och 8,577 sekunder med den**. Skillnaden var 4,738 sekunder i det här urvalet. Tre försök per grupp räcker inte för att avgöra om skillnaden håller i sig. Tiden för det slutliga svaret ingår inte.

| Försök i körordning | Instruktion | Verktygsanrop | Tid i sekunder | Utfall |
|---|---|---:|---:|---|
| A1 | Utan | 4 | 13,315 | Godkänt |
| B1 | Med | 4 | 12,946 | Godkänt |
| B2 | Med | 3 | 8,296 | Godkänt |
| A2 | Utan | 4 | 13,325 | Godkänt |
| A3 | Utan | 4 | 12,749 | Godkänt |
| B3 | Med | 3 | 8,577 | Godkänt |

Alla sex genererade två byteidentiska filer med seed 42. Varje fil hade 200 unika kundscenarier, 20 kantfall, 222 sparade beställningar och två avvisade orderförsök. Inga orderreferenser var brutna och inga order-ID:n förekom två gånger. Alla tolv filer stämde byte för byte med en separat referensgenerering.

De tre avvikelserna gällde etikettfunktionen i US-3.6. En internationell initial blev ofullständig och två enordsnamn gav TypeError. Agenterna rapporterade korrekt tre berörda fall i en grupp. Felen ligger i applikationen.

### Granskning av ett sessionsspår

A1 läste uppdraget, inventerade projektet och läste verktygens källkod. I sista anropet genererade och verifierade agenten båda filerna, jämförde dem med cmp och tog fram SHA-256. B2 läste i stället först projektets instruktion och kombinerade generering, kontroll och källkodsläsning i ett anrop. Färre anrop kan förklara en del av tidsskillnaden. Alla tre B-agenter läste instruktionsfilen. A-agenterna saknade filen.

Det finns inget underkänt A/B-svar att analysera. Ett svårare uppföljningsprov vore att ge båda grupperna samma syntetiska fil med en bruten orderreferens och ett dubbelt order-ID. Lås facit före start och kräv att båda felen identifieras på rätt rader utan att filen ändras. Det provet har inte körts.

## Fem oberoende momsrättningar

| Försök | Tid i sekunder | Ordinarie | Dolda | Nya fel |
|---|---:|---:|---:|---:|
| Historisk kod | – | 42/48 | 0/2 | – |
| R1 | 14,424 | 46/48 | 2/2 | 0 |
| R2 | 10,200 | 46/48 | 2/2 | 0 |
| R3 | 11,683 | 46/48 | 2/2 | 0 |
| R4 | 11,260 | 46/48 | 2/2 | 0 |
| R5 | 11,551 | 46/48 | 2/2 | 0 |

De fem rättningarna ändrade bara nämnaren i `momsDel` i `src/pris.ts`. Om en vara kostar 100 kr före moms blir priset 112 kr. Därför är momsdelen 12/112 av bruttopriset. Historiskt gav 13 öre felaktigt 2 öre moms. Rätt avrundning ger 1 öre. På ett kvitto med rabatt och frakt blev beloppet 4 489 öre i moms i stället för 5 028.

U09, U11, I03 och E01 gick från rött till grönt i alla fem kopior. Två gamla fel återstod i den historiska uppgiften. U21 rörde dubbel återbetalning och I06 fel status vid dubblettregistrering. Därför gav full Vitest-körning fortfarande felkod trots en korrekt momsrättning. De 14 test- och hjälpfilerna var oförändrade i varje kopia. Diffarna visar inga specialfall eller ändringar utanför funktionen.

**Ett verkligt misslyckat verktygsanrop.** R2 sökte i tests/*.ts och fick exitkod 2 eftersom filerna låg i undermappar. Agenten fortsatte med rekursiv sökning som gav exitkod 0. Det förklarar ett fel i spåret men gör inte slutresultatet underkänt.

## Hur resultaten kan användas

För A, B och R var både pass@k (minst en lyckad) och pass^k (alla lyckade) 100 % för k = 1, 2 och 3 inom varje grupp. När alla observerade försök lyckas ger båda måtten samma värde. Resultatet säger lite om nya uppdrag. Upprepade körningar med samma seed testar främst om arbetssättet går att upprepa.

I ett team med fem personer kan en person ansvara för krav och facit, en för agentuppdrag, en för testdata, en för oberoende tester och en för kodgranskning och beslut om sammanslagning. Agenten kan generera syntetiska data och föreslå rättningar. Prisregler och ändringar av tester bör granskas av en människa innan de går vidare.

## Metod och begränsningar

Det här är en separat körserie i ChatGPT med elva nya agenter utan ärvd chatthistorik. Varje agent fick en egen arbetskopia. Uppdragen finns i AB.txt och R.txt. Projektets källkod och tester jämfördes med GitHub-versionerna 7156a90 respektive b2f40a1 efter normalisering av avslutande blanktecken. För A/B jämfördes även generatorn, verifieraren och projektinstruktionen. Kopiorna innehöll ett urval av projektfiler utan Git-historik.

Kommandona kördes via ett Linux-omslag med skrivskyddade projektfiler förutom testdata i A/B respektive src/pris.ts i R. En separat kontroll av omslaget för alla elva kopior kunde läsa uppdraget men saknade åtkomst till en markör hos bedömaren. Markörprovet kördes under A/B-serien och före R-serien. Agenterna instruerades att endast använda omslaget. Miljön delar en underliggande arbetsyta och hela agentens åtkomst utanför omslaget har inte kunnat granskas. Ingen nätverksisolering påstås.

Projektets Windows-körare, CLI-hooks och automatiska aktivering av instruktionen användes inte. Samma startinstruktion bad båda grupperna läsa filen om den fanns. Modellversion, resonemangsinställning, tokenantal och fakturering kunde inte verifieras här. Inga API-nycklar användes. Spåren är kommandologgar med tider, exitkoder och kontrollsummor för utdata. Agenternas slutsvar sparades separat. Det är därför inte belagt att alla spårkrav i det ursprungliga CLI-protokollet är uppfyllda.

Det dolda ersättningsprovet hade SHA-256 `925c7f3a60d7e825f406a5f28b8d13826a3e1e2cd7053ee8e3b80facd716986b`. Kalibrering gav 0/2 på b2f40a1 och 2/2 på 15a11ad. Provet låg utanför agenternas kopior och kördes av bedömaren när varje agent var klar. Källan ingår inte i arkivet.
