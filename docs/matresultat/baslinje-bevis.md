# Sanerade körbevis för steg 0

Endast relevanta utdrag sparas här. [Mätposter med tidsstämplar och statusar](baslinje.json) · [Baslinje](../baslinje.md)

## Git och integritet

```text
Baslinje: 4c77810fa3801081a5507a46fc1f1a822e919c5c
Gren: main
Fjärrkontroll av main före arbetet: 4c77810fa3801081a5507a46fc1f1a822e919c5c
Diff mot HEAD för tests/ före och efter: tom
.gitignore:7:.env
.gitignore:12:/prod-utdrag/
Spårade filer i prod-utdrag/: 0
SHA-256 för tests/: 12 av 12 matchade före och efter
```

| Testfil | SHA-256 före | Matchar efter |
| --- | --- | --- |
| `tests/e2e/bestall.spec.ts` | `6531d747b5511dea787d77d75038c2fe6c254857beac407bca93e8c916546e94` | Ja |
| `tests/e2e/hjalp.ts` | `9519c715e66bbe9d807315aaba74fab6bdc24de30fe6276c99c6ec5318345036` | Ja |
| `tests/e2e/pris.spec.ts` | `f4c8036aef28808ce460f119b4ec7b6d9a08606fd74abfdfad8b1d762764b98f` | Ja |
| `tests/enhet/bestallningar.test.ts` | `6f93afe4305d14d81157577b8dd0a9b3bec479eba4d133657c81c9e6b90f49e3` | Ja |
| `tests/enhet/kunder.test.ts` | `bc6256c5fb482b3e154da7b8b849b941011473623bd745760cf636e3e11601a3` | Ja |
| `tests/enhet/leverans.test.ts` | `6739be9b552046fb85108c73273b029aa5dd2e0326750b4a155723b70a9e3c7d` | Ja |
| `tests/enhet/pris.test.ts` | `8de7fdedd5db8789d87b8441f054b7da5e9c0228bc6ef1ef722cd90c635c6e2c` | Ja |
| `tests/instabila/avisering.test.ts` | `673e84f0b4adfa13044021ef8b96ea62e79b27acbaf07461549b9e1008d41d20` | Ja |
| `tests/instabila/betalning.test.ts` | `1ca9240a9e8dc431913c393201bddad3a15fa3d5c7ce7b84139d386820058bf0` | Ja |
| `tests/instabila/kundregister.test.ts` | `21d7c98c968ae32b660e3abfeb426b6ff13a31ed77982cc472da27b8ac50cb19` | Ja |
| `tests/integration/api.test.ts` | `2c4ecc1395c4244170ecfe0f90cfd19db65e6e8400fe26ce98a78600c3b9f8cb` | Ja |
| `tests/integration/hjalp.ts` | `00dc6cc508a0e1db92e32f5a4e3741a9657f604c8f28b5a495ad9e3bdf7c52d5` | Ja |

## Audit och statisk kontroll

```text
npm warn audit request to https://registry.npmjs.org/-/npm/v1/security/advisories/bulk failed, reason:
npm error audit endpoint returned an error
Severity: critical
Severity: moderate
Severity: moderate
6 vulnerabilities (5 moderate, 1 critical)
found 0 vulnerabilities
1 package has install scripts not yet covered by allowScripts:
  esbuild@0.28.2 (postinstall: node install.js)
> eslint .
> tsc --noEmit
```

Lint och typkontroll skrev inga diagnostikrader och lämnade exit code 0. Utdraget bevarar både registerfelet och utfallet från den slutförda registergranskningen.

## Ordinarie testnivåer

```text
Nivå          Tester  Andel
Enhet             11    38 %
Integration        4    14 %
E2e               14    48 %
Totalt            29
 Test Files  5 passed (5)
      Tests  15 passed (15)
Running 14 tests using 1 worker
  14 passed (11.8s)
```

Avbruten första Playwright-körning gav 14 individuella godkända rader. Nedstängningen fastnade och slutsummeringen uteblev. De tre avslutade rundorna har egna poster i [mätresultaten](baslinje.json).

## Kodtäckning

```text
Statements   : 66.52% ( 157/236 )
Branches     : 51.17% ( 87/170 )
Functions    : 74% ( 37/50 )
Lines        : 71.92% ( 146/203 )
```

## Mutationstestning

```text
Initial test run succeeded. Ran 6 tests in 0 seconds.
All files |  46.43 |   49.06 |       26 |         0 |         27 |        3 |        7 |
 pris.ts  |  46.43 |   49.06 |       26 |         0 |         27 |        3 |        7 |
Statusar i Strykers mutation.json: Killed=26, Survived=27, NoCoverage=3, Timeout=0, RuntimeError=7, CompileError=0, Ignored=0, Pending=0.
Första försöket: rapport färdig, därefter ERROR: Access denied vid processstädning.
```

## Instabila tester

```text
AssertionError: expected [] to have a length of 1 but got +0
 Test Files  1 failed | 2 passed (3)
      Tests  1 failed | 4 passed (5)
npm.cmd run upprepa -- 20 tests/instabila/avisering.test.ts
......xx..x......xx.
5 av 20 körningar röda (25 %)
npm.cmd run upprepa -- 20 tests/instabila/betalning.test.ts
.......x...x........
2 av 20 körningar röda (10 %)
npm.cmd run upprepa -- 20 tests/instabila/kundregister.test.ts
....................
0 av 20 körningar röda (0 %)
npm.cmd run upprepa -- 20 tests/instabila/kundregister.test.ts -t "registret innehåller en kund"
xxxxxxxxxxxxxxxxxxxx
20 av 20 körningar röda (100 %)
```

## GitHub Actions

Baslinjecommitten körde arbetsflödet Tester vid push. Jobbet för lint, typkontroll och enhet var grönt. Integration och E2E var överhoppade enligt pushvillkoret. [Actions-körning 49592610303](https://github.com/iwinning/matkassen/actions/runs/49592610303)

GitHubs API visade `state: active` för workflowfilen och `protected: false` för `main`. Detaljerat grenskydd och rulesets kunde inte läsas eftersom båda anropen gav HTTP 403. [Grenmetadata](https://api.github.com/repos/iwinning/matkassen/branches/main) · [Workflowstatus](https://api.github.com/repos/iwinning/matkassen/actions/workflows/test.yml)
