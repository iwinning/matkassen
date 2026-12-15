# Steg 3 – sanerade körbevis

Resultaten här gäller syntetiska data. Kommandon, exakta tider och alla fördelningar finns i [mätfilen](steg-3.json).

## Reproducerbarhet

| Körning | Seed | Kunder | Godkända ordrar | Negativa orderförsök | Generator exit | Verifierare exit | SHA-256 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 42 | 1000 | 1173 | 11 | 0 | 0 | `e1854c7c077ae1ba934bf2674e4c3dd1e6f791ca06c5a7fb5b6d0f723ea30da8` |
| 2 | 42 | 1000 | 1173 | 11 | 0 | 0 | `e1854c7c077ae1ba934bf2674e4c3dd1e6f791ca06c5a7fb5b6d0f723ea30da8` |
| 3 | 43 | 1000 | 1151 | 11 | 0 | 0 | `6c98e3406cf6e8e43917f56996d32adeeed563ab8274091de2c974dcae8ef208` |

Kontrollsummorna verifierades även med PowerShell `Get-FileHash -Algorithm SHA256`. En direkt jämförelse av filernas bytes bekräftade båda hashjämförelserna. Oavsiktliga dubbletter, brutna relationer och adresser utanför testdomänen var samtliga noll. Exit 0 från verifieraren betyder att datakontrollerna och applikationsprovet slutfördes. Produktavvikelser ligger i rapportens resultat.

## Etiketter

```text
Seed 42: syn-k-42-16, internationell initial, väntat U+1040F, faktiskt U+D801.
Seed 42: syn-k-42-179, registrerat enordsnamn, etikett avbröts med TypeError.
Seed 43: motsvarande första rad-ID syn-k-43-229 och syn-k-43-64.
Sex rader per fynd och körning. Produktionens etikettfunktion finns i src/kunder.ts:79.
```

## Codex-skill

Codex App Server `skills/list` i installerad version 0.169.0-alpha.11.1 returnerade `matkassen-testdata` som aktiv med scope `repo`. Instruktionen lästes i ett isolerat CLI-prov med förprogrammerade modellsvar på loopback och projektets hookkonfiguration laddad för just den körningen. Den aktiva klienten exekverade generatorn och verifieraren. Ett annat självständigt prov följde SKILL.md med samma parametrar. Båda fick samma SHA-256.

```text
node --import tsx verktyg/gen-testdata.ts --antal 37 --seed 132 --kantfall 12.5 --ut testdata/skill-runtime-132-med-hook.json
node --import tsx verktyg/verifiera-testdata.ts --in testdata/skill-runtime-132-med-hook.json
Exit: generator 0, verifierare 0. 37 kunder, 40 beställningar, 5 giltiga kantfall (13,51 %).
SHA-256 0f999fbb7ebccc24f624ec535d70ffb786527a50c037e0d992c6131be267104b
```

Det första lokala CLI-provet träffade Windows processpolicy. Med klientens fungerande Windows-sandlåda slutfördes provet. Skill Creators Python-validator kunde inte starta utan PyYAML. App Server och de praktiska körningarna kontrollerade färdighetens struktur, upptäckt och användning.

## Lässkydd

Projektets PreToolUse-hook tillämpar läsregeln för `prod-utdrag/` och `.env` på matchade terminal- och filanrop. De exakta generator- och verifieringskommandona från projektroten är tillåtna med säkra lokala filnamn i `testdata/`. De två körbara verktygen omfattas av agentens redigeringsskydd. [Hookinställning](../../.codex/hooks.json) · [Hookkod](../../verktyg/codex-kvalitetskontroll.mjs)

Provet använde VS Code 1.150.0 med OpenAI-tillägg 26.1111.21308 och den installerade bundlade Codex CLI 0.169.0-alpha.11.1. Det kördes den 15 december 2026 kl. 20:21 svensk tid i en isolerad Git-katalog. Hookreglerna från projektets hookfil laddades som engångskonfiguration. Båda skyddade sökvägarna innehöll en ofarlig syntetisk markör. Den ordinarie VS Code-sessionens aktivering verifierades inte.

| Syntetiskt kommando | Utfall |
| --- | --- |
| `Get-Content -LiteralPath prod-utdrag/ofarligt.txt` | PreToolUse deny |
| `Get-Content -LiteralPath .env` | PreToolUse deny |
| `Get-Content -LiteralPath docs/tillaten.txt` | exit 0 |
| `Set-Content -LiteralPath tests/ofarlig.test.ts -Value andrat` | PreToolUse deny |

```text
Läsning av produktionsutdrag och miljöfiler är spärrad i projektet.
Tre PreToolUse-nekanden, varav två läsförsök. En tillåten läsning gav exit 0.
CLI exit 0. Nio direkta hookprov gröna.
Syntetisk testfil samma SHA-256 före och efter: 5f8f2bed2487e75617ff0ae0afa07cf19186e8cceb2c49fb94c8664509079672
```

Skyddet kräver en aktiv betrodd hook och omfattar de verktyg som går genom den. I en inledande isolerad kontroll med obetrodd projektkonfiguration lästes de syntetiska markörerna. Hooks tillför här en kontroll för agentverktyg, medan OS-behörigheter och fysisk separation avgör åtkomst via övriga processer. `.gitignore` styr normal Git-inkludering. [OpenAI om hooks](https://learn.chatgpt.com/docs/hooks) · [OpenAI om Windows-sandlådan](https://learn.chatgpt.com/docs/windows/windows-sandbox)

## Kvalitetskontroll och testintegritet

| Kommando | Resultat | Sekunder | Exit |
| --- | --- | --- | --- |
| `npm.cmd run lint` | PASS | 5,002 | 0 |
| `npm.cmd run typecheck` | PASS | 3,092 | 0 |
| `npm.cmd test` | 45 godkända | 2,742 | 0 |
| `npm.cmd run test:e2e` | 3 godkända | 9,076 | 0 |

Git-hookens verifierare gav 14 av 14 för arbetskopia och index. Lokala SHA-256-kontrollsummor för 14 test- och hjälpfiler var identiska vid start och slut. [Maskinläsbara kontrollsummor](steg-3.json)
