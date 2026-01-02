import type { DailyRecord } from "@/types/hydration";
import type { HydrationPlanData } from "@/lib/schemas";
import type { PlanHistory } from "@/types/planHistory";

export interface PlannerDailyAnalyticsRow {
  date: string; // YYYY-MM-DD
  expectedTotalMl: number;
  actualTotalMl: number;
  deltaMl: number;
  adherencePct: number; // 0..200
  completed: boolean;
}

export interface PlannerAdherenceRates {
  rate7d: number;   // 0-100
  rate30d: number;  // 0-100
  days7d: number;
  days30d: number;
}

export interface PlannerTrendPoint {
  date: string; // YYYY-MM-DD (end of window)
  rate7d: number; // 0-100
  rate30d: number; // 0-100
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function summaryForWindow(rows: PlannerDailyAnalyticsRow[]) {
  if (rows.length === 0) return { rate: 0, days: 0 };
  const ok = rows.filter((r) => r.deltaMl >= -150).length;
  return { rate: Math.round((ok / rows.length) * 100), days: rows.length };
}

export function buildPlannerDailyAnalytics(history: DailyRecord[], currentPlan: HydrationPlanData, planHistory?: PlanHistory): PlannerDailyAnalyticsRow[] {
  const planByDate = new Map<string, HydrationPlanData>();
  (planHistory ?? []).forEach((s) => planByDate.set(s.date, s.plan));

  return history
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((d) => {
      const plan = planByDate.get(d.date) ?? currentPlan;
      const expectedTotalMl = plan.schedule.reduce((s, h) => s + h.targetMl, 0);
      const actual = d.totalIntake;
      const delta = actual - expectedTotalMl;
      const adherencePct = expectedTotalMl > 0 ? Math.round((actual / expectedTotalMl) * 100) : 0;
      return {
        date: d.date,
        expectedTotalMl,
        actualTotalMl: actual,
        deltaMl: delta,
        adherencePct: clamp(adherencePct, 0, 200),
        completed: d.completed,
      };
    });
}

export function computePlannerAdherenceRates(rows: PlannerDailyAnalyticsRow[]) : PlannerAdherenceRates {
  const last7 = rows.slice(0, 7);
  const last30 = rows.slice(0, 30);

  const s7 = summaryForWindow(last7);
  const s30 = summaryForWindow(last30);

  return {
    rate7d: s7.rate,
    rate30d: s30.rate,
    days7d: s7.days,
    days30d: s30.days,
  };
}

function computeRate(windowRows: PlannerDailyAnalyticsRow[], toleranceMl = 150) {
  if (windowRows.length === 0) return 0;
  const ok = windowRows.filter((r) => r.deltaMl >= -toleranceMl).length;
  return Math.round((ok / windowRows.length) * 100);
}

export function buildPlannerTrendSeries(rows: PlannerDailyAnalyticsRow[], maxPoints = 60): PlannerTrendPoint[] {
  // rows is newest-first; create oldest-first for rolling windows
  const ordered = rows.slice().sort((a, b) => a.date.localeCompare(b.date));
  const points: PlannerTrendPoint[] = [];

  for (let i = 0; i < ordered.length; i++) {
    const end = ordered[i];
    const last7 = ordered.slice(Math.max(0, i - 6), i + 1);
    const last30 = ordered.slice(Math.max(0, i - 29), i + 1);

    points.push({
      date: end.date,
      rate7d: computeRate(last7),
      rate30d: computeRate(last30),
    });
  }

  // return newest last, but cap points
  return points.slice(-maxPoints);
}

export function buildPlannerAnalyticsCsvRows(rows: PlannerDailyAnalyticsRow[]) {
  return rows
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((r) => ({
      date: r.date,
      expectedTotalMl: r.expectedTotalMl,
      actualTotalMl: r.actualTotalMl,
      deltaMl: r.deltaMl,
      adherencePct: r.adherencePct,
      onTrack: r.deltaMl >= -150 ? "Yes" : "No",
    }));
}
