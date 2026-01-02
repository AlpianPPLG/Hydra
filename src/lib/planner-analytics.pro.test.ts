import { describe, expect, it } from "vitest";
import { buildPlannerTrendSeries, type PlannerDailyAnalyticsRow, buildPlannerAnalyticsCsvRows } from "@/lib/planner-analytics";

function r(date: string, expected = 2000, actual = 2000): PlannerDailyAnalyticsRow {
  const delta = actual - expected;
  const adherencePct = expected > 0 ? Math.round((actual / expected) * 100) : 0;
  return {
    date,
    expectedTotalMl: expected,
    actualTotalMl: actual,
    deltaMl: delta,
    adherencePct,
    completed: actual >= expected,
  };
}

describe("planner analytics pro", () => {
  it("buildPlannerTrendSeries returns rolling rates and caps points", () => {
    const rows = [
      r("2026-01-05", 2000, 2000),
      r("2026-01-04", 2000, 1800), // ok (>= -150?) no, -200 -> not ok
      r("2026-01-03", 2000, 2000),
      r("2026-01-02", 2000, 1900), // ok
      r("2026-01-01", 2000, 2000),
    ];

    const trend = buildPlannerTrendSeries(rows, 3);
    expect(trend.length).toBe(3);
    expect(trend[trend.length - 1].date).toBe("2026-01-05");

    const last = trend[trend.length - 1];
    expect(last.rate7d).toBeGreaterThanOrEqual(0);
    expect(last.rate7d).toBeLessThanOrEqual(100);
  });

  it("buildPlannerAnalyticsCsvRows is oldest-first and has onTrack", () => {
    const rows = [r("2026-01-02", 2000, 1800), r("2026-01-01", 2000, 2000)];
    const csvRows = buildPlannerAnalyticsCsvRows(rows);
    expect(csvRows[0].date).toBe("2026-01-01");
    expect(csvRows[0]).toHaveProperty("onTrack");
  });
});

