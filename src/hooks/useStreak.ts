"use client";

import { useEffect, useMemo } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { StreakData } from "@/types/hydration";
import { STORAGE_KEYS } from "@/lib/constants";
import { formatDate, calculateStreak } from "@/lib/utils";
import { subDays, startOfWeek, startOfMonth, isWithinInterval, parseISO } from "date-fns";

const INITIAL_STREAK: StreakData = {
    currentStreak: 0,
    longestStreak: 0,
    lastCompletedDate: null,
    totalDaysCompleted: 0,
    weeklyCompletions: 0,
    monthlyCompletions: 0,
};

export function useStreak(completedDates: string[], isCompletedToday: boolean) {
    const [streakData, setStreakData] = useLocalStorage<StreakData>(
        STORAGE_KEYS.STREAK,
        INITIAL_STREAK
    );

    // Calculate current streak from completed dates
    const currentStreak = useMemo(() => {
        return calculateStreak(completedDates);
    }, [completedDates]);

    // Update streak data when completion status changes
    useEffect(() => {
        const today = formatDate(new Date());

        setStreakData((prev) => {
            let newLongestStreak = prev.longestStreak;
            let newLastCompletedDate = prev.lastCompletedDate;
            let newTotalDaysCompleted = prev.totalDaysCompleted;

            // Update longest streak if current is higher
            if (currentStreak > newLongestStreak) {
                newLongestStreak = currentStreak;
            }

            // Update last completed date and total if completed today
            if (isCompletedToday && newLastCompletedDate !== today) {
                newLastCompletedDate = today;
                newTotalDaysCompleted = prev.totalDaysCompleted + 1;
            }

            // Calculate weekly completions
            const weekStart = startOfWeek(new Date(), { weekStartsOn: 0 });
            const weeklyCompletions = completedDates.filter((dateStr) => {
                const date = parseISO(dateStr);
                return isWithinInterval(date, { start: weekStart, end: new Date() });
            }).length;

            // Calculate monthly completions
            const monthStart = startOfMonth(new Date());
            const monthlyCompletions = completedDates.filter((dateStr) => {
                const date = parseISO(dateStr);
                return isWithinInterval(date, { start: monthStart, end: new Date() });
            }).length;

            return {
                currentStreak,
                longestStreak: newLongestStreak,
                lastCompletedDate: newLastCompletedDate,
                totalDaysCompleted: newTotalDaysCompleted,
                weeklyCompletions,
                monthlyCompletions,
            };
        });
    }, [currentStreak, isCompletedToday, completedDates, setStreakData]);

    // Get streak message
    const streakMessage = useMemo(() => {
        if (currentStreak === 0) return "Start your streak today!";
        if (currentStreak === 1) return "Great start! Keep going!";
        if (currentStreak < 7) return `${currentStreak} days! Building momentum!`;
        if (currentStreak < 14) return `${currentStreak} days! One week warrior!`;
        if (currentStreak < 30) return `${currentStreak} days! Incredible dedication!`;
        return `${currentStreak} days! You're a hydration legend!`;
    }, [currentStreak]);

    // Check if streak is at risk (didn't complete yesterday but haven't failed yet today)
    const streakAtRisk = useMemo(() => {
        if (currentStreak === 0) return false;
        const today = formatDate(new Date());
        return !completedDates.includes(today);
    }, [currentStreak, completedDates]);

    return {
        ...streakData,
        currentStreak,
        streakMessage,
        streakAtRisk,
    };
}

