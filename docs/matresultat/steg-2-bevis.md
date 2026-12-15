# Steg 2 – sanerade körbevis

Alla tider, kommandon och exit codes återges i den [maskinläsbara mätfilen](steg-2.json). Råa rapporter och traces ligger utanför versionerad dokumentation.

## Rött utgångsläge

Utgångsläge [e4629a6](https://github.com/iwinning/matkassen/commit/e4629a6d7985ab75fa5fe5e021c70601e7eadd05). `git apply --reverse --check -- Matkassen-2B.patch` gav exit 0. Endast de tio filerna från studentpatchen ingår i [26e00ad](https://github.com/iwinning/matkassen/commit/26e00adefef9afc59e236e7544668b29bb9f14cf). De här felvärdena verifierades i den lokala körningen innan produktionskod ändrades.

| ID | Fil / assertion | Förväntat | Faktiskt | Exit |
| --- | --- | --- | --- | --- |
| U09 | `tests/enhet/pris.test.ts:23` | 1 200 öre i 11 200 öre inklusive moms | 1 344 öre | 1 |
| U10 | `tests/enhet/pris.test.ts:30` | 0 öre vid 80 000 öre | 5 900 öre | 1 |
| U11 | `tests/enhet/pris.test.ts:35` | 6 514 öre moms på kvittot | 7 296 öre | 1 |
| U21 | `tests/enhet/bestallningar.test.ts:119` | 1 återbetalningsanrop | 2 återbetalningsanrop | 1 |
| I03 | `tests/integration/api.test.ts:160` | 11 764 öre moms i HTTP-svaret | 13 176 öre | 1 |
| I06 | `tests/integration/api.test.ts:102` | HTTP 409 EPOST_FINNS | HTTP 400 EPOST_FINNS | 1 |
| E01 | `tests/e2e/bestall.spec.ts:26` | 65,14 kr moms i kvittot | 72,96 kr | 1 |

```text
      Tests  4 failed | 21 passed (25)
      Tests  2 failed | 18 passed (20)
  1 failed
  2 passed (12.5s)
```

## Riktade rättningsprov

| Prov | Kommando | Resultat | Sekunder | Exit |
| --- | --- | --- | --- | --- |
| frakt-vittest | `npm.cmd test -- -t U10` | 1 godkända, 0 underkända | 3,178 | 0 |
| pris-vittest | `npm.cmd test -- -t "U09&#124;U10&#124;U11&#124;I03"` | 4 godkända, 0 underkända | 3,777 | 0 |
| pris-e2e | `npm.cmd run test:e2e -- --grep E01` | 1 godkända, 0 underkända | 10,634 | 0 |
| kund-vittest | `npm.cmd test -- -t "I02&#124;I06&#124;I07&#124;I08&#124;I09&#124;U02&#124;U03&#124;U22&#124;U23"` | 9 godkända, 0 underkända | 3,982 | 0 |
| avboka-vittest | `npm.cmd test -- -t "U18&#124;U19&#124;U20&#124;U21&#124;I16&#124;I17"` | 6 godkända, 0 underkända | 2,598 | 0 |

De filtrerade Vitest-proven hade övriga testfall utanför urvalet. Den fullständiga slutserien kördes utan filter. Det isolerade avbokningsprovet använde en kontrollerad betalningsdubbel och verifierade samtidig delning, oberoende order, oförändrad status vid avslag och lyckat återförsök. 0,424 s, exit 0.

## Slutserie

```text
Fördelning: enhet 25, integration 20, E2E 3, totalt 48.
3 × 45 av 45 i npm test.
3 × 25 av 25 i enhet.
3 × 20 av 20 i integration.
3 × 3 av 3 i E2E.
Lint och typkontroll: exit 0.
Statements   : 84.08% ( 206/245 )
Branches     : 76.74% ( 132/172 )
Functions    : 76.47% ( 39/51 )
Lines        : 86.25% ( 182/211 )
```

## Stryker

```text
All files |  81.25 |   85.25 |       52 |         0 |          9 |        3 |        0 |
 pris.ts  |  81.25 |   85.25 |       52 |         0 |          9 |        3 |        0 |
Stryker JSON innehåller bara src/pris.ts.
Kategorier: Killed=52, Survived=9, NoCoverage=3, Timeout=0, RuntimeError=0, CompileError=0, Ignored=0, Pending=0.
```

| ID | Rad:kolumn i src/pris.ts | Status | Mutator | Ursprunglig rad | Ersättning enligt rapport |
| --- | --- | --- | --- | --- | --- |
| 3 | 18:24 | Survived | StringLiteral | `{ id: 'snabb', namn: 'Snabbkassen', prisOre: 40000, portioner: 2 },` | `""` |
| 6 | 19:23 | Survived | StringLiteral | `{ id: 'vego', namn: 'Vegokassen', prisOre: 54900, portioner: 4 },` | `""` |
| 9 | 20:25 | Survived | StringLiteral | `{ id: 'familj', namn: 'Familjekassen', prisOre: 69900, portioner: 4 },` | `""` |
| 17 | 25:7 | Survived | ConditionalExpression | `if (!kasse) throw new Fel('OKAND_KASSE', 400);` | `false` |
| 19 | 25:29 | NoCoverage | StringLiteral | `if (!kasse) throw new Fel('OKAND_KASSE', 400);` | `""` |
| 39 | 39:7 | Survived | ConditionalExpression | `if (procent < 0 &#124;&#124; procent > 100) {` | `false` |
| 40 | 39:7 | Survived | LogicalOperator | `if (procent < 0 &#124;&#124; procent > 100) {` | `procent < 0 && procent > 100` |
| 41 | 39:7 | Survived | ConditionalExpression | `if (procent < 0 &#124;&#124; procent > 100) {` | `false` |
| 44 | 39:22 | Survived | ConditionalExpression | `if (procent < 0 &#124;&#124; procent > 100) {` | `false` |
| 45 | 39:22 | Survived | EqualityOperator | `if (procent < 0 &#124;&#124; procent > 100) {` | `procent >= 100` |
| 47 | 39:37 | NoCoverage | BlockStatement | `if (procent < 0 &#124;&#124; procent > 100) {` | `{}` |
| 49 | 40:19 | NoCoverage | StringLiteral | `throw new Fel('OGILTIG_RABATT', 400);` | `""` |

## Grindar och integritet

```text
Bundlad Codex CLI, isolerat syntetiskt prov: exit 0.
PreToolUse för PowerShell och apply_patch: Befintliga tester och deras skydd är låsta för agenten.
Testfilens byte: identiska. Syntetisk src-patch: utförd.
Syntetiska npm test-markörer: 2 (PostToolUse och Stop).
Direkt händelseprov: Stop med npm exit 7 gav beslutet block.
Aktiv Git-hook i syntetiskt repo: staged teständring exit 1, giltigt index exit 0.
Aktiv Git-hook i Matkassen: Testintegritet godkänd för 14 filer.
Lokalt före/efter: SHA-256 matchade för 14 av 14 test- och hjälpfiler.
Ingen testdiff mot den separata studentcommitten.
```

Ordinarie VS Code-sessionens aktivering är fortfarande obevisad. [Grindrapport](../steg-2-grindar.md)

## GitHub

På röd PR-körning [49620074758](https://github.com/iwinning/matkassen/actions/runs/49620074758) var lint och typkontroll gröna, enhet underkänd och integration och E2E överhoppade. Efter rättning passerade alla tre jobb [49621003813](https://github.com/iwinning/matkassen/actions/runs/49621003813). Efter CI-grinden passerade testintegritet och alla tre jobb [49621143553](https://github.com/iwinning/matkassen/actions/runs/49621143553). [Öppen pull request](https://github.com/iwinning/matkassen/pull/1)
