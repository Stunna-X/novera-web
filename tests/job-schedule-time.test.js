import test from "node:test";
import assert from "node:assert/strict";

import {
  formatJobScheduleDateTime,
  parseJobScheduleFieldValue,
  toJobScheduleApiDateTime,
  toJobScheduleFieldValue,
} from "../src/utils/job-schedule-time.js";

test("converts a Lagos schedule to UTC correctly", () => {
  const value = "15/01/2027|09:30";

  assert.equal(
    toJobScheduleApiDateTime(value, "Africa/Lagos"),
    "2027-01-15T08:30:00.000Z",
  );
});

test("loads a UTC timestamp into Lagos local time", () => {
  assert.equal(
    toJobScheduleFieldValue(
      "2027-01-15T08:30:00.000Z",
      "Africa/Lagos",
    ),
    "15/01/2027|09:30",
  );
});

test("round-trips a schedule without changing its instant", () => {
  const original = "2027-01-15T08:30:00.000Z";

  const fieldValue = toJobScheduleFieldValue(
    original,
    "Africa/Lagos",
  );

  assert.equal(
    toJobScheduleApiDateTime(fieldValue, "Africa/Lagos"),
    original,
  );
});

test("rejects impossible calendar dates", () => {
  assert.equal(
    parseJobScheduleFieldValue(
      "31/02/2027|09:30",
      "Africa/Lagos",
    ),
    null,
  );
});

test("rejects nonexistent daylight-saving local times", () => {
  assert.equal(
    parseJobScheduleFieldValue(
      "14/03/2027|02:30",
      "America/New_York",
    ),
    null,
  );
});

test("rejects ambiguous daylight-saving local times", () => {
  assert.equal(
    parseJobScheduleFieldValue(
      "07/11/2027|01:30",
      "America/New_York",
    ),
    null,
  );
});

test("uses UTC when the workspace timezone is invalid", () => {
  assert.equal(
    toJobScheduleApiDateTime(
      "15/01/2027|09:30",
      "Invalid/Timezone",
    ),
    "2027-01-15T09:30:00.000Z",
  );
});

test("formats a job schedule in the requested workspace timezone", () => {
  const formatted = formatJobScheduleDateTime(
    "2027-01-15T08:30:00.000Z",
    "Africa/Lagos",
  );

  assert.match(formatted, /2027/);
  assert.match(formatted, /9:30/);
});
