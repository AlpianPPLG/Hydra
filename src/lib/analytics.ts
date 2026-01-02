import type { DailyRecord } from "@/types/hydration";

export interface WindowSummary {
  days: number;
  totalIntake: number;
  avgIntake: number;
  completedDays: number;
  completionRate: number; // 0-100
}

export interface TrendSummary {
  windowDays: number;
  current: WindowSummary;
  previous: WindowSummary;
  deltaAvgIntake: number;
  deltaCompletionRate: number;
}

export interface WeeklySummaryRow {
  weekStart: string; // YYYY-MM-DD
  weekEnd: string;   // YYYY-MM-DD
  days: number;
  totalIntake: number;
  avgIntake: number;
  completedDays: number;
  completionRate: number;
  bestDayDate?: string;
  bestDayIntake?: number;
  worstDayDate?: string;
  worstDayIntake?: number;
  medianIntake?: number;
  streakAtEndOfWeek?: number;
}

export interface MonthlySummaryRow {
  month: string; // YYYY-MM
  days: number;
  totalIntake: number;
  avgIntake: number;
  completedDays: number;
  completionRate: number;
  bestDayDate?: string;
  bestDayIntake?: number;
  worstDayDate?: string;
  worstDayIntake?: number;
  medianIntake?: number;
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

export function summarizeWindow(days: DailyRecord[]): WindowSummary {
  const totalIntake = days.reduce((sum, d) => sum + d.totalIntake, 0);
  const completedDays = days.filter((d) => d.completed).length;
  const count = days.length;

  return {
    days: count,
    totalIntake,
    avgIntake: count > 0 ? Math.round(totalIntake / count) : 0,
    completedDays,
    completionRate: count > 0 ? Math.round((completedDays / count) * 100) : 0,
  };
}

export function summarizeLastNDays(history: DailyRecord[], n: number): WindowSummary {
  return summarizeWindow(history.slice(-n));
}

export function summarizePreviousWindow(history: DailyRecord[], n: number): WindowSummary {
  // previous n days before last n
  return summarizeWindow(history.slice(-(n * 2), -n));
}

export function computeTrend(history: DailyRecord[], windowDays: number): TrendSummary | null {
  if (history.length < windowDays * 2) return null;

  const currentWindow = history.slice(-windowDays);
  const prevWindow = history.slice(-(windowDays * 2), -windowDays);

  const current = summarizeWindow(currentWindow);
  const previous = summarizeWindow(prevWindow);

  return {
    windowDays,
    current,
    previous,
    deltaAvgIntake: current.avgIntake - previous.avgIntake,
    deltaCompletionRate: current.completionRate - previous.completionRate,
  };
}

export function formatDelta(n: number) {
  const sign = n > 0 ? "+" : "";
  return `${sign}${n}`;
}

export function computeMonthlyRollup(history: DailyRecord[], days = 30) {
  const window = history.slice(-days);
  const summary = summarizeWindow(window);

  // distribution buckets based on % of goal, per day
  const buckets = {
    zero: 0,
    low: 0,      // 1-49%
    mid: 0,      // 50-74%
    high: 0,     // 75-99%
    complete: 0, // >=100%
  };

  window.forEach((d) => {
    if (d.totalIntake <= 0) buckets.zero++;
    else {
      const pct = d.goal > 0 ? (d.totalIntake / d.goal) * 100 : 0;
      if (pct >= 100) buckets.complete++;
      else if (pct >= 75) buckets.high++;
      else if (pct >= 50) buckets.mid++;
      else buckets.low++;
    }
  });

  return {
    days: summary.days,
    totalIntake: summary.totalIntake,
    avgIntake: summary.avgIntake,
    completionRate: summary.completionRate,
    completedDays: summary.completedDays,
    buckets,
  };
}

export function clampPercent(n: number) {
  return clamp(Math.round(n), 0, 100);
}

function toDateOnlyISO(d: Date) {
  return d.toISOString().slice(0, 10);
}

function startOfWeekSunday(date: Date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const day = d.getDay(); // 0=Sun
  d.setDate(d.getDate() - day);
  return d;
}

function endOfWeekSunday(date: Date) {
  const start = startOfWeekSunday(date);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  return end;
}

function median(values: number[]) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) return Math.round((sorted[mid - 1] + sorted[mid]) / 2);
  return sorted[mid];
}

