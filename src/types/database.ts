/**
 * SaldoFlow — Database-modeller iht. PostgreSQL-skjemaet i DAT2000 Arbeidskrav Del A
 * Tabeller: Bruker, Konto, Kategori, Transaksjon, Budsjett, Sparemaal
 */

export interface Bruker {
  bruker_id: number;
  navn: string;
  epost: string;
}

export type Kontotype = 'Brukskonto' | 'Sparekonto' | 'BSU' | 'Kredittkort' | string;

export interface Konto {
  konto_id: number;
  bruker_id: number;
  kontonavn: string;
  kontotype: Kontotype;
  saldo: number;
}

export type KategoriType = 'inntekt' | 'utgift';

export interface Kategori {
  kategori_id: number;
  navn: string;
  type: KategoriType;
  farge?: string;
  ikon?: string;
}

export interface Transaksjon {
  transaksjon_id: number;
  konto_id: number;
  kategori_id: number;
  belop: number;
  dato: string; // YYYY-MM-DD
  beskrivelse: string;
}

export interface Budsjett {
  budsjett_id: number;
  bruker_id: number;
  kategori_id: number;
  belopsgrense: number;
  maaned: string; // YYYY-MM-01
}

export interface Sparemaal {
  sparemaal_id: number;
  bruker_id: number;
  navn: string;
  maalbelop: number;
  oppspart_belop: number;
}

// Berikede modeller for visning i UI
export interface EnrichedTransaksjon extends Transaksjon {
  kontoNavn?: string;
  kategoriNavn?: string;
  kategoriType?: KategoriType;
}

export interface EnrichedBudsjett extends Budsjett {
  kategoriNavn?: string;
  faktiskBrukt: number;
}
