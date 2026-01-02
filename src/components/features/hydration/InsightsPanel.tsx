"use client";

import Link from "next/link";
import type { Insight } from "@/types/insights";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

function severityBadge(sev: Insight["severity"]) {
  switch (sev) {
    case "danger":
      return { label: "Needs attention", variant: "destructive" as const };
    case "warning":
      return { label: "Warning", variant: "secondary" as const };
    case "success":
      return { label: "Good", variant: "default" as const };
    case "info":
    default:
      return { label: "Info", variant: "secondary" as const };
  }
}

export function InsightsPanel(props: {
  insights: Insight[];
  limit?: number;
  onActionIdAction?: (actionId: NonNullable<NonNullable<Insight["actions"]>[number]["actionId"]>) => void;
}) {
  const { insights, limit = 3, onActionIdAction } = props;
  const items = insights.slice(0, limit);

  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle>Insights</CardTitle>
        <CardDescription>Rekomendasi cepat berdasarkan aktivitas kamu.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {items.length === 0 ? (
          <div className="text-sm text-muted-foreground">
            Belum ada insight. Coba log intake hari ini atau aktifkan planner.
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((insight) => {
              const badge = severityBadge(insight.severity);
              return (
                <div key={insight.id} className="rounded-lg border p-3 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-semibold leading-tight">{insight.title}</div>
                      <div className="text-sm text-muted-foreground">{insight.description}</div>
                    </div>
                    <Badge variant={badge.variant} className="shrink-0">{badge.label}</Badge>
                  </div>

                  {(insight.metricLabel || insight.metricValue) && (
                    <div className="text-xs text-muted-foreground">
                      {insight.metricLabel && <span className="font-medium">{insight.metricLabel}</span>}
                      {insight.metricLabel && insight.metricValue ? ": " : ""}
                      {insight.metricValue}
                    </div>
                  )}

                  {insight.actions && insight.actions.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {insight.actions.map((a) => {
                        if (a.href) {
                          return (
                            <Button key={`${insight.id}-${a.label}`} asChild size="sm" variant="secondary">
                              <Link href={a.href}>{a.label}</Link>
                            </Button>
                          );
                        }
                        if (a.actionId && onActionIdAction) {
                          return (
                            <Button
                              key={`${insight.id}-${a.label}`}
                              size="sm"
                              onClick={() => onActionIdAction(a.actionId!)}
                            >
                              {a.label}
                            </Button>
                          );
                        }
                        return (
                          <Button key={`${insight.id}-${a.label}`} size="sm" disabled>
                            {a.label}
                          </Button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
