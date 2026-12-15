# Dataskydd för Matkassens testdata

## Uppgifter som hanteras

Kundregistret hanterar kundnummer, namn, e-postadress, postnummer och frivilliga allergiuppgifter. Beställningar knyter kundnumret till ordernummer, innehåll, leveransvecka, tidpunkt, rabatt, belopp, status och betalningsreferens. Aviseringar använder kundnummer. API-loggar innehåller bland annat sökväg och korrelations-id, som kan bli personuppgifter om de går att koppla till en kund. En etikett visar förnamnets första bokstav, efternamn och postnummer och kan därmed också gå att koppla till en kund. [Kundregister och etikett](../src/kunder.ts) · [Beställningar](../src/bestallningar.ts) · [API-loggning](../src/app.ts#L118) · [IMY om personuppgifter](https://www.imy.se/verksamhet/dataskydd/det-har-galler-enligt-gdpr/introduktion-till-gdpr/personuppgifter/)

En allergi hos en identifierbar person är en hälsouppgift och omfattas av det särskilda skyddet för känsliga personuppgifter. Matkassens krav begränsar användningen till att packa rätt kasse. Kund-API:t returnerar i dag kundobjektet inklusive allergifältet, vilket är relevant när åtkomst till API-svar och testbevis avgränsas. Kontaktuppgifter och orderhistorik behöver också skyddas när de kan knytas till en person. [Krav US-3.5](../krav/user-stories.md#us-3-registrera-kund) · [Kund-API](../src/app.ts#L65) · [Dataskyddsförordningen, artiklarna 4 och 9](https://eur-lex.europa.eu/legal-content/SV/TXT/?uri=CELEX%3A32016R0679) · [IMY om känsliga personuppgifter](https://www.imy.se/verksamhet/dataskydd/det-har-galler-enligt-gdpr/introduktion-till-gdpr/personuppgifter/kansliga-personuppgifter/)

## Val av data

| Alternativ | Bedömning för kursprojektet |
| --- | --- |
| Syntetisk data | Generatorn skapar fiktiva kunder och ordrar från kod, seed och inställningar. Reserverade testdomäner och påhittade allergiuppgifter räcker för att prova format, affärsregler och relationer. Seeden gör körningarna reproducerbara. |
| Anonymiserad data | Verkliga uppgifter bearbetas så att personer inte längre rimligen kan identifieras, även med kompletterande information. Det skulle kräva att källuppgifterna hanteras och att anonymiseringen bedöms. För det här teständamålet räcker helt fiktiva rader. |
| Pseudonymiserad data | Identifierare ersätts exempelvis med koder och kopplingsuppgifterna hålls separat. Uppgifterna är fortfarande personuppgifter. Produktionskopior och externa kundregister valdes bort eftersom själva testet kan genomföras utan tillgång till verkliga kunduppgifter. |

Syntetisk data som bygger på verkliga personuppgifter kräver en egen bedömning av både framställning och resultat. Matkassens testfall hämtar sina fördelningar från regler och syntetiska antaganden. [Dataskyddsförordningen, skäl 26 och artikel 4](https://eur-lex.europa.eu/legal-content/SV/TXT/?uri=CELEX%3A32016R0679) · [IMY om anonymisering, pseudonymisering och syntetiska data](https://www.imy.se/verksamhet/dataskydd/innovationsportalen/vi-guidar-dig/vi-hanterar-bara-anonymiserade-personuppgifter-da-kan-vi-val-bortse-fran-gdpr/)

## Åtkomst, förvaring och radering

- **Åtkomst.** Studenten hanterar datamängden lokalt. Node.js, `tsx`, generatorn och det lokala verifieringsverktyget behandlar raderna. Codex får köra den projektspecifika skillen och ta del av sanerad summering och syntetiska rad-ID:n. Granskare och GitHub får de versionerade sanerade bevisen, inklusive seed, antal, andelar och kontrollsummor.
- **Föreslagen lagringstid.** Spara körfiler lokalt under verifieringen och radera dem direkt efteråt, eller senast 30 dagar efter körningen om de behövs inför granskning. Studenten ansvarar för den manuella gallringen. Generatorn och körparametrarna räcker för att återskapa filerna. Sanerade bevis får ligga kvar i projekthistoriken som kursunderlag.
- **Borttagning.** Radera den aktuella körningens genererade JSON-filer och tillfälliga kopior från den lokala utdatakatalogen. Kontrollera efteråt att filerna är borta och att endast sanerade resultat ingår i Git. Rutinen för de lokala testfilerna är manuell.
- **Skydd mot produktionsdata.** Generatorn skapar testfall från lokala parametrar. Verifieraren kontrollerar syntetisk struktur och reserverade domäner innan raderna används. `.gitignore` utesluter `prod-utdrag/`, `.env` och genererade `testdata/*.json` från normal versionshantering. Codex läsregel och det isolerade provets verifierade omfattning redovisas separat. [Git-undantag](../.gitignore) · [Kör- och åtkomstbevis](matresultat/steg-3-bevis.md)

Den föreslagna rutinen använder uppgiftsminimering, lagringsminimering och begränsad åtkomst som vägledning för testmiljön. [IMY om grundläggande principer enligt GDPR](https://www.imy.se/verksamhet/dataskydd/det-har-galler-enligt-gdpr/grundlaggande-principer/)
