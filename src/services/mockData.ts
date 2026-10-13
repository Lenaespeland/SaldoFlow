import { Bruker, Konto, Kategori, Transaksjon, Budsjett, Sparemaal } from '../types/database';

export const INITIAL_BRUKERE: Bruker[] = [
  { bruker_id: 1, navn: 'Lena Espeland', epost: 'leesp3455@usn.no' },
  { bruker_id: 2, navn: 'Mathias Sørhaug', epost: '162806@usn.no' },
  { bruker_id: 3, navn: 'Emilie Henanger Vassnes', epost: 'emvas3104@usn.no' },
  { bruker_id: 4, navn: 'Daniela Alexandra Milano', epost: 'damil96342@usn.no' },
  { bruker_id: 5, navn: 'Tetiana Sobystianska', epost: 'tesob1303@usn.no' },
];

export const INITIAL_KATEGORIER: Kategori[] = [
  // Utgiftskategorier (fra PDF seksjon 7)
  { kategori_id: 1, navn: 'Leie og bolig', type: 'utgift', farge: '#3b82f6', ikon: 'Home' },
  { kategori_id: 2, navn: 'Mat og dagligvarer', type: 'utgift', farge: '#10b981', ikon: 'ShoppingCart' },
  { kategori_id: 3, navn: 'Transport og reise', type: 'utgift', farge: '#f59e0b', ikon: 'Bus' },
  { kategori_id: 4, navn: 'Fritid og underholdning', type: 'utgift', farge: '#8b5cf6', ikon: 'Film' },
  { kategori_id: 5, navn: 'Kafé og restaurant', type: 'utgift', farge: '#ec4899', ikon: 'Coffee' },
  { kategori_id: 6, navn: 'Abonnement og streaming', type: 'utgift', farge: '#6366f1', ikon: 'Tv' },
  { kategori_id: 7, navn: 'Pensum og studier', type: 'utgift', farge: '#06b6d4', ikon: 'BookOpen' },

  // Inntektskategorier (fra PDF seksjon 7)
  { kategori_id: 10, navn: 'Lønn fra deltidsjobb', type: 'inntekt', farge: '#059669', ikon: 'Briefcase' },
  { kategori_id: 11, navn: 'Studiestøtte / Lånekassen', type: 'inntekt', farge: '#0d9486', ikon: 'GraduationCap' },
  { kategori_id: 12, navn: 'Annen inntekt', type: 'inntekt', farge: '#64748b', ikon: 'PlusCircle' },
];

export const INITIAL_KONTOER: Konto[] = [
  { konto_id: 1, bruker_id: 1, kontonavn: 'Hovedkonto (Brukskonto)', kontotype: 'Brukskonto', saldo: 12450.00 },
  { konto_id: 2, bruker_id: 1, kontonavn: 'Sparekonto Høyrente', kontotype: 'Sparekonto', saldo: 48200.00 },
  { konto_id: 3, bruker_id: 1, kontonavn: 'BSU Boligsparing', kontotype: 'BSU', saldo: 75000.00 },
];

export const INITIAL_TRANSAKSJONER: Transaksjon[] = [
  { transaksjon_id: 1, konto_id: 1, kategori_id: 11, belop: 9400.00, dato: '2026-10-15', beskrivelse: 'Månedlig basislån Lånekassen' },
  { transaksjon_id: 2, konto_id: 1, kategori_id: 10, belop: 15600.00, dato: '2026-10-12', beskrivelse: 'Lønn deltidsjobb Meny' },
  { transaksjon_id: 3, konto_id: 1, kategori_id: 1, belop: 7500.00, dato: '2026-10-01', beskrivelse: 'Husleie studentsamskipnaden' },
  { transaksjon_id: 4, konto_id: 1, kategori_id: 2, belop: 1240.00, dato: '2026-10-05', beskrivelse: 'Ukeshandel Kiwi' },
  { transaksjon_id: 5, konto_id: 1, kategori_id: 2, belop: 1110.00, dato: '2026-10-11', beskrivelse: 'Ukeshandel Rema 1000' },
  { transaksjon_id: 6, konto_id: 1, kategori_id: 3, belop: 850.00, dato: '2026-10-02', beskrivelse: '30-dagers studentbillett Ruter/Vy' },
  { transaksjon_id: 7, konto_id: 1, kategori_id: 4, belop: 650.00, dato: '2026-10-08', beskrivelse: 'Kinobilletter og klatring' },
  { transaksjon_id: 8, konto_id: 1, kategori_id: 5, belop: 349.00, dato: '2026-10-09', beskrivelse: 'Middag på restaurant (seksj. 6.2)' },
  { transaksjon_id: 9, konto_id: 1, kategori_id: 6, belop: 119.00, dato: '2026-10-04', beskrivelse: 'Spotify Student' },
  { transaksjon_id: 10, konto_id: 1, kategori_id: 7, belop: 680.00, dato: '2026-10-03', beskrivelse: 'Pensumbok Databaser (DAT2000)' },
];

export const INITIAL_BUDSJETTER: Budsjett[] = [
  { budsjett_id: 1, bruker_id: 1, kategori_id: 1, belopsgrense: 7500.00, maaned: '2026-10-01' },
  { budsjett_id: 2, bruker_id: 1, kategori_id: 2, belopsgrense: 4000.00, maaned: '2026-10-01' },
  { budsjett_id: 3, bruker_id: 1, kategori_id: 3, belopsgrense: 1200.00, maaned: '2026-10-01' },
  { budsjett_id: 4, bruker_id: 1, kategori_id: 4, belopsgrense: 1500.00, maaned: '2026-10-01' },
  { budsjett_id: 5, bruker_id: 1, kategori_id: 5, belopsgrense: 1000.00, maaned: '2026-10-01' },
  { budsjett_id: 6, bruker_id: 1, kategori_id: 6, belopsgrense: 500.00, maaned: '2026-10-01' },
  { budsjett_id: 7, bruker_id: 1, kategori_id: 7, belopsgrense: 1800.00, maaned: '2026-10-01' },
];

export const INITIAL_SPAREMAAL: Sparemaal[] = [
  { sparemaal_id: 1, bruker_id: 1, navn: 'Egenkapital bolig', maalbelop: 500000.00, oppspart_belop: 300000.00 },
  { sparemaal_id: 2, bruker_id: 1, navn: 'Førerkort klasse B', maalbelop: 20000.00, oppspart_belop: 6000.00 },
  { sparemaal_id: 3, bruker_id: 1, navn: 'Nødfond / Bufferkonto', maalbelop: 30000.00, oppspart_belop: 18500.00 },
];
