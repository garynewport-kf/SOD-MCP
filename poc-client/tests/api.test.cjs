"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const api = require("../../Vault/projects/Knight Frank Research MCP Server/poc/client/api.js");
const insights = require("../../Vault/projects/Knight Frank Research MCP Server/poc/client/insights.js");

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
}

test("loads catalogue records and searches the API categories", async (t) => {
  t.mock.method(globalThis, "fetch", async (url) => {
    assert.match(url, /\/api\/getAvailableIndices$/);
    return jsonResponse([
      { Series: "sample1", Description: "Example North", Category: "Sample", Frequency: "Monthly", Class: "Stock", Aggregation: "Office" },
      { Series: "sample2", Description: "Example South", Category: "Other" }
    ]);
  });
  const indices = await api.getAvailableIndices();
  assert.equal(indices[0].frequency, "Monthly");
  assert.equal(indices[1].frequency, "Not provided");
  assert.deepEqual(api.searchIndices(indices, " SAMPLE1 ", "Sample").map((row) => row.code), ["sample1"]);
  assert.deepEqual(api.searchIndices(indices, "north", "Other"), []);
});

test("encodes series codes and keeps API values while sorting and filtering dates", async (t) => {
  t.mock.method(globalThis, "fetch", async (url) => {
    assert.equal(new URL(url).searchParams.get("series"), "sample & 1");
    return jsonResponse([
      { Series: "sample & 1", Date: "2025-02-01 00:00:00", Value: "0.037100000000000001" },
      { Series: "sample & 1", Date: "2025-01-01 00:00:00", Value: "1.25" }
    ]);
  });
  const values = await api.getIndex("sample & 1");
  assert.deepEqual(values.map((row) => row.date), ["2025-01-01", "2025-02-01"]);
  assert.equal(values[1].displayValue, "0.037100000000000001");
  assert.deepEqual(api.filterValues(values, "2025-02-01", "2025-02-01"), [values[1]]);
  assert.throws(() => api.filterValues(values, "2025-03-01", "2025-01-01"), RangeError);
});

test("surfaces HTTP, network and malformed response errors", async (t) => {
  const fetchMock = t.mock.method(globalThis, "fetch", async () => jsonResponse({}, 403));
  await assert.rejects(api.getAvailableIndices(), /HTTP 403/);
  fetchMock.mock.mockImplementation(async () => { throw new TypeError("Failed to fetch"); });
  await assert.rejects(api.getAvailableIndices(), /network access and browser CORS/i);
  fetchMock.mock.mockImplementation(async () => new Response("not JSON"));
  await assert.rejects(api.getAvailableIndices(), /invalid JSON/);
  fetchMock.mock.mockImplementation(async () => jsonResponse([{ Series: "sample" }]));
  await assert.rejects(api.getAvailableIndices(), /without a series code or description/);
  fetchMock.mock.mockImplementation(async () => jsonResponse([{ Series: "sample", Date: "2025-02-30", Value: "1" }]));
  await assert.rejects(api.getIndex("sample"), /invalid series, date, or value/);
  fetchMock.mock.mockImplementation(async () => jsonResponse([{ Series: "other", Date: "2025-02-01", Value: "1" }]));
  await assert.rejects(api.getIndex("sample"), /invalid series, date, or value/);
});

test("summarizes the illustrative performance and access sample", () => {
  const summary = insights.summarize();
  assert.equal(summary.requests, 1284);
  assert.equal(summary.p95LatencyMs, 420);
  assert.equal(summary.availabilityPercent, 99.8);
  assert.equal(summary.errorRatePercent.toFixed(1), "2.1");
  assert.equal(summary.activeUsers, 32);
  assert.equal(summary.allowed, 1138);
  assert.equal(summary.denied, 146);
  assert.equal(summary.denialRatePercent.toFixed(1), "11.4");
  assert.equal(insights.sampleData.days.length, 7);
  for (const day of insights.sampleData.days) {
    assert.equal(day.requests, day.allowed + day.denied);
  }
});
