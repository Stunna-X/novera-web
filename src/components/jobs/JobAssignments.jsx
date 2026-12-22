import { Plus, Save, Trash2, Users, Wrench, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import Alert from "../ui/Alert";
import Button from "../ui/Button";
import SelectField from "../ui/SelectField";
import {
  assignAsset,
  assignWorkforceMember,
  removeAsset,
  removeWorkforceMember,
  updateWorkforceAssignment,
} from "../../services/job-service";
import { listAssets, listWorkforce } from "../../services/organization-service";
import { getApiErrorMessage } from "../../utils/api-errors";
import { humanizeTeamValue, teamMemberName } from "../../utils/team-utils";
import { truncateId } from "../../utils/job-utils";

const RESPONSIBILITIES = [
  { value: "driller", label: "Driller" },
  { value: "assistant_driller", label: "Assistant driller" },
  { value: "site_supervisor", label: "Site supervisor" },
  { value: "pump_technician", label: "Pump technician" },
  { value: "electrician", label: "Electrician" },
  { value: "driver", label: "Driver" },
  { value: "helper", label: "Field assistant" },
];

const CUSTOM_RESPONSIBILITY = "__custom__";

function responsibilityPayload(choice, customValue) {
  if (choice === CUSTOM_RESPONSIBILITY) {
    const customResponsibility = customValue.trim();

    return customResponsibility
      ? { custom_responsibility: customResponsibility }
      : {};
  }

  return choice ? { responsibility: choice } : {};
}

function responsibilityLabel(assignment) {
  if (assignment?.custom_responsibility) {
    return assignment.custom_responsibility;
  }

  if (assignment?.responsibility) {
    return humanizeTeamValue(assignment.responsibility);
  }

  return "No responsibility specified";
}

function AssignmentList({ items, ids, onRemove, busy, editable }) {
  const itemById = new Map(items.map((item) => [item.id, item]));

  if (!ids?.length) {
    return (
      <p className="rounded-xl border border-dashed border-slate-800 px-4 py-5 text-center text-xs text-slate-600">
        No assets assigned.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {ids.map((id) => {
        const item = itemById.get(id);
        const label = item?.name || truncateId(id);
        const note = item
          ? `${item.asset_code} · ${item.asset_type}`
          : "Asset";

        return (
          <div
            key={id}
            className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/35 p-3"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-200">
                {label}
              </p>
              <p className="mt-1 truncate text-xs text-slate-600">{note}</p>
            </div>

            {editable && (
              <button
                type="button"
                onClick={() => onRemove(id)}
                disabled={busy === id}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-slate-500 transition hover:bg-rose-400/10 hover:text-rose-300 disabled:opacity-50"
                aria-label={`Remove ${label}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function JobAssignments({
  organizationId,
  job,
  canAssign,
  canReadWorkforce,
  canReadAssets,
  onChanged,
}) {
  const [workforce, setWorkforce] = useState([]);
  const [assets, setAssets] = useState([]);
  const [availableWorkforce, setAvailableWorkforce] = useState([]);
  const [availableAssets, setAvailableAssets] = useState([]);
  const [workforceId, setWorkforceId] = useState("");
  const [responsibilityChoice, setResponsibilityChoice] = useState("");
  const [customResponsibility, setCustomResponsibility] = useState("");
  const [assetId, setAssetId] = useState("");
  const [editingWorkforceId, setEditingWorkforceId] = useState("");
  const [editResponsibilityChoice, setEditResponsibilityChoice] = useState("");
  const [editCustomResponsibility, setEditCustomResponsibility] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [resourceRefreshKey, setResourceRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    const requests = [];

    setWorkforce([]);
    setAssets([]);
    setAvailableWorkforce([]);
    setAvailableAssets([]);
    setError("");

    if (canReadWorkforce) {
      requests.push(
        listWorkforce(organizationId, {
          limit: 200,
          include_inactive: false,
        }).then((payload) => {
          if (active) {
            setWorkforce(Array.isArray(payload?.items) ? payload.items : []);
          }
        }),
      );
    }

    if (canAssign && canReadWorkforce) {
      requests.push(
        listWorkforce(organizationId, {
          limit: 200,
          available_only: true,
        }).then((payload) => {
          if (active) {
            setAvailableWorkforce(
              Array.isArray(payload?.items) ? payload.items : [],
            );
          }
        }),
      );
    }

    if (canReadAssets) {
      requests.push(
        listAssets(organizationId, {
          limit: 200,
          include_inactive: false,
        }).then((payload) => {
          if (active) {
            setAssets(Array.isArray(payload?.items) ? payload.items : []);
          }
        }),
      );
    }

    if (canAssign && canReadAssets) {
      requests.push(
        listAssets(organizationId, {
          limit: 200,
          available_only: true,
        }).then((payload) => {
          if (active) {
            setAvailableAssets(
              Array.isArray(payload?.items) ? payload.items : [],
            );
          }
        }),
      );
    }

    Promise.allSettled(requests).then((results) => {
      const rejected = results.find((result) => result.status === "rejected");

      if (active && rejected) {
        setError(
          getApiErrorMessage(
            rejected.reason,
            "Unable to load some assignment resources.",
          ),
        );
      }
    });

    return () => {
      active = false;
    };
  }, [
    canAssign,
    canReadAssets,
    canReadWorkforce,
    organizationId,
    resourceRefreshKey,
  ]);

  const assignableWorkforce = useMemo(
    () =>
      availableWorkforce.filter(
        (item) => !job.workforce_profile_ids?.includes(item.id),
      ),
    [availableWorkforce, job.workforce_profile_ids],
  );

  const assignableAssets = useMemo(
    () => availableAssets.filter((item) => !job.asset_ids?.includes(item.id)),
    [availableAssets, job.asset_ids],
  );

  const workforceAssignments = useMemo(() => {
    const assignments = job.workforce_assignments || [];
    const assignmentById = new Map(
      assignments.map((assignment) => [
        assignment.workforce_profile_id,
        assignment,
      ]),
    );

    return (job.workforce_profile_ids || []).map((id) => ({
      workforceProfileId: id,
      assignment: assignmentById.get(id) || null,
    }));
  }, [job.workforce_assignments, job.workforce_profile_ids]);

  async function run(key, operation) {
    setBusy(key);
    setError("");

    try {
      await operation();
      setResourceRefreshKey((current) => current + 1);
      await onChanged();
    } catch (requestError) {
      setError(
        getApiErrorMessage(requestError, "Unable to update assignments."),
      );
    } finally {
      setBusy("");
    }
  }

  function startEditing(assignment) {
    const current = assignment.assignment;

    setEditingWorkforceId(assignment.workforceProfileId);
    setEditResponsibilityChoice(
      current?.custom_responsibility
        ? CUSTOM_RESPONSIBILITY
        : current?.responsibility || "",
    );
    setEditCustomResponsibility(current?.custom_responsibility || "");
  }

  function cancelEditing() {
    setEditingWorkforceId("");
    setEditResponsibilityChoice("");
    setEditCustomResponsibility("");
  }

  function saveNewWorkforceAssignment() {
    const payload = responsibilityPayload(
      responsibilityChoice,
      customResponsibility,
    );

    if (
      responsibilityChoice === CUSTOM_RESPONSIBILITY &&
      !customResponsibility.trim()
    ) {
      setError("Enter the custom responsibility before assigning.");
      return;
    }

    run(`workforce-add-${workforceId}`, async () => {
      await assignWorkforceMember(
        organizationId,
        job.id,
        workforceId,
        payload,
      );

      setWorkforceId("");
      setResponsibilityChoice("");
      setCustomResponsibility("");
    });
  }

  function saveWorkforceAssignment(profileId) {
    const payload = responsibilityPayload(
      editResponsibilityChoice,
      editCustomResponsibility,
    );

    if (
      editResponsibilityChoice === CUSTOM_RESPONSIBILITY &&
      !editCustomResponsibility.trim()
    ) {
      setError("Enter the custom responsibility before saving.");
      return;
    }

    run(`workforce-update-${profileId}`, async () => {
      await updateWorkforceAssignment(
        organizationId,
        job.id,
        profileId,
        payload,
      );

      cancelEditing();
    });
  }

  return (
    <section className="rounded-3xl border border-slate-800 bg-slate-900/55">
      <div className="border-b border-slate-800 px-5 py-5 sm:px-6">
        <h2 className="text-base font-semibold text-white">
          Field assignments
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Workforce and operational assets allocated to this job.
        </p>
      </div>

      <div className="space-y-6 p-5 sm:p-6">
        {error && <Alert variant="error">{error}</Alert>}

        <div>
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
            <Users className="h-4 w-4 text-emerald-300" />
            Workforce
          </div>

          {canAssign && canReadWorkforce && (
            <div className="mb-4 space-y-3 rounded-xl border border-slate-800 bg-slate-950/35 p-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <SelectField
                  label="Assign employee"
                  value={workforceId}
                  onChange={(event) => setWorkforceId(event.target.value)}
                >
                  <option value="">Choose an employee</option>
                  {assignableWorkforce.map((member) => (
                    <option key={member.id} value={member.id}>
                      {teamMemberName(member)}
                      {member.job_title ? ` · ${member.job_title}` : ""}
                    </option>
                  ))}
                </SelectField>

                <SelectField
                  label="Job responsibility (optional)"
                  value={responsibilityChoice}
                  onChange={(event) =>
                    setResponsibilityChoice(event.target.value)
                  }
                >
                  <option value="">No specific responsibility</option>
                  {RESPONSIBILITIES.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                  <option value={CUSTOM_RESPONSIBILITY}>
                    Custom responsibility
                  </option>
                </SelectField>
              </div>

              {responsibilityChoice === CUSTOM_RESPONSIBILITY && (
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-200">
                    Custom responsibility
                  </span>
                  <input
                    type="text"
                    maxLength={120}
                    value={customResponsibility}
                    onChange={(event) =>
                      setCustomResponsibility(event.target.value)
                    }
                    placeholder="e.g. Borehole Site Supervisor"
                    className="h-12 w-full rounded-xl border border-slate-700/80 bg-slate-950/60 px-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-emerald-400/70 focus:ring-4 focus:ring-emerald-400/10"
                  />
                </label>
              )}

              <div className="flex justify-end">
                <Button
                  disabled={!workforceId}
                  loading={busy === `workforce-add-${workforceId}`}
                  onClick={saveNewWorkforceAssignment}
                >
                  <Plus className="h-4 w-4" />
                  Assign employee
                </Button>
              </div>
            </div>
          )}

          <div className="space-y-2">
            {workforceAssignments.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-800 px-4 py-5 text-center text-xs text-slate-600">
                No employees assigned.
              </p>
            ) : (
              workforceAssignments.map((entry) => {
                const profileId = entry.workforceProfileId;
                const member = workforce.find((item) => item.id === profileId);
                const label = member
                  ? teamMemberName(member)
                  : truncateId(profileId);
                const isEditing = editingWorkforceId === profileId;
                const isBusy =
                  busy === `workforce-update-${profileId}` ||
                  busy === `workforce-remove-${profileId}`;

                return (
                  <div
                    key={profileId}
                    className="rounded-xl border border-slate-800 bg-slate-950/35 p-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-200">
                          {label}
                        </p>
                        <p className="mt-1 truncate text-xs text-slate-500">
                          {member?.job_title || "Employee"}
                        </p>
                        {!isEditing && (
                          <p className="mt-2 text-xs text-emerald-300">
                            {responsibilityLabel(entry.assignment)}
                          </p>
                        )}
                      </div>

                      {canAssign && !isEditing && (
                        <div className="flex shrink-0 items-center gap-1">
                          <Button
                            size="sm"
                            variant="secondary"
                            disabled={isBusy}
                            onClick={() => startEditing(entry)}
                          >
                            Edit role
                          </Button>
                          <button
                            type="button"
                            onClick={() =>
                              run(
                                `workforce-remove-${profileId}`,
                                () =>
                                  removeWorkforceMember(
                                    organizationId,
                                    job.id,
                                    profileId,
                                  ),
                              )
                            }
                            disabled={isBusy}
                            className="grid h-9 w-9 place-items-center rounded-xl text-slate-500 transition hover:bg-rose-400/10 hover:text-rose-300 disabled:opacity-50"
                            aria-label={`Remove ${label}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>

                    {isEditing && (
                      <div className="mt-4 space-y-3 border-t border-slate-800 pt-4">
                        <SelectField
                          label="Job responsibility"
                          value={editResponsibilityChoice}
                          onChange={(event) =>
                            setEditResponsibilityChoice(event.target.value)
                          }
                        >
                          <option value="">No specific responsibility</option>
                          {RESPONSIBILITIES.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                          <option value={CUSTOM_RESPONSIBILITY}>
                            Custom responsibility
                          </option>
                        </SelectField>

                        {editResponsibilityChoice ===
                          CUSTOM_RESPONSIBILITY && (
                          <label className="block">
                            <span className="mb-2 block text-sm font-medium text-slate-200">
                              Custom responsibility
                            </span>
                            <input
                              type="text"
                              maxLength={120}
                              value={editCustomResponsibility}
                              onChange={(event) =>
                                setEditCustomResponsibility(event.target.value)
                              }
                              placeholder="Enter responsibility"
                              className="h-12 w-full rounded-xl border border-slate-700/80 bg-slate-950/60 px-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-emerald-400/70 focus:ring-4 focus:ring-emerald-400/10"
                            />
                          </label>
                        )}

                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={isBusy}
                            onClick={cancelEditing}
                          >
                            <X className="h-4 w-4" />
                            Cancel
                          </Button>
                          <Button
                            size="sm"
                            loading={busy === `workforce-update-${profileId}`}
                            onClick={() =>
                              saveWorkforceAssignment(profileId)
                            }
                          >
                            <Save className="h-4 w-4" />
                            Save role
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div>
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
            <Wrench className="h-4 w-4 text-emerald-300" />
            Equipment and assets
          </div>

          {canAssign && canReadAssets && (
            <div className="mb-3 grid gap-2 sm:grid-cols-[1fr_auto]">
              <SelectField
                label="Assign asset"
                value={assetId}
                onChange={(event) => setAssetId(event.target.value)}
              >
                <option value="">Choose available asset</option>
                {assignableAssets.map((asset) => (
                  <option key={asset.id} value={asset.id}>
                    {asset.name} · {asset.asset_code} · {asset.status}
                  </option>
                ))}
              </SelectField>

              <Button
                className="self-end"
                disabled={!assetId}
                loading={busy === `asset-add-${assetId}`}
                onClick={() =>
                  run(`asset-add-${assetId}`, async () => {
                    await assignAsset(organizationId, job.id, assetId);
                    setAssetId("");
                  })
                }
              >
                <Plus className="h-4 w-4" />
                Assign
              </Button>
            </div>
          )}

          <AssignmentList
            items={assets}
            ids={job.asset_ids || []}
            busy={busy.replace("asset-remove-", "")}
            editable={canAssign}
            onRemove={(id) =>
              run(
                `asset-remove-${id}`,
                () => removeAsset(organizationId, job.id, id),
              )
            }
          />
        </div>
      </div>
    </section>
  );
}
