export function normalizeDecimalInput(value, { allowNegative = false } = {}) {
  const cleaned = String(value ?? "")
    .replace(/,/g, "")
    .replace(allowNegative ? /[^0-9.-]/g : /[^0-9.]/g, "");

  const sign = allowNegative && cleaned.startsWith("-") ? "-" : "";
  const unsigned = cleaned.replace(/-/g, "");
  const [whole = "", ...fractionParts] = unsigned.split(".");
  const fraction = fractionParts.join("").slice(0, 3);

  if (unsigned.includes(".")) return `${sign}${whole}.${fraction}`;
  return `${sign}${whole}`;
}

export function toApiDecimal(value, fallback = null) {
  if (value === null || value === undefined || value === "") return fallback;
  const normalized = String(value).replace(/,/g, "");
  const numeric = Number(normalized);
  return Number.isFinite(numeric) ? normalized : fallback;
}

export function formatQuantity(value, unit = "") {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return "—";

  const formatted = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 3,
  }).format(numeric);

  return unit ? `${formatted} ${unit}` : formatted;
}
