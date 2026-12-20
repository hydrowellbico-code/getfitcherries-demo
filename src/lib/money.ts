/**
 * Shopify `money` filter: formats an amount in cents with a store money format string
 * (`€{{amount_with_comma_separator}}`, `{{amount_with_space_separator}} kr`, `${{amount}}`, `CHF {{amount}}`…).
 * Same rules as Shopify's Liquid filter / theme `formatMoney()`.
 */
export function formatMoney(cents: number, format: string): string {
  const value = Math.round(cents);
  const withDelimiters = (precision: number, thousands: string, decimal: string) => {
    const fixed = (Math.abs(value) / 100).toFixed(precision);
    const [int, dec] = fixed.split(".");
    const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, thousands);
    return (value < 0 ? "-" : "") + grouped + (dec ? decimal + dec : "");
  };
  return format.replace(/\{\{\s*(\w+)\s*\}\}/, (_, placeholder: string) => {
    switch (placeholder) {
      case "amount":
        return withDelimiters(2, ",", ".");
      case "amount_no_decimals":
        return withDelimiters(0, ",", ".");
      case "amount_with_comma_separator":
        return withDelimiters(2, ".", ",");
      case "amount_no_decimals_with_comma_separator":
        return withDelimiters(0, ".", ",");
      case "amount_with_space_separator":
        return withDelimiters(2, " ", ",");
      case "amount_no_decimals_with_space_separator":
        return withDelimiters(0, " ", "");
      case "amount_with_period_and_space_separator":
        return withDelimiters(2, " ", ".");
      case "amount_with_apostrophe_separator":
        return withDelimiters(2, "'", ".");
      default:
        return withDelimiters(2, ",", ".");
    }
  });
}
