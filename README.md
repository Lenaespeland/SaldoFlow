# SaldoFlow

En oversiktlig studentøkonomi-applikasjon utviklet for emnet DAT2000 (Gruppe 2, Høsten 2026).

---

## Prosjektdeltakere (Gruppe 2)
- Lena Espeland (284862) – Prosjektleder og dokumentansvarlig
- Emilie Henanger Vassnes (285262) – Databasedesign og ER-modell
- Mathias Sørhaug (162806) – Databasedesign og PostgreSQL
- Daniela Alexandra Milano Bonillo (286293) – Funksjonalitet og CRUD-operasjoner
- Tetiana Sobystianska (284868) – Prosjektplan og tidslinje

---

## Om SaldoFlow
SaldoFlow er et budsjett- og økonomiverktøy tilpasset studenter og unge voksne for å gi helhetlig oversikt over økonomien på ett samlet sted:
- Kontoer og saldo: Brukskonto, sparekonto, BSU og kredittkort.
- Transaksjoner: Registrering av inntekter og utgifter med dato, konto, beløp og beskrivelse.
- Budsjettstyring: Beløpsgrenser per kategori (leie, mat, transport, pensum, fritid osv.).
- Sparemål: Visuell oppfølging mot mål som boligsparing (egenkapital) og sertifikat.
- PostgreSQL database: Relasjonsmodell med 6 normaliserte tabeller tilpasset pgAdmin 4.

---

