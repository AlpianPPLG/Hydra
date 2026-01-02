import type { ReminderSettings } from "@/types/hydration";
import type { HydrationPlanData } from "@/lib/schemas";

export type PlanPreset = "even" | "workday" | "morning-heavy" | "from-reminders";

export function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

export function minutesFromHHMM(time: string) {
  const [h, m] = time.split(":").map((v) => Number(v));
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
  return clamp(h, 0, 23) * 60 + clamp(m, 0, 59);
}

export function hoursMaskFromWindow(startTime: string, endTime: string) {
  const start = minutesFromHHMM(startTime);
  const end = minutesFromHHMM(endTime);

  const mask = Array.from({ length: 24 }, () => 0);

  // If window is "normal" (start <= end) include start..end
  if (start <= end) {
    const startHour = Math.floor(start / 60);
    const endHour = Math.floor(end / 60);
    for (let h = startHour; h <= endHour; h++) mask[h] = 1;
    return mask;
  }

  // Cross-midnight window: include start..23 and 0..end
  const startHour = Math.floor(start / 60);
  const endHour = Math.floor(end / 60);
  for (let h = startHour; h <= 23; h++) mask[h] = 1;
  for (let h = 0; h <= endHour; h++) mask[h] = 1;
  return mask;
}

export function evenSchedule(goal: number): HydrationPlanData["schedule"] {
  const dailyGoal = clamp(Math.round(goal), 500, 5000);
  const base = Math.floor(dailyGoal / 24);
  const remainder = dailyGoal - base * 24;
  return Array.from({ length: 24 }, (_, hour) => ({
    hour,
    targetMl: base + (hour < remainder ? 1 : 0),
  }));
}

function distributeByWeights(goal: number, weights: number[]) {
  const dailyGoal = clamp(Math.round(goal), 500, 5000);
  const clean = weights.map((w) => Math.max(0, w));
  const sum = clean.reduce((a, b) => a + b, 0);
  if (sum <= 0) return evenSchedule(dailyGoal);

  const raw = clean.map((w) => (w / sum) * dailyGoal);
  const floored = raw.map((x) => Math.floor(x));
  let remaining = dailyGoal - floored.reduce((a, b) => a + b, 0);

  // distribute remaining by largest fractional part
  const fracIdx = raw
    .map((x, i) => ({ i, frac: x - Math.floor(x) }))
    .sort((a, b) => b.frac - a.frac)
    .map((x) => x.i);

  const out = [...floored];
  for (let k = 0; k < fracIdx.length && remaining > 0; k++) {
    out[fracIdx[k]] += 1;
    remaining--;
  }

  return Array.from({ length: 24 }, (_, hour) => ({ hour, targetMl: out[hour] ?? 0 }));
}

export function workdaySchedule(goal: number, startHour = 9, endHour = 17) {
  const weights = Array.from({ length: 24 }, (_, h) => (h >= startHour && h <= endHour ? 1 : 0));
  return distributeByWeights(goal, weights);
}

export function morningHeavySchedule(goal: number) {
  // heavier bias in the morning, taper off later
  const weights = Array.from({ length: 24 }, (_, h) => {
    if (h >= 6 && h <= 10) return 3.0;
    if (h >= 11 && h <= 15) return 1.6;
    if (h >= 16 && h <= 20) return 1.1;
    return 0.4;
  });
  return distributeByWeights(goal, weights);
}

export function scheduleFromReminders(goal: number, reminders: ReminderSettings) {
  // Use reminder window as active hours. Use intervalMinutes to create soft pulses.
  // In practice: distribute weights evenly across active hours, but slightly boost hours
  // aligned with the interval from startTime.

  const mask = hoursMaskFromWindow(reminders.startTime, reminders.endTime);
  const startMinutes = minutesFromHHMM(reminders.startTime);
  const interval = clamp(Math.round(reminders.intervalMinutes), 15, 240);

  const weights = Array.from({ length: 24 }, (_, h) => {
    if (!mask[h]) return 0;

    // base weight for each active hour
    let w = 1;

    // boost near reminder ticks (at startTime + k*interval)
    // compute distance to nearest tick in minutes within the hour
    const hourStart = h * 60;
    const hourMid = hourStart + 30;

    // Find nearest tick around the hour midpoint
    const k = Math.round((hourMid - startMinutes) / interval);
    const tick = startMinutes + k * interval;
    const dist = Math.abs(hourMid - tick);

    // dist 0..(interval/2). closer -> higher
    const closeness = clamp(1 - dist / (interval / 2), 0, 1);
    w += closeness * 0.6;

    return w;
  });

  return distributeByWeights(goal, weights);
}

export function buildPresetSchedule(preset: PlanPreset, goal: number, reminders?: ReminderSettings) {
  switch (preset) {
    case "even":
      return evenSchedule(goal);
    case "workday":
      return workdaySchedule(goal);
    case "morning-heavy":
      return morningHeavySchedule(goal);
    case "from-reminders":
      return reminders ? scheduleFromReminders(goal, reminders) : evenSchedule(goal);
    default:
      return evenSchedule(goal);
  }
}

