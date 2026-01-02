"use client";

import { useCallback, useMemo } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { STORAGE_KEYS, DEFAULT_DAILY_GOAL } from "@/lib/constants";
import { hydrationPlanSchema, type HydrationPlanData } from "@/lib/schemas";
import { buildPresetSchedule, type PlanPreset } from "@/lib/planner";
import type { ReminderSettings } from "@/types/hydration";

const PLAN_VERSION = 1;

function makeEvenSchedule(dailyGoalMl: number): HydrationPlanData["schedule"] {
  const base = Math.floor(dailyGoalMl / 24);
  const remainder = dailyGoalMl - base * 24;

  return Array.from({ length: 24 }, (_, hour) => ({
    hour,
    targetMl: base + (hour < remainder ? 1 : 0),
  }));
}

function makeDefaultPlan(): HydrationPlanData {
  return {
    enabled: false,
    version: PLAN_VERSION,
    updatedAt: new Date().toISOString(),
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    dailyGoalMl: DEFAULT_DAILY_GOAL,
    strategy: "even",
    schedule: makeEvenSchedule(DEFAULT_DAILY_GOAL),
  };
}

function normalizeSchedule(schedule: HydrationPlanData["schedule"], dailyGoalMl: number) {
  // ensure hours 0-23 exist; if not, fill missing with 0
  const map = new Map<number, number>();
  schedule.forEach((s) => map.set(s.hour, s.targetMl));

  const normalized = Array.from({ length: 24 }, (_, hour) => ({
    hour,
    targetMl: Math.max(0, Math.round(map.get(hour) ?? 0)),
  }));

  // clamp total to dailyGoalMl by scaling if needed
  const total = normalized.reduce((sum, s) => sum + s.targetMl, 0);
  if (total <= 0) return makeEvenSchedule(dailyGoalMl);

  const scale = dailyGoalMl / total;
  const scaled = normalized.map((s) => ({ ...s, targetMl: Math.round(s.targetMl * scale) }));

  // fix rounding drift
  const drift = dailyGoalMl - scaled.reduce((sum, s) => sum + s.targetMl, 0);
  if (drift !== 0) {
    // distribute drift starting from hour 0
    const dir = drift > 0 ? 1 : -1;
    let remaining = Math.abs(drift);
    for (let i = 0; i < 24 && remaining > 0; i++) {
      const next = scaled[i].targetMl + dir;
      if (next >= 0) {
        scaled[i].targetMl = next;
        remaining--;
      }
    }
  }

  return scaled;
}

export function useHydrationPlan() {
  const [plan, setPlan] = useLocalStorage<HydrationPlanData>(STORAGE_KEYS.PLAN, makeDefaultPlan());

  // Validate and self-heal (cheap runtime guard)
  const safePlan = useMemo(() => {
    const parsed = hydrationPlanSchema.safeParse(plan);
    if (parsed.success) return parsed.data;
    return makeDefaultPlan();
  }, [plan]);

  const enable = useCallback((enabled: boolean) => {
    setPlan((prev) => ({ ...prev, enabled, updatedAt: new Date().toISOString() }));
  }, [setPlan]);

  const setDailyGoalMl = useCallback((dailyGoalMl: number) => {
    setPlan((prev) => {
      const nextGoal = Math.min(5000, Math.max(500, Math.round(dailyGoalMl)));
      const schedule = prev.strategy === "even"
        ? makeEvenSchedule(nextGoal)
        : normalizeSchedule(prev.schedule, nextGoal);

      return {
        ...prev,
        dailyGoalMl: nextGoal,
        schedule,
        updatedAt: new Date().toISOString(),
      };
    });
  }, [setPlan]);

  const setStrategy = useCallback((strategy: HydrationPlanData["strategy"]) => {
    setPlan((prev) => {
      const schedule = strategy === "even"
        ? makeEvenSchedule(prev.dailyGoalMl)
        : normalizeSchedule(prev.schedule, prev.dailyGoalMl);

      return {
        ...prev,
        strategy,
        schedule,
        updatedAt: new Date().toISOString(),
      };
    });
  }, [setPlan]);

  const setHourTarget = useCallback((hour: number, targetMl: number) => {
    setPlan((prev) => {
      const clampedHour = Math.min(23, Math.max(0, Math.round(hour)));
      const nextTarget = Math.max(0, Math.round(targetMl));
      const schedule = prev.schedule.map((s) => (s.hour === clampedHour ? { ...s, targetMl: nextTarget } : s));
      return {
        ...prev,
        strategy: "custom",
        schedule,
        updatedAt: new Date().toISOString(),
      };
    });
  }, [setPlan]);

  const resetEven = useCallback(() => {
    setPlan((prev) => ({
      ...prev,
      strategy: "even",
      schedule: makeEvenSchedule(prev.dailyGoalMl),
      updatedAt: new Date().toISOString(),
    }));
  }, [setPlan]);

  const applyPreset = useCallback((preset: PlanPreset, reminders?: ReminderSettings) => {
    setPlan((prev) => {
      const schedule = buildPresetSchedule(preset, prev.dailyGoalMl, reminders);
      return {
        ...prev,
        strategy: preset === "even" ? "even" : "custom",
        schedule,
        updatedAt: new Date().toISOString(),
      };
    });
  }, [setPlan]);

  const getExpectedByTime = useCallback((date: Date) => {
    const minutes = date.getHours() * 60 + date.getMinutes();
    const hour = Math.min(23, Math.max(0, date.getHours()));
    const fractionOfCurrentHour = (minutes - hour * 60) / 60;

    // sum previous full hours + partial current hour
    const prevHours = safePlan.schedule.filter((s) => s.hour < hour).reduce((sum, s) => sum + s.targetMl, 0);
    const currentHourTarget = safePlan.schedule.find((s) => s.hour === hour)?.targetMl ?? 0;

    return Math.round(prevHours + currentHourTarget * fractionOfCurrentHour);
  }, [safePlan.schedule]);

  const totalPlanned = useMemo(() => safePlan.schedule.reduce((sum, s) => sum + s.targetMl, 0), [safePlan.schedule]);

  return {
    plan: safePlan,
    totalPlanned,
    enable,
    setDailyGoalMl,
    setStrategy,
    setHourTarget,
    resetEven,
    applyPreset,
    getExpectedByTime,
  };
}

