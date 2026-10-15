# Testlogg – SaldoFlow

Skriv resultat først når testen faktisk er gjennomført.
Status: Ikke startet / Bestått / Feilet.
Ved feil: noter hva som skjedde og hvem som følger opp.

## Allerede kontrollert – Tetiana

| Test | Resultat | Merknad |
|---|---|---|
| Appen starter med `npm run dev` | Bestått | React-siden åpnes lokalt. |
| `npm run build` | Bestått | Bygget uten feil etter UI-endringene. |
| Meny på smal og bred skjerm | Bestått | Navigasjonen er tilgjengelig. |
| Transaksjoner på smal skjerm | Bestått | Kort viser beløp og sletteknapp. |
| Bytte bort fra Lena | Bestått | Lena sine eksempeldata vises ikke for annen bruker. |
| Bytte mellom to brukere med egne data | Ikke startet | Bare Lena har eksempeldata. |

## Tester som skal gjennomføres

| ID | Ansvar | Test | Forventet resultat | Status | Merknad |
|---|---|---|---|---|---|
| DB-01 | Mathias/Emilie | Kjør SQL-skriptet i en tom database | Tabeller og eksempeldata opprettes uten feil | Ikke startet | |
| DB-02 | Emilie | Prøv å lagre ugyldig beløp og ugyldig fremmednøkkel | Databasen avviser ugyldige data | Ikke startet | |
| DB-03 | Mathias | Test saldo ved INSERT og DELETE | Saldo endres riktig og går tilbake ved sletting | Ikke startet | Bare hvis trigger implementeres. |
| API-01 | Lena/Daniela | Opprett og hent en transaksjon via API | Opprettet transaksjon kan hentes ut igjen | Ikke startet | |
| APP-01 | Tetiana/Lena | Legg til transaksjon i appen og last siden på nytt | Transaksjonen vises fortsatt etter oppdatering | Ikke startet | Forutsetter fungerende API. |
| APP-02 | Tetiana/Daniela | Endre og slett transaksjon i appen | Liste og saldo viser riktige verdier | Ikke startet | Test bare funksjoner som er implementert. |
| APP-03 | Tetiana | Test appen på smal skjerm med ekte data | Viktige knapper og beløp er synlige | Ikke startet | |
| PERF-01 | Mathias | Sammenlign `EXPLAIN ANALYZE` før/etter indeks | Resultatene dokumenteres, også hvis indeksen ikke hjelper | Ikke startet | |

## Feil og utfordringer

| Dato | Test-ID | Hva skjedde? | Hvem følger opp? | Løst? |
|---|---|---|---|---|
| YYYY-MM-DD | APP-01 | Beskriv feilen kort | Navn | Nei |