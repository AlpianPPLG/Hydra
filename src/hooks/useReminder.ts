"use client";

import { useEffect, useRef, useCallback, useMemo } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { IntakeRecord, ReminderSettings } from "@/types/hydration";
import { STORAGE_KEYS } from "@/lib/constants";
import { toast } from "sonner";
import { decideAdaptiveReminder } from "@/lib/smart-reminder";

const DEFAULT_SETTINGS: ReminderSettings = {
    enabled: false,
    intervalMinutes: 60,
    startTime: "09:00",
    endTime: "20:00",
    sound: true,
    vibration: true,

    adaptiveEnabled: false,
    adaptiveSensitivity: "medium",
    adaptiveMinIntervalMinutes: 20,
    adaptiveMaxIntervalMinutes: 90,
    adaptiveQuietHoursStart: "22:00",
    adaptiveQuietHoursEnd: "07:00",
    adaptiveDailyNudgeLimit: 12,
};

type ReminderContext = {
    todayRecords: IntakeRecord[];
    currentIntakeMl: number;
    dailyGoalMl: number;
    plannerEnabled?: boolean;
    expectedByNowMl?: number;
};

type NudgeState = {
    date: string; // YYYY-MM-DD
    count: number;
};

const NUDGE_STORAGE_KEY = "hydration-reminder-nudges";

function formatYmd(d: Date) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
}

export function useReminder(isGoalReached: boolean, ctx?: ReminderContext) {
    const [settings, setSettings] = useLocalStorage<ReminderSettings>(
        STORAGE_KEYS.REMINDER,
        DEFAULT_SETTINGS
    );

    const [nudges, setNudges] = useLocalStorage<NudgeState>(NUDGE_STORAGE_KEY, {
        date: formatYmd(new Date()),
        count: 0,
    });

    const timerRef = useRef<NodeJS.Timeout | null>(null);

    const requestPermission = async () => {
        if (!("Notification" in window)) {
            toast.error("This browser does not support desktop notifications");
            return false;
        }

        if (Notification.permission === "granted") return true;

        if (Notification.permission !== "denied") {
            const permission = await Notification.requestPermission();
            if (permission === "granted") return true;
        }

        toast.error("Notification permission denied. Please enable them in your browser settings.");
        return false;
    };

    const sendNotification = useCallback((title: string, body: string) => {
        if (Notification.permission === "granted") {
            new Notification(title, {
                body,
                icon: "/icon.png",
            });
        } else {
            toast(`${title} — ${body}`);
        }
    }, []);

    // Ensure nudge state resets each day
    useEffect(() => {
        const today = formatYmd(new Date());
        if (nudges.date !== today) {
            setNudges({ date: today, count: 0 });
        }
    }, [nudges.date, setNudges]);

    const adaptiveConfig = useMemo(() => {
        return {
            enabled: Boolean(settings.adaptiveEnabled),
            sensitivity: settings.adaptiveSensitivity ?? "medium",
            minIntervalMinutes: settings.adaptiveMinIntervalMinutes ?? 20,
            maxIntervalMinutes: settings.adaptiveMaxIntervalMinutes ?? 90,
            quietHoursStart: settings.adaptiveQuietHoursStart,
            quietHoursEnd: settings.adaptiveQuietHoursEnd,
            dailyNudgeLimit: settings.adaptiveDailyNudgeLimit ?? 12,
        };
    }, [settings.adaptiveDailyNudgeLimit, settings.adaptiveEnabled, settings.adaptiveMaxIntervalMinutes, settings.adaptiveMinIntervalMinutes, settings.adaptiveQuietHoursEnd, settings.adaptiveQuietHoursStart, settings.adaptiveSensitivity]);

    const checkAndNotify = useCallback(() => {
        if (!settings.enabled || isGoalReached) return;

        const now = new Date();

        const currentTime = now.getHours() * 60 + now.getMinutes();
        const [startH, startM] = settings.startTime.split(":").map(Number);
        const [endH, endM] = settings.endTime.split(":").map(Number);
        const startMinutes = startH * 60 + startM;
        const endMinutes = endH * 60 + endM;

        if (!(currentTime >= startMinutes && currentTime <= endMinutes)) return;

        // Adaptive mode
        if (adaptiveConfig.enabled && ctx) {
            const decision = decideAdaptiveReminder(
                adaptiveConfig,
                {
                    now,
                    todayRecords: ctx.todayRecords,
                    currentIntakeMl: ctx.currentIntakeMl,
                    dailyGoalMl: ctx.dailyGoalMl,
                    plannerEnabled: Boolean(ctx.plannerEnabled),
                    expectedByNowMl: ctx.expectedByNowMl ?? 0,
                    nudgesSentToday: nudges.date === formatYmd(now) ? nudges.count : 0,
                }
            );

            if (decision.shouldNotify) {
                setNudges((prev) => ({
                    date: formatYmd(now),
                    count: prev.date === formatYmd(now) ? prev.count + 1 : 1,
                }));
                sendNotification(decision.title, decision.body);
            }

            return;
        }

        // Classic mode
        sendNotification("Time to Drink Water! 💧", "Stay hydrated to reach your daily goal.");
    }, [adaptiveConfig, ctx, isGoalReached, nudges.count, nudges.date, sendNotification, setNudges, settings.enabled, settings.endTime, settings.startTime]);

    // Setup interval (adaptive uses internal cadence, but schedule still uses timer)
    useEffect(() => {
        if (settings.enabled && !isGoalReached) {
            if (timerRef.current) clearInterval(timerRef.current);

            const intervalMinutes = adaptiveConfig.enabled
                ? (settings.adaptiveMinIntervalMinutes ?? 20)
                : settings.intervalMinutes;

            timerRef.current = setInterval(checkAndNotify, intervalMinutes * 60 * 1000);

            return () => {
                if (timerRef.current) clearInterval(timerRef.current);
            };
        }

        if (timerRef.current) clearInterval(timerRef.current);

        return;
    }, [adaptiveConfig.enabled, checkAndNotify, isGoalReached, settings.adaptiveMinIntervalMinutes, settings.enabled, settings.intervalMinutes]);

    const updateSettings = (newSettings: Partial<ReminderSettings>) => {
        setSettings((prev) => ({ ...prev, ...newSettings }));
        if (newSettings.enabled) {
            requestPermission();
        }
    };

    return {
        settings,
        updateSettings,
        requestPermission
    };
}
