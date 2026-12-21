import { useCallback, useEffect, useState } from "react";
import {
  Boxes,
  History,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Trash2,
} from "lucide-react";

import {
  createJobSiteMaterial,
  deactivateJobSiteMaterial,
  listJobSiteMaterials,
  reactivateJobSiteMaterial,
  recordJobSiteMaterialMovement,
  updateJobSiteMaterial,
} from "../../services/job-site-material-service";
import { getApiErrorMessage } from "../../utils/api-errors";
import { formatQuantity } from "../../utils/quantity-utils";
import { isTerminalJobStatus } from "../../utils/job-utils";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import Modal from "../ui/Modal";
import JobMaterialDialog from "./JobMaterialDialog";
import JobSiteMaterialMovementDialog from "./JobSiteMaterialMovementDialog";

const EMPTY_MATERIALS = [];

const MOVEMENT_LABELS = {
  received: "Received",
  used: "Used",
  damaged: "Damaged / wasted",
  returned: "Returned",
};

function SummaryCard({ label, value, detail }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/40 p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
        {label}
      </p>
      <p className="mt-2 text-xl font-semibold text-white">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{detail}</p>
    </div>
  );
}

function QuantityCell({ label, value, unit, emphasis = false }) {
  return (
    <div>
      <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
        {label}
      </dt>
      <dd
        className={`mt-1 text-sm font-semibold ${
          emphasis ? "text-white" : "text-slate-300"
        }`}
      >
        {formatQuantity(value, unit)}
      </dd>
    </div>
  );
}

function formatMovementDate(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleString();
}

