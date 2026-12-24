import test from "node:test";
import assert from "node:assert/strict";
import {dates,csv} from "../src/report.ts";
import {requests,normalize,loadReport} from "../lib/reporting.mjs";
const range = { start: "2026-01-01", end: "2026-01-03", slug: "" };
const row = (label, ...values) => ({
  dimensionValues: [{ value: label }],
  metricValues: values.map((value) => ({ value: String(value) })),
});
const reports = [
  { rows: [row("", 3, 5, 7)], metadata: { timeZone: "Africa/Cairo" } },
  { rows: [row("20260103", 2, 2, 3), row("20260101", 2, 3, 4)] },
  { rows: [row("/projects/etqan", 2, 2, 4)] },
  { rows: [row("linkedin.com / referral", 2, 2, 4), row("=test", 1, 3, 3)] },
  { rows: [], metadata: { subjectToThresholding: true } },
  { rows: [row("mobile", 3, 5, 7)] },
  { rows: [row("project_live", 4)] },
];
test("daily gaps are zero and period visitors are not summed across dates", () => {
  const r = normalize(reports, range);
  assert.equal(r.totals.visitors, 3);
  assert.deepEqual(
    r.days.map((d) => d.visitors),
    [2, 0, 2],
  );
  assert.equal(r.zone, "Africa/Cairo");
  assert.equal(r.limited, true);
  assert.equal(r.actions.find((a) => a.label === "project_live").count, 4);
  assert.equal(r.actions.find((a) => a.label === "project_code").count, 0);
  assert.match(csv(r, range), /"'=test"/);
  assert.deepEqual(dates("2026-01-03", "2026-01-02"), []);
  assert.deepEqual(dates("2025-01-01", "2026-02-01"), []);
});
test("project report scopes views, sessions and actions to a single public page", () => {
  const batch = requests({ ...range, slug: "etqan" }, ["etqan", "dawrak"]);
  assert.ok(batch.every((group) => group.length <= 5));
  for (const q of batch.flat()) {
    const [page, events] = q.dimensionFilter.andGroup.expressions;
    assert.deepEqual(page.filter.inListFilter.values, ["/projects/etqan"]);
    assert.equal(
      events.filter.inListFilter.values.includes("page_view"),
      q.metrics[0].name !== "eventCount",
    );
  }
  assert.throws(() => requests({ ...range, slug: "admin" }, ["etqan"]));
  assert.throws(() => normalize([], range));
});
test("GA4 read uses two authenticated batches, rejects failures and malformed IDs", async (t) => {
  let calls = 0;
  const mock = t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(
      url,
      "https://analyticsdata.googleapis.com/v1beta/properties/123:batchRunReports",
    );
    assert.equal(options.headers.Authorization, "Bearer example");
    const batch = JSON.parse(options.body);
    assert.equal(batch.requests.length, calls === 0 ? 4 : 3);
    return Response.json({
      reports: calls++ === 0 ? reports.slice(0, 4) : reports.slice(4),
    });
  });
  await assert.rejects(
    loadReport("G-invalid", range, ["etqan"], "example"),
    /property/,
  );
  assert.equal(calls, 0);
  const r = await loadReport("123", range, ["etqan"], "example");
  assert.equal(calls, 2);
  assert.equal(r.totals.views, 7);
  mock.mock.mockImplementation(async () => new Response(null, { status: 403 }));
  await assert.rejects(loadReport("123", range, ["etqan"], "example"), /403/);
});
