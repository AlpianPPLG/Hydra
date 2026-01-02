"use client";

import { useMemo } from "react";
import { useForm, useWatch, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { hydrationPlanSchema, type HydrationPlanData } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const formSchema = hydrationPlanSchema.pick({
  enabled: true,
  dailyGoalMl: true,
  strategy: true,
});

type PlannerSettingsForm = z.infer<typeof formSchema>;

export function PlannerEditor(props: {
  plan: HydrationPlanData;
  onUpdateAction: (patch: Partial<HydrationPlanData>) => void;
  onResetEvenAction: () => void;
  onSetHourTargetAction: (hour: number, targetMl: number) => void;
}) {
  const { plan, onUpdateAction, onResetEvenAction, onSetHourTargetAction } = props;

  const form = useForm<PlannerSettingsForm>({
    resolver: zodResolver(formSchema),
    values: {
      enabled: plan.enabled,
      dailyGoalMl: plan.dailyGoalMl,
      strategy: plan.strategy,
    },
  });

  const strategy = useWatch({ control: form.control, name: "strategy" });

  const onSubmit: SubmitHandler<PlannerSettingsForm> = (values) => {
    onUpdateAction({
      enabled: values.enabled,
      dailyGoalMl: values.dailyGoalMl,
      strategy: values.strategy,
      updatedAt: new Date().toISOString(),
    });
  };

  const total = useMemo(() => plan.schedule.reduce((sum, s) => sum + s.targetMl, 0), [plan.schedule]);

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <Card className="lg:col-span-5">
        <CardHeader>
          <CardTitle>Planner Settings</CardTitle>
          <CardDescription>Atur target harian dan mode distribusi (Even/Custom).</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField<PlannerSettingsForm, "enabled">
                control={form.control}
                name="enabled"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between rounded-lg border p-3">
                    <div className="space-y-0.5">
                      <FormLabel>Enable planner</FormLabel>
                      <p className="text-sm text-muted-foreground">Tampilkan target “expected by now” dan jadwal per jam.</p>
                    </div>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField<PlannerSettingsForm, "dailyGoalMl">
                control={form.control}
                name="dailyGoalMl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Daily Goal (ml)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        value={field.value ?? ""}
                        onChange={(e) => field.onChange(e.target.value === "" ? undefined : Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-2">
                <FormLabel>Strategy</FormLabel>
                <Tabs
                  value={strategy}
                  onValueChange={(v) => form.setValue("strategy", v as PlannerSettingsForm["strategy"], { shouldDirty: true })}
                >
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="even">Even</TabsTrigger>
                    <TabsTrigger value="custom">Custom</TabsTrigger>
                  </TabsList>

                  <TabsContent value="even" className="pt-3 text-sm text-muted-foreground">
                    Goal dibagi rata per jam (otomatis).
                  </TabsContent>
                  <TabsContent value="custom" className="pt-3 text-sm text-muted-foreground">
                    Kamu bisa atur target tiap jam secara manual.
                  </TabsContent>
                </Tabs>
              </div>

              <div className="flex gap-2">
                <Button type="submit" className="flex-1">Save</Button>
                <Button type="button" variant="secondary" onClick={onResetEvenAction}>Reset Even</Button>
              </div>
            </form>
          </Form>

          <div className="rounded-lg border p-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Planned total</span>
              <span className="font-medium">{total} ml</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="lg:col-span-7">
        <CardHeader>
          <CardTitle>Hourly Targets</CardTitle>
          <CardDescription>Atur target minum per jam (0–23).</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {plan.schedule.map((slot) => (
              <div key={slot.hour} className="flex items-center justify-between gap-3 rounded-lg border p-3">
                <div className="font-mono text-sm">{String(slot.hour).padStart(2, "0")}:00</div>
                <Input
                  type="number"
                  className="w-32"
                  value={slot.targetMl}
                  onChange={(e) => onSetHourTargetAction(slot.hour, e.target.value === "" ? 0 : Number(e.target.value))}
                  disabled={plan.strategy !== "custom"}
                />
              </div>
            ))}
          </div>
          {plan.strategy !== "custom" && (
            <p className="text-sm text-muted-foreground mt-3">
              Mode <span className="font-medium">Even</span> aktif. Pilih <span className="font-medium">Custom</span> untuk mengedit per jam.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
