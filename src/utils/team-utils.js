export const WORKFORCE_STATUSES = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "on_leave", label: "On leave" },
  { value: "suspended", label: "Suspended" },
];

export const EMPLOYMENT_TYPES = [
  { value: "", label: "Not specified" },
  { value: "full_time", label: "Full-time" },
  { value: "part_time", label: "Part-time" },
  { value: "contractor", label: "Contractor" },
  { value: "casual", label: "Casual" },
  { value: "intern", label: "Intern" },
];

export function updateTeamFilters(filters, key, value) {
  const next = { ...filters, [key]: value };

  if (key === "availableOnly" && value) {
    next.status = "";
    next.includeInactive = false;
  }

  if (key === "status" && value && value !== "active") {
    next.availableOnly = false;
  }

  if (key === "includeInactive" && value) {
    next.availableOnly = false;
  }

  return next;
}

export function teamMemberName(member) {
  return member?.full_name?.trim() || "Team member";
}

export function humanizeTeamValue(value, fallback = "Not specified") {
  if (!value) return fallback;

  return String(value)
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function optionalText(value) {
  const text = String(value ?? "").trim();
  return text || null;
}

export function buildWorkforcePayload(values) {
  return {
    full_name: String(values.fullName ?? "").trim(),
    job_title: optionalText(values.jobTitle),
    employment_type: optionalText(values.employmentType),
    phone: optionalText(values.phone),
    status: values.status || "active",
  };
}

export function profileToFormValues(profile) {
  return {
    fullName: profile?.full_name || "",
    jobTitle: profile?.job_title || "",
    employmentType: profile?.employment_type || "",
    phone: profile?.phone || "",
    status: profile?.status || "active",
  };
}
