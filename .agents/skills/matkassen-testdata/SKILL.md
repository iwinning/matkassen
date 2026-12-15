---
name: matkassen-testdata
description: Generera och verifiera reproducerbar syntetisk testdata för Matkassen med antal kunder, seed och andel kantfall. Använd för att granska kund- och orderrelationer, datakvalitet och avvikelser i Matkassens kravfall.
---

# Syntetisk testdata för Matkassen

Använd projektroten som arbetskatalog. Utgå från användarens antal kunder, seed och andel kantfall. Standardvärdena är 1 000, 42 och 10 procent. Ange andelen som procenttal i `--kantfall`. Använd ett nytt filnamn i den Git-ignorerade katalogen `testdata/` för varje körning.

```powershell
node --import tsx verktyg/gen-testdata.ts --antal 1000 --seed 42 --kantfall 10 --ut testdata/matkassen-42-a.json
node --import tsx verktyg/verifiera-testdata.ts --in testdata/matkassen-42-a.json
```

Rapportera antal kunder och ordrar, seed, SHA-256, antal och andel per kategori samt verifierade relationer och datakvalitet. Räkna giltiga kantfall och avsiktligt negativa fall separat. Ange om datakvalitetskontrollen blev underkänd även om generatorn slutförde körningen.

Använd samma antal, andel och seed med ett annat filnamn när användaren vill verifiera reproducerbarhet. Jämför SHA-256 från verifieringskörningarna. Vid ändrat seed ska filerna jämföras på samma sätt.

Använd bara syntetiska källor. I rapporter eller Git ingår sammanställningar och syntetiska rad-ID:n. Låt råfiler ligga under `testdata/` och öppna aldrig `.env` eller `prod-utdrag/`. Beskriv observerade avvikelser utifrån testdata, funktion och krav. Markera öppna kravfrågor separat. Ändringar av produktionskod, tester eller grindar hör till en separat uppgift.
