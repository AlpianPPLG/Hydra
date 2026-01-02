"use client";

import { useEffect, useRef, useCallback } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { ReminderSettings } from "@/types/hydration";
import { STORAGE_KEYS } from "@/lib/constants";
import { toast } from "sonner";

const DEFAULT_SETTINGS: ReminderSettings = {
    enabled: false,
    intervalMinutes: 60,
    startTime: "09:00",
    endTime: "20:00",
    sound: true,
    vibration: true,
};

export function useReminder(isGoalReached: boolean) {
    const [settings, setSettings] = useLocalStorage<ReminderSettings>(
        STORAGE_KEYS.REMINDER,
        DEFAULT_SETTINGS
    );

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

    const sendNotification = () => {
        if (Notification.permission === "granted") {
            new Notification("Time to Drink Water! 💧", {
                body: "Stay hydrated to reach your daily goal.",
                icon: "/icon.png", // We might not have an icon yet, but valid prop
            });
        } else {
            toast("💧 Time to Drink Water!");
        }
    };

    const checkAndNotify = useCallback(() => {
        if (!settings.enabled || isGoalReached) return;

        const now = new Date();
        const currentTime = now.getHours() * 60 + now.getMinutes();

        const [startH, startM] = settings.startTime.split(":").map(Number);
        const [endH, endM] = settings.endTime.split(":").map(Number);
        const startMinutes = startH * 60 + startM;
        const endMinutes = endH * 60 + endM;

        if (currentTime >= startMinutes && currentTime <= endMinutes) {
            sendNotification();
        }
    }, [settings, isGoalReached]);

    // Setup interval
    useEffect(() => {
        if (settings.enabled && !isGoalReached) {
            // Clear existing to reset timer on setting change
            if (timerRef.current) clearInterval(timerRef.current);

            // Immediate check? No, wait for interval. 
            // Actually, logic needs to be "notify every X minutes".
            // Setting an interval is simple but might drift or notify immediately if we just start.
            // We'll use simple setInterval for this scope.

            timerRef.current = setInterval(checkAndNotify, settings.intervalMinutes * 60 * 1000);

            return () => {
                if (timerRef.current) clearInterval(timerRef.current);
            };
        } else {
            if (timerRef.current) clearInterval(timerRef.current);
        }
    }, [settings.enabled, settings.intervalMinutes, isGoalReached, checkAndNotify]);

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
