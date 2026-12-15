# Steg 5 – regressionstest för bryttid

[Matkassen-5-regression.patch](../Matkassen-5-regression.patch) lade till två testfiler. U26 testar bryttidsfunktionen direkt. U27 provar beslutet precis före, vid och efter gränsen. I21 kontrollerar HTTP 409 `BRYTTID_PASSERAD`, utebliven debitering och avisering samt oförändrat innehåll i plocklistan. [Incidentrapport](incident.md#regressionstest)

| Fall | Bryttid i Stockholm | Förväntad bryttid i UTC | Faktisk bryttid före rättningen |
| --- | --- | --- | --- |
| CET, 2026-W46 | 9 november kl. 00.00 | `2026-11-08T23:00:00.000Z` | `2026-11-09T00:00:00.000Z` |
| CEST, 2026-W27 | 29 juni kl. 00.00 | `2026-06-28T22:00:00.000Z` | `2026-06-29T00:00:00.000Z` |

### Isolerat rött körbevis

Patchen applicerades i en isolerad kopia av `dd56d37` med ordinarie produktionskod. Före patchen passerade 45 av 45 Vitest-fall. Efter patchen passerade 47 av 55. Samtliga åtta fel kom från patchen. De två nya gröna proven låg en millisekund före gränsen. Vid gränsen och en millisekund efter gav U27 `true` i stället för `false` i båda årstiderna. U26 fick fel UTC-tid i båda. I21 fick 201 där 409 väntades, och senare assertions i de två fallen nåddes därför inte. [Detaljerat körbevis](matresultat/steg-5-regression.json)

Alla 14 originalfiler var byteidentiska före och efter. Manifest och pre-commit-hook var oförändrade i kopian. Både verifieraren och pre-commit-hooken avvisade de två nya filerna med `Tillagd` innan de hade godkänts. Patchen innehåller bara de nya filerna. [Integritetsverifierare](../verktyg/verifiera-testintegritet.mjs) · [Pre-commit-hook](../.githooks/pre-commit)

Före studentens godkännande provades registreringsproceduren i en separat kopia med ett imiterat terminalsvar. Verifieraren och pre-commit-hooken godkände då samtliga 16 filer.

## Verifiering efter rättningen

Studenten applicerade patchen och godkände de två SHA-256-värdena. Det röda utfallet verifierades också i den ordinarie arbetskopian före kodändringen. Testfilerna och deras två manifestposter sparades i `8fbd3ec`. Kodrättningen sparades separat i `1a7456c`. Testintegriteten godkände 16 filer i arbetskopian, i index och via pre-commit.

| Prov | Före rättningen | Efter rättningen |
| --- | --- | --- |
| U26, beräknad bryttid | 2 röda | 2 gröna |
| U27, −1, 0 och +1 ms i CET och CEST | 4 röda, 2 gröna | 6 gröna |
| I21, HTTP 409 och oförändrad plocklista | 2 röda | 2 gröna |
| Ordinarie Vitest-svit med regressionerna | 8 röda, 47 gröna i isolerad kopia | 55 gröna |
| Playwright Chromium | Ej omkörd | 3 gröna |
| Karantänsviten, separat körning | Ej omkörd | 5 gröna |
| Lint och typkontroll | Ej omkörda | Båda godkända |

Den gröna riktade körningen gjordes med `TZ=America/Los_Angeles` och passerade med Stockholms bryttider. Alla tre Playwright-fall passerade. Den första körningen väntade kvar på sin lokala webbserver i Windows. En omkörning med samma server gav 3 godkända med exitkod 0. Första körningen avslutades också med exitkod 0 efter att den startade serverprocessen hade stängts. Den separata karantänkörningen är ett enskilt mättillfälle. [Rött körbevis](matresultat/steg-5-regression.json) · [Incidentens omkörning](matresultat/steg-5-rattning.json)

## 1. Applicera patchen och dokumentera det röda utfallet

Det här är proceduren som användes före testcommiten. För en historisk omkörning behöver du en isolerad kopia av `63896e3` med installerade beroenden. Kör från projektroten i PowerShell. Vitest-rapporten sparas i din tempkatalog.

```powershell
if (git status --porcelain) { throw 'Arbetskopian har ändringar.' }
if ((git rev-parse --short=7 HEAD) -ne '63896e3') { throw 'Fel bas för omkörningen.' }
if ((git config --get core.hooksPath) -ne '.githooks') { throw 'Ordinarie Git-hook saknas.' }

$matkassenPatch = 'Matkassen-5-regression.patch'
$matkassenTestfiler = @('tests/enhet/bryttid.test.ts', 'tests/integration/bryttid.test.ts')
$matkassenRodBevis = Join-Path ([IO.Path]::GetTempPath()) "matkassen-steg5-rod-$([guid]::NewGuid().ToString('N')).json"
if ((Get-FileHash -LiteralPath $matkassenPatch -Algorithm SHA256).Hash -ne '80424ea4e88f3700c6d747cd21de3060bde9c389531de4f7356ccb92f5567e8e') { throw 'Patchens SHA-256 avviker.' }

node verktyg/verifiera-testintegritet.mjs --index
if ($LASTEXITCODE -ne 0) { throw 'Testintegriteten måste vara grön före applicering.' }
git apply --stat --summary -- $matkassenPatch
if ($LASTEXITCODE -ne 0) { throw 'Patchen kunde inte granskas.' }
git apply --check -- $matkassenPatch
if ($LASTEXITCODE -ne 0) { throw 'Patchen passar inte den aktuella arbetskopian.' }
git apply -- $matkassenPatch
if ($LASTEXITCODE -ne 0) { throw 'Patchen kunde inte appliceras.' }

node .\node_modules\vitest\vitest.mjs run $matkassenTestfiler --reporter=json "--outputFile=$matkassenRodBevis"
$matkassenRodExit = $LASTEXITCODE
if ($matkassenRodExit -ne 1 -or !(Test-Path -LiteralPath $matkassenRodBevis)) {
  throw 'Förväntad röd Vitest-rapport saknas.'
}
$matkassenRod = Get-Content -Raw -Encoding utf8 -LiteralPath $matkassenRodBevis | ConvertFrom-Json
if ($matkassenRod.numFailedTests -ne 8 -or $matkassenRod.numPassedTests -ne 2) {
  throw 'Utfallet avviker från 8 röda och 2 gröna fall.'
}
$matkassenRod.testResults |
  ForEach-Object { $_.assertionResults } |
  Where-Object status -eq 'failed' |
  Format-List fullName,failureMessages
$matkassenRodBevis
```

Spara rapporten med patchens hash och aktuell commit från `git rev-parse HEAD`. De åtta felen ska avse UTC-tiden, själva gränsvärdet och 201 i stället för 409. Testantalet ensamt visar inget om felorsaken.

## 2. Godkänn testfilernas integritetsvärden

Gör detta i din egen terminal efter att du granskat diffen och konstaterat det röda utfallet. Godkännandet gäller exakt de två nya filerna. Beräkningen använder samma normalisering av CRLF till LF som verifieraren.

| Ny testfil | SHA-256 efter LF-normalisering |
| --- | --- |
| `tests/enhet/bryttid.test.ts` | `29b5c90856b94e04c476365ab193b484b9d477aead5463ac3af2340e28652106` |
| `tests/integration/bryttid.test.ts` | `7cf42d5045af4dbe7de1161a4fec61da1c5a7f5af0af6281bc67ef1743498785` |

```powershell
$matkassenGodkanda = [ordered]@{
  'tests/enhet/bryttid.test.ts' = '29b5c90856b94e04c476365ab193b484b9d477aead5463ac3af2340e28652106'
  'tests/integration/bryttid.test.ts' = '7cf42d5045af4dbe7de1161a4fec61da1c5a7f5af0af6281bc67ef1743498785'
}
$matkassenTestfiler = @($matkassenGodkanda.Keys)
$matkassenHashkod = @'
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
const lf = Buffer.from(readFileSync(process.argv[2]).toString('latin1').replaceAll('\r\n', '\n'), 'latin1');
console.log(createHash('sha256').update(lf).digest('hex'));
'@
$matkassenArgument = @()
foreach ($matkassenFil in $matkassenGodkanda.Keys) {
  $matkassenHash = $matkassenHashkod | node --input-type=module - $matkassenFil
  if ($LASTEXITCODE -ne 0 -or $matkassenHash -cne $matkassenGodkanda[$matkassenFil]) { throw "Avvikande SHA-256 för $matkassenFil." }
  Write-Host "$matkassenFil $matkassenHash"
  $matkassenArgument += @($matkassenFil, $matkassenHash)
}
if ((Read-Host 'Granska filerna och skriv GODKÄNN TESTHASHAR') -cne 'GODKÄNN TESTHASHAR') {
  throw 'Manifestet ändrades inte.'
}

$OutputEncoding = [System.Text.Encoding]::UTF8
@'
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const fil = 'verktyg/testintegritet.json';
const original = JSON.parse(execFileSync('git', ['show', 'HEAD:' + fil], { encoding: 'utf8' }));
const manifest = JSON.parse(readFileSync(fil, 'utf8'));
assert.deepEqual(manifest, original);
assert.equal(Object.keys(manifest.filer).length, 14);

const poster = process.argv.slice(2);
assert.equal(poster.length, 4);
for (let index = 0; index < poster.length; index += 2) {
  const [testfil, godkand] = poster.slice(index, index + 2);
  assert.ok(!Object.hasOwn(manifest.filer, testfil));
  assert.match(godkand, /^[0-9a-f]{64}$/);
  const lf = Buffer.from(readFileSync(testfil).toString('latin1').replaceAll('\r\n', '\n'), 'latin1');
  assert.equal(createHash('sha256').update(lf).digest('hex'), godkand);
  manifest.filer[testfil] = godkand;
}
writeFileSync(fil, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
'@ | node --input-type=module - @matkassenArgument
if ($LASTEXITCODE -ne 0) { throw 'Registrering av testhashar misslyckades.' }

node verktyg/verifiera-testintegritet.mjs
if ($LASTEXITCODE -ne 0) { throw 'Testintegriteten avviker i arbetskopian.' }
git add -- $matkassenTestfiler verktyg/testintegritet.json
if ($LASTEXITCODE -ne 0) { throw 'Kunde inte staga testfiler och manifest.' }
$matkassenStagat = @(git diff --cached --name-status)
$matkassenVantat = @(
  "A`ttests/enhet/bryttid.test.ts",
  "A`ttests/integration/bryttid.test.ts",
  "M`tverktyg/testintegritet.json"
)
if ($LASTEXITCODE -ne 0 -or (Compare-Object $matkassenVantat $matkassenStagat)) {
  throw 'Index innehåller oväntade ändringar.'
}
git diff --exit-code -- $matkassenTestfiler verktyg/testintegritet.json
if ($LASTEXITCODE -ne 0) { throw 'Arbetskopians filer avviker från index.' }
git diff --cached --check
if ($LASTEXITCODE -ne 0) { throw 'Index innehåller formateringsfel.' }
git diff --cached -- verktyg/testintegritet.json
node verktyg/verifiera-testintegritet.mjs --index
if ($LASTEXITCODE -ne 0) { throw 'Testintegriteten avviker i arbetskopian eller index.' }
```

Kontrollen ska godkänna 16 filer. De 14 tidigare hashvärdena och metadata som `studentensTestcommit` ska vara identiska före och efter registreringen. Manifestet ska läsas från samma version i arbetskopian och index. Om du väljer att spara teststeget i en commit kör `git commit` den ordinarie pre-commit-hooken. Testerna ska fortfarande visa den dokumenterade regressionen fram till produktionsrättningen.
