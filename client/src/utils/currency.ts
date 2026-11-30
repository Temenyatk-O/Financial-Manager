export function formatCurrency(amount: number, currency = 'USD', lang = 'EN'): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const locale = lang === 'ES' ? 'es-ES' : 'en-US';
  const safeCurrency = /^[A-Z]{3}$/.test(currency) ? currency : 'USD';

  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: safeCurrency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(safeAmount);
  } catch {
    return `$${safeAmount.toFixed(2)}`;
  }
}
