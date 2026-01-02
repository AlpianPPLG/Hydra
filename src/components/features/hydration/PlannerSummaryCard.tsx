"use client";

import Link from "next/link";
import type { HydrationPlanData } from "@/lib/schemas";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { expectedByNow, adherenceStatus, catchUpRecommendation, adherenceScore } from "@/lib/adherence";

export function PlannerSummaryCard(props: {
  plan: HydrationPlanData;
  currentIntakeMl: number;
  todayPlannedTotalMl: number;
  onSyncGoalAction: () => void;
  onEnablePlannerAction: () => void;
  onApplyFromRemindersAction: () => void;
  onResetEvenAction?: () => void;
}) {
  const {
    plan,
    currentIntakeMl,
    todayPlannedTotalMl,
    onSyncGoalAction,
    onEnablePlannerAction,
    onApplyFromRemindersAction,
    onResetEvenAction,
  } = props;

  const now = new Date();
  const expectedNow = plan.enabled ? expectedByNow(plan, now) : 0;
  const { status, delta } = adherenceStatus(plan.enabled, currentIntakeMl, expectedNow);
  const score = adherenceScore(plan.enabled, currentIntakeMl, todayPlannedTotalMl);
  const rec = catchUpRecommendation(plan.enabled, currentIntakeMl, expectedNow, plan, now);

  const badge = (() => {
    if (!plan.enabled) return { label: "Planner off", variant: "secondary" as const };
    if (status === "ahead") return { label: "Ahead", variant: "default" as const };
    if (status === "behind") return { label: "Behind", variant: "destructive" as const };
    return { label: "On track", variant: "secondary" as const };
  })();

  const progress = todayPlannedTotalMl > 0 ? Math.min(100, Math.round((currentIntakeMl / todayPlannedTotalMl) * 100)) : 0;

  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Planner + Adherence
          <Badge variant={badge.variant}>{badge.label}</Badge>
        </CardTitle>
        <CardDescription>
          Ringkasan status minum kamu dibanding jadwal planner.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-lg border p-3">
            <div className="text-xs text-muted-foreground">Expected by now</div>
            <div className="text-lg font-bold">{expectedNow} ml</div>
          </div>
          <div className="rounded-lg border p-3">
            <div className="text-xs text-muted-foreground">Actual</div>
            <div className="text-lg font-bold">{currentIntakeMl} ml</div>
          </div>
          <div className="rounded-lg border p-3">
            <div className="text-xs text-muted-foreground">Delta</div>
            <div className={`text-lg font-bold ${delta >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
              {delta >= 0 ? "+" : ""}{delta} ml
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Progress vs planned ({todayPlannedTotalMl} ml)</span>
            <span className="font-medium">{progress}% • score {score}%</span>
          </div>
          <Progress value={progress} />
        </div>

        {rec && (
          <div className="rounded-lg border p-3 bg-secondary/30">
            <div className="text-sm font-semibold">Catch-up</div>
            <div className="text-sm text-muted-foreground mt-1">
              Minum <span className="font-medium text-foreground">{rec.suggestedNext30MinMl} ml</span> dalam 30 menit,
              atau <span className="font-medium text-foreground">{rec.suggestedNext60MinMl} ml</span> dalam 60 menit.
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-2">
          <Button asChild className="sm:flex-1">
            <Link href="/planner">Open Planner</Link>
          </Button>
          <Button type="button" variant="secondary" className="sm:flex-1" onClick={onSyncGoalAction}>
            Sync planner goal
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {!plan.enabled ? (
            <Button type="button" onClick={onEnablePlannerAction}>
              Enable planner
            </Button>
          ) : (
            <Button type="button" variant="secondary" onClick={onApplyFromRemindersAction}>
              Apply preset: reminders
            </Button>
          )}

          {onResetEvenAction ? (
            <Button type="button" variant="outline" onClick={onResetEvenAction}>
              Reset Even
            </Button>
          ) : (
            <Button type="button" variant="outline" disabled>
              Reset Even
            </Button>
          )}
        </div>

        {!plan.enabled && (
          <div className="text-xs text-muted-foreground">
            Planner sedang nonaktif. Klik <span className="font-medium">Enable planner</span> untuk mulai pakai expected-by-now.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
