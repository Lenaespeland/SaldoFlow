# Lokal PostgreSQL-oppsett for SaldoFlow

Denne guiden setter opp SaldoFlow på én utviklermaskin. Hvert gruppemedlem kjører sin egen PostgreSQL-server og sin egen database lokalt. **Data synkroniseres ikke mellom gruppemedlemmene**; GitHub deler kode, ikke innholdet i lokale databaser.

## 1. Installer og start PostgreSQL

1. Installer PostgreSQL hvis det ikke allerede er installert. pgAdmin 4 er et administrasjonsverktøy; det erstatter ikke selve PostgreSQL-serveren.
2. Åpne pgAdmin 4 og koble til din lokale server. Serveren må være startet.
3. Noter brukernavnet og passordet du bruker for PostgreSQL-serveren. Ikke send passordet til gruppen eller legg det i GitHub.

Standardverdiene i resten av guiden er `127.0.0.1`, port `5432` og brukeren `postgres`. Hvis din installasjon bruker andre verdier, bruk dem i `.env` senere.

## 2. Opprett en egen database

I pgAdmin:

1. Utvid serveren i venstremenyen.
2. Høyreklikk **Databases** → **Create** → **Database…**.
3. Skriv `økonomi` som database-navn, med små bokstaver, og velg din PostgreSQL-bruker som eier.
4. Trykk **Save**.

Bruk nøyaktig samme skrivemåte i `.env`. PostgreSQL håndterer store/små bokstaver i databaseidentifikatorer på en måte som kan gi forvirring; bruk derfor det viste navnet `økonomi` uten anførselstegn.

> Har du allerede en database med data? Ikke slett den. Opprett heller en ny database for SaldoFlow, eller få hjelp til å migrere det eksisterende skjemaet først.

## 3. Opprett tabellene

1. I pgAdmin, velg den nye databasen `økonomi`.
2. Høyreklikk databasen og åpne **Query Tool**.
3. Åpne prosjektfilen [schema.sql](../database/schema.sql), kopier hele innholdet og lim det inn i Query Tool.
4. Trykk **Execute** (lyn-ikonet / F5).
5. Kontroller at spørringen ble fullført uten feil.
6. Høyreklikk **Schemas** → **Refresh**, og utvid `public` → **Tables**. Du skal se `bruker`, `konto`, `kategori`, `transaksjon`, `budsjett` og `sparemaal`.

`schema.sql` er laget for det Express API-et prosjektet bruker. Bruk dette skriptet — et eldre skjema med andre kolonnenavn passer ikke til API-et.

## 4. Hent prosjektet og installer pakkene

Åpne PowerShell i VS Code, og gå til prosjektmappen. Hvis prosjektet allerede er klonet, oppdater først til siste `main` etter at egne endringer er lagret. For en ny klone:

```powershell
git clone https://github.com/Lenaespeland/SaldoFlow.git
cd saldoflow
npm install
```

Kjør `npm install` også hvis du har klonet prosjektet tidligere og nye API-avhengigheter må installeres.

## 5. Opprett din lokale `.env`

Kopier eksempelkonfigurasjonen:

```powershell
Copy-Item .env.example .env
```

Åpne `.env` i VS Code og angi dine egne tilkoblingsverdier:

```env
DB_HOST=127.0.0.1
DB_PORT=5432
DB_NAME=økonomi
DB_USER=postgres
DB_PASSWORD=DITT_EGET_POSTGRESQL_PASSORD
DB_SSL=false
API_PORT=3001
```

Bytt `DB_PASSWORD` med passordet ditt. Hvis du valgte en annen PostgreSQL-bruker, endre `DB_USER`. Ikke sett anførselstegn rundt verdiene, og ikke legg ekte passord i `.env.example`, kode, skjermbilder eller Git-commit. `.env` er lagt i `.gitignore` og skal forbli lokal.

## 6. Legg inn eksempeldata

Kjør dette én gang fra prosjektmappen:

```powershell
npm run db:seed
```

Skriptet legger inn demo-brukere, kontoer, kategorier, transaksjoner, budsjetter og sparemål. Det kan kjøres flere ganger; allerede innlagte demo-poster legges ikke inn på nytt. Eksempeldataene er bare for utvikling og kan slettes fra din egen lokale database ved behov.

## 7. Start appen og API-et

Kontroller at PostgreSQL-serveren fortsatt kjører. Start deretter begge app-prosessene fra prosjektmappen:

```powershell
npm run dev
```

I PowerShell på maskiner der kjøring av `npm.ps1` er blokkert, bruk:

```powershell
npm.cmd run dev
```

La terminalen stå åpen. Kommandoen starter Vite-websiden på port `3000` og Express API-et på port `3001`. Åpne:

- App: http://localhost:3000/
- API/database-kontroll: http://127.0.0.1:3001/api/health

Helsesjekken skal vise `{"status":"ok"}`. Last appen på nytt; startsiden skal hente data fra din lokale database.

## 8. Bekreft at data lagres lokalt

1. I appen, opprett en testtransaksjon via **Ny transaksjon**.
2. I pgAdmin, høyreklikk tabellen `transaksjon` → **View/Edit Data** → **All Rows**, eller kjør:

   ```sql
   SELECT transaksjon_id, konto_id, kategori_id, belop, dato, beskrivelse
   FROM transaksjon
   ORDER BY transaksjon_id DESC;
   ```

3. Oppdater resultatet i pgAdmin. Den nye raden skal vises.
4. Kontroller `konto.saldo` for kontoen du brukte. Saldoen endres ved oppretting og reverseres ved sletting.

API-et oppdaterer saldo i samme database-transaksjon som transaksjonen. **Ikke legg til en saldo-trigger i tillegg**, fordi det kan føre til at saldoen endres dobbelt.

## Feilsøking

- **«database does not exist»**: Kontroller stavemåten til `DB_NAME` mot navnet under Databases i pgAdmin. For denne guiden er det `økonomi`.
- **«password authentication failed»**: Kontroller `DB_USER` og `DB_PASSWORD` i din lokale `.env`.
- **«ECONNREFUSED 127.0.0.1:3001»**: API-et kjører ikke. Start appen med `npm run dev` / `npm.cmd run dev`, og la terminalen stå åpen.
- **«Databaseskjemaet mangler…» eller manglende kolonne**: Pass på at Query Tool var åpnet på databasen `økonomi`, og kjør [schema.sql](../database/schema.sql). Hvis databasen allerede har tabeller med et gammelt skjema, ikke kjør destruktive endringer eller slett data — opprett en ny database for dette oppsettet eller be om migreringshjelp.
- **«Fant ingen brukere» / tom app**: Kjør `npm run db:seed` etter at skjemaet er opprettet.
- **`npm` blokkeres av PowerShell**: Bruk `npm.cmd` i stedet for `npm`.

## Hva appen lagrer nå

- Oppretting og sletting av transaksjoner lagres i lokal PostgreSQL.
- Kontosaldo oppdateres i PostgreSQL når transaksjoner opprettes eller slettes.
- Appen leser brukere, kontoer, kategorier, transaksjoner, budsjetter og sparemål fra databasen.
- Noen brukergrensesnittvalg lagres ikke, og budsjett- og sparemålsredigering er ikke koblet til API-et ennå.