function computeStreakAtEndOfRange(days: DailyRecord[]) {
  // Days are within a bounded range. We compute consecutive completed days ending at the last day in this range.
  if (days.length === 0) return 0;
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  let streak = 0;
  for (let i = sorted.length - 1; i >= 0; i--) {
    if (sorted[i].completed) streak++;
    else break;
  }
  return streak;
}

export function buildWeeklySummaryRows(history: DailyRecord[]): WeeklySummaryRow[] {
  if (history.length === 0) return [];

  // Ensure chronological order
  const sorted = [...history].sort((a, b) => a.date.localeCompare(b.date));

  const groups = new Map<string, DailyRecord[]>();
  for (const day of sorted) {
    const date = new Date(day.date + "T00:00:00");
    const key = toDateOnlyISO(startOfWeekSunday(date));
    const existing = groups.get(key) ?? [];
    existing.push(day);
    groups.set(key, existing);
  }

  const rows: WeeklySummaryRow[] = [];
  for (const [weekStart, days] of groups.entries()) {
    const startDate = new Date(weekStart + "T00:00:00");
    const weekEnd = toDateOnlyISO(endOfWeekSunday(startDate));
    const s = summarizeWindow(days);

    const intakes = days.map((d) => d.totalIntake);
    const best = [...days].sort((a, b) => b.totalIntake - a.totalIntake)[0];
    const worst = [...days].sort((a, b) => a.totalIntake - b.totalIntake)[0];

    rows.push({
      weekStart,
      weekEnd,
      days: s.days,
      totalIntake: s.totalIntake,
      avgIntake: s.avgIntake,
      completedDays: s.completedDays,
      completionRate: s.completionRate,
      bestDayDate: best?.date,
      bestDayIntake: best?.totalIntake,
      worstDayDate: worst?.date,
      worstDayIntake: worst?.totalIntake,
      medianIntake: median(intakes),
      streakAtEndOfWeek: computeStreakAtEndOfRange(days),
    });
  }

  // newest first
  return rows.sort((a, b) => b.weekStart.localeCompare(a.weekStart));
}

export function buildMonthlySummaryRows(history: DailyRecord[]): MonthlySummaryRow[] {
  if (history.length === 0) return [];

  const sorted = [...history].sort((a, b) => a.date.localeCompare(b.date));
  const map = new Map<string, DailyRecord[]>();

  for (const day of sorted) {
    const month = day.date.slice(0, 7);
    const existing = map.get(month) ?? [];
    existing.push(day);
    map.set(month, existing);
  }

  const rows: MonthlySummaryRow[] = [];
  for (const [month, days] of map.entries()) {
    const s = summarizeWindow(days);
    const intakes = days.map((d) => d.totalIntake);
    const best = [...days].sort((a, b) => b.totalIntake - a.totalIntake)[0];
    const worst = [...days].sort((a, b) => a.totalIntake - b.totalIntake)[0];

    rows.push({
      month,
      days: s.days,
      totalIntake: s.totalIntake,
      avgIntake: s.avgIntake,
      completedDays: s.completedDays,
      completionRate: s.completionRate,
      bestDayDate: best?.date,
      bestDayIntake: best?.totalIntake,
      worstDayDate: worst?.date,
      worstDayIntake: worst?.totalIntake,
      medianIntake: median(intakes),
    });
  }

  // newest first
  return rows.sort((a, b) => b.month.localeCompare(a.month));
}
