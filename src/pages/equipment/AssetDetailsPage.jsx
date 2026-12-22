
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Clipboard,
  Edit3,
  Power,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router";

import AssetStatusBadge from "../../components/equipment/AssetStatusBadge";
import AccessDenied from "../../components/feedback/AccessDenied";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import WorkspaceEmptyState from "../../components/workspace/WorkspaceEmptyState";
import useAsset from "../../hooks/useAsset";
import useWorkspace from "../../hooks/useWorkspace";
import { deactivateAsset, reactivateAsset } from "../../services/asset-service";
import { getApiErrorMessage } from "../../utils/api-errors";
import {
  formatAssetDateTime,
  humanizeAssetValue,
} from "../../utils/asset-utils";

export default function AssetDetailsPage() {
  const { assetId } = useParams();

  const {
    activeOrganizationId,
    isLoading: workspaceLoading,
    hasPermission,
  } = useWorkspace();

  const canRead = hasPermission("assets.read");
  const canUpdate = hasPermission("assets.update");
  const canDelete = hasPermission("assets.delete");

  const {
    asset,
    setAsset,
    loading,
    error,
    reload,
  } = useAsset({
    organizationId: activeOrganizationId,
    assetId,
    enabled: Boolean(activeOrganizationId && canRead),
  });

  const [action, setAction] = useState("");
  const [actionError, setActionError] = useState(null);
  const [copied, setCopied] = useState(false);

  if (workspaceLoading || loading) {
    return (
      <div className="h-96 animate-pulse rounded-3xl bg-slate-900/60" />
    );
  }

  if (!activeOrganizationId) {
    return <WorkspaceEmptyState returnTo={`/equipment/${assetId}`} />;
  }

  if (!canRead) {
    return (
      <AccessDenied description="Your workspace role does not allow equipment records to be viewed." />
    );
  }

  if (error || !asset) {
    return (
      <Alert variant="error">
        {getApiErrorMessage(error, "Unable to load this equipment record.")}
      </Alert>
    );
  }

  async function handleDeactivate() {
    if (!window.confirm(`Deactivate ${asset.name}?`)) return;

    setAction("deactivate");
    setActionError(null);

    try {
      await deactivateAsset(activeOrganizationId, assetId);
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
      const updated = await reactivateAsset(activeOrganizationId, assetId);
      setAsset(updated);
    } catch (requestError) {
      setActionError(requestError);
    } finally {
      setAction("");
    }
  }

  async function handleCopyReference() {
    try {
      await navigator.clipboard.writeText(asset.asset_code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Navigation */}
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/equipment"
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-700 px-3 text-sm font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Equipment
        </Link>

        <button
          type="button"
          onClick={reload}
          className="grid h-10 w-10 place-items-center rounded-xl border border-slate-700 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          aria-label="Refresh equipment details"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>

      {/* Action errors */}
      {actionError ? (
        <Alert variant="error">
          {getApiErrorMessage(actionError, "Unable to complete this action.")}
        </Alert>
      ) : null}

      {/* Equipment overview */}
      <section className="rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900/75 to-emerald-950/25 p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyReference}
                className="inline-flex items-center gap-2 rounded-lg px-1 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300 transition hover:text-emerald-200"
                title="Copy equipment reference"
              >
                {asset.asset_code}
                {copied ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Clipboard className="h-3.5 w-3.5" />
                )}
              </button>

              {!asset.is_active ? (
                <span className="rounded-full border border-rose-400/20 bg-rose-400/10 px-2.5 py-1 text-[11px] font-semibold text-rose-200">
                  Deactivated record
                </span>
              ) : null}
            </div>

            <h1 className="mt-4 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {asset.name}
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              {humanizeAssetValue(asset.asset_type)}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <AssetStatusBadge status={asset.status} />
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-2">
            {canUpdate && asset.is_active ? (
              <Link
                to={`/equipment/${assetId}/edit`}
                className="inline-flex h-9 items-center gap-2 rounded-lg bg-emerald-400 px-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300"
              >
                <Edit3 className="h-4 w-4" />
                Edit
              </Link>
            ) : null}

            {canDelete && asset.is_active ? (
              <Button
                variant="danger"
                size="sm"
                loading={action === "deactivate"}
                onClick={handleDeactivate}
              >
                <Power className="h-4 w-4" />
                Deactivate
              </Button>
            ) : null}

            {canUpdate && !asset.is_active ? (
              <Button
                variant="secondary"
                size="sm"
                loading={action === "reactivate"}
                onClick={handleReactivate}
              >
                <RotateCcw className="h-4 w-4" />
                Reactivate
              </Button>
            ) : null}
          </div>
        </div>
      </section>

      {/* Record history */}
      <section className="h-fit rounded-2xl border border-slate-800 bg-slate-900/55 p-5 sm:p-6">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <CalendarDays className="h-4 w-4 text-emerald-300" />
          Record history
        </div>

        <dl className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <dt className="text-xs uppercase tracking-[0.15em] text-slate-600">
              Created
            </dt>
            <dd className="mt-1 text-sm text-slate-300">
              {formatAssetDateTime(asset.created_at)}
            </dd>
          </div>

          <div>
            <dt className="text-xs uppercase tracking-[0.15em] text-slate-600">
              Last updated
            </dt>
            <dd className="mt-1 text-sm text-slate-300">
              {formatAssetDateTime(asset.updated_at)}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
