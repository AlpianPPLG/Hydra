import type { IntakeRecord } from "@/types/hydration";
import type { HydrationPlanData } from "@/lib/schemas";

export type AdherenceStatus = "ahead" | "on-track" | "behind" | "off";

export function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

export function startOfHour(date: Date) {
  const d = new Date(date);
  d.setMinutes(0, 0, 0);
  return d;
}

export function hourIndex(date: Date) {
  return clamp(date.getHours(), 0, 23);
}

export function sumIntakeInHour(records: IntakeRecord[], hour: number, day?: Date) {
  // records timestamps are ISO strings
  return records
    .filter((r) => {
      const t = new Date(r.timestamp);
      if (day) {
        return t.getFullYear() === day.getFullYear() && t.getMonth() === day.getMonth() && t.getDate() === day.getDate() && t.getHours() === hour;
      }
      return t.getHours() === hour;
    })
    .reduce((sum, r) => sum + r.amount, 0);
}

export function actualByHour(records: IntakeRecord[], day: Date) {
  return Array.from({ length: 24 }, (_, h) => sumIntakeInHour(records, h, day));
}

export function expectedByHour(plan: HydrationPlanData) {
  // schedule already includes 0-23 hours (our hook ensures it)
  const map = new Map(plan.schedule.map((s) => [s.hour, s.targetMl] as const));
  return Array.from({ length: 24 }, (_, h) => map.get(h) ?? 0);
}

export function expectedByNow(plan: HydrationPlanData, now: Date) {
  const hour = hourIndex(now);
  const minutes = now.getHours() * 60 + now.getMinutes();
  const fraction = (minutes - hour * 60) / 60;

  const hourly = expectedByHour(plan);
  const full = hourly.slice(0, hour).reduce((a, b) => a + b, 0);
  const current = hourly[hour] ?? 0;
  return Math.round(full + current * fraction);
}

export function adherenceStatus(planEnabled: boolean, actualNow: number, expectedNow: number) : { status: AdherenceStatus; delta: number } {
  if (!planEnabled) return { status: "off", delta: 0 };
  const delta = actualNow - expectedNow;
  // thresholds: 0-149ml on-track; beyond -> ahead/behind
  if (delta >= 150) return { status: "ahead", delta };
  if (delta <= -150) return { status: "behind", delta };
  return { status: "on-track", delta };
}

export function catchUpRecommendation(planEnabled: boolean, actualNow: number, expectedNow: number, plan: HydrationPlanData, now: Date) {
  if (!planEnabled) return null;

  const deficit = expectedNow - actualNow;
  if (deficit <= 150) return null; // fine

  const hour = hourIndex(now);
  const hourly = expectedByHour(plan);

  // Try to recover within next 60 minutes by splitting deficit across next hour target
  const nextHour = clamp(hour + 1, 0, 23);
  const remainingToday = hourly.slice(hour).reduce((a, b) => a + b, 0);

  // Suggest amount in next 30 and 60 minutes
  const in60 = clamp(Math.round(deficit), 0, remainingToday);
  const in30 = Math.round(in60 / 2);

  return {
    deficitMl: deficit,
    suggestedNext30MinMl: in30,
    suggestedNext60MinMl: in60,
    focusHour: nextHour,
  };
}

export function adherenceScore(planEnabled: boolean, actualTotal: number, plannedTotal: number) {
  if (!planEnabled) return 0;
  if (plannedTotal <= 0) return 0;
  return clamp(Math.round((actualTotal / plannedTotal) * 100), 0, 200);
}

