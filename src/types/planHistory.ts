import type { HydrationPlanData } from "@/lib/schemas";

export interface PlanSnapshot {
  date: string; // YYYY-MM-DD (day the plan applies to)
  capturedAt: string; // ISO timestamp when snapshot was taken
  plan: HydrationPlanData;
}

export type PlanHistory = PlanSnapshot[];

