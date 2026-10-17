# Testlogg – SaldoFlow

Testene som er gjennomført hittil, gjelder frontend med eksempeldata og lokal React-state. De bekrefter ikke lagring i PostgreSQL.

Status:
- **Ikke startet:** Testen er ikke gjennomført.
- **Bestått:** Testen er gjennomført uten observert feil.
- **Bestått etter retting:** Testen feilet først, men bestod ved ny kontroll.

## Kontroller gjennomført av Tetiana

| ID | Test | Status | Merknad |
|---|---|---|---|
| UI-01 | Start appen med `npm run dev` | Bestått | React-siden åpnes lokalt. |
| UI-02 | Kjør `npm run build` | Bestått | Byggingen fullførte uten feil ved siste kontroll. |
| UI-03 | Kontroller toppmenyen på smal, mellomstor og bred skjerm | Bestått etter retting | Menyen gikk først utenfor skjermen på en mellomstor bredde. Navigasjonen ble tilpasset. |
| UI-04 | Kontroller transaksjonsvisning på smal skjerm | Bestått etter retting | Tabellen var først for bred. Kortvisningen viser nå beløp og sletteknapp. |
| UI-05 | Bytt fra Lena til en annen bruker | Bestått | Lena sine eksempeldata vises ikke for den andre brukeren etter filtrering. At feilen også ble observert før retting, er ikke dokumentert. |
| UI-06 | Bytt mellom to brukere som begge har egne data | Ikke startet | Bare Lena har kontoer og transaksjoner i eksempeldataene. |
| UI-07 | Bytt mellom «Tomt skall» og «Eksempeldata» | Bestått | Tomt skall viser 0 kr; eksempeldata viser Lena sine data. |

## Testoversikt

| ID | Ansvar | Test | Forventet resultat | Status | Merknad |
|---|---|---|---|---|---|
| APP-04 | Tetiana | Opprett en utgift med gyldig beløp, dato, kategori og konto | Transaksjonen vises i listen | Bestått | En septemberutgift på 100 kr ble registrert og vist med lokale data. |
| APP-05 | Tetiana | Prøv beløp `0`, negativt beløp og tekst | Skjemaet avviser alle tre | Ikke startet | Alle tre tilfellene er ikke dokumentert testet. |
| APP-06 | Tetiana | Bytt fra utgift til inntekt | Kategori må velges på nytt, og bare inntektskategorier vises | Ikke startet | |
| APP-07 | Tetiana | Åpne skjemaet for en bruker uten konto og prøv å lagre | Transaksjonen kan ikke lagres | Ikke startet | |
| APP-08 | Tetiana | Åpne skjemaet på smal/lav skjerm | Feltene og «Lagre»-knappen er tilgjengelige | Ikke startet | |
| APP-09 | Tetiana | Skriv inn beløp, lukk skjemaet og åpne det etter brukerbytte | Beløpsfeltet er tomt ved ny åpning | Bestått etter retting | Beløpet ble først stående, men ble nullstilt etter retting og ny test. |
| APP-10 | Tetiana | Legg til septemberutgift mens oversikten viser oktober | Transaksjonen vises og saldoen synker, men oktoberutgiftene er uendret | Bestått etter retting | Septemberutgiften ble først regnet med i oktober. Månedsfiltreringen ble rettet og testet på nytt. |
| APP-11 | Tetiana | Vis et beløp med øre og et beløp uten øre | 349,50 kr vises med øre; hele kroner vises uten desimaler | Bestått etter retting | 349,50 kr ble først vist avrundet som 350 kr. Formateringen ble rettet og kontrollert på nytt. |
| DB-01 | Mathias/Emilie | Kjør SQL-skriptet i en tom database | Tabeller og eksempeldata opprettes uten feil | Ikke startet | |
| DB-02 | Emilie | Prøv å lagre ugyldig beløp og ugyldig fremmednøkkel | Databasen avviser ugyldige data | Ikke startet | |
| DB-03 | Mathias | Test saldo ved INSERT og DELETE | Saldo endres riktig og går tilbake ved sletting | Ikke startet | Bare hvis trigger implementeres. |
| API-01 | Lena/Daniela | Opprett og hent en transaksjon via API | Opprettet transaksjon kan hentes ut igjen | Ikke startet | |
| APP-01 | Tetiana/Lena | Legg til transaksjon i appen og last siden på nytt | Transaksjonen vises fortsatt etter oppdatering | Ikke startet | Forutsetter fungerende API og PostgreSQL. |
| APP-02 | Tetiana/Daniela | Endre og slett transaksjon i appen | Liste og saldo viser riktige verdier | Ikke startet | Test bare funksjoner som er implementert. |
| APP-03 | Tetiana | Test appen på smal skjerm med data fra PostgreSQL | Viktige knapper og beløp er synlige | Ikke startet | |
| PERF-01 | Mathias | Sammenlign `EXPLAIN ANALYZE` før/etter indeks | Resultatene dokumenteres, også hvis indeksen ikke hjelper | Ikke startet | |

## Feil og utfordringer

Denne tabellen beholder historikken over **observerte feil**, selv etter at de er rettet.

| Dato | Test-ID | Hva skjedde? | Hvem følger opp? | Løst? |
|---|---|---|---|---|
| 2026-10-15 | UI-03 | Toppmenyen fikk ikke plass på mellomstor skjerm; deler havnet utenfor høyre kant. | Tetiana | Ja – rettet og kontrollert på nytt. |
| 2026-10-15 | UI-04 | Transaksjonstabellen var for bred på smal skjerm; handlingsknappen var vanskelig å nå. | Tetiana | Ja – kortvisning laget og kontrollert på nytt. |
| 2026-10-15 | APP-09 | Beløpet ble stående i skjemaet etter lukking og brukerbytte. | Tetiana | Ja – rettet og testet på nytt. |
| 2026-10-15 | APP-10 | En septemberutgift ble først regnet med i «Månedens utgifter» for oktober. | Tetiana | Ja – månedsfiltrering rettet og testet på nytt. |
| 2026-10-15 | APP-11 | 349,50 kr ble vist avrundet som 350 kr fordi visningen skjulte øre. | Tetiana | Ja – formatering rettet og kontrollert på nytt. |