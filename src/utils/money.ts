export function formatMoney(paise: number): string {
  return `₹${(paise / 100).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function parseMoney(value: string): number | null {
  if (!/^\d+(\.\d{1,2})?$/.test(value.trim())) {
    return null;
  }

  const [rupees = "", fraction = ""] = value.trim().split(".");

  return Number(rupees) * 100 + Number(fraction.padEnd(2, "0"));
}