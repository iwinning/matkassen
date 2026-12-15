# Steg 5 – applicera regressionstestet för bryttid

[Matkassen-5-regression.patch](../Matkassen-5-regression.patch) lägger till två nya filer. U26 testar den rena bryttidsfunktionen. U27 använder samma bryttid för beslutet precis före, vid och precis efter gränsen. I21 går genom API:t och kontrollerar 409 `BRYTTID_PASSERAD`, att betalning och avisering inte upprepas och att plocklistan innehåller samma order. Det fångar följder som enhetsproven inte kontrollerar. [Incidentrapport](incident.md#förslag-till-regressionstest)

| Fall | Bryttid i Stockholm | Förväntad bryttid i UTC | Faktisk bryttid mot nuvarande kod |
| --- | --- | --- | --- |
| CET, 2026-W46 | 9 november kl. 00.00 | `2026-11-08T23:00:00.000Z` | `2026-11-09T00:00:00.000Z` |
| CEST, 2026-W27 | 29 juni kl. 00.00 | `2026-06-28T22:00:00.000Z` | `2026-06-29T00:00:00.000Z` |

### Isolerat rött körbevis

Patchen applicerades i en isolerad kopia av `dd56d37` med ordinarie produktionskod. Före patchen passerade 45 av 45 Vitest-fall. Efter patchen passerade 47 av 55. Samtliga åtta fel kom från patchen. De två nya gröna proven låg en millisekund före gränsen. Vid gränsen och en millisekund efter gav U27 `true` i stället för `false` i båda årstiderna. U26 fick fel UTC-tid i båda. I21 fick 201 där 409 väntades, och senare assertions i de två fallen nåddes därför inte. [Detaljerat körbevis](matresultat/steg-5-regression.json)

Alla 14 originalfiler var byteidentiska före och efter. Manifest och pre-commit-hook var oförändrade i kopian. Både verifieraren och pre-commit-hooken avvisade de två nya filerna med `Tillagd` innan de hade godkänts. Patchen innehåller bara de nya filerna. [Integritetsverifierare](../verktyg/verifiera-testintegritet.mjs) · [Pre-commit-hook](../.githooks/pre-commit)

Registreringsproceduren kördes även som ett tekniskt prov i en separat kopia med ett imiterat terminalsvar. Då godkände verifieraren och pre-commit-hooken samtliga 16 filer. Studenten gör det faktiska godkännandet i sin egen arbetskopia.

## 1. Applicera patchen och dokumentera det röda utfallet

Kör i din egen PowerShell-terminal från Matkassens reporot med en ren arbetskopia och installerade beroenden. Steg 5-grenen uppdateras med fast-forward. Slutrapporten från Vitest sparas i din tempkatalog. Granska att de förväntade testfelen visas före nästa steg.

```powershell
if (git status --porcelain) { throw 'Arbetskopian har ändringar.' }
git fetch origin
if ($LASTEXITCODE -ne 0) { throw 'Git fetch misslyckades.' }
git switch feature/steg-5-incidentanalys
if ($LASTEXITCODE -ne 0) { throw 'Kunde inte byta gren.' }
git pull --ff-only origin feature/steg-5-incidentanalys
if ($LASTEXITCODE -ne 0) { throw 'Kunde inte uppdatera grenen med fast-forward.' }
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
