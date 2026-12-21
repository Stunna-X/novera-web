export const jobStatusOptions = Object.freeze([
  { value: "draft", label: "Draft" },
  { value: "scheduled", label: "Scheduled" },
  { value: "dispatched", label: "Dispatched" },
  { value: "in_progress", label: "In progress" },
  { value: "on_hold", label: "On hold" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
]);

export const allowedJobStatusTransitions = Object.freeze({
  draft: ["scheduled", "cancelled"],
  scheduled: ["dispatched", "in_progress", "on_hold", "cancelled"],
  dispatched: ["in_progress", "on_hold", "cancelled"],
  in_progress: ["on_hold", "completed", "cancelled"],
  on_hold: ["scheduled", "dispatched", "in_progress", "cancelled"],
  completed: [],
  cancelled: [],
});

export function isTerminalJobStatus(status) {
  return status === "completed" || status === "cancelled";
}

export const jobPriorityOptions = Object.freeze([
  { value: "low", label: "Low" },
  { value: "normal", label: "Normal" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
]);

export function getJobStatusLabel(status) {
  return (
    jobStatusOptions.find((option) => option.value === status)?.label ||
    humanize(status)
  );
}

export function getJobPriorityLabel(priority) {
  return (
    jobPriorityOptions.find((option) => option.value === priority)?.label ||
    humanize(priority)
  );
}

export function humanize(value) {
  if (!value) return "—";

  return String(value)
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

export function formatDateTime(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

export function toDateTimeFieldValue(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${day}/${month}/${year}|${hours}:${minutes}`;
}

export function parseDateTimeFieldValue(value) {
  if (!value) return null;

  const [datePart, timePart] = String(value).split("|");

  if (!datePart || !timePart) return null;

  const dateMatch = datePart.match(
    /^(\d{2})\/(\d{2})\/(\d{4})$/
  );

  const timeMatch = timePart.match(
    /^([01]\d|2[0-3]):([0-5]\d)$/
  );

  if (!dateMatch || !timeMatch) return null;

  const [, dayText, monthText, yearText] = dateMatch;
  const [, hoursText, minutesText] = timeMatch;

  const day = Number(dayText);
  const month = Number(monthText);
  const year = Number(yearText);
  const hours = Number(hoursText);
  const minutes = Number(minutesText);

  const date = new Date(
    year,
    month - 1,
    day,
    hours,
    minutes,
    0,
    0
  );

  // Reject impossible dates such as 31/02/2026.
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

export function toApiDateTime(value) {
  const date = parseDateTimeFieldValue(value);

  return date ? date.toISOString() : null;
}

export function formatDecimal(value, maximumFractionDigits = 2) {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  const number = Number(value);

  if (!Number.isFinite(number)) return "—";

  return new Intl.NumberFormat(undefined, {
    maximumFractionDigits,
  }).format(number);
}

export function truncateId(value, length = 8) {
  if (!value) return "—";

  const text = String(value);

  if (text.length <= length) return text;

  return `${text.slice(0, length)}…`;
}
