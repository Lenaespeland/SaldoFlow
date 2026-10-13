# SaldoFlow 💳🌊

> En enkel og oversiktlig studentøkonomi-applikasjon utviklet for emnet **DAT2000 (Gruppe 2, Høsten 2026)**.

---

## 👥 Prosjektdeltakere (Gruppe 2)
- **Lena Espeland** (284862) – Prosjektleder og dokumentansvarlig
- **Emilie Henanger Vassnes** (285262) – Databasedesign og ER-modell
- **Mathias Sørhaug** (162806) – Databasedesign og PostgreSQL
- **Daniela Alexandra Milano Bonillo** (286293) – Funksjonalitet og CRUD-operasjoner
- **Tetiana Sobystianska** (284868) – Prosjektplan og tidslinje

---

## 🎯 Om SaldoFlow
SaldoFlow er utviklet for studenter og unge voksne for å gi helhetlig oversikt over økonomien på ett samlet sted:
- **Kontoer & Saldo**: Brukskonto, sparekonto, BSU og kredittkort.
- **Transaksjoner**: Registrere inntekter og utgifter med dato, konto, beløp og beskrivelse.
- **Budsjettstyring**: Beløpsgrenser per kategori (leie, mat, transport, pensum, fritid osv.).
- **Sparemål**: Visuell fremdrift mot mål som boligkjøp (egenkapital) og sertifikat.
- **PostgreSQL Database**: Relasjonsmodell med 6 normaliserte tabeller opprettet i pgAdmin 4.

---

## 🗄️ Databasestruktur (PostgreSQL / pgAdmin 4)
Systemet er strukturert i henhold til ER-modellen i prosjektdokumentet:

1. `bruker` (`bruker_id`, `navn`, `epost`)
2. `konto` (`konto_id`, `bruker_id`, `kontonavn`, `kontotype`, `saldo`)
3. `kategori` (`kategori_id`, `navn`, `type` ['inntekt', 'utgift'])
4. `transaksjon` (`transaksjon_id`, `konto_id`, `kategori_id`, `belop`, `dato`, `beskrivelse`)
5. `budsjett` (`budsjett_id`, `bruker_id`, `kategori_id`, `belopsgrense`, `maaned`)
6. `sparemaal` (`sparemaal_id`, `bruker_id`, `navn`, `maalbelop`, `oppspart_belop`)

---

## 🚀 Kjøre prosjektet lokalt

### Forutsetninger
- Node.js (v18+)

### Installasjon og start
```bash
# 1. Klon eller åpne mappen
cd c:\USN\DAT2000\saldoflow

# 2. Installer avhengigheter (hvis ikke allerede installert)
npm install

# 3. Start utviklingsserveren
npm run dev
```

Applikasjonen vil starte på `http://localhost:3000`.

### Bygg for produksjon
```bash
npm run build
```

---

## 🎨 Design & Brukeropplevelse
- Bygget med **React 19**, **TypeScript**, **Vite** og **Tailwind CSS**.
- **Skall med tomt utgangspunkt**: Starter med et rent, tomt skall klart for nye registreringer, med enkel mulighet til å slå over til eksempeldataene fra kravspesifikasjonen (Lena Espeland, 12 450 kr tilgjengelig, 25 000 kr inntekt, osv.).
- **Ekte CRUD-støtte**: Legg til nye transaksjoner, filtrer og slett poster med dynamisk forhåndsvisning av tilhørende SQL `INSERT`- og `DELETE`-setninger.
- **pgAdmin / Skjema-visning**: Innebygd fane som viser alle tabeller, primær-/fremmednøkler, DDL SQL-skript til pgAdmin 4 og REST API-eksempel i Node.js.
