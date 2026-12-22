
import { useId } from "react";

import { cn } from "../../utils/cn";
import {
  getSupportedTimezones,
  isValidTimezone,
} from "../../utils/timezone";

export default function TimezoneField({
  value = "",
  onChange,
  error,
  required = true,
}) {
  const inputId = useId();
  const helpId = `${inputId}-help`;
  const timezones = getSupportedTimezones();
  const invalidTimezone = Boolean(value) && !isValidTimezone(value);

  return (
    <label htmlFor={inputId} className="block">
      <span className="mb-2 flex items-center gap-1 text-sm font-medium text-slate-200">
        Timezone
        {required && <span className="text-emerald-300">*</span>}
      </span>

      <select
        id={inputId}
        value={value}
        onChange={onChange}
        required={required}
        aria-invalid={Boolean(error || invalidTimezone)}
        aria-describedby={error || invalidTimezone ? helpId : undefined}
        className={cn(
          "h-12 w-full rounded-xl border bg-slate-950/60 px-4 text-sm text-white outline-none transition focus:ring-4",
          error || invalidTimezone
            ? "border-rose-400/60 focus:border-rose-300 focus:ring-rose-400/10"
            : "border-slate-700/80 focus:border-emerald-400/70 focus:ring-emerald-400/10",
        )}
      >
        <option value="" className="bg-slate-950">
          Select a timezone
        </option>

        {value && !timezones.includes(value) && (
          <option value={value} className="bg-slate-950">
            {value}
          </option>
        )}

        {timezones.map((timezone) => (
          <option
            key={timezone}
            value={timezone}
            className="bg-slate-950"
          >
            {timezone.replaceAll("_", " ")}
          </option>
        ))}
      </select>

      {(error || invalidTimezone) && (
        <span
          id={helpId}
          className="mt-2 block text-xs text-rose-300"
        >
          {error || "Enter a valid IANA timezone identifier."}
        </span>
      )}

      {!error && !invalidTimezone && (
        <span id={helpId} className="mt-2 block text-xs text-slate-500">
          Select the timezone used for your team's schedules.
        </span>
      )}
    </label>
  );
}
