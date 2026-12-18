import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router";

import AccessDenied from "../../components/feedback/AccessDenied";
import WorkforceProfileForm from "../../components/teams/WorkforceProfileForm";
import Alert from "../../components/ui/Alert";
import WorkspaceEmptyState from "../../components/workspace/WorkspaceEmptyState";
import useWorkspace from "../../hooks/useWorkspace";
import { createWorkforceProfile } from "../../services/workforce-service";
import {
  getApiErrorMessage,
  getApiFieldErrors,
} from "../../utils/api-errors";
import { buildWorkforcePayload } from "../../utils/team-utils";

const initialValues = {
  fullName: "",
  jobTitle: "",
  employmentType: "",
  phone: "",
  status: "active",
};

export default function CreateTeamMemberPage() {
  const navigate = useNavigate();
  const {
    activeOrganizationId,
    isLoading: workspaceLoading,
    hasPermission,
  } = useWorkspace();

  const canCreateProfile = hasPermission("workforce.create");

  const [values, setValues] = useState(initialValues);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  if (workspaceLoading) {
    return <div className="h-96 animate-pulse rounded-3xl bg-slate-900/60" />;
  }

  if (!activeOrganizationId) {
    return <WorkspaceEmptyState returnTo="/teams/new" />;
  }

  if (!canCreateProfile) {
    return (
      <AccessDenied description="Your workspace role does not allow workforce profiles to be created." />
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setFieldErrors({});

    if (!values.fullName.trim()) {
      setFieldErrors({ full_name: "Enter the employee's full name." });
      return;
    }

    setSubmitting(true);

    try {
      const profile = await createWorkforceProfile(
        activeOrganizationId,
        buildWorkforcePayload(values),
      );

      navigate(`/teams/${profile.id}`);
    } catch (requestError) {
      setError(requestError);
      setFieldErrors(getApiFieldErrors(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          to="/teams"
          className="grid h-10 w-10 place-items-center rounded-xl border border-slate-700 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          aria-label="Back to teams"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">
            Workforce
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-white">
            Add employee
          </h1>
        </div>
      </div>

      {error ? (
        <Alert variant="error">
          {getApiErrorMessage(error, "Unable to create the employee.")}
        </Alert>
      ) : null}

      <WorkforceProfileForm
        values={values}
        onChange={setValues}
        onSubmit={handleSubmit}
        fieldErrors={fieldErrors}
        submitting={submitting}
        submitLabel="Add employee"
      />
    </div>
  );
}
