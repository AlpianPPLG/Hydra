import { describe, expect, it } from "vitest";
import { buildPlannerDailyAnalytics, computePlannerAdherenceRates } from "@/lib/planner-analytics";
import type { DailyRecord } from "@/types/hydration";
import type { HydrationPlanData } from "@/lib/schemas";

const basePlan: HydrationPlanData = {
  enabled: true,
  version: 1,
  updatedAt: "2026-01-01T00:00:00.000Z",
  dailyGoalMl: 2000,
  strategy: "even",
  schedule: [
    { hour: 8, targetMl: 1000 },
    { hour: 20, targetMl: 1000 },
  ],
};

function d(date: string, totalIntake: number, goal = 2000): DailyRecord {
  return {
    date,
    totalIntake,
    goal,
    completed: goal > 0 ? totalIntake >= goal : false,
    records: [],
  };
}

describe("planner-analytics", () => {
  it("computes expected vs actual and rate windows", () => {
    const history: DailyRecord[] = [
      d("2026-01-03", 2000), // delta 0 OK
      d("2026-01-04", 1900), // delta -100 OK
      d("2026-01-05", 1600), // delta -400 NOT OK
    ];

    const rows = buildPlannerDailyAnalytics(history, basePlan, []);
    expect(rows[0].date).toBe("2026-01-05"); // newest first
    expect(rows[0].expectedTotalMl).toBe(2000);
    expect(rows[0].deltaMl).toBe(-400);

    const rates = computePlannerAdherenceRates(rows);
    expect(rates.days7d).toBe(3);
    expect(rates.rate7d).toBe(Math.round((2 / 3) * 100));
  });
});
