/**
 * Formateringsfunksjoner for SaldoFlow iht. norsk standard og prosjektdokumentasjon
 */

export function formatCurrency(amount: number, includeDecimals?: boolean): string {
  const showDecimals =
    includeDecimals ?? Math.abs(Math.round(amount * 100) % 100) !== 0;

  const formatted = new Intl.NumberFormat('no-NO', {
    style: 'decimal',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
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
