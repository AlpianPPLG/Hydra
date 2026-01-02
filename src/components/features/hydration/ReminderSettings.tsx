"use client";

import { useForm, useWatch, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { reminderSchema, type ReminderFormData } from "@/lib/schemas";
import { ReminderSettings as IReminderSettings } from "@/types/hydration";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface ReminderSettingsProps {
    settings: IReminderSettings;
    onSave: (settings: Partial<IReminderSettings>) => void;
    onRequestPermission: () => Promise<boolean>;
}

export function ReminderSettings({ settings, onSave, onRequestPermission }: ReminderSettingsProps) {
    const form = useForm<ReminderFormData>({
        resolver: zodResolver(reminderSchema),
        defaultValues: {
            enabled: settings.enabled,
            intervalMinutes: settings.intervalMinutes,
            startTime: settings.startTime,
            endTime: settings.endTime,
            adaptiveEnabled: settings.adaptiveEnabled ?? false,
            adaptiveSensitivity: settings.adaptiveSensitivity ?? "medium",
            adaptiveMinIntervalMinutes: settings.adaptiveMinIntervalMinutes ?? 20,
            adaptiveMaxIntervalMinutes: settings.adaptiveMaxIntervalMinutes ?? 90,
            adaptiveQuietHoursStart: settings.adaptiveQuietHoursStart ?? "22:00",
            adaptiveQuietHoursEnd: settings.adaptiveQuietHoursEnd ?? "07:00",
            adaptiveDailyNudgeLimit: settings.adaptiveDailyNudgeLimit ?? 12,
        },
    });

    const enabled = useWatch({ control: form.control, name: "enabled" });
    const adaptiveEnabled = useWatch({ control: form.control, name: "adaptiveEnabled" });

    const onSubmit: SubmitHandler<ReminderFormData> = async (values) => {
        // If enabling, ensure permission
        if (values.enabled && !settings.enabled) {
            const granted = await onRequestPermission();
            if (!granted) {
                form.setValue("enabled", false);
                return;
            }
        }
        onSave(values);
    };

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit as SubmitHandler<ReminderFormData>)} className="space-y-4">
                <FormField<ReminderFormData, "enabled">
                    control={form.control}
                    name="enabled"
                    render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-sm">
                            <div className="space-y-0.5">
                                <FormLabel className="text-base">Smart Reminders</FormLabel>
                                <FormDescription>
                                    Receive notifications to drink water.
                                </FormDescription>
                            </div>
                            <FormControl>
                                <Switch
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                />
                            </FormControl>
                        </FormItem>
                    )}
                />

                {enabled && (
                    <div className="grid grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-4">
                        <FormField<ReminderFormData, "intervalMinutes">
                            control={form.control}
                            name="intervalMinutes"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Interval (min)</FormLabel>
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
                        <div className="col-span-2 grid grid-cols-2 gap-4">
                            <FormField<ReminderFormData, "startTime">
                                control={form.control}
                                name="startTime"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Start Time</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="time"
                                                value={field.value ?? ""}
                                                onChange={(e) => field.onChange(e.target.value)}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField<ReminderFormData, "endTime">
                                control={form.control}
                                name="endTime"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>End Time</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="time"
                                                value={field.value ?? ""}
                                                onChange={(e) => field.onChange(e.target.value)}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                    </div>
                )}

                {/* Smart Adaptive */}
                <div className="rounded-lg border p-4 space-y-3">
                    <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                            <FormLabel className="text-base">Adaptive reminders</FormLabel>
                            <FormDescription>
                                Interval menyesuaikan kebiasaan minum & status planner.
                            </FormDescription>
                        </div>
                        <FormControl>
                            <Switch
                                checked={Boolean(adaptiveEnabled)}
                                onCheckedChange={(v) => form.setValue("adaptiveEnabled", v, { shouldDirty: true })}
                            />
                        </FormControl>
                    </div>

                    {adaptiveEnabled && (
                        <div className="grid grid-cols-2 gap-4">
                            <FormItem>
                                <FormLabel>Sensitivity</FormLabel>
                                <Select
                                    value={(form.getValues("adaptiveSensitivity") ?? "medium") as string}
                                    onValueChange={(v) => form.setValue("adaptiveSensitivity", v as any, { shouldDirty: true })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="low">Low</SelectItem>
                                        <SelectItem value="medium">Medium</SelectItem>
                                        <SelectItem value="high">High</SelectItem>
                                    </SelectContent>
                                </Select>
                            </FormItem>

                            <FormItem>
                                <FormLabel>Daily cap</FormLabel>
                                <Input
                                    type="number"
                                    value={(form.getValues("adaptiveDailyNudgeLimit") ?? 12) as unknown as string}
                                    onChange={(e) => form.setValue("adaptiveDailyNudgeLimit", Number(e.target.value), { shouldDirty: true })}
                                />
                            </FormItem>

                            <FormItem>
                                <FormLabel>Min interval (min)</FormLabel>
                                <Input
                                    type="number"
                                    value={(form.getValues("adaptiveMinIntervalMinutes") ?? 20) as unknown as string}
                                    onChange={(e) => form.setValue("adaptiveMinIntervalMinutes", Number(e.target.value), { shouldDirty: true })}
                                />
                            </FormItem>

                            <FormItem>
                                <FormLabel>Max interval (min)</FormLabel>
                                <Input
                                    type="number"
                                    value={(form.getValues("adaptiveMaxIntervalMinutes") ?? 90) as unknown as string}
                                    onChange={(e) => form.setValue("adaptiveMaxIntervalMinutes", Number(e.target.value), { shouldDirty: true })}
                                />
                            </FormItem>

                            <FormItem>
                                <FormLabel>Quiet start</FormLabel>
                                <Input
                                    type="time"
                                    value={(form.getValues("adaptiveQuietHoursStart") ?? "22:00") as string}
                                    onChange={(e) => form.setValue("adaptiveQuietHoursStart", e.target.value, { shouldDirty: true })}
                                />
                            </FormItem>

                            <FormItem>
                                <FormLabel>Quiet end</FormLabel>
                                <Input
                                    type="time"
                                    value={(form.getValues("adaptiveQuietHoursEnd") ?? "07:00") as string}
                                    onChange={(e) => form.setValue("adaptiveQuietHoursEnd", e.target.value, { shouldDirty: true })}
                                />
                            </FormItem>
                        </div>
                    )}
                </div>

                <Button type="submit" className="w-full">
                    Save Settings
                </Button>
            </form>
        </Form>
    );
}
