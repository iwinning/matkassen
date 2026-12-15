# 15 december 2026 – steg 3

Studenten godkände filplanen, komplettering av läsregeln och push av en verifierad separat gren. Arbetet började på [94466cd](https://github.com/iwinning/matkassen/commit/94466cd0b45787ef577069c7e1dd973df3de462c) med 14 skyddade test- och hjälpfiler och godkänd steg 2-CI. Arbetsgren `feature/steg-3-syntetisk-testdata`.

De tre huvudkörningarna använde 1 000 kunder, seed 42, 42 och 43 samt 10 % kantfall. I alla tre var 77 kantfall giltiga och 23 avsiktligt negativa. Samma seed gav byteidentiska filer. Seed 42 gav 1 173 sparade beställningar och seed 43 gav 1 151. Varje körning gav också 11 avvisade orderförsök och 12 avvisade kundregistreringar. [Mätresultat](../docs/matresultat/steg-3.json)

Verifieraren reproducerade två etikettfel vid registrerade namn. Ett enordsnamn gav TypeError. Ett internationellt initialtecken utanför BMP blev en ensam UTF-16-kodenhet. Formatet för etikett med enordsnamn behöver ett verksamhetsbeslut. [Testdata och fel](../docs/steg-3-testdata.md#faktiska-avvikelser-i-etikettfunktionen)

Codex tog fram generator och verifierare, en projektskill och ett kompletterat lässkydd. Isolerad CLI verifierade att en syntetisk text under `prod-utdrag/` och en syntetisk `.env` nekades före läsning. Både en tillåten läsning och skillkommandona fungerade. Ett försök att skriva till den syntetiska testfilen nekades. Ett första CLI-prov hindrades av projektförtroende och Windows processpolicy. Provet genomfördes sedan i isolerad miljö med fungerande Windows-sandlåda och aktiv engångskonfiguration för samma projektregler. [Körbevis](../docs/matresultat/steg-3-bevis.md)

Lint, typkontroll, 45 Vitest-fall och tre E2E-fall passerade. De 14 test- och hjälpfilerna matchade sina ursprungliga råa kontrollsummor. Studentens återstående granskning gäller formatet för enordsnamn, den föreslagna lokala gallringsrutinen och aktivering i den ordinarie Codex-sessionen i VS Code. [Dataskydd](../docs/dataskydd.md)
