import type { IntakeRecord } from "@/types/hydration";

export type AdaptiveSensitivity = "low" | "medium" | "high";

export interface AdaptiveReminderSettings {
  enabled: boolean;
  sensitivity: AdaptiveSensitivity;
  minIntervalMinutes: number;
  maxIntervalMinutes: number;
  quietHoursStart?: string; // "22:00"
  quietHoursEnd?: string; // "07:00"
  dailyNudgeLimit: number; // hard cap to avoid spam
}

export interface AdaptiveContext {
  now: Date;
  // intake
  todayRecords: IntakeRecord[];
  currentIntakeMl: number;
  dailyGoalMl: number;
  // planner
  plannerEnabled: boolean;
  expectedByNowMl: number;
  // metadata
  nudgesSentToday: number;
}

export interface AdaptiveDecision {
  shouldNotify: boolean;
  intervalMinutes: number;
  reason: "quiet-hours" | "limit" | "goal-reached" | "no-need" | "behind" | "time-gap" | "habit-gap";
  title: string;
  body: string;
}

function minutesSince(dateIso: string, now: Date) {
  const t = new Date(dateIso).getTime();
  if (Number.isNaN(t)) return Number.POSITIVE_INFINITY;
  return Math.max(0, Math.round((now.getTime() - t) / 60000));
}

function parseHHMM(v: string): number | null {
  const m = /^([0-1]?\d|2[0-3]):([0-5]\d)$/.exec(v);
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}

function inQuietHours(now: Date, start?: string, end?: string): boolean {
  if (!start || !end) return false;
  const s = parseHHMM(start);
  const e = parseHHMM(end);
  if (s == null || e == null) return false;

  const cur = now.getHours() * 60 + now.getMinutes();
  // if wraps midnight
  if (s > e) return cur >= s || cur <= e;
  return cur >= s && cur <= e;
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function sensitivityFactor(s: AdaptiveSensitivity) {
  if (s === "high") return 1.35;
  if (s === "low") return 0.85;
  return 1;
}

/**
 * Derive typical drinking cadence per hour-of-day from last N records.
 * Returns a map: hour -> avg minutes between drinks around that hour.
 */
export function computeHourlyCadence(records: IntakeRecord[], lookback: number = 120) {
  const recs = [...records]
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
    .slice(-lookback);

  const deltasByHour = new Map<number, number[]>();

  for (let i = 1; i < recs.length; i++) {
    const prev = new Date(recs[i - 1].timestamp);
    const cur = new Date(recs[i].timestamp);
    const deltaMin = Math.round((cur.getTime() - prev.getTime()) / 60000);
    if (!Number.isFinite(deltaMin) || deltaMin <= 0) continue;

    const hour = cur.getHours();
    const arr = deltasByHour.get(hour) ?? [];
    arr.push(deltaMin);
    deltasByHour.set(hour, arr);
  }

  const cadence = new Map<number, number>();
  for (const [h, deltas] of deltasByHour.entries()) {
    if (deltas.length < 2) continue;
    const avg = Math.round(deltas.reduce((s, x) => s + x, 0) / deltas.length);
    cadence.set(h, clamp(avg, 10, 180));
  }

  return cadence;
}

export function decideAdaptiveReminder(
  settings: AdaptiveReminderSettings,
  ctx: AdaptiveContext
): AdaptiveDecision {
  const baseInterval = clamp(settings.maxIntervalMinutes, settings.minIntervalMinutes, settings.maxIntervalMinutes);
  const sf = sensitivityFactor(settings.sensitivity);

  // Goal reached: no need
  if (ctx.currentIntakeMl >= ctx.dailyGoalMl) {
    return {
      shouldNotify: false,
      intervalMinutes: baseInterval,
      reason: "goal-reached",
      title: "All set",
      body: "Kamu sudah mencapai goal hari ini. Nice!",
    };
  }

  // Quiet hours
  if (inQuietHours(ctx.now, settings.quietHoursStart, settings.quietHoursEnd)) {
    return {
      shouldNotify: false,
      intervalMinutes: baseInterval,
      reason: "quiet-hours",
      title: "Quiet hours",
      body: "Notifikasi dimatikan selama quiet hours.",
    };
  }

  // Daily cap
  if (ctx.nudgesSentToday >= settings.dailyNudgeLimit) {
    return {
      shouldNotify: false,
      intervalMinutes: baseInterval,
      reason: "limit",
      title: "Daily limit",
      body: "Batas notifikasi harian tercapai.",
    };
  }

  const last = ctx.todayRecords[0];
  const gapMin = last ? minutesSince(last.timestamp, ctx.now) : Number.POSITIVE_INFINITY;

  const delta = ctx.plannerEnabled ? ctx.currentIntakeMl - ctx.expectedByNowMl : 0;
  const behindMl = ctx.plannerEnabled ? Math.max(0, -delta) : 0;

  // Habit cadence
  const cadence = computeHourlyCadence(ctx.todayRecords);
  const nowHour = ctx.now.getHours();
  const expectedCadence = cadence.get(nowHour);

  // Risk score (0..1.5+)
  const gapScore = clamp(gapMin / 90, 0, 1.2); // 90min gap => 1
  const behindScore = clamp(behindMl / 600, 0, 1.2); // 600ml behind => 1
  const habitScore = expectedCadence ? clamp(gapMin / expectedCadence, 0, 1.2) : 0;

  const score = Math.max(gapScore, (behindScore * 1.1), habitScore) * sf;

  // Convert score to interval and notify decision
  const interval = Math.round(
    clamp(settings.maxIntervalMinutes - score * 35, settings.minIntervalMinutes, settings.maxIntervalMinutes)
  );

  const notifyThreshold = settings.sensitivity === "high" ? 0.55 : settings.sensitivity === "low" ? 0.85 : 0.7;

  // If we recently drank and not behind, no need
  if (gapMin <= Math.max(10, Math.round(settings.minIntervalMinutes * 0.6)) && behindMl === 0) {
    return {
      shouldNotify: false,
      intervalMinutes: interval,
      reason: "no-need",
      title: "On track",
      body: "Masih aman, belum perlu reminder dulu.",
    };
  }

  const shouldNotify = score >= notifyThreshold;

  if (!shouldNotify) {
    return {
      shouldNotify: false,
      intervalMinutes: interval,
      reason: expectedCadence ? "habit-gap" : "time-gap",
      title: "Monitor",
      body: expectedCadence
        ? `Biasanya kamu minum tiap ~${expectedCadence} menit di jam ini. Aku pantau ya.`
        : `Terakhir minum ${Number.isFinite(gapMin) ? gapMin : "?"} menit yang lalu.`,
    };
  }

  // build message
  if (behindMl > 0) {
    const catchUpMl = Math.min(behindMl, 300);
    return {
      shouldNotify: true,
      intervalMinutes: interval,
      reason: "behind",
      title: "Catch up reminder",
      body: `Kamu tertinggal ~${behindMl} ml dari jadwal. Coba minum ${catchUpMl} ml sekarang biar balik on-track.`,
    };
  }

  return {
    shouldNotify: true,
    intervalMinutes: interval,
    reason: expectedCadence ? "habit-gap" : "time-gap",
    title: "Time to drink water",
    body: `Sudah ${Number.isFinite(gapMin) ? gapMin : "beberapa"} menit sejak minum terakhir. Ambil 1 gelas ya.`,
  };
}

