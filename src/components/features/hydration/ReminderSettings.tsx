"use client";

import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { reminderSchema, type ReminderFormData } from "@/lib/schemas";
import { ReminderSettings as IReminderSettings } from "@/types/hydration";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

interface ReminderSettingsProps {
    settings: IReminderSettings;
    onSave: (settings: Partial<IReminderSettings>) => void;
    onRequestPermission: () => Promise<boolean>;
}

export function ReminderSettings({ settings, onSave, onRequestPermission }: ReminderSettingsProps) {
    const form = useForm<ReminderFormData>({
        resolver: zodResolver(reminderSchema) as any,
        defaultValues: {
            enabled: settings.enabled,
            intervalMinutes: settings.intervalMinutes,
            startTime: settings.startTime,
            endTime: settings.endTime,
        },
    });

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

                {form.watch("enabled") && (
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

                <Button type="submit" className="w-full">
                    Save Settings
                </Button>
            </form>
        </Form>
    );
}
