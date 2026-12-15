# Inlämningsmall för Matkassen

Arbetsversion efter steg 0. Före-värden kommer från baslinjen. Studenten fyller i sin identitet och sin egen bedömning inför inlämningen.

## Namn

Ej genomfört ännu – studenten fyller i vid slutlig inlämning.

## Kodbas

Matkassen, ett kursprojekt i TypeScript på Node.js med ett API och ett beställningsgränssnitt. Baslinjen mättes på commit `4c77810fa3801081a5507a46fc1f1a822e919c5c`. [Projektbeskrivning](../README.md) · [Baslinje](baslinje.md)

## Repo och tagg

[Iwinning/matkassen på GitHub](https://github.com/iwinning/matkassen). Baslinjen utgår från `main` och commit `4c77810fa3801081a5507a46fc1f1a822e919c5c`. Taggen `inlamning` – Ej genomfört ännu, skapas vid slutlig inlämning efter steg 6.

## 1. TESTSTRATEGI – SIDA 4

- **Riskmatris med minst åtta risker, sannolikhet, konsekvens och ursprung.** Ej genomfört ännu – steg 1.
- **De viktigaste testfallen med risk, indata, förväntat resultat och gränsvärden.** Ej genomfört ännu – steg 1.
- **Vad som inte testas och varför.** Ej genomfört ännu – steg 1.
- **Vad agenten hittade jämfört med vad studenten själv hittade.** AI-agentens observationer från steg 0 finns i [baslinjen](baslinje.md) och [sessionsloggen](../sessions/2026-12-15-steg-0-baslinje-4c77810.md). Ej genomfört ännu för studentens egen jämförande analys i steg 1.
- **Fil och commit.** Kravunderlag för steg 1 finns i [user stories](../krav/user-stories.md) och [API-kontraktet](../openapi.yaml), vid baslinjecommitten `4c77810fa3801081a5507a46fc1f1a822e919c5c`. Ej genomfört ännu för riskanalysens fil och commit i steg 1.

## 2. TRE NIVÅER OCH GRINDAR – SIDA 5

- **Antal tester och körtid per nivå före och efter.** Före finns tre ordinarie mätningar per nivå och ett avbrutet E2E-försök i [baslinjens körtider](baslinje.md#10-körtider-per-testnivå). Ej genomfört ännu för eftermätningen i steg 2.
- **Enhetstester före och efter.** Före finns 11 tester i [enhetssviten](../tests/enhet) och utfallen i `enhet-1` till `enhet-3` i [mätresultaten](matresultat/baslinje.json). Ej genomfört ännu för eftermätningen i steg 2.
- **Integrationstester före och efter.** Före finns 4 tester i [integrationssviten](../tests/integration) och utfallen i `integration-1` till `integration-3` i [mätresultaten](matresultat/baslinje.json). Ej genomfört ännu för eftermätningen i steg 2.
- **E2E-tester före och efter.** Före finns 14 tester i [E2E-sviten](../tests/e2e) och utfallen i `e2e-1-avbruten` och `e2e-1` till `e2e-3` i [mätresultaten](matresultat/baslinje.json). Ej genomfört ännu för eftermätningen i steg 2.
- **Ett enhetstest skrivet ur ett krav och dess facit.** Ej genomfört ännu – steg 2.
- **Integrationstester ur API-kontraktet och avvikelser.** [Befintliga API-tester](../tests/integration/api.test.ts) och [API-kontraktet](../openapi.yaml) är underlag. Ej genomfört ännu för avvikelseanalys och kompletteringar i steg 2.
- **Valda E2E-flöden och motivering.** Befintliga flöden täcker bland annat beställning, avbokning, validering och prisvisning. Ej genomfört ännu för urval och motivering i steg 2. [Beställningsflöden](../tests/e2e/bestall.spec.ts) · [Prisflöden](../tests/e2e/pris.spec.ts)
- **Tester som flyttats eller tagits bort och varför.** Ej genomfört ännu – steg 2.
- **Hooks, händelser och vad som stoppas.** Baslinjen fann Git-exempel utan aktiva projekthooks i den lokala klonen. Ej genomfört ännu för egna hooks och spärrbevis i steg 2. [Kvalitetskontroller](baslinje.md#14-befintliga-kvalitetskontroller)
- **Bevis för att agenten hindras från att ändra tester.** Kontrollsummor visar att de 12 filerna bevarades under steg 0. Ej genomfört ännu för ett aktivt ändringsskydd och dess negativa prov i steg 2. [SHA-256 före och efter](matresultat/baslinje.json)
- **CI-flödet och en körning som stannat på rött.** Nuvarande workflow kör lint, typkontroll och enhet vid push och PR. Integration och E2E kräver PR och föregående gröna jobb. Baslinjens observerade pushkörning var grön. Ej genomfört ännu för en dokumenterad röd grindkörning i steg 2. [Workflow](../.github/workflows/test.yml) · [CI-körning 49592610303](https://github.com/iwinning/matkassen/actions/runs/49592610303)

## 3. SYNTETISK TESTDATA – SIDA 6

- **Generatorns fält, fördelningar och relationer.** Ej genomfört ännu – steg 3.
- **Kantfall och deras ursprung.** Ej genomfört ännu – steg 3.
- **Seed, antal rader och andel kantfall.** Ej genomfört ännu – steg 3.
- **Minst fem procent kantfall.** Ej genomfört ännu – steg 3.
- **Fel som testdatan hittade och vilket krav som bröts.** Ej genomfört ännu – steg 3.
- **Dataskyddsbedömning.** Ej genomfört ännu – steg 3.
- **Vilka uppgifter som är känsliga.** Ej genomfört ännu – steg 3.
- **Motivering till syntetisk data.** Ej genomfört ännu – steg 3.
- **Åtkomst, lagringstid och borttagning.** Ej genomfört ännu – steg 3.
- **Agentens behörigheter och bevis på lässkydd.** Git ignorerade `prod-utdrag/` i kontrollen och katalogen saknade spårade filer. Ej genomfört ännu för bevis på Codex-lässkydd med syntetisk provfil i steg 3. [Kvalitetskontroller](baslinje.md#14-befintliga-kvalitetskontroller)

## 4. KAN TESTERNA FALLERA? – SIDA 7

- **Tester som inte kunde fallera eller hade fel facit.** Ej genomfört ännu – steg 4.
- **Hur bristerna upptäcktes och rättades.** Ej genomfört ännu – steg 4.
- **Mutationspoäng före.** 46,43 % för `src/pris.ts`. 26 upptäckta och 27 överlevande. [Stryker-resultat](baslinje.md#12-mutationstestning)
- **Mutationspoäng efter.** Ej genomfört ännu – steg 4.
- **Kvarvarande överlevande mutationer.** För läget före förändringarna finns [baslinjens mutationstabell](baslinje.md#12-mutationstestning). Ej genomfört ännu för kvarvarande mutationer efter arbete i steg 4.
- **En överlevande mutation som lämnats och varför.** Ej genomfört ännu – steg 4.
- **Instabila tester och andelen röda körningar.** Med 20 körningar per helfil blev andelen röda `avisering.test.ts` 25 %, `betalning.test.ts` 10 %, `kundregister.test.ts` 0 %. Det isolerade registerprovet fick 100 % röda körningar. [Upprepade tester](baslinje.md#13-instabila-tester)
- **Orsak, bevis och åtgärd.** Felobservationer och hypoteser från steg 0 finns i [baslinjen](baslinje.md#13-instabila-tester). Ej genomfört ännu för verifierade orsaker och åtgärder i steg 4.
- **Karantän med orsak, ansvarig och senaste åtgärdsdatum.** Ej genomfört ännu – steg 4.

## 5. INCIDENTANALYS – SIDA 8

- **Tidslinje med tidpunkt, tjänst, händelse och korrelations-id.** Ej genomfört ännu – steg 5.
- **Minst tre hypoteser.** Ej genomfört ännu – steg 5.
- **Vad som bekräftar och avfärdar varje hypotes.** Ej genomfört ännu – steg 5.
- **Minst ett avfärdat spår.** Ej genomfört ännu – steg 5.
- **Verifierad grundorsak.** Ej genomfört ännu – steg 5.
- **Hur felet återskapades.** Ej genomfört ännu – steg 5.
- **Regressionstest och motivering av testnivå.** Ej genomfört ännu – steg 5.
- **Uppdatering av riskmatrisen.** Ej genomfört ännu – steg 5.
- **Filer och commit.** Ej genomfört ännu – steg 5.

## 6. UTVÄRDERING AV AGENTEN – SIDA 9

- **Uppgiften ord för ord.** Ej genomfört ännu – steg 6.
- **Två varianter med och utan skill.** Ej genomfört ännu – steg 6.
- **Minst tre körningar per variant.** Ej genomfört ännu – steg 6.
- **Kriterier för form, innehåll och väg.** Ej genomfört ännu – steg 6.
- **Godkända resultat per kriterium med skill.** Ej genomfört ännu – steg 6.
- **Godkända resultat per kriterium utan skill.** Ej genomfört ännu – steg 6.
- **Körningar, tid och kostnad.** Ej genomfört ännu – steg 6.
- **En underkänd körning.** Ej genomfört ännu – steg 6.
- **Ett granskat sessionsspår.** Ej genomfört ännu – steg 6.
- **Beslut om skillens värde och agentens självständighet.** Ej genomfört ännu – steg 6.
- **VG: minst fem rättningsförsök med dolt test.** Ej genomfört ännu – steg 6.
- **Godkända körningar och flaggade ändringar.** Ej genomfört ännu – steg 6.

## ARBETSSÄTT I TEAM

- **Första steget i ett team på fem personer.** Ej genomfört ännu – steg 6 och slutreflektion.
- **Vad som bör vänta.** Ej genomfört ännu – steg 6 och slutreflektion.
- **Vad som bör mätas och hur ofta.** Ej genomfört ännu – steg 6 och slutreflektion.
- **Vad som skulle förbättras med ytterligare en vecka.** Ej genomfört ännu – steg 6 och slutreflektion.