export default function JobMaterialsReadiness({
  organizationId,
  job,
  canManage,
  onChanged,
}) {
  const [materials, setMaterials] = useState(EMPTY_MATERIALS);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");

  const [materialDialog, setMaterialDialog] = useState({
    open: false,
    material: null,
  });
  const [movementDialog, setMovementDialog] = useState({
    open: false,
    material: null,
  });
  const [deactivateTarget, setDeactivateTarget] = useState(null);
  const [deactivating, setDeactivating] = useState(false);
  const [reactivatingId, setReactivatingId] = useState(null);

  const mutable = job.is_active && !isTerminalJobStatus(job.status);

  const load = useCallback(async () => {
    if (!organizationId || !job.id) return;

    setLoading(true);
    setLoadError(null);

    try {
      const response = await listJobSiteMaterials(
        organizationId,
        job.id,
        { include_inactive: true },
      );

      setMaterials(response?.items || EMPTY_MATERIALS);
    } catch (requestError) {
      setLoadError(requestError);
    } finally {
      setLoading(false);
    }
  }, [job.id, organizationId]);

  useEffect(() => {
    load();
  }, [load]);

  async function finishMutation(message) {
    setNotice(message);
    setActionError("");
    await load();
    await onChanged?.();
  }

  async function handleSave(formPayload) {
    if (materialDialog.material) {
      await updateJobSiteMaterial(
        organizationId,
        job.id,
        materialDialog.material.id,
        formPayload,
      );
      await finishMutation("Job material updated.");
      return;
    }

    await createJobSiteMaterial(
      organizationId,
      job.id,
      formPayload,
    );
    await finishMutation("Job material added.");
  }

  async function handleMovement(formPayload) {
    await recordJobSiteMaterialMovement(
      organizationId,
      job.id,
      movementDialog.material.id,
      formPayload,
    );

    await finishMutation("Material movement recorded.");
  }

  async function handleDeactivate() {
    if (!deactivateTarget) return;

    setDeactivating(true);
    setActionError("");

    try {
      await deactivateJobSiteMaterial(
        organizationId,
        job.id,
        deactivateTarget.id,
      );

      setDeactivateTarget(null);
      await finishMutation("Material deactivated. Its history has been retained.");
    } catch (requestError) {
      setActionError(
        getApiErrorMessage(
          requestError,
          "The material could not be deactivated.",
        ),
      );
    } finally {
      setDeactivating(false);
    }
  }

  async function handleReactivate(material) {
    setReactivatingId(material.id);
    setActionError("");

    try {
      await reactivateJobSiteMaterial(
        organizationId,
        job.id,
        material.id,
      );

      await finishMutation("Material reactivated.");
    } catch (requestError) {
      setActionError(
        getApiErrorMessage(
          requestError,
          "The material could not be reactivated.",
        ),
      );
    } finally {
      setReactivatingId(null);
    }
  }

  const activeMaterials = materials.filter(
    (material) => material.is_active,
  );
  const inactiveMaterials = materials.length - activeMaterials.length;
  const shortageLines = activeMaterials.filter(
    (material) => Number(material.shortage_quantity) > 0,
  ).length;
  const materialsAtSite = activeMaterials.filter(
    (material) => Number(material.remaining_quantity) > 0,
  ).length;

  return (
    <section className="rounded-3xl border border-slate-800 bg-slate-900/55 p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-base font-semibold text-white">
            <Boxes className="h-5 w-5 text-emerald-300" />
            Site materials
          </div>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Track quoted quantities, deliveries, usage, damage, returns
            and what remains at this job.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={load}
            disabled={loading}
            className="grid h-10 w-10 place-items-center rounded-xl border border-slate-700 text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Refresh site materials"
          >
            <RefreshCw
              className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            />
          </button>

          {canManage && mutable && (
            <Button
              onClick={() =>
                setMaterialDialog({
                  open: true,
                  material: null,
                })
              }
            >
              <Plus className="h-4 w-4" />
              Add material
            </Button>
          )}
        </div>
      </div>

      {notice && (
        <div className="mt-5">
          <Alert>{notice}</Alert>
        </div>
      )}

      {actionError && (
        <div className="mt-5">
          <Alert variant="error">{actionError}</Alert>
        </div>
      )}

      {loadError && (
        <div className="mt-5">
          <Alert variant="error">
            {getApiErrorMessage(
              loadError,
              "Unable to load job-site materials.",
            )}
          </Alert>
        </div>
      )}

      {!mutable && (
        <div className="mt-5">
          <Alert variant="info">
            Materials are read-only on inactive, completed or cancelled jobs.
          </Alert>
        </div>
      )}

      {loading && materials.length === 0 ? (
        <div className="mt-6 h-44 animate-pulse rounded-2xl bg-slate-950/45" />
      ) : (
        <>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard
              label="Material lines"
              value={activeMaterials.length}
              detail="Active materials on this job"
            />
            <SummaryCard
              label="Short"
              value={shortageLines}
              detail="Lines not yet fully received"
            />
            <SummaryCard
              label="Available lines"
              value={materialsAtSite}
              detail="Materials with a remaining balance"
            />
            <SummaryCard
              label="Inactive"
              value={inactiveMaterials}
              detail="Historical records retained"
            />
          </div>

          {materials.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-slate-800 bg-slate-950/25 px-6 py-10 text-center">
              <Boxes className="mx-auto h-8 w-8 text-slate-600" />
              <h3 className="mt-4 text-sm font-semibold text-white">
                No site materials recorded
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                {mutable
                  ? "Add the materials estimated for this job. Record deliveries and movements as work progresses."
                  : "No materials were added to this job."}
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {materials.map((material) => {
                const unit = material.unit || "";
                const active = material.is_active;

                return (
                  <article
                    key={material.id}
                    className={`rounded-2xl border p-4 sm:p-5 ${
                      active
                        ? "border-slate-800 bg-slate-950/35"
                        : "border-slate-800/60 bg-slate-950/20 opacity-75"
                    }`}
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold text-white">
                            {material.material_name}
                          </h3>
                          <span
                            className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider ${
                              active
                                ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                                : "border-slate-600 bg-slate-800 text-slate-400"
                            }`}
                          >
                            {active ? "Active" : "Inactive"}
                          </span>
                          {Number(material.shortage_quantity) > 0 && active && (
                            <span className="rounded-full border border-amber-400/20 bg-amber-400/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                              Short
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          Unit: {unit}
                        </p>
                      </div>

                      {canManage && mutable && (
                        <div className="flex shrink-0 flex-wrap gap-2">
                          {active ? (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  setMovementDialog({
                                    open: true,
                                    material,
                                  })
                                }
                                className="inline-flex h-9 items-center gap-2 rounded-xl border border-emerald-400/20 px-3 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-400/10"
                              >
                                <Plus className="h-3.5 w-3.5" />
                                Record movement
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setMaterialDialog({
                                    open: true,
                                    material,
                                  })
                                }
                                className="grid h-9 w-9 place-items-center rounded-xl border border-slate-700 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                                aria-label={`Edit ${material.material_name}`}
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeactivateTarget(material)}
                                className="grid h-9 w-9 place-items-center rounded-xl border border-rose-400/20 text-rose-300 transition hover:bg-rose-400/10"
                                aria-label={`Deactivate ${material.material_name}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </>
                          ) : (
                            <Button
                              size="sm"
                              variant="secondary"
                              loading={reactivatingId === material.id}
                              disabled={reactivatingId !== null}
                              onClick={() => handleReactivate(material)}
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              Reactivate
                            </Button>
                          )}
                        </div>
                      )}
                    </div>

                    <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
                      <QuantityCell
                        label="Quoted"
                        value={material.quoted_quantity}
                        unit={unit}
                        emphasis
                      />
                      <QuantityCell
                        label="Received"
                        value={material.total_received}
                        unit={unit}
                      />
                      <QuantityCell
                        label="Used"
                        value={material.total_used}
                        unit={unit}
                      />
                      <QuantityCell
                        label="Damaged"
                        value={material.total_damaged}
                        unit={unit}
                      />
                      <QuantityCell
                        label="Returned"
                        value={material.total_returned}
                        unit={unit}
                      />
                      <QuantityCell
                        label="Remaining"
                        value={material.remaining_quantity}
                        unit={unit}
                        emphasis
                      />
                    </dl>

                    {Number(material.shortage_quantity) > 0 && (
                      <p className="mt-4 rounded-xl border border-amber-400/15 bg-amber-400/5 px-3 py-2 text-xs text-amber-200">
                        Short by{" "}
                        <strong>
                          {formatQuantity(material.shortage_quantity, unit)}
                        </strong>{" "}
                        against the quoted quantity.
                      </p>
                    )}

                    <div className="mt-5 border-t border-slate-800 pt-4">
                      <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                        <History className="h-4 w-4" />
                        Movement history
                        <span className="font-normal normal-case tracking-normal text-slate-600">
                          ({material.movements?.length || 0})
                        </span>
                      </div>

                      {material.movements?.length ? (
                        <div className="space-y-3">
                          {material.movements.map((movement) => (
                            <div
                              key={movement.id}
                              className="flex flex-col gap-1 border-l-2 border-slate-700 pl-3 sm:flex-row sm:items-start sm:justify-between"
                            >
                              <div>
                                <p className="text-xs font-semibold text-slate-300">
                                  {MOVEMENT_LABELS[movement.movement_type] ||
                                    movement.movement_type}
                                  {" · "}
                                  {formatQuantity(movement.quantity, unit)}
                                </p>
                                {movement.note && (
                                  <p className="mt-1 text-xs leading-5 text-slate-500">
                                    {movement.note}
                                  </p>
                                )}
                              </div>
                              <time className="shrink-0 text-[10px] text-slate-500">
                                {formatMovementDate(movement.created_at)}
                              </time>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-600">
                          No movements recorded yet.
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      <JobMaterialDialog
        open={materialDialog.open}
        material={materialDialog.material}
        onClose={() =>
          setMaterialDialog({ open: false, material: null })
        }
        onSubmit={handleSave}
      />

      <JobSiteMaterialMovementDialog
        open={movementDialog.open}
        material={movementDialog.material}
        onClose={() =>
          setMovementDialog({ open: false, material: null })
        }
        onSubmit={handleMovement}
      />

      <Modal
        open={Boolean(deactivateTarget)}
        title="Deactivate job material"
        onClose={deactivating ? () => {} : () => setDeactivateTarget(null)}
      >
        <p className="text-sm leading-7 text-slate-400">
          Deactivate{" "}
          <span className="font-semibold text-white">
            {deactivateTarget?.material_name || "this material"}
          </span>
          ? Its quantities and movement history will be retained.
        </p>

        <div className="mt-6 flex justify-end gap-3">
          <Button
            variant="secondary"
            onClick={() => setDeactivateTarget(null)}
            disabled={deactivating}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            loading={deactivating}
            onClick={handleDeactivate}
          >
            Deactivate material
          </Button>
        </div>
      </Modal>
    </section>
  );
}
