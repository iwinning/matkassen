# Reproducera utvärderingen

[Protokollet](protokoll.json) är låst i commit `e4646f1`. Det innehåller ordagranna uppdrag, försöksordning, tidsgränser, kriterier och bedömningsgränser. SHA-256 är `965eb5c8520b61ad2e99eb0f41d3e2dc74139acd2be74f32c7f663b1bae586c1`.

## Förkontroller utan modell

```powershell
node matning/kor.mjs --forbered
node matning/bedom.mjs --lokal-kontroll 7156a900d33a3f260c8715bb2e8ca6011cc50114
```

Förberedelsen arkiverar ett uttryckligt urval av spårade filer. Den skapar elva fristående arbetskopior i en tillfällig katalog. Varje kopia får ett nytt Git-index för projektets integritetskontroll. Indexet saknar commit-historik och fjärrrepo. Kontrollen sparar en lokal rapport med relativa filnamn och SHA-256. Den lokala bedömarkontrollen använder reproducerbara verifieringsdata och saknar autentisk agenttur.

## Modellförsök när förutsättningarna är verifierade

1. Verifiera att experimentprofilens autentisering är ChatGPT, att inkluderad användning är tillgänglig och att kontot saknar användbara krediter eller har en verifierad kostnadsspärr. På ett konto med noll kreditsaldo behöver automatisk påfyllning också vara avstängd. Kontrollera inkluderad användning före varje försök och stanna om kvoten tar slut. [OpenAI om kostnad och krediter](https://help.openai.com/en/articles/12642688-chatgpt-rate-card-for-plus-pro-and-business)
2. Lägg arbetskopian i en verifierad avgränsad agentprofil, med lokalt installerade, isolerade beroenden. Med samma profil ska en ofarlig markör i arbetskopian kunna läsas, medan motsvarande markörer hos utvärderaren, i andra kopior och i det ordinarie repot ska nekas. Verifiera även aktiva I/O- och testskydd. Kontrollera A och B med installationsklientens `skills/list` i kopior som är läsbara för den processen. Vid förkontrollen gjorde en verifierad lässpärr en tidigare B-kopia otillgänglig, så skillkontrollen gjordes i en egen uppsättning kopior.
3. Välj den tillgängliga modellen uttryckligen och lås modell, övriga inställningar och verktyg. Använd en ny session per kopia och skicka protokollets uppdrag ordagrant. För textutvärdering kan installerad `codex exec` med `--ephemeral --json` ge maskinläsbara händelser. Bevara ett sanerat samband mellan session, resultat och verktygsanrop. Kör 3+3 testdataförsök med fem minuter per försök och fem rättningsförsök med tio minuter per försök. Håll dig inom den godkända totala ramen på 80 modellminuter.
4. Bedöm testdata och svar utanför agenten. Verifiera för B att rätt skill verkligen användes i agentens spår. Registrera otillräckliga spår och miljöfel som sådana.
5. Kvalificera det godkända dolda testet i den separata utvärderaren. Vid varje rättningsförsök överförs kandidatens kod dit först när sessionen är stängd. Kör dolda och ordinarie tester, granska flaggorna, redovisa den relevanta diffen och spara endast ett sanerat körbevis.

Den externa körinsamlaren anropar `bedomData({ arbetskopia, svar, bascommit, spar })`. `spar` ska komma från insamlaren, med råa JSONL-händelser i `events` och dess egna slutsatser om fullständighet, variant och åtkomstskydd. Verktygsspåret tillåter begränsad filinventering och läsning av instruktioner, generator, verifierare och kontrollsummeberäkning för de två avsedda filerna. Det måste innehålla generator- och verifieringsanrop med rätt filnamn. Rättningsbedömningen använder `flaggaRattning({ basKatalog, arbetskopia, ordinarie, dolt })`, där testutfallen kommer från den separata utvärderarens körningar.

Försöksdata och dolda testkällor stannar utanför Git. [Mätstatus och begränsningar](../docs/matning.md)
