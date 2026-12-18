import { Save } from "lucide-react";
import { Link } from "react-router";

import Button from "../ui/Button";
import SelectField from "../ui/SelectField";
import TextField from "../ui/TextField";
import { EMPLOYMENT_TYPES, WORKFORCE_STATUSES } from "../../utils/team-utils";

export default function WorkforceProfileForm({
  values,
  onChange,
  onSubmit,
  fieldErrors = {},
  submitting = false,
  submitLabel = "Save employee",
  cancelTo = "/teams",
}) {
  function change(field) {
    return (event) => {
      onChange({ ...values, [field]: event.target.value });
    };
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <section className="rounded-2xl border border-slate-800 bg-slate-900/55 p-5 sm:p-6">
        <div className="border-b border-slate-800 pb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">
            Employee profile
          </p>
          <h2 className="mt-2 text-lg font-semibold text-white">
            Employee details
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Add a field employee to your workforce. They do not need a Novera
            account to be assigned to jobs.
          </p>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <TextField
            className="md:col-span-2"
            label="Full name"
            value={values.fullName}
            onChange={change("fullName")}
            required
            error={fieldErrors.full_name}
            placeholder="Enter employee's full name"
          />

          <TextField
            label="Job title"
            value={values.jobTitle}
            onChange={change("jobTitle")}
            maxLength={120}
            placeholder="e.g. Drilling supervisor"
            error={fieldErrors.job_title}
          />

          <SelectField
            label="Employment type"
            value={values.employmentType}
            onChange={change("employmentType")}
            error={fieldErrors.employment_type}
          >
            {EMPLOYMENT_TYPES.map((option) => (
              <option key={option.value || "blank"} value={option.value}>
                {option.label}
              </option>
            ))}
          </SelectField>

          <TextField
            label="Phone"
            value={values.phone}
            onChange={change("phone")}
            maxLength={50}
            placeholder="+234..."
            error={fieldErrors.phone}
          />

          <SelectField
            label="Employee status"
            value={values.status}
            onChange={change("status")}
            error={fieldErrors.status}
          >
            {WORKFORCE_STATUSES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </SelectField>
        </div>
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link
          to={cancelTo}
          className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-700 px-4 text-sm font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-white"
        >
          Cancel
        </Link>

        <Button type="submit" loading={submitting}>
          <Save className="h-4 w-4" /> {submitLabel}
        </Button>
      </div>
    </form>
  );
}
