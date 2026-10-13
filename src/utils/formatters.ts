/**
 * Formateringsfunksjoner for SaldoFlow iht. norsk standard og prosjektdokumentasjon
 */

export function formatCurrency(amount: number, includeDecimals = false): string {
  const formatted = new Intl.NumberFormat('no-NO', {
    style: 'decimal',
    minimumFractionDigits: includeDecimals ? 2 : 0,
    maximumFractionDigits: includeDecimals ? 2 : 0,
  }).format(amount);

  return `${formatted} kr`;
}

export function formatDate(dateString: string): string {
  try {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('no-NO', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);
  } catch {
    return dateString;
  }
}

export function formatPercent(value: number): string {
  return `${Math.round(value)} %`;
}
