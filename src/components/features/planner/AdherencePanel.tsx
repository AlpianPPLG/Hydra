"use client";

import { useMemo } from "react";
import type { IntakeRecord } from "@/types/hydration";
import type { HydrationPlanData } from "@/lib/schemas";
import {
  expectedByHour,
  actualByHour,
  expectedByNow,
  adherenceStatus,
  catchUpRecommendation,
  adherenceScore,
} from "@/lib/adherence";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

export function AdherencePanel(props: {
  plan: HydrationPlanData;
  todayRecords: IntakeRecord[];
  currentIntakeMl: number;
}) {
  const { plan, todayRecords, currentIntakeMl } = props;

  const now = useMemo(() => new Date(), []);

  const plannedHourly = useMemo(() => expectedByHour(plan), [plan]);
  const actualHourly = useMemo(() => actualByHour(todayRecords, new Date()), [todayRecords]);

  const expectedNow = useMemo(() => expectedByNow(plan, new Date()), [plan]);
  const { status, delta } = useMemo(() => adherenceStatus(plan.enabled, currentIntakeMl, expectedNow), [plan.enabled, currentIntakeMl, expectedNow]);

  const plannedTotal = useMemo(() => plannedHourly.reduce((a, b) => a + b, 0), [plannedHourly]);
  const score = useMemo(() => adherenceScore(plan.enabled, currentIntakeMl, plannedTotal), [plan.enabled, currentIntakeMl, plannedTotal]);

  const rec = useMemo(() => catchUpRecommendation(plan.enabled, currentIntakeMl, expectedNow, plan, new Date()), [plan.enabled, currentIntakeMl, expectedNow, plan]);

  const statusBadge = useMemo(() => {
    if (!plan.enabled) return { label: "Planner off", variant: "secondary" as const };
    if (status === "ahead") return { label: "Ahead", variant: "default" as const };
    if (status === "behind") return { label: "Behind", variant: "destructive" as const };
    return { label: "On track", variant: "secondary" as const };
  }, [plan.enabled, status]);

  const currentHour = new Date().getHours();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Adherence
          <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
        </CardTitle>
        <CardDescription>
          Expected vs actual untuk hari ini ({now.toLocaleDateString()}).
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
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Score (vs planned total)</span>
            <span className="font-medium">{score}%</span>
          </div>
          <Progress value={Math.min(100, score)} />
          {score > 100 && (
            <div className="text-xs text-muted-foreground">Over 100% artinya kamu minum lebih dari planned total.</div>
          )}
        </div>

        {rec && (
          <div className="rounded-lg border p-3 bg-secondary/30">
            <div className="text-sm font-semibold">Catch-up suggestion</div>
            <div className="text-sm text-muted-foreground mt-1">
              Kamu tertinggal sekitar <span className="font-medium text-foreground">{rec.deficitMl} ml</span>.
              Coba minum <span className="font-medium text-foreground">{rec.suggestedNext30MinMl} ml</span> dalam 30 menit,
              atau <span className="font-medium text-foreground">{rec.suggestedNext60MinMl} ml</span> dalam 60 menit.
            </div>
          </div>
        )}

        <div className="space-y-2">
          <div className="text-sm font-semibold">Hourly view</div>
          <div className="grid grid-cols-1 gap-2">
            {plannedHourly.map((p, h) => {
              const a = actualHourly[h] ?? 0;
              const pct = p > 0 ? Math.min(100, Math.round((a / p) * 100)) : a > 0 ? 100 : 0;
              const isNowHour = h === currentHour;
              const rowClass = isNowHour ? "border-primary/50 bg-primary/5" : "";

              return (
                <div key={h} className={`rounded-lg border p-3 ${rowClass}`}>
                  <div className="flex items-center justify-between gap-4">
                    <div className="font-mono text-sm">{String(h).padStart(2, "0")}:00</div>
                    <div className="flex-1">
                      <Progress value={pct} />
                    </div>
                    <div className="text-sm whitespace-nowrap">
                      <span className="font-medium">{a}</span>
                      <span className="text-muted-foreground"> / {p} ml</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

