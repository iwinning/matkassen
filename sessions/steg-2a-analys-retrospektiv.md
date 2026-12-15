# Steg 2A – skrivskyddad testanalys

Sammanställd i efterhand från analysen i chatten och versionshistoriken. Analysens exakta datum och tid framgår inte av underlaget.

Arbetskopian var ren på `595c551` och låg sex commits bakom den dåvarande `origin/main` på `6392c2c`. Kod, tester, krav, OpenAPI och testkonfiguration var identiska mellan revisionerna. Codex läste teststrategin från den redan sparade Git-referensen. [Baslinje](../docs/baslinje.md) · [Teststrategi i 6392c2c](https://github.com/iwinning/matkassen/blob/6392c2c2615ff0accc4da2507b68b3b54f4a6850/docs/teststrategi.md)

- Codex inventerade 34 befintliga testfall i 12 filer. Den ordinarie sviten hade 11 enhets-, 4 integrations- och 14 E2E-tester. Fem separat konfigurerade instabilitetsprov ingick i inventeringen.
- Analysen kopplade de 21 acceptanskriterierna och 13 riskerna till kontroller och luckor. Riskernas ursprung följde strategin, där R13 är studentens egen verksamhetsfråga.
- Kodläsningen visade att debiteringstestet testade sin egen mock, att antalsprovet kunde passera utan assertion och att momsprovet återanvände produktionsformeln. Fraktgränsen och dubblettens HTTP-status avvek från krav respektive kontrakt. Samtidig dubbel återbetalning var vid denna tidpunkt en hypotes.
- Codex föreslog tre webbläsarflöden, köp med kvitto, köp med rabatt och avbokning, och föreslog att regel- och kontraktstestning flyttas till lägre nivåer. [Testnivåer i steg 2](../docs/steg-2-testnivaer.md)

Inga tester kördes. Git-status var ren före och efter granskningen och de 12 testfilernas kontrollsummor matchade baslinjen. Inga projektfiler ändrades under passet.
