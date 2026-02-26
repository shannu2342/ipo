// Extract upper price from price band like "₹320 - ₹340" => 340
export function getUpperPrice(priceBand: string): number {
  const matches = priceBand.match(/[\d,]+/g);
  if (!matches || matches.length === 0) return 0;
  const last = matches[matches.length - 1].replace(/,/g, "");
  return Number(last) || 0;
}

// Calculate GMP percentage: (gmp / upperPrice) * 100
export function getGmpPercentage(gmp: number, priceBand: string): string {
  const upper = getUpperPrice(priceBand);
  if (upper === 0) return "0";
  return ((gmp / upper) * 100).toFixed(1);
}
