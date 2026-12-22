import { getAllCountries } from "countries-and-timezones";

const FALLBACK_TIMEZONES = ["Africa/Lagos", "UTC"];
const COUNTRY_DATA = Object.values(getAllCountries());

const COUNTRY_TIMEZONE_OVERRIDES = {
  Ethiopia: ["Africa/Addis_Ababa"],
  Ghana: ["Africa/Accra"],
  "Democratic Republic of the Congo": [
    "Africa/Kinshasa",
    "Africa/Lubumbashi",
  ],
  "Republic of the Congo": ["Africa/Brazzaville"],
};

function normalizeCountry(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

export function isValidTimezone(timezone) {
  if (typeof timezone !== "string" || !timezone.trim()) {
    return false;
  }

  try {
    new Intl.DateTimeFormat("en", {
      timeZone: timezone.trim(),
    });
    return true;
  } catch {
    return false;
  }
}

export function getBrowserTimezone() {
  try {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return isValidTimezone(timezone) ? timezone : "UTC";
  } catch {
    return "UTC";
  }
}

export function getCountryTimezones(country) {
  const normalizedCountry = normalizeCountry(country);

  if (!normalizedCountry) return [];

  const override = Object.entries(COUNTRY_TIMEZONE_OVERRIDES).find(
    ([name]) => normalizeCountry(name) === normalizedCountry,
  );

  if (override) {
    return override[1].filter(isValidTimezone);
  }

  const countryData = COUNTRY_DATA.find(
    (entry) =>
      normalizeCountry(entry.name) === normalizedCountry ||
      normalizeCountry(entry.id) === normalizedCountry,
  );

  return countryData
    ? countryData.timezones.filter(isValidTimezone)
    : [];
}

export function getCountryTimezone(country) {
  return getCountryTimezones(country)[0] || null;
}

export function getSuggestedTimezone(
  country,
  browserTimezone = getBrowserTimezone(),
) {
  return (
    getCountryTimezone(country) ||
    (isValidTimezone(browserTimezone) ? browserTimezone.trim() : "UTC")
  );
}

export function getSupportedTimezones() {
  try {
    if (typeof Intl.supportedValuesOf === "function") {
      return [
        ...new Set([
          ...Intl.supportedValuesOf("timeZone"),
          ...FALLBACK_TIMEZONES,
        ]),
      ].sort((a, b) => a.localeCompare(b));
    }
  } catch {
    // Use fallback options when timezone enumeration is unavailable.
  }

  return FALLBACK_TIMEZONES;
}
