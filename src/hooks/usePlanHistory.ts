"use client";

import { useCallback, useMemo } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { STORAGE_KEYS } from "@/lib/constants";
import type { PlanHistory, PlanSnapshot } from "@/types/planHistory";
import type { HydrationPlanData } from "@/lib/schemas";

const INITIAL: PlanHistory = [];

function upsertSnapshot(history: PlanHistory, snapshot: PlanSnapshot, max = 120): PlanHistory {
  const next = [...history];
  const idx = next.findIndex((s) => s.date === snapshot.date);
  if (idx >= 0) next[idx] = snapshot;
  else next.push(snapshot);

  next.sort((a, b) => a.date.localeCompare(b.date));
  return next.slice(-max);
}

export function usePlanHistory() {
  const [history, setHistory] = useLocalStorage<PlanHistory>(STORAGE_KEYS.PLAN_HISTORY, INITIAL);

  const historyByDate = useMemo(() => {
    const map = new Map<string, PlanSnapshot>();
    history.forEach((s) => map.set(s.date, s));
    return map;
  }, [history]);

  const getSnapshotForDate = useCallback((date: string) => {
    return historyByDate.get(date) ?? null;
  }, [historyByDate]);

  const saveSnapshotForDate = useCallback((date: string, plan: HydrationPlanData) => {
    const snapshot: PlanSnapshot = {
      date,
      capturedAt: new Date().toISOString(),
      plan,
    };

    setHistory((prev) => upsertSnapshot(prev, snapshot));
  }, [setHistory]);

  return {
    planHistory: history,
    getSnapshotForDate,
    saveSnapshotForDate,
  };
}

