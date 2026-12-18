import test from "node:test";
import assert from "node:assert/strict";

import {
  updateTeamFilters,
} from "../src/utils/team-utils.js";
import {
  buildWorkforceQuery,
} from "../src/utils/workforce-query.js";

const defaultFilters = {
  search: "",
  status: "",
  availableOnly: false,
  includeInactive: false,
};

test("available-only clears incompatible status and inactive filters", () => {
  const result = updateTeamFilters(
    {
      ...defaultFilters,
      status: "on_leave",
      includeInactive: true,
    },
    "availableOnly",
    true,
  );

  assert.deepEqual(result, {
    ...defaultFilters,
    availableOnly: true,
  });
});

test("selecting inactive status disables available-only", () => {
  const result = updateTeamFilters(
    { ...defaultFilters, availableOnly: true },
    "status",
    "inactive",
  );

  assert.equal(result.status, "inactive");
  assert.equal(result.availableOnly, false);
});

test("selecting on-leave or suspended disables available-only", () => {
  for (const status of ["on_leave", "suspended"]) {
    const result = updateTeamFilters(
      { ...defaultFilters, availableOnly: true },
      "status",
      status,
    );

    assert.equal(result.status, status);
    assert.equal(result.availableOnly, false);
  }
});

test("active status can coexist with available-only", () => {
  const result = updateTeamFilters(
    { ...defaultFilters, availableOnly: true },
    "status",
    "active",
  );

  assert.equal(result.status, "active");
  assert.equal(result.availableOnly, true);
});

test("including inactive profiles disables available-only", () => {
  const result = updateTeamFilters(
    { ...defaultFilters, availableOnly: true },
    "includeInactive",
    true,
  );

  assert.equal(result.includeInactive, true);
  assert.equal(result.availableOnly, false);
});

test("workforce query serializes availability and pagination parameters", () => {
  const query = buildWorkforceQuery({
    skip: 20,
    limit: 20,
    available_only: true,
    include_inactive: false,
  });

  assert.equal(
    query,
    "?skip=20&limit=20&available_only=true&include_inactive=false",
  );
});

test("workforce query omits empty optional parameters", () => {
  assert.equal(
    buildWorkforceQuery({
      search: "",
      status: undefined,
      available_only: false,
      include_inactive: null,
    }),
    "?available_only=false",
  );
});

test("workforce query safely encodes search text", () => {
  const query = buildWorkforceQuery({
    search: "Borehole technician",
  });

  assert.equal(query, "?search=Borehole+technician");
});
