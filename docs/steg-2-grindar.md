# Steg 2 – kvalitetsgrindar och testskydd

## Codex på Windows

Installerat vid kontrollen var VS Code 1.150.0, OpenAI-tillägget 26.1111.21308 och dess bundlade Codex CLI 0.169.0-alpha.11.1. CLI visade att hooks var stabila och aktiva som funktion. Projektets händelser kördes i ett isolerat prov med den installerade bundlade CLI:n. Användarens ordinarie VS Code-session provades inte, så dess tillämpning har blockerad verifieringsstatus. [OpenAI om hooks och förtroende](https://learn.chatgpt.com/docs/hooks) · [OpenAI om IDE-inställningar](https://learn.chatgpt.com/docs/ide/settings)

| Kontroll | Händelse och kommando | Omfattning och effekt | Verifiering | Begränsning |
| --- | --- | --- | --- | --- |
| Förhindra agentändring | PreToolUse i .codex/hooks.json kör node verktyg/codex-kvalitetskontroll.mjs. | Nekar redigering via apply_patch av tests/ och grindarnas egna filer. Terminalen begränsas till enskilda godkända läs- och testkommandon. | Den bundlade CLI:n nekade både en PowerShell-skrivning och en apply_patch-redigering av en syntetisk testfil. Kontrollsumman var densamma. | Gäller stödda verktygsanrop och förutsätter godkänd projekt-hook. Inget generellt filsystemskydd. |
| Test vid kodändring | PostToolUse efter godkänd patch kör integritetskontroll och npm test. | Gäller src/ och public/. Kontrollen kör enhets- och integrationstester. Rött ger återkoppling till agenten. | I bundlad CLI accepterades en syntetisk src-patch. PostToolUse och Stop gav två körmarkörer tillsammans. | Reagerar efter en stödd patch. E2E körs i PR. |
| Test när agenten avslutar | Stop kör samma integritetskontroll och npm test. | Röd signal kan fortsätta turen en gång. Vid upprepat fel visas den röda statusen utan att skapa en slinga. | Bundlad CLI körde det syntetiska kommandot vid avslut. Separat händelseprov med npm exit 7 gav blockering och därefter fortsatt synlig röd signal. | Prov med engångsförtroende. Ordinarie VS Code-sessions förtroende och aktivering är ännu obevisade. |
| Git-skydd vid commit | pre-commit kör node verktyg/verifiera-testintegritet.mjs --index. | Går igenom både arbetskopia och Git-index mot låst lista över 14 testfiler. Lokal core.hooksPath är .githooks. | Skarp kontroll i repot exit 0. Isolerad Git-körning gav exit 1 när en teständring endast var staged och exit 0 med rätt index. | Upptäcker efter ändring och före commit. Git-hooks kan kringgås lokalt och behöver aktiveras per klon. |
| CI-grind | Push och PR kör snabba jobbet. PR kör integration och E2E via needs. | Nytt integritetssteg kör innan installation och tester. Snabba jobbet kör npm ci, ESLint, TypeScript och enhet. | På röda 49620074758 misslyckades enhet och följande jobb hoppades över. På gröna 49621143553 passerade integritet och alla tre jobb. | En separat, faktiskt verkställd merge-spärr är obevisad. |

Projektkrokarna och manifestet finns i [010aacb](https://github.com/iwinning/matkassen/commit/010aacbc49ad4e94f5d1be962b139fea26b6ab6b). Git-integritetsverktyget jämför SHA-256 över LF-normaliserat innehåll och identifierar tillägg, borttagning och ändring. Mätfilen bevarar dessutom SHA-256 för råa filbytes före och efter arbetspasset. Start- och slutvärden för 14 test- och hjälpfiler var identiska byte för byte. Testträdet har ingen diff efter studentens commit. [Codex-konfiguration](../.codex/hooks.json) · [Hookkod](../verktyg/codex-kvalitetskontroll.mjs) · [Git-hook](../.githooks/pre-commit) · [Manifest](../verktyg/testintegritet.json)

## Praktiskt verifieringsomfång

Det verkliga CLI-provet använde ett tillfälligt Git-repo, en syntetisk testfil, en syntetisk kodfil och förprogrammerade modellsvar på loopback. Engångsförtroende användes för hooken. Den faktiska PreToolUse-händelsen nekade teständringen, den tillåtna källkodspatchen fick effekt och PostToolUse och Stop skapade varsin npm-testmarkör. Dessutom gav de direkta händelseproven sex nekade och tre tillåtna kontroller. Projektets riktiga testfiler användes bara för integritetsjämförelse. [Sanerade grindbevis](matresultat/steg-2-bevis.md#grindar-och-integritet)

PreToolUse tillåter ett snävt urval terminalkommandon för att kunna neka okända skrivvägar. Det verifierade skyddet avser agentens stödda patch- och terminalanrop. Personliga IDE-inställningar och andra verktyg kan ha annan verktygstäckning. Git och CI är kompletterande upptäckt. De fungerar även när användaren själv ändrar med ett verktyg som inte går genom Codex-hooken, förutsatt att respektive grind körs.

## GitHub Actions och merge

| PR-körning | Commit | Snabba | Integration | E2E |
| --- | --- | --- | --- | --- |
| [49620074758](https://github.com/iwinning/matkassen/actions/runs/49620074758) | [26e00ad](https://github.com/iwinning/matkassen/commit/26e00adefef9afc59e236e7544668b29bb9f14cf) | Enhet FAIL efter grön lint och typkontroll | Överhoppat | Överhoppat |
| [49621003813](https://github.com/iwinning/matkassen/actions/runs/49621003813) | [64b4e01](https://github.com/iwinning/matkassen/commit/64b4e010b0d31736457ed19f53b3e43d5c4d79d2) | PASS | PASS | PASS |
| [49621143553](https://github.com/iwinning/matkassen/actions/runs/49621143553) | [010aacb](https://github.com/iwinning/matkassen/commit/010aacbc49ad4e94f5d1be962b139fea26b6ab6b) | PASS inklusive integritetskontrollen | PASS | PASS |

GitHub rapporterade `protected: false` för `main`. Ingen merge-spärr konstaterades. GitHubs gröna eller röda arbetsflödesresultat och workflowkedjans stopp är observerade, medan faktisk merge-blockering är **BLOCKERAD att verifiera**. Ingen merge utfördes. [PR #1](https://github.com/iwinning/matkassen/pull/1) · [GitHub om beroenden mellan jobb](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#jobsjob_idneeds) · [GitHub om obligatoriska statuskontroller](https://docs.github.com/en/pull-requests/reference/status-checks)

**Samlad bedömning för grindar: PARTIAL PASS.** Agentbeteendet är verifierat i den installerade bundlade Codex-runtime som isolerat prov. Den ordinarie VS Code-sessionens aktivering och ett faktiskt stopp av merge återstår som separata bevis.
