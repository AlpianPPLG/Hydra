"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { HydrationPlanData } from "@/lib/schemas";

export function PlannerPreview(props: {
  plan: HydrationPlanData;
  currentIntakeMl: number;
  expectedByNowMl: number;
}) {
  const { plan, currentIntakeMl, expectedByNowMl } = props;

  const totalPlanned = useMemo(() => plan.schedule.reduce((sum, s) => sum + s.targetMl, 0), [plan.schedule]);

  const status = useMemo(() => {
    if (!plan.enabled) return { label: "Planner off", variant: "muted" as const };
    const delta = currentIntakeMl - expectedByNowMl;
    if (delta >= 150) return { label: "Ahead", variant: "good" as const };
    if (delta <= -150) return { label: "Behind", variant: "bad" as const };
    return { label: "On track", variant: "ok" as const };
  }, [plan.enabled, currentIntakeMl, expectedByNowMl]);

  const progress = totalPlanned > 0 ? Math.min(100, Math.round((currentIntakeMl / totalPlanned) * 100)) : 0;

  const badgeClass = {
    muted: "text-muted-foreground",
    good: "text-green-600 dark:text-green-400",
    ok: "text-blue-600 dark:text-blue-400",
    bad: "text-red-600 dark:text-red-400",
  }[status.variant];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Planner Preview</CardTitle>
        <CardDescription>Expected vs Actual (hari ini)</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">Status</div>
          <div className={`text-sm font-semibold ${badgeClass}`}>{status.label}</div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg border p-3">
            <div className="text-xs text-muted-foreground">Expected by now</div>
            <div className="text-xl font-bold">{expectedByNowMl} ml</div>
          </div>
          <div className="rounded-lg border p-3">
            <div className="text-xs text-muted-foreground">Actual</div>
            <div className="text-xl font-bold">{currentIntakeMl} ml</div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Progress (vs planned)</span>
            <span className="font-medium">{progress}%</span>
          </div>
          <Progress value={progress} />
        </div>

        <div className="text-xs text-muted-foreground">
          Total planned: {totalPlanned} ml • Goal: {plan.dailyGoalMl} ml
        </div>
      </CardContent>
    </Card>
  );
}

