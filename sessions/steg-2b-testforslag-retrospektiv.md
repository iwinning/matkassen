# Steg 2B – testdesign och studentens verifiering

Sammanställd i efterhand från förslagen i chatten, versionshistoriken och studentens redovisning inför steg 2C–2D. Det exakta datumet och klockslaget för skrivpasset framgår inte av underlaget.

Codex tog fram kodförslag för 25 enhetstester, 20 integrationstester och 3 E2E-tester. Förslagen kopplade test-ID:n till krav och risker och angav oberoende facit samt exempel på tillfälliga kodfel som senare kan verifiera att testerna fallerar. Förslagen presenterades först i chatten utan att kod eller tester ändrades eller kördes. Patchen är versionshanterad i commit `e4629a6`. [Patch på GitHub](https://github.com/iwinning/matkassen/blob/e4629a6d7985ab75fa5fe5e021c70601e7eadd05/Matkassen-2B.patch)

Studenten applicerade själv `Matkassen-2B.patch` med `git apply` och körde `npm test` och `npm run test:e2e`. Studenten rapporterade 48 ordinarie tester, varav 41 godkända och 7 underkända.

| Nivå | Godkända | Underkända | Studentens redovisade röda test-ID:n |
| --- | ---: | ---: | --- |
| Enhet | 21 | 4 | U09, U10, U11, U21 |
| Integration | 18 | 2 | I03, I06 |
| E2E | 2 | 1 | E01 |

Båda rapporterade E2E-körningarna, 14,0 respektive 12,3 sekunder, gav samma momsavvikelse. E01 förväntade 65,14 kr och visade 72,96 kr. Mätningarna ovan är studentens redovisning. Codex egna före- och efterkörningar hör till nästa arbetspass. [Körbevis för steg 2](../docs/matresultat/steg-2-bevis.md)

R13 om upprepad kampanjrabatt lämnades som öppen verksamhetsfråga. Testdesignen införde ingen ny regel om antalet kampanjköp.
