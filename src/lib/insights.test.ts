import { describe, expect, it } from "vitest";
import { generateInsights } from "@/lib/insights";

describe("insights", () => {
  it("adds planner-off insight when planner disabled", () => {
    const insights = generateInsights({
      now: new Date("2026-01-01T12:00:00Z"),
      currentIntakeMl: 0,
      dailyGoalMl: 2000,
      todayRecordsCount: 0,
      weeklyHistory: [],
      weeklyCompletionRate: 0,
      planner: {
        enabled: false,
        dailyGoalMl: 2000,
        plannedTotalMl: 2000,
        expectedByNowMl: 0,
      },
      plannerAnalytics: {
        rate7d: 0,
        rate30d: 0,
        days7d: 0,
        days30d: 0,
        snapshotDays: 0,
      },
    });

    expect(insights.some((x) => x.id === "planner-off")).toBe(true);
  });

  it("adds planner adherence insights when plannerAnalytics provided", () => {
    const insights = generateInsights({
      now: new Date("2026-01-01T12:00:00Z"),
      currentIntakeMl: 1000,
      dailyGoalMl: 2000,
      todayRecordsCount: 1,
      weeklyHistory: [
        { date: "2025-12-30", totalIntake: 2000, goal: 2000, completed: true },
        { date: "2025-12-31", totalIntake: 1000, goal: 2000, completed: false },
        { date: "2026-01-01", totalIntake: 1000, goal: 2000, completed: false },
      ],
      weeklyCompletionRate: 33,
      planner: {
        enabled: true,
        dailyGoalMl: 2000,
        plannedTotalMl: 2000,
        expectedByNowMl: 1200,
      },
      plannerAnalytics: {
        rate7d: 60,
        rate30d: 55,
        days7d: 5,
        days30d: 20,
        snapshotDays: 0,
      },
    });

    expect(insights.some((x) => x.id === "planner-adherence-7d")).toBe(true);
    expect(insights.some((x) => x.id === "planner-adherence-30d")).toBe(true);
    // snapshot hint
    expect(insights.some((x) => x.id === "planner-snapshots-missing")).toBe(true);
  });
});

