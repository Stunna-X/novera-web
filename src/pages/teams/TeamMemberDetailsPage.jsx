import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  Edit3,
  Phone,
  Power,
  RefreshCw,
  RotateCcw,
  UserRound,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";

import AccessDenied from "../../components/feedback/AccessDenied";
import WorkforceStatusBadge from "../../components/teams/WorkforceStatusBadge";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import WorkspaceEmptyState from "../../components/workspace/WorkspaceEmptyState";
import useTeamDashboard from "../../hooks/useTeamDashboard";
import useWorkforceProfile from "../../hooks/useWorkforceProfile";
import useWorkspace from "../../hooks/useWorkspace";
import {
  deactivateWorkforceProfile,
  reactivateWorkforceProfile,
} from "../../services/workforce-service";
import { getApiErrorMessage } from "../../utils/api-errors";
import { formatDateTime } from "../../utils/job-utils";
import {
  humanizeTeamValue,
  teamMemberName,
} from "../../utils/team-utils";

function DetailCard({ icon: Icon, label, children }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/55 p-5">
      <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-600">
        <Icon className="h-3.5 w-3.5" /> {label}
      </p>
      <div className="mt-4 text-sm text-slate-300">{children}</div>
    </div>
  );
}

export default function TeamMemberDetailsPage() {
  const { profileId } = useParams();
  const navigate = useNavigate();

  const {
    activeOrganizationId,
    isLoading: workspaceLoading,
    hasPermission,
  } = useWorkspace();

  const canRead = hasPermission("workforce.read");
  const canUpdate = hasPermission("workforce.update");
  const canDelete = hasPermission("workforce.delete");
  const canReadDashboard = hasPermission("dashboard.read");

  const { profile, loading, error, reload, setProfile } =
    useWorkforceProfile({
      organizationId: activeOrganizationId,
      profileId,
      enabled: Boolean(activeOrganizationId && canRead),
    });

  const { dashboard } = useTeamDashboard({
    organizationId: activeOrganizationId,
    enabled: Boolean(activeOrganizationId && canReadDashboard),
  });

  const [action, setAction] = useState("");
  const [actionError, setActionError] = useState(null);

  const workload = useMemo(
    () =>
      dashboard?.workforce?.find(
        (item) => item.workforce_profile_id === profileId,
      ) || null,
    [dashboard?.workforce, profileId],
  );

  if (workspaceLoading || loading) {
    return <div className="h-96 animate-pulse rounded-3xl bg-slate-900/60" />;
  }

  if (!activeOrganizationId) {
    return <WorkspaceEmptyState returnTo={`/teams/${profileId}`} />;
  }

  if (!canRead) {
    return (
      <AccessDenied description="Your workspace role does not allow workforce records to be viewed." />
    );
  }

  if (error || !profile) {
    return (
      <Alert variant="error">
        {getApiErrorMessage(error, "Unable to load this employee.")}
      </Alert>
    );
  }

  async function handleDeactivate() {
    if (
      !window.confirm(
        `Deactivate ${teamMemberName(profile)}'s workforce profile?`,
      )
    ) {
      return;
    }

    setAction("deactivate");
    setActionError(null);

    try {
      await deactivateWorkforceProfile(activeOrganizationId, profileId);
      await reload();
    } catch (requestError) {
      setActionError(requestError);
    } finally {
      setAction("");
    }
  }

  async function handleReactivate() {
    setAction("reactivate");
    setActionError(null);

    try {
      const updated = await reactivateWorkforceProfile(
        activeOrganizationId,
        profileId,
      );
      setProfile(updated);
    } catch (requestError) {
      setActionError(requestError);
    } finally {
      setAction("");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate("/teams")}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-700 px-3 text-sm font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Teams
        </button>

        <button
          type="button"
          onClick={reload}
          className="grid h-10 w-10 place-items-center rounded-xl border border-slate-700 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          aria-label="Refresh employee"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>

      {actionError ? (
        <Alert variant="error">
          {getApiErrorMessage(actionError, "Unable to complete this action.")}
        </Alert>
      ) : null}

      <section className="rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900/75 to-emerald-950/25 p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <WorkforceStatusBadge status={profile.status} />

              {!profile.is_active ? (
                <span className="rounded-full border border-rose-400/20 bg-rose-400/10 px-2.5 py-1 text-[11px] font-semibold text-rose-200">
                  Deactivated record
                </span>
              ) : null}
            </div>

            <h1 className="mt-4 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {teamMemberName(profile)}
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              {profile.job_title || "No job title recorded"}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {canUpdate && profile.is_active ? (
              <Link
                to={`/teams/${profileId}/edit`}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-400 px-4 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300"
              >
                <Edit3 className="h-4 w-4" /> Edit
              </Link>
            ) : null}

            {canDelete && profile.is_active ? (
              <Button
                variant="danger"
                size="sm"
                loading={action === "deactivate"}
                onClick={handleDeactivate}
              >
                <Power className="h-4 w-4" /> Deactivate
              </Button>
            ) : null}

            {canUpdate && !profile.is_active ? (
              <Button
                variant="secondary"
                size="sm"
                loading={action === "reactivate"}
                onClick={handleReactivate}
              >
                <RotateCcw className="h-4 w-4" /> Reactivate
              </Button>
            ) : null}
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <DetailCard icon={UserRound} label="Employment">
          <p className="font-semibold text-white">
            {profile.job_title || "No job title"}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {humanizeTeamValue(profile.employment_type)}
          </p>
        </DetailCard>

        <DetailCard icon={Phone} label="Contact">
          <p className="font-semibold text-white">
            {profile.phone || "No phone number"}
          </p>
        </DetailCard>

        <DetailCard icon={CalendarDays} label="Workforce record">
          <p className="font-semibold text-white">Profile created</p>
          <p className="mt-1 text-xs text-slate-500">
            {formatDateTime(profile.created_at)}
          </p>
        </DetailCard>

        <DetailCard icon={BriefcaseBusiness} label="Assignment workload">
          <p className="font-semibold text-white">
            {workload
              ? `${workload.open_assignment_count} open`
              : "Not available"}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {workload
              ? `${workload.completed_assignment_count} completed assignments`
              : "Requires dashboard access"}
          </p>
        </DetailCard>
      </section>
    </div>
  );
}
