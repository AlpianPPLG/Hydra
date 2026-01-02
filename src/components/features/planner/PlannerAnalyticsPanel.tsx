"use client";

import { useMemo } from "react";
import { format } from "date-fns";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip as ReTooltip, CartesianGrid, Legend } from "recharts";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import type { HydrationPlanData } from "@/lib/schemas";
import type { DailyRecord } from "@/types/hydration";
import type { PlanHistory } from "@/types/planHistory";

import { buildPlannerDailyAnalytics, computePlannerAdherenceRates, buildPlannerTrendSeries, buildPlannerAnalyticsCsvRows } from "@/lib/planner-analytics";
import { downloadTextFile, toCsv } from "@/lib/csv";

export function PlannerAnalyticsPanel({
  history,
  plan,
  planHistory,
  limitRows = 21,
}: {
  history: DailyRecord[];
  plan: HydrationPlanData;
  planHistory: PlanHistory;
  limitRows?: number;
}) {
  const rows = useMemo(() => buildPlannerDailyAnalytics(history, plan, planHistory), [history, plan, planHistory]);
  const rates = useMemo(() => computePlannerAdherenceRates(rows), [rows]);
  const trend = useMemo(() => buildPlannerTrendSeries(rows, 60), [rows]);

  const expectedTotalToday = useMemo(() => plan.schedule.reduce((s, x) => s + x.targetMl, 0), [plan.schedule]);

  const coverage = useMemo(() => {
    const dates = new Set((planHistory ?? []).map((x) => x.date));
    const coveredInRows = rows.filter((r) => dates.has(r.date)).length;
    return {
      snapshots: (planHistory ?? []).length,
      coveredInRows,
      totalRows: rows.length,
    };
  }, [planHistory, rows]);

  const handleExportPlannerCsv = () => {
    const csvRows = buildPlannerAnalyticsCsvRows(rows);
    const csv = toCsv([{ title: "Planner Analytics", rows: csvRows as unknown as Array<Record<string, unknown>> }]);
    const safeDate = new Date().toISOString().slice(0, 10);
    downloadTextFile(csv, `hydroflow-planner-analytics-${safeDate}.csv`, "text/csv;charset=utf-8;");
  };

  const trendData = useMemo(() => {
    return trend.map((p) => ({
      date: p.date,
      label: format(new Date(p.date + "T00:00:00"), "MMM d"),
      rate7d: p.rate7d,
      rate30d: p.rate30d,
    }));
  }, [trend]);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Adherence (7d)</CardTitle>
            <CardDescription>Days on-track vs expected total</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-primary">{rates.rate7d}%</div>
            <p className="text-sm text-muted-foreground mt-2">Based on {rates.days7d} day(s)</p>
            <p className="text-xs text-muted-foreground">On-track = delta ≥ -150ml</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Adherence (30d)</CardTitle>
            <CardDescription>Days on-track vs expected total</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-primary">{rates.rate30d}%</div>
            <p className="text-sm text-muted-foreground mt-2">Based on {rates.days30d} day(s)</p>
            <p className="text-xs text-muted-foreground">On-track = delta ≥ -150ml</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Expected Total</CardTitle>
            <CardDescription>Based on current planner schedule</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-primary">{expectedTotalToday}ml</div>
            <p className="text-sm text-muted-foreground mt-2">
              Planner enabled: {plan.enabled ? "Yes" : "No"}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between gap-3">
            <span>Planner adherence trend</span>
            <Button variant="outline" onClick={handleExportPlannerCsv} disabled={rows.length === 0}>
              Export planner analytics (CSV)
            </Button>
          </CardTitle>
          <CardDescription>Rolling adherence rate (7d & 30d).</CardDescription>
        </CardHeader>
        <CardContent>
          {trendData.length < 2 ? (
            <p className="text-sm text-muted-foreground">Need more history to show trend.</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData} margin={{ left: 8, right: 8, top: 12, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} interval="preserveStartEnd" />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <ReTooltip />
                  <Legend />
                  <Line type="monotone" dataKey="rate7d" name="7d rate" stroke="#3b82f6" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="rate30d" name="30d rate" stroke="#22c55e" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="mt-3 text-xs text-muted-foreground">On-track = delta ≥ -150ml.</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between gap-3">
            <span>Expected vs Actual (daily)</span>
            <Badge variant={plan.enabled ? "secondary" : "outline"}>
              {plan.enabled ? "Planner ON" : "Planner OFF"}
            </Badge>
          </CardTitle>
          <CardDescription>Comparing your logged intake with planner expected total per day.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="text-xs text-muted-foreground">
            Snapshot coverage: {coverage.snapshots} day(s). Used in {coverage.coveredInRows}/{coverage.totalRows} shown day(s).
          </div>

          {rows.length === 0 ? (
            <p className="text-sm text-muted-foreground">No history yet. Come back after a few days of tracking.</p>
          ) : (
            <div className="space-y-2">
              {rows.slice(0, limitRows).map((row) => (
                <div key={row.date} className="flex items-center justify-between rounded-lg bg-secondary/30 p-3">
                  <div>
                    <div className="font-medium">{format(new Date(row.date + "T00:00:00"), "MMM d")}</div>
                    <div className="text-xs text-muted-foreground">
                      Expected {row.expectedTotalMl}ml • Actual {row.actualTotalMl}ml
                    </div>
                  </div>
                  <div className="text-right">
                    <div
                      className={`font-semibold ${
                        row.deltaMl >= 0 ? "text-green-600" : row.deltaMl >= -150 ? "text-blue-600" : "text-red-600"
                      }`}
                    >
                      {row.deltaMl >= 0 ? "+" : ""}
                      {row.deltaMl}ml
                    </div>
                    <div className="text-xs text-muted-foreground">{row.adherencePct}% of expected</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="text-xs text-muted-foreground">
            Notes: analytics uses per-day plan snapshots if available. If a snapshot is missing for a date, it falls back to the current plan.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

