import { describe, expect, it } from "vitest";
import { buildMonthlySummaryRows, buildWeeklySummaryRows } from "@/lib/analytics";
import type { DailyRecord } from "@/types/hydration";

function d(date: string, totalIntake: number, goal = 2000): DailyRecord {
  return <DailyRecord>{
      date,
      totalIntake,
      goal,
      completed: goal > 0 ? totalIntake >= goal : false,
  };
}

describe("analytics summary rows", () => {
  it("buildWeeklySummaryRows computes best/worst/median and streakAtEndOfWeek", () => {
    const history: DailyRecord[] = [
      d("2026-01-04", 2000),
      d("2026-01-05", 2100),
      d("2026-01-06", 0),
      d("2026-01-07", 2000),
    ];

    const rows = buildWeeklySummaryRows(history);
    expect(rows.length).toBe(1);

    const r = rows[0];
    expect(r.bestDayDate).toBe("2026-01-05");
    expect(r.worstDayDate).toBe("2026-01-06");
    expect(r.medianIntake).toBe(2000);
    // streak ending in range: last day completed -> 1
    expect(r.streakAtEndOfWeek).toBe(1);
  });

  it("buildMonthlySummaryRows groups by month and computes median", () => {
    const history: DailyRecord[] = [
      d("2026-01-02", 1000),
      d("2026-01-03", 3000),
      d("2026-02-01", 2000),
    ];

    const rows = buildMonthlySummaryRows(history);
    expect(rows.map((x) => x.month)).toEqual(["2026-02", "2026-01"]);

    const jan = rows.find((x) => x.month === "2026-01")!;
    expect(jan.days).toBe(2);
    expect(jan.medianIntake).toBe(2000);
  });
});

