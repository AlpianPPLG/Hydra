import { z } from "zod";

export const hydrationSchema = z.object({
    dailyGoal: z.coerce.number().min(500, "Minimum goal is 500ml").max(5000, "Maximum goal is 5000ml"),
    intakeAmount: z.coerce.number().min(50, "Minimum intake is 50ml").max(1000, "Maximum intake is 1000ml"),
    unit: z.enum(["ml", "liter"]),
});

export const reminderSchema = z.object({
    enabled: z.boolean(),
    intervalMinutes: z.coerce.number().min(15, "Minimum interval is 15 mins").max(240, "Maximum interval is 4 hours"),
    startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format (HH:MM)"),
    endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format (HH:MM)"),
    sound: z.boolean().optional(),
    vibration: z.boolean().optional(),

    adaptiveEnabled: z.boolean().optional(),
    adaptiveSensitivity: z.enum(["low", "medium", "high"]).optional(),
    adaptiveMinIntervalMinutes: z.coerce.number().min(10).max(240).optional(),
    adaptiveMaxIntervalMinutes: z.coerce.number().min(10).max(240).optional(),
    adaptiveQuietHoursStart: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format (HH:MM)").optional(),
    adaptiveQuietHoursEnd: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format (HH:MM)").optional(),
    adaptiveDailyNudgeLimit: z.coerce.number().min(0).max(50).optional(),
});

const beverageTypeEnum = z.enum([
    "water", "tea", "coffee", "juice", "smoothie",
    "milk", "sports-drink", "sparkling-water", "other"
]);

export const intakeSchema = z.object({
    amount: z.number().min(1, "Amount must be positive").max(2000, "Maximum is 2000ml"),
    beverageType: beverageTypeEnum,
    note: z.string().max(100, "Note too long").optional(),
});

export const profileSchema = z.object({
    name: z.string().min(1, "Name is required").max(50, "Name too long"),
    weight: z.coerce.number().min(20, "Weight must be at least 20kg").max(300, "Weight must be less than 300kg"),
    activityLevel: z.enum(["sedentary", "light", "moderate", "active", "very-active"]),
    climate: z.enum(["cold", "temperate", "hot"]),
});

export const settingsSchema = z.object({
    theme: z.enum(["light", "dark", "system"]),
    unit: z.enum(["ml", "liter"]),
    showAnimations: z.boolean(),
    compactMode: z.boolean(),
    showTips: z.boolean(),
});

export const hydrationPlanSchema = z.object({
    enabled: z.boolean(),
    version: z.number().int().min(1),
    updatedAt: z.string(),
    timezone: z.string().optional(),
    dailyGoalMl: z.coerce.number().min(500).max(5000),
    strategy: z.enum(["even", "custom"]),
    schedule: z.array(
        z.object({
            hour: z.number().int().min(0).max(23),
            targetMl: z.coerce.number().min(0).max(5000),
        })
    ).min(1),
});

export type HydrationFormData = z.infer<typeof hydrationSchema>;
export type ReminderFormData = z.infer<typeof reminderSchema>;
export type IntakeFormData = z.infer<typeof intakeSchema>;
export type ProfileFormData = z.infer<typeof profileSchema>;
export type SettingsFormData = z.infer<typeof settingsSchema>;
export type HydrationPlanData = z.infer<typeof hydrationPlanSchema>;
