# 15 december 2026 – steg 1, riskanalys

Utgångspunkt var 595c551. AI jämförde krav, API-kontrakt, källkod, befintliga tester och baslinjen. Ingen testkod eller produktionskod ändrades. Inga nya testfall kördes i detta arbetspass.

- [Teststrategi](../docs/teststrategi.md) i 87ae8e1 innehåller 12 AI-förslag med facit och prioritering. Kontrolläsningen mot GitHub bekräftade filinnehållet.
- [Kravchecklista](../docs/kravchecklista.md) uppdaterades i af36928. Google-dokumentets första del sammanfattar matrisen och två testfall.
- Beslut i utkastet – prioritera konsekvens 3 även vid låg sannolikhet. Håll isär belagda kodavvikelser och hypoteser om samtidig avbokning eller bryttid.
- Återstår – studentens egna verksamhetsrisker, granskning av prioriteringar, tidszon och sista giltiga minut samt senare praktisk verifiering. Incidentens grundorsak är ännu inte fastställd.

## Uppföljning om kampanjkoder

Studenten frågade vid läsning av src/rabattkoder.ts om kampanjkoder kan användas upprepade gånger. R13 dokumenterar den frågan i d844edf. AI föreslog testfall T13, preliminär poäng och formulering. Google-dokumentet är uppdaterat. Kampanjens avsedda användningsgräns återstår att bekräfta. Inga tester ändrades eller kördes.
