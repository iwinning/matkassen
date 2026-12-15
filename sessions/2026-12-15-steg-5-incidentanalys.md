# Sessionslogg – steg 5, incidentanalys

Datum 15 december 2026, Europe/Stockholm. Steg 5 startade på `feature/steg-5-incidentanalys` från `7156a90`. Steg 6 parkerades på sin befintliga gren. Den ordinarie testintegriteten godkändes vid start och vid granskningen inför commit.

1. Korrelerade 1 177 spårade loggrader från API, order, betalning och avisering. AI-agenten identifierade de sju orderkedjorna, det lokala listjobbet och ordertjänstens UTC-gräns. Separata GET-anrop styrkte att de sju beställningarna fanns kvar.
2. Prövade hypoteser om betalning, fel vecka, borttappad order, versionsbyte och olika bryttider. Banktimeout fanns både för en order i listan och en sen order som saknades. Orderloggens 44 orderrader skiljdes från larmets uppgift om fysisk packning.
3. Återskapade utfallet via den riktiga HTTP-koden i en isolerad Git-arkivkopia. Första listan gav 44 beställningar och en ny lista vid ordertjänstens bryttid gav 51. Ett första försök att köra dokumentets kodblock stoppades av hur kodstaketet extraherades. Extraktionen rättades och samma metod kontrollerades på nytt. [Körbevis](../docs/matresultat/steg-5-bevis.md)
4. Dokumenterade I21 som förslag och kopplade incidenten till R1 och R2. Studenten behöver bekräfta gemensam tidszon, tidsgräns för pågående betalningar och riskändringarna innan förslagen införs.
5. Stämde av karantänen för INST-01–INST-05. Kursprojektets student är ansvarig enligt godkännandet, med sista åtgärdsdag 22 december 2026. De befintliga återinförandevillkoren gäller. [Karantän](../docs/karantan.md)

Incidentanalysen och dess underlag finns i [rapporten](../docs/steg-5-incidentanalys.md) och [mätfilen](../docs/matresultat/steg-5.json). Inför inlämningen behöver steg 5 och steg 6 samlas på samma inlämningsunderlag. De autentiska modellförsöken i steg 6 väntar på verifierade kostnadsvillkor.

## Godkänd bryttid och regressionspatch

Studenten godkände Europe/Stockholm för den gemensamma bryttiden och höjde R2 från 6 till 9 P1. Den fullständiga rapporten flyttades till lärarens sökväg `docs/incident.md`. [Incidentrapport](../docs/incident.md) · [Riskmatris](../docs/teststrategi.md#riskmatris)

Patchen med U26, U27 och I21 verifierades i en isolerad kopia av `dd56d37`. Före applicering passerade 45 av 45 Vitest-fall. Med patchen fick de tio nya fallen två gröna och åtta röda utfall. De 45 befintliga fallen passerade fortsatt, och hooken avvisade de två tillagda filerna före hashgodkännande. Huvudarbetskopian innehåller enbart patchförslaget och dokumentationen. Studentens nästa steg är att applicera patchen, dokumentera samma röda fel i den egna arbetskopian och godkänna de två kontrollsummorna före produktionsrättning. [Patch](../Matkassen-5-regression.patch) · [Verifiering och PowerShell-kommandon](../docs/steg-5-regression.md)
