# Steg 3 – syntetisk testdata och dataskydd

Generatorn och verifieraren kördes på Windows den 15 december 2026 från steg 2-versionen [94466cd](https://github.com/iwinning/matkassen/commit/94466cd0b45787ef577069c7e1dd973df3de462c). Tillsammans skapar och provar de syntetiska kund- och orderscenarier med fast seed, datum och ID:n. [Generator](../verktyg/gen-testdata.ts) · [Verifierare](../verktyg/verifiera-testdata.ts) · [Mätfil](matresultat/steg-3.json)

## Körningar och reproducerbarhet

| Körning | Seed | Kundscenarier | Sparade beställningar | Avvisade orderförsök | Kantfall | Andel | SHA-256 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 42 | 1000 | 1173 | 11 | 100 | 10 % | `e1854c7c077ae1ba934bf2674e4c3dd1e6f791ca06c5a7fb5b6d0f723ea30da8` |
| 2 | 42 | 1000 | 1173 | 11 | 100 | 10 % | `e1854c7c077ae1ba934bf2674e4c3dd1e6f791ca06c5a7fb5b6d0f723ea30da8` |
| 3 | 43 | 1000 | 1151 | 11 | 100 | 10 % | `6c98e3406cf6e8e43917f56996d32adeeed563ab8274091de2c974dcae8ef208` |

De två filerna från seed 42 var byteidentiska. Seed 43 gav andra bytes, andra urval och ett annat antal beställningar. Varje körning hade 900 normala, 77 giltiga kantfall och 23 avsiktligt negativa scenarier. De giltiga kantfallen ensamma utgjorde 7,7 % och uppfyllde därmed minimikravet på 5 %. Av de negativa scenarierna avvisades 12 vid registrering och 11 vid beställning. Verifieraren kontrollerade att alla orderrader pekade på en kund, att samtliga beställningsbara kunder hade en orderrad och att kund-ID, e-post och order-ID var unika.

## Fält och syntetiska fördelningar

Varje kundrad har ett syntetiskt ID, konstruerat namn, unik e-post på `example.invalid`, postnummer, noll till två påhittade allergikoder samt kategori. En orderrad har eget ID och kund-ID, kassetyp, heltalsantal, vecka, rabattkod eller tomt värde, skapad tid och förväntad status. En avvisad orderrad är ett beställningsförsök med förväntad felkod. Den ska inte sparas som beställning. Registreringar utanför området har inga orderrader. Datum är fasta och fallen med två köp läggs i kronologisk ordning.

Faker 10.6.0 väljer tal, urval, vikter och blandning. Namn och kontaktuppgifter konstrueras i koden. Vikter för vanliga ordrar är 35 % Snabb, 45 % Vego och 20 % Familj samt 65, 25 och 10 % för antal 1, 2 och 3. Vanliga giltiga postnummer väljs inom leveransområdet. Normala kunder har 20 % chans till en andra orderrad. Första standardordern har 10 % chans att markeras avbokad. Allergikoder fördelas med vikterna 75/20/5 för noll, en eller två koder. Värdena är syntetiska antaganden för en blandad svit. Kantfallen använder fasta kombinationer där ett krav behöver isoleras.

Följande fördelningar uppmättes. Seed 42 avser båda identiska körningarna. Kassetyp, antal, veckor, rabatt och status har alla genererade orderförsök som nämnare, 1184 respektive 1162.

| Orderstatus | Seed 42 | Seed 43 |
| --- | --- | --- |
| AVBOKAD | 110 (9,29 %) | 103 (8,86 %) |
| AVVISAD | 11 (0,93 %) | 11 (0,95 %) |
| BETALD | 1063 (89,78 %) | 1048 (90,19 %) |

| Kassetyp | Seed 42 | Seed 43 |
| --- | --- | --- |
| familj | 235 (19,85 %) | 236 (20,31 %) |
| snabb | 421 (35,56 %) | 423 (36,4 %) |
| vego | 528 (44,59 %) | 503 (43,29 %) |

| Antal kassar | Seed 42 | Seed 43 |
| --- | --- | --- |
| 1 | 763 (64,44 %) | 705 (60,67 %) |
| 2 | 307 (25,93 %) | 332 (28,57 %) |
| 3 | 114 (9,63 %) | 125 (10,76 %) |

| Leveransvecka | Seed 42 | Seed 43 |
| --- | --- | --- |
| 2026-W37 | 6 (0,51 %) | 6 (0,52 %) |
| 2026-W46 | 366 (30,91 %) | 359 (30,9 %) |
| 2026-W47 | 413 (34,88 %) | 401 (34,51 %) |
| 2026-W48 | 395 (33,36 %) | 392 (33,73 %) |
| 2027-W01 | 4 (0,34 %) | 4 (0,34 %) |

| Rabattkod | Seed 42 | Seed 43 |
| --- | --- | --- |
| HOST10 | 4 (0,34 %) | 4 (0,34 %) |
| SOMMAR15 | 6 (0,51 %) | 6 (0,52 %) |
| VALKOMMEN20 | 18 (1,52 %) | 18 (1,55 %) |
| ingen | 1156 (97,64 %) | 1134 (97,59 %) |

| Allergikoder per kund | Seed 42 | Seed 43 |
| --- | --- | --- |
| 0 | 757 (75,7 %) | 766 (76,6 %) |
| 1 | 192 (19,2 %) | 182 (18,2 %) |
| 2 | 51 (5,1 %) | 52 (5,2 %) |

Den maskinläsbara mätfilen innehåller också samtliga postnummerprefix per seed.

## Kantfall per körning

| Kategori | Typ | Antal | Andel | Ursprung |
| --- | --- | --- | --- | --- |
| `normal` | Normal | 900 | 90 % | Vanlig giltig registrering och beställning enligt US-3.1 och US-1.1. |
| `ett-namn` | Giltigt kantfall | 6 | 0,6 % | Godkänd registrering med ett ord. Etiketten ska kunna skrivas, men exakt format behöver klargöras. US-3.1, US-3.6. |
| `bindestreck` | Giltigt kantfall | 6 | 0,6 % | Förnamn och efternamn med bindestreck. Etikett enligt US-3.6. |
| `apostrof` | Giltigt kantfall | 6 | 0,6 % | Förnamn och efternamn med apostrof. Etikett enligt US-3.6. |
| `svenska-tecken` | Giltigt kantfall | 6 | 0,6 % | Å, Ä och Ö i namn och etikett enligt US-3.6. |
| `internationella-tecken` | Giltigt kantfall | 6 | 0,6 % | Initial utanför BMP och efternamn med internationella tecken. US-3.6. |
| `langt-namn` | Giltigt kantfall | 6 | 0,6 % | Namn på 249 tecken provar registrering och etikett utan att införa en påhittad längdgräns. US-3.1, US-3.6. |
| `flera-mellanslag` | Giltigt kantfall | 6 | 0,6 % | Flera blanksteg mellan namnleden. US-3.6. |
| `postnummer-min` | Giltigt kantfall | 6 | 0,6 % | 10000 är lägsta giltiga prefixgräns. US-3.3, R12. |
| `postnummer-max` | Giltigt kantfall | 6 | 0,6 % | 19999 är högsta giltiga prefixgräns. US-3.3, R12. |
| `postnummer-under` | Negativt kantfall | 6 | 0,6 % | 09999 har giltigt format men avvisas före köp. US-3.3, R12. |
| `postnummer-over` | Negativt kantfall | 6 | 0,6 % | 20000 har giltigt format men avvisas före köp. US-3.3, R12. |
| `fraktgrans` | Giltigt kantfall | 6 | 0,6 % | Två Snabbkassar blir 80 000 öre utan rabatt och med fri frakt. US-2.5, R5. |
| `forsta-kop` | Giltigt kantfall | 6 | 0,6 % | Välkomstkod på första betalda ordern. US-2.2–3, R10. |
| `aterkommande-kop` | Giltigt kantfall | 6 | 0,6 % | Samma kund får en andra betald order utan ny välkomstrabatt. US-1.1, US-2.3, R10. |
| `valkomstkod-ateranvand` | Negativt kantfall | 6 | 0,6 % | Välkomstkod efter ett betalt köp avvisas utan debitering. US-2.3, R10. |
| `rabatt-sista-dag` | Giltigt kantfall | 5 | 0,5 % | SOMMAR15 och HOST10 provas sista giltiga dagen. US-2.4, R11. |
| `rabatt-dagen-efter` | Negativt kantfall | 5 | 0,5 % | Samma koder provas dagen efter slutdatum. US-2.4, R11. |

Postnummer- och orderfallen utgår från US-3 och riskscenarierna i steg 1. Datum för rabattgränserna ligger mitt på sista giltiga dagen respektive dagen efter. Då behövs inget antagande om tidszonen vid midnatt. R13:s fråga om återanvändning av andra kampanjkoder ligger öppen. [User stories](../krav/user-stories.md) · [Riskmatris](teststrategi.md#riskmatris)

## Faktiska avvikelser i etikettfunktionen

Efter registrering skickade verifieraren varje godkänd kund till den befintliga etikettfunktionen. I varje huvudkörning blev 976 etiketter godkända och 12 avvikande. De avsedda avvisningarna vid registrering, rabatt och köp belastade inga felräknare. Fraktproven gav 5 900, 0 och 0 öre vid 79 999, 80 000 och 80 001 öre.

| Syntetiskt rad-ID | Seed | Kantfall | Krav och kod | Förväntat | Faktiskt | Konsekvens |
| --- | --- | --- | --- | --- | --- | --- |
| `syn-k-42-16` | 42 | `internationella-tecken` | US-3.6 · `src/kunder.ts:79` | Etikettens initial: U+1040F | Etikettens initial: U+D801 | Initialen kan visas som ett ersättningstecken när etiketten kodas. |
| `syn-k-42-179` | 42 | `ett-namn` | US-3.6 · `src/kunder.ts:79` | En registrerad kund kan få en etikett utan att funktionen avbryts. | TypeError | Etiketten kan inte tas fram för den registrerade kunden. |

Båda mönstren berörde sex kunder vardera, även med seed 43. För den internationella initialen tar `fornamn[0]` den första UTF-16-kodenheten. Den utgör bara en del av det Unicode-tecken som ska bli initial. För ett enordsnamn saknas värde i `efternamn` när funktionen anropar `toUpperCase()`. Avbrottet är reproducerat. Vilket etikettformat som ska användas för enordsnamn är en separat kravfråga. [Etikettkod](../src/kunder.ts#L76) · [US-3.6](../krav/user-stories.md#us-3-registrera-kund)

Reproducera i projektroten med ett nytt lokalt filnamn. Verifierarens `prov.etikett.avvikelser` anger de syntetiska rad-ID:n och felutfallen.

```text
node --import tsx verktyg/gen-testdata.ts --antal 1000 --seed 42 --kantfall 10 --ut testdata/etikett-repro-42.json
node --import tsx verktyg/verifiera-testdata.ts --in testdata/etikett-repro-42.json
```

## Skill och dataskydd

Färdigheten `$matkassen-testdata` använder samma två CLI-entrypoints. Den installerade Codex-klienten hittade färdigheten som aktiv på projektnivå. I en separat isolerad CLI-körning laddades instruktionen och kommandona gick igenom med aktiva projektregler. Ett oberoende prov med 37 kunder och seed 132 gav samma SHA-256 och samma fem giltiga kantfall. [Projektskill](../.agents/skills/matkassen-testdata/SKILL.md) · [Dataskyddsbedömning](dataskydd.md) · [Åtkomst- och skillbevis](matresultat/steg-3-bevis.md#codex-skill)
