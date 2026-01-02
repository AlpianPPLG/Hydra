export type InsightSeverity = "info" | "success" | "warning" | "danger";
export type InsightCategory = "adherence" | "planner" | "streak" | "trend" | "beverage" | "goal";

export interface InsightAction {
  label: string;
  href?: string;
  // client-only: optional callback name hint; UI can map this to real action if desired
  actionId?: "enable-planner" | "apply-reminders-preset" | "sync-planner-goal";
}

export interface Insight {
  id: string;
  category: InsightCategory;
  severity: InsightSeverity;
  title: string;
  description: string;
  metricLabel?: string;
  metricValue?: string;
  actions?: InsightAction[];
}

export interface InsightsInput {
  now: Date;
  currentIntakeMl: number;
  dailyGoalMl: number;
  todayRecordsCount: number;
  weeklyHistory: Array<{ date: string; totalIntake: number; goal: number; completed: boolean }>;
  weeklyCompletionRate?: number;
  planner: {
    enabled: boolean;
    dailyGoalMl: number;
    plannedTotalMl: number;
    expectedByNowMl: number;
  };
  plannerAnalytics?: {
    rate7d: number;
    rate30d: number;
    days7d: number;
    days30d: number;
    snapshotDays: number;
  };
}
