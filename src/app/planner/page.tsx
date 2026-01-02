"use client";

import { useHydration } from "@/hooks/useHydration";
import { useHydrationPlan } from "@/hooks/useHydrationPlan";
import { PlannerEditor } from "@/components/features/planner/PlannerEditor";
import { PlannerPreview } from "@/components/features/planner/PlannerPreview";
import { AdherencePanel } from "@/components/features/planner/AdherencePanel";
import { PlannerAnalyticsPanel } from "@/components/features/planner/PlannerAnalyticsPanel";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";
import { useReminder } from "@/hooks/useReminder";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { usePlanHistory } from "@/hooks/usePlanHistory";

export default function PlannerPage() {
  const { state, isCompleted } = useHydration();
  const { plan, enable, setDailyGoalMl, setStrategy, setHourTarget, resetEven, applyPreset, getExpectedByTime } = useHydrationPlan();
  const { planHistory } = usePlanHistory();

  const expectedByNow = plan.enabled ? getExpectedByTime(new Date()) : 0;

  const { settings: reminderSettings } = useReminder(isCompleted, {
    todayRecords: state.history,
    currentIntakeMl: state.currentIntake,
    dailyGoalMl: state.dailyGoal,
    plannerEnabled: plan.enabled,
    expectedByNowMl: expectedByNow,
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="space-y-1">
        <h1 className="text-3xl font-extrabold tracking-tight">Hydration Planner</h1>
        <p className="text-muted-foreground">
          Rencanakan distribusi target minum per jam. Semua tersimpan lokal (tanpa backend).
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-6">
          <PlannerEditor
            plan={plan}
            onUpdateAction={(patch) => {
              if (typeof patch.enabled === "boolean") enable(patch.enabled);
              if (typeof patch.dailyGoalMl === "number") setDailyGoalMl(patch.dailyGoalMl);
              if (patch.strategy) setStrategy(patch.strategy);
              toast.success("Planner updated");
            }}
            onResetEvenAction={() => {
              resetEven();
              toast.message("Reset to even distribution");
            }}
            onSetHourTargetAction={(hour, target) => {
              setHourTarget(hour, target);
            }}
          />

          <PlannerAnalyticsPanel history={state.weeklyHistory} plan={plan} planHistory={planHistory} />
        </div>

        <div className="lg:col-span-4 space-y-6">
          <PlannerPreview plan={plan} currentIntakeMl={state.currentIntake} expectedByNowMl={expectedByNow} />

          <AdherencePanel plan={plan} todayRecords={state.history} currentIntakeMl={state.currentIntake} />

          <Card>
            <CardHeader>
              <CardTitle>Quick actions</CardTitle>
              <CardDescription>Sinkronisasi cepat dengan goal harian kamu.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <button
                className="w-full rounded-md border px-3 py-2 text-left text-sm hover:bg-secondary/50"
                onClick={() => {
                  setDailyGoalMl(state.dailyGoal);
                  toast.success("Planner goal synced with current daily goal");
                }}
              >
                Sync planner goal → {state.dailyGoal} ml
              </button>
              <div className="text-xs text-muted-foreground">
                Tip: setelah sync, kamu bisa pilih <span className="font-medium">Even</span> untuk bagi rata, atau <span className="font-medium">Custom</span> untuk atur manual.
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Smart Planner Generator</CardTitle>
              <CardDescription>Buat jadwal target otomatis (tetap bisa kamu edit setelahnya).</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    applyPreset("even");
                    toast.success("Applied preset: Even");
                  }}
                >
                  Even
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    applyPreset("workday");
                    toast.success("Applied preset: Workday (9-17)");
                  }}
                >
                  Workday 9–17
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    applyPreset("morning-heavy");
                    toast.success("Applied preset: Morning-heavy");
                  }}
                >
                  Morning-heavy
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    applyPreset("from-reminders", reminderSettings);
                    toast.success("Applied preset: From reminders");
                  }}
                >
                  From reminders
                </Button>
              </div>

              <Separator />

              <div className="text-sm text-muted-foreground">
                Reminder window: <span className="font-medium text-foreground">{reminderSettings.startTime}–{reminderSettings.endTime}</span> • Interval: <span className="font-medium text-foreground">{reminderSettings.intervalMinutes} min</span>
              </div>

              <div className="text-xs text-muted-foreground">
                Catatan: preset akan mengubah schedule dan otomatis set strategy ke <span className="font-medium">Custom</span> (kecuali Even).
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
