import { apiRequest } from "../lib/api-client";

function siteMaterialsPath(organizationId, jobId, suffix = "") {
  return `/organizations/${organizationId}/work-orders/${jobId}/site-materials${suffix}`;
}

function buildQuery(parameters = {}) {
  const search = new URLSearchParams();

  Object.entries(parameters).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    search.set(key, String(value));
  });

  const query = search.toString();
  return query ? `?${query}` : "";
}

export function listJobSiteMaterials(
  organizationId,
  jobId,
  parameters = {},
  { signal } = {},
) {
  return apiRequest(
    siteMaterialsPath(
      organizationId,
      jobId,
      buildQuery(parameters),
    ),
    { signal },
  );
}

export function getJobSiteMaterial(organizationId, jobId, materialId) {
  return apiRequest(
    siteMaterialsPath(organizationId, jobId, `/${materialId}`),
  );
}

export function createJobSiteMaterial(organizationId, jobId, payload) {
  return apiRequest(siteMaterialsPath(organizationId, jobId), {
    method: "POST",
    body: payload,
  });
}

export function updateJobSiteMaterial(
  organizationId,
  jobId,
  materialId,
  payload,
) {
  return apiRequest(
    siteMaterialsPath(organizationId, jobId, `/${materialId}`),
    {
      method: "PATCH",
      body: payload,
    },
  );
}

export function recordJobSiteMaterialMovement(
  organizationId,
  jobId,
  materialId,
  payload,
) {
  return apiRequest(
    siteMaterialsPath(
      organizationId,
      jobId,
      `/${materialId}/movements`,
    ),
    {
      method: "POST",
      body: payload,
    },
  );
}

export function deactivateJobSiteMaterial(
  organizationId,
  jobId,
  materialId,
) {
  return apiRequest(
    siteMaterialsPath(organizationId, jobId, `/${materialId}`),
    { method: "DELETE" },
  );
}

export function reactivateJobSiteMaterial(
  organizationId,
  jobId,
  materialId,
) {
  return apiRequest(
    siteMaterialsPath(
      organizationId,
      jobId,
      `/${materialId}/reactivate`,
    ),
    { method: "PATCH" },
  );
}
