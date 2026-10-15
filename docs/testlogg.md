# Testlogg – SaldoFlow

Registrer resultat først når testen faktisk er gjennomført.
Status: Ikke startet / Bestått / Feilet.
Ved feil: beskriv hva som skjedde, og hvem som følger opp.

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
| APP-04 | Tetiana | Opprett en utgift med gyldig beløp, dato, kategori og konto | Transaksjonen vises i listen | Ikke startet | Bruker foreløpig lokale data. |
| APP-05 | Tetiana | Prøv beløp `0`, negativt beløp og tekst | Skjemaet avviser alle tre | Ikke startet | |
| APP-06 | Tetiana | Bytt fra utgift til inntekt | Kategori må velges på nytt, og bare inntektskategorier vises | Ikke startet | |
| APP-07 | Tetiana | Åpne skjemaet for en bruker uten konto | Transaksjonen kan ikke lagres | Ikke startet | |
| APP-08 | Tetiana | Åpne skjemaet på smal/lav skjerm | Feltene og «Lagre»-knappen er tilgjengelige | Ikke startet | |
| APP-09 | Tetiana | Skriv inn beløp, lukk skjemaet og åpne det etter brukerbytte | Beløpsfeltet er tomt ved ny åpning | Bestått | Beløpet ble nullstilt etter retting og ny test. |
| DB-01 | Mathias/Emilie | Kjør SQL-skriptet i en tom database | Tabeller og eksempeldata opprettes uten feil | Ikke startet | |
| DB-02 | Emilie | Prøv å lagre ugyldig beløp og ugyldig fremmednøkkel | Databasen avviser ugyldige data | Ikke startet | |
| DB-03 | Mathias | Test saldo ved INSERT og DELETE | Saldo endres riktig og går tilbake ved sletting | Ikke startet | Bare hvis trigger implementeres. |
| API-01 | Lena/Daniela | Opprett og hent en transaksjon via API | Opprettet transaksjon kan hentes ut igjen | Ikke startet | |
| APP-01 | Tetiana/Lena | Legg til transaksjon i appen og last siden på nytt | Transaksjonen vises fortsatt etter oppdatering | Ikke startet | Forutsetter fungerende API. |
| APP-02 | Tetiana/Daniela | Endre og slett transaksjon i appen | Liste og saldo viser riktige verdier | Ikke startet | Test bare funksjoner som er implementert. |
| APP-03 | Tetiana | Test appen på smal skjerm med ekte data | Viktige knapper og beløp er synlige | Ikke startet | |
| PERF-01 | Mathias | Sammenlign `EXPLAIN ANALYZE` før/etter indeks | Resultatene dokumenteres, også hvis indeksen ikke hjelper | Ikke startet | |

## Feil og utfordringer

Registrer bare feil som er observert. Marker «Løst?» som «Ja» først etter at feilen er rettet og testet på nytt.

| Dato | Test-ID | Hva skjedde? | Hvem følger opp? | Løst? |
|---|---|---|---|---|
| 2026-10-15 | APP-09 | Beløpet ble stående i skjemaet etter at jeg lukket det og byttet bruker. Konto og kategori viste «Velg …». | Tetiana | Ja |