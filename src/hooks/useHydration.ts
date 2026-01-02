"use client";

import { useEffect, useCallback, useMemo } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { HydrationState, IntakeRecord, BeverageType, StreakData, DailyRecord } from "@/types/hydration";
import { STORAGE_KEYS, DEFAULT_DAILY_GOAL, BEVERAGES } from "@/lib/constants";
import { toast } from "sonner";
import { formatDate, calculateEffectiveHydration } from "@/lib/utils";
import { subDays } from "date-fns";
import { useHydrationPlan } from "./useHydrationPlan";
import { usePlanHistory } from "./usePlanHistory";

const INITIAL_STATE: HydrationState = {
    dailyGoal: DEFAULT_DAILY_GOAL,
    currentIntake: 0,
    unit: "ml",
    history: [],
    lastUpdated: new Date().toISOString(),
    weeklyHistory: [],
};

const INITIAL_STREAK: StreakData = {
    currentStreak: 0,
    longestStreak: 0,
    lastCompletedDate: null,
    totalDaysCompleted: 0,
    weeklyCompletions: 0,
    monthlyCompletions: 0,
};

export function useHydration() {
    const [data, setData] = useLocalStorage<HydrationState>(STORAGE_KEYS.HYDRATION, INITIAL_STATE);
    const [streakData, setStreakData] = useLocalStorage<StreakData>(STORAGE_KEYS.STREAK, INITIAL_STREAK);

    const { plan } = useHydrationPlan();
    const { saveSnapshotForDate } = usePlanHistory();

    // Check if it's a new day and save previous day's data
    useEffect(() => {
        const today = new Date().toDateString();
        const lastUpdateDate = new Date(data.lastUpdated).toDateString();

        if (today !== lastUpdateDate) {
            // Save yesterday's plan snapshot for analytics
            const yesterdayDate = formatDate(subDays(new Date(), 1));
            saveSnapshotForDate(yesterdayDate, plan);

            // Save yesterday's data to weekly history
            const wasCompleted = data.currentIntake >= data.dailyGoal;

            const dailyRecord: DailyRecord = {
                date: yesterdayDate,
                totalIntake: data.currentIntake,
                goal: data.dailyGoal,
                completed: wasCompleted,
                records: data.history,
            };

            // Update streak if goal was completed
            if (wasCompleted) {
                setStreakData((prev) => {
                    const newCurrentStreak = prev.currentStreak + 1;
                    const newLongestStreak = Math.max(prev.longestStreak, newCurrentStreak);
                    return {
                        ...prev,
                        currentStreak: newCurrentStreak,
                        longestStreak: newLongestStreak,
                        lastCompletedDate: yesterdayDate,
                        totalDaysCompleted: prev.totalDaysCompleted + 1,
                    };
                });
            } else {
                // Reset current streak if goal wasn't met
                setStreakData((prev) => ({
                    ...prev,
                    currentStreak: 0,
                }));
            }

            // Reset intake for new day
            setData((prev) => ({
                ...prev,
                currentIntake: 0,
                history: [],
                lastUpdated: new Date().toISOString(),
                weeklyHistory: [...prev.weeklyHistory.slice(-29), dailyRecord], // Keep last 30 days
            }));

            toast.info("New day started! Hydration tracking reset. 🌅");
        }
    }, [data.lastUpdated, data.currentIntake, data.dailyGoal, data.history, setData, setStreakData, plan, saveSnapshotForDate]);

    const addWater = useCallback((amount: number, beverageType: BeverageType = "water", note?: string) => {
        const beverage = BEVERAGES[beverageType];
        const effectiveAmount = calculateEffectiveHydration(amount, beverage.hydrationFactor);

        setData((prev) => {
            const newIntake = Math.min(prev.currentIntake + effectiveAmount, prev.dailyGoal * 2);
            const newRecord: IntakeRecord = {
                id: crypto.randomUUID(),
                amount: effectiveAmount,
                timestamp: new Date().toISOString(),
                beverageType,
                note,
            };

            // Check for goal completion
            const wasGoalReached = prev.currentIntake >= prev.dailyGoal;
            const isGoalNowReached = newIntake >= prev.dailyGoal;

            if (!wasGoalReached && isGoalNowReached) {
                toast.success("🎉 Daily Goal Reached! Great job staying hydrated!", { duration: 5000 });

                // Update streak on same day goal completion
                const today = formatDate(new Date());
                setStreakData((prevStreak) => {
                    if (prevStreak.lastCompletedDate !== today) {
                        const newCurrentStreak = prevStreak.currentStreak + 1;
                        return {
                            ...prevStreak,
                            currentStreak: newCurrentStreak,
                            longestStreak: Math.max(prevStreak.longestStreak, newCurrentStreak),
                            lastCompletedDate: today,
                            totalDaysCompleted: prevStreak.totalDaysCompleted + 1,
                        };
                    }
                    return prevStreak;
                });
            } else {
                const message = beverageType === "water"
                    ? `+${effectiveAmount}ml water added! 💧`
                    : `+${effectiveAmount}ml ${beverage.name} added! ${beverage.icon}`;
                toast.success(message);
            }

            return {
                ...prev,
                currentIntake: newIntake,
                history: [newRecord, ...prev.history],
                lastUpdated: new Date().toISOString(),
            };
        });
    }, [setData, setStreakData]);

    const removeRecord = useCallback((recordId: string) => {
        setData((prev) => {
            const record = prev.history.find((r) => r.id === recordId);
            if (!record) return prev;

            const wasGoalReached = prev.currentIntake >= prev.dailyGoal;
            const newIntake = Math.max(0, prev.currentIntake - record.amount);
            const isGoalStillReached = newIntake >= prev.dailyGoal;

            // If goal was reached and now it's not, we might need to adjust streak
            if (wasGoalReached && !isGoalStillReached) {
                const today = formatDate(new Date());
                setStreakData((prevStreak) => {
                    if (prevStreak.lastCompletedDate === today) {
                        return {
                            ...prevStreak,
                            currentStreak: Math.max(0, prevStreak.currentStreak - 1),
                            lastCompletedDate: null, // Reset since goal no longer met today
                            totalDaysCompleted: Math.max(0, prevStreak.totalDaysCompleted - 1),
                        };
                    }
                    return prevStreak;
                });
            }

            toast.info("Record removed");

            return {
                ...prev,
                currentIntake: newIntake,
                history: prev.history.filter((r) => r.id !== recordId),
                lastUpdated: new Date().toISOString(),
            };
        });
    }, [setData, setStreakData]);

    const setGoal = useCallback((goal: number) => {
        setData((prev) => ({ ...prev, dailyGoal: goal }));
        toast.success(`Daily goal updated to ${goal}ml 🎯`);
    }, [setData]);

    const resetDay = useCallback(() => {
        setData((prev) => ({
            ...prev,
            currentIntake: 0,
            history: [],
            lastUpdated: new Date().toISOString(),
        }));
        toast.info("Today's data has been reset");
    }, [setData]);

    const undoLastRecord = useCallback(() => {
        if (data.history.length === 0) {
            toast.error("No records to undo");
            return;
        }
        removeRecord(data.history[0].id);
    }, [data.history, removeRecord]);

    // Calculate progress percentage
    const progress = useMemo(() => {
        return Math.min(100, Math.round((data.currentIntake / data.dailyGoal) * 100));
    }, [data.currentIntake, data.dailyGoal]);

    // Get beverage breakdown for today
    const beverageBreakdown = useMemo(() => {
        const breakdown: Record<BeverageType, number> = {
            water: 0,
            tea: 0,
            coffee: 0,
            juice: 0,
            smoothie: 0,
            milk: 0,
            "sports-drink": 0,
            "sparkling-water": 0,
            other: 0,
        };

        data.history.forEach((record) => {
            breakdown[record.beverageType] = (breakdown[record.beverageType] || 0) + record.amount;
        });

        return breakdown;
    }, [data.history]);

    // Get unique beverage types used
    const uniqueBeveragesUsed = useMemo(() => {
        const types = new Set(data.history.map((r) => r.beverageType));
        return Array.from(types);
    }, [data.history]);

    // Weekly stats
    const weeklyStats = useMemo(() => {
        const last7Days = data.weeklyHistory.slice(-7);
        const totalIntake = last7Days.reduce((sum, day) => sum + day.totalIntake, 0);
        const completedDays = last7Days.filter((day) => day.completed).length;

        return {
            totalIntake,
            averageIntake: last7Days.length > 0 ? Math.round(totalIntake / last7Days.length) : 0,
            completedDays,
            completionRate: last7Days.length > 0 ? Math.round((completedDays / last7Days.length) * 100) : 0,
        };
    }, [data.weeklyHistory]);

    return {
        state: data,
        streakData,
        progress,
        beverageBreakdown,
        uniqueBeveragesUsed,
        weeklyStats,
        addWater,
        removeRecord,
        setGoal,
        resetDay,
        undoLastRecord,
        isCompleted: data.currentIntake >= data.dailyGoal,
        isOverhydrated: data.currentIntake > data.dailyGoal * 1.5,
    };
}
