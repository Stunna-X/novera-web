import { Temporal } from "@js-temporal/polyfill";
import { isValidTimezone } from "./timezone.js";

const EMPTY_VALUE = "\u2014";

function resolveTimezone(timezone) {
  return isValidTimezone(timezone) ? timezone.trim() : "UTC";
}

function parseInstant(value) {
  if (!value) return null;

  try {
    return Temporal.Instant.from(String(value));
  } catch {
    return null;
  }
}

export function toJobScheduleFieldValue(value, timezone) {
  const instant = parseInstant(value);
  if (!instant) return "";

  try {
    const local = instant.toZonedDateTimeISO(resolveTimezone(timezone));

    const day = String(local.day).padStart(2, "0");
    const month = String(local.month).padStart(2, "0");
    const year = String(local.year);
    const hours = String(local.hour).padStart(2, "0");
    const minutes = String(local.minute).padStart(2, "0");

    return `${day}/${month}/${year}|${hours}:${minutes}`;
  } catch {
    return "";
  }
}

export function parseJobScheduleFieldValue(value, timezone) {
  if (!value) return null;

  const [datePart, timePart] = String(value).split("|");

  const dateMatch = datePart?.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  const timeMatch = timePart?.match(/^([01]\d|2[0-3]):([0-5]\d)$/);

  if (!dateMatch || !timeMatch) return null;

  const [, day, month, year] = dateMatch;
  const [, hour, minute] = timeMatch;

  try {
    const localDateTime = Temporal.PlainDateTime.from(
      {
        year: Number(year),
        month: Number(month),
        day: Number(day),
        hour: Number(hour),
        minute: Number(minute),
      },
      { overflow: "reject" },
    );

    return localDateTime
      .toZonedDateTime(resolveTimezone(timezone), {
        disambiguation: "reject",
      })
      .toInstant();
  } catch {
    // Reject invalid calendar dates and ambiguous/nonexistent local times.
    return null;
  }
}

export function toJobScheduleApiDateTime(value, timezone) {
  const instant = parseJobScheduleFieldValue(value, timezone);

  return instant
    ? instant.toString({ smallestUnit: "millisecond" })
    : null;
}

export function formatJobScheduleDateTime(value, timezone) {
  const instant = parseInstant(value);
  if (!instant) return EMPTY_VALUE;

  try {
    return instant
      .toZonedDateTimeISO(resolveTimezone(timezone))
      .toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      });
  } catch {
    return EMPTY_VALUE;
  }
}
