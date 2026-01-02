"use client";

import { useHydration } from "@/hooks/useHydration";
import { useReminder } from "@/hooks/useReminder";
import { ProgressDisplay } from "@/components/features/hydration/ProgressDisplay";
import { WaterForm } from "@/components/features/hydration/WaterForm";
import { DailySummary } from "@/components/features/hydration/DailySummary";
import { ReminderSettings } from "@/components/features/hydration/ReminderSettings";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { toast } from "sonner";
import { Settings, History } from "lucide-react";
import { motion } from "framer-motion";
import { useHydrationPlan } from "@/hooks/useHydrationPlan";
import { PlannerSummaryCard } from "@/components/features/hydration/PlannerSummaryCard";
import { generateInsights } from "@/lib/insights";
import { InsightsPanel } from "@/components/features/hydration/InsightsPanel";

export default function Home() {
  const { state, progress, addWater, removeRecord, setGoal } = useHydration();
  const { plan, totalPlanned, setDailyGoalMl, enable, applyPreset, resetEven, getExpectedByTime } = useHydrationPlan();

  const expectedByNowMl = plan.enabled ? getExpectedByTime(new Date()) : 0;

  const { settings, updateSettings, requestPermission } = useReminder(progress >= 100, {
    todayRecords: state.history,
    currentIntakeMl: state.currentIntake,
    dailyGoalMl: state.dailyGoal,
    plannerEnabled: plan.enabled,
    expectedByNowMl,
  });

  const [goalInput, setGoalInput] = useState(state.dailyGoal.toString());

  const handleGoalUpdate = () => {
    const val = parseInt(goalInput);
    if (!isNaN(val) && val >= 500 && val <= 5000) {
      setGoal(val);
    } else {
      toast.error("Please enter a valid goal (500-5000ml)");
    }
  };


  const insights = generateInsights({
    now: new Date(),
    currentIntakeMl: state.currentIntake,
    dailyGoalMl: state.dailyGoal,
    todayRecordsCount: state.history.length,
    weeklyHistory: state.weeklyHistory.map((d) => ({
      date: d.date,
      totalIntake: d.totalIntake,
      goal: d.goal,
      completed: d.completed,
    })),
    weeklyCompletionRate: (state.weeklyHistory.slice(-7).length > 0)
      ? Math.round((state.weeklyHistory.slice(-7).filter((d) => d.completed).length / state.weeklyHistory.slice(-7).length) * 100)
      : undefined,
    planner: {
      enabled: plan.enabled,
      dailyGoalMl: plan.dailyGoalMl,
      plannedTotalMl: totalPlanned,
      expectedByNowMl,
    },
  });

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="text-center space-y-2 md:text-left md:flex md:justify-between md:items-end md:space-y-0">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight lg:text-4xl bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">Hydration Tracker</h1>
          <p className="text-muted-foreground mt-1">Keep track of your water intake and stay healthy.</p>
        </div>
        <div className="text-sm font-medium text-muted-foreground bg-secondary/50 px-4 py-2 rounded-full">
          {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Main Section */}
        <section className="space-y-6 lg:col-span-7 xl:col-span-8">
          {/* Progress Card */}
          <motion.div whileHover={{ scale: 1.01 }} transition={{ type: "spring", stiffness: 300 }}>
            <Card className="border-none shadow-xl bg-gradient-to-br from-background to-secondary/10 dark:from-secondary/5 dark:to-background overflow-hidden relative">
              <div className="absolute top-0 right-0 p-32 bg-blue-500/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
              <div className="absolute bottom-0 left-0 p-32 bg-cyan-500/5 rounded-full blur-3xl -ml-16 -mb-16 pointer-events-none" />

              <CardContent className="pt-6 relative z-10">
                <ProgressDisplay current={state.currentIntake} goal={state.dailyGoal} progress={progress} />
              </CardContent>
            </Card>
          </motion.div>

          <PlannerSummaryCard
            plan={plan}
            currentIntakeMl={state.currentIntake}
            todayPlannedTotalMl={totalPlanned}
            onSyncGoalAction={() => setDailyGoalMl(state.dailyGoal)}
            onEnablePlannerAction={() => enable(true)}
            onApplyFromRemindersAction={() => applyPreset("from-reminders", settings)}
            onResetEvenAction={() => resetEven()}
          />

          <InsightsPanel
            insights={insights}
            limit={3}
            onActionIdAction={(actionId) => {
              switch (actionId) {
                case "enable-planner":
                  enable(true);
                  toast.success("Planner enabled");
                  return;
                case "apply-reminders-preset":
                  applyPreset("from-reminders", settings);
                  toast.success("Applied preset: From reminders");
                  return;
                case "sync-planner-goal":
                  setDailyGoalMl(state.dailyGoal);
                  toast.success("Planner goal synced");
                  return;
                default:
                  return;
              }
            }}
          />

          {/* Add Water Card */}
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                QUICK ADD
              </CardTitle>
            </CardHeader>
            <CardContent>
              <WaterForm onAdd={addWater} />
            </CardContent>
          </Card>
        </section>

        {/* Sidebar Section */}
        <section className="lg:col-span-5 xl:col-span-4 space-y-6">
          <Tabs defaultValue="history" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-4">
              <TabsTrigger value="history" className="flex items-center gap-2">
                <History className="w-4 h-4" /> History
              </TabsTrigger>
              <TabsTrigger value="settings" className="flex items-center gap-2">
                <Settings className="w-4 h-4" /> Settings
              </TabsTrigger>
            </TabsList>

            <TabsContent value="history" className="space-y-4">
              <DailySummary history={state.history} onRemove={removeRecord} />
            </TabsContent>

            <TabsContent value="settings" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Preferences</CardTitle>
                  <CardDescription>Customize your experience</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-3">
                    <Label>Daily Goal (ml)</Label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        value={goalInput}
                        onChange={(e) => setGoalInput(e.target.value)}
                      />
                      <Button onClick={handleGoalUpdate} variant="secondary">Update</Button>
                    </div>
                  </div>

                  <div className="h-[1px] bg-border" />

                  <ReminderSettings
                    settings={settings}
                    onSave={(s) => updateSettings(s)}
                    onRequestPermission={requestPermission}
                  />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </section>
      </div>
    </div>
  )
}
