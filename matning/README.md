# Reproducera utvärderingen

[Protokollet](protokoll.json) är låst i commit `e4646f1`. Det innehåller ordagranna uppdrag, försöksordning, tidsgränser, kriterier och bedömningsgränser. SHA-256 är `965eb5c8520b61ad2e99eb0f41d3e2dc74139acd2be74f32c7f663b1bae586c1`.

## Förkontroller utan modell

```powershell
node matning/kor.mjs --forbered
node matning/bedom.mjs --lokal-kontroll 7156a900d33a3f260c8715bb2e8ca6011cc50114
```

Förberedelsen arkiverar ett uttryckligt urval av spårade filer. Den skapar elva fristående arbetskopior i en tillfällig katalog. Varje kopia får ett nytt Git-index för projektets integritetskontroll. Indexet saknar commit-historik och fjärrrepo. Kontrollen sparar en lokal rapport med relativa filnamn och SHA-256. Den lokala bedömarkontrollen använder reproducerbara verifieringsdata och saknar autentisk agenttur.

## Serie och kontrollpunkter

```powershell
node matning/kor.mjs --planera-serie
node matning/kor.mjs --kor-serie
```

Planläget visar ordningen A1, B1, B2, A2, A3, B3, R1–R5 och 80 minuters total tidsram. Körläget ger i den här installationen exitkod 2 före första modellanropet. CLI:n kan läsa inkluderad kvot och kreditsaldo. Den saknar ett verifierbart läge som samtidigt förhindrar kredituttag och automatisk påfyllning. Kvot och saldo är ögonblicksbilder. [OpenAI om krediter och påfyllning](https://help.openai.com/en/articles/12642688-chatgpt-rate-card-plus-and-pro-plans)

[Serieköraren](serie.mjs) har ett värdgränssnitt för den kontrollerade Windows-miljön. Värden behöver leverera en auktoritativ kostnadskontroll för ChatGPT-kontot inför varje start, aktuella bevis från rundans avgränsade profil, modell och fasta inställningar samt för R en separat utvärderarmiljö och det ursprungliga dolda provet. Den lokala CLI-ingången har ingen verifierad kostnadsadapter. Saknad kvalificerad testkälla stoppar första R-försöket. [Körbevis](../docs/matresultat/steg-6-bevis.md#automatisering-utan-modellturer)

När värdens villkor är uppfyllda startar köraren en efemär Codex-session per kandidat och skickar uppdraget ordagrant på stdin. En journal utanför kandidatytan låser ordning, protokoll, CLI och modellinställningar. Den markerar start före modellanrop och sparar ett sanerat slutkvitto efter bedömning. En avslutad rad återanvänds vid omstart. En startmarkering utan slutkvitto stoppar serien för granskning av den påbörjade körningen. Kontrollera att den tidigare processen har stängts innan ett kvarlämnat exekveringslås hanteras. [Journal och beräkning av mätvärden](serie-journal.mjs)

Arbetskopiorna förbereds utan beroendekopior. Den verifierade värden kan dela ett separat, skrivskyddat beroendeträd mellan kopiorna. Utvärderarkatalog, originalrepo, tidigare kopior och journal ska vara spärrade för kandidaten. Den befintliga testdata-bedömaren granskar råhändelser kortvarigt i minnet. Faktisk läsning av skillen i B och verifieringskommandonas SHA-256 måste kunna beläggas. Rättningsbedömaren granskar ändringarna före körning och överför enbart målfilen till ett nytt historiskt arkiv i den separata utvärderaren. Det dolda provet körs där efter avslutad kandidatsession. [Testdatabedömare](bedom.mjs) · [Rättningsbedömare](serie-rattning.mjs)

Försöksdata, råa spår och dolda testkällor ligger utanför Git. Publicerade mått räknas på autentiska, bedömbara försök per grupp. [Mätstatus](../docs/matning.md)
