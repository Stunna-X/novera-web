export const assetTypeOptions = [
  { value: "equipment", label: "Equipment" },
  { value: "vehicle", label: "Vehicle" },
  { value: "machine", label: "Machine" },
  { value: "tool", label: "Tool" },
  { value: "generator", label: "Generator" },
  { value: "pump", label: "Pump" },
  { value: "other", label: "Other" },
];

export const assetStatusOptions = [
  { value: "available", label: "Available" },
  { value: "in_use", label: "In use" },
  { value: "maintenance", label: "Maintenance" },
];

export function humanizeAssetValue(value, fallback = "Not recorded") {
  if (!value) return fallback;

  return String(value)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function formatAssetDateTime(value, fallback = "Not recorded") {
  if (!value) return fallback;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