## Forutsetninger (Systemkrav)
Før du starter må du ha følgende installert på maskinen:
- Git: Versjonskontrollsystem ([git-scm.com](https://git-scm.com/))
- Node.js: Versjon 18 eller nyere ([nodejs.org](https://nodejs.org/))
- npm: Følger med automatisk ved installasjon av Node.js
- Kodeeditor: Visual Studio Code anbefales

---

## Steg-for-steg: Kom i gang fra Dag 1

### Steg 1: Klon prosjektet
Åpne en terminal (for eksempel PowerShell eller Bash) og klon prosjektet fra GitHub:
```bash
git clone https://github.com/Mathiassor/saldoflow.git
cd saldoflow
```

### Steg 2: Installer avhengigheter (dependencies)
Installer alle nødvendige pakker definert i [package.json](package.json):
```bash
npm install
```
Dette laster ned React 19, TypeScript, Vite, Tailwind CSS og ikonpakken Lucide React inn i mappen `node_modules`.

### Steg 3: Start lokal utviklingsserver
Start Vite-utviklingsserveren med:
```bash
npm run dev
```

### Steg 4: Åpne applikasjonen
Etter at serveren har startet, åpner du nettleseren på:
```text
http://localhost:3000
```
Her kan du se og teste applikasjonen lokalt med direkte oppdateringer (Hot Module Replacement) når du gjør endringer i koden.

---

## Git-arbeidsflyt: Branches og Samarbeid

For å unngå overskriving og feil skal ingen kode direkte på `main`-grenen. Alt nytt arbeid skal gjøres i egne branches (arbeidsgrener).

### Regel for branch-navn
Bruk et beskrivende prefiks og navn:
- `feature/beskrivelse` for ny funksjonalitet (f.eks. `feature/sparemaal-kalkulator`)
- `fix/beskrivelse` for feilrettinger (f.eks. `fix/transaksjon-validering`)
- `docs/beskrivelse` for dokumentasjon og README-endringer

---

### Steg 1: Oppdater lokal main før du lager ny branch
Før du starter på en ny oppgave, må du alltid sørge for at din lokale `main` har det nyeste innholdet fra GitHub:
```bash
# Bytt til main
git checkout main

# Hent inn siste endringer fra remote (GitHub)
git pull origin main
```

---

### Steg 2: Opprett og bytt til en ny branch
Opprett din egen branch basert på den oppdaterte `main`:
```bash
git checkout -b feature/mitt-funksjonsnavn
```
Alternativt med nyere Git-syntaks:
```bash
git switch -c feature/mitt-funksjonsnavn
```

For å bekrefte hvilken branch du står i:
```bash
git branch
```
(Den aktive branchen er markert med en stjerne).

---

### Steg 3: Gjør endringer og lagre med commits
Gjør endringene dine i koden. Når du er klar til å lagre et delsteg:

1. Se hvilke filer som er endret:
   ```bash
   git status
   ```

2. Legg til filene du vil inkludere i committen:
   ```bash
   git add .
   ```
   (Eller spesifikke filer med `git add sti/til/fil`).

3. Lag en commit med en tydelig melding på norsk eller engelsk:
   ```bash
   git commit -m "Legg til filtrering på transaksjonslisten"
   ```

---

### Steg 4: Hent siste innhold fra main inn i din branch
Mens du jobber på din branch, kan andre deltakere ha merget endringer inn i `main`. For å unngå store konflikter senere bør du jevnlig hente inn siste `main` til din branch:

#### Fremgangsmåte (anbefalt):
```bash
# 1. Hent siste oppdateringer fra GitHub uten å bytte branch
git fetch origin

# 2. Slå sammen endringene fra origin/main inn i din nåværende branch
git merge origin/main
```

#### Alternativ fremgangsmåte via lokal main:
```bash
# 1. Bytt til main og hent det nyeste
git checkout main
git pull origin main

# 2. Bytt tilbake til din egen branch
git checkout feature/mitt-funksjonsnavn

# 3. Slå sammen lokal main inn i din branch
git merge main
```

#### Dersom det oppstår merge-konflikter:
1. Git vil markere hvilke filer som har konflikter.
2. Åpne de aktuelle filene i VS Code og velg hvilke endringer som skal beholdes (Current Change, Incoming Change, eller begge).
3. Lagre filene, kjør:
   ```bash
   git add .
   git commit -m "Los merge-konflikt med main"
   ```

---

### Steg 5: Last opp (push) branchen til GitHub
Første gang du pusher en ny branch:
```bash
git push -u origin feature/mitt-funksjonsnavn
```
Påfølgende ganger i samme branch holder det å skrive:
```bash
git push
```

---

### Steg 6: Opprett Pull Request (PR) og merge
1. Gå inn på prosjektets repository på GitHub.
2. Du vil se et gult banner med forslag om "Compare & pull request" for din nylig pushede branch.
3. Klikk på knappen, beskriv hva du har gjort, og opprett din Pull Request mot `main`.
4. Be et annet gruppemedlem se over koden (Code Review).
5. Når PR er godkjent, merges den inn i `main`.
6. Rydd opp lokalt ved å bytte tilbake til `main` og hente de nye endringene:
   ```bash
   git checkout main
   git pull origin main
   git branch -d feature/mitt-funksjonsnavn
   ```

---

## Skript og Nyttige Kommandoer

- `npm run dev`: Starter lokal utviklingsserver med hurtigoppdatering (port 3000).
- `npm run build`: Kjører TypeScript-typekontroll og bygger applikasjonen for produksjon.
- `npm run preview`: Forhåndsviser det ferdige produksjonsbygget lokalt.

---

## Databasestruktur (PostgreSQL / pgAdmin 4)
Systemet er strukturert i henhold til ER-modellen i prosjektdokumentet med 6 tabeller:

1. `bruker` (`bruker_id`, `navn`, `epost`)
2. `konto` (`konto_id`, `bruker_id`, `kontonavn`, `kontotype`, `saldo`)
3. `kategori` (`kategori_id`, `navn`, `type` ['inntekt', 'utgift'])
4. `transaksjon` (`transaksjon_id`, `konto_id`, `kategori_id`, `belop`, `dato`, `beskrivelse`)
5. `budsjett` (`budsjett_id`, `bruker_id`, `kategori_id`, `belopsgrense`, `maaned`)
6. `sparemaal` (`sparemaal_id`, `bruker_id`, `navn`, `maalbelop`, `oppspart_belop`)

SQL-oppsett og tabellskript finnes tilgjengelig direkte i applikasjonens innebygde databasevisning.

---

## Teknologistakk
- Frontend: React 19, TypeScript, Vite
- Styling: Tailwind CSS
- Ikoner: Lucide React
- Database: PostgreSQL (administrert via pgAdmin 4)

