"use client";

import { useCallback, useMemo } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { Achievement, AchievementId, AchievementsState, BeverageType } from "@/types/hydration";
import { STORAGE_KEYS, ACHIEVEMENTS_CONFIG } from "@/lib/constants";
import { toast } from "sonner";

const INITIAL_STATE: AchievementsState = {
    unlocked: [],
    displayed: [],
};

interface AchievementCheckParams {
    totalIntakesToday: number;
    currentStreak: number;
    dailyGoal: number;
    currentIntake: number;
    beverageTypes: BeverageType[];
    intakeTime?: Date;
    weeklyCompletions: number;
    monthlyCompletions: number;
}

export function useAchievements() {
    const [state, setState] = useLocalStorage<AchievementsState>(
        STORAGE_KEYS.ACHIEVEMENTS,
        INITIAL_STATE
    );

    const isUnlocked = useCallback((id: AchievementId): boolean => {
        return state.unlocked.some((a) => a.id === id);
    }, [state.unlocked]);

    const unlockAchievement = useCallback((id: AchievementId) => {
        if (isUnlocked(id)) return;

        const achievementConfig = ACHIEVEMENTS_CONFIG.find((a) => a.id === id);
        if (!achievementConfig) return;

        const newAchievement: Achievement = {
            ...achievementConfig,
            unlockedAt: new Date().toISOString(),
        };

        setState((prev) => ({
            ...prev,
            unlocked: [...prev.unlocked, newAchievement],
        }));

        // Show toast notification
        toast.success(
            `${achievementConfig.icon} Achievement Unlocked: ${achievementConfig.name}!`,
            {
                duration: 5000,
                description: achievementConfig.description,
            }
        );
    }, [isUnlocked, setState]);

    const checkAchievements = useCallback((params: AchievementCheckParams) => {
        const {
            totalIntakesToday,
            currentStreak,
            dailyGoal,
            currentIntake,
            beverageTypes,
            intakeTime,
            weeklyCompletions,
            monthlyCompletions,
        } = params;

        // First Glass - first water intake
        if (totalIntakesToday >= 1 && !isUnlocked("first-glass")) {
            unlockAchievement("first-glass");
        }

        // Goal Reached - reach daily goal
        if (currentIntake >= dailyGoal && !isUnlocked("goal-reached")) {
            unlockAchievement("goal-reached");
        }

        // Streak achievements
        if (currentStreak >= 3 && !isUnlocked("streak-3")) {
            unlockAchievement("streak-3");
        }
        if (currentStreak >= 7 && !isUnlocked("streak-7")) {
            unlockAchievement("streak-7");
        }
        if (currentStreak >= 30 && !isUnlocked("streak-30")) {
            unlockAchievement("streak-30");
        }

        // Time-based achievements
        if (intakeTime) {
            const hour = intakeTime.getHours();
            if (hour < 7 && !isUnlocked("early-bird")) {
                unlockAchievement("early-bird");
            }
            if (hour >= 22 && !isUnlocked("night-owl")) {
                unlockAchievement("night-owl");
            }
        }

        // Hydration Master - 3L in a day
        if (currentIntake >= 3000 && !isUnlocked("hydration-master")) {
            unlockAchievement("hydration-master");
        }

        // Variety Seeker - 5 different beverages
        const uniqueBeverages = new Set(beverageTypes);
        if (uniqueBeverages.size >= 5 && !isUnlocked("variety-seeker")) {
            unlockAchievement("variety-seeker");
        }

        // Perfect Week - complete goal every day for a week
        if (weeklyCompletions >= 7 && !isUnlocked("consistent-week")) {
            unlockAchievement("consistent-week");
        }

        // Super Hydrated - exceed goal by 50%
        if (currentIntake >= dailyGoal * 1.5 && !isUnlocked("super-hydrated")) {
            unlockAchievement("super-hydrated");
        }

        // Monthly Champion - 25 days in a month
        if (monthlyCompletions >= 25 && !isUnlocked("monthly-champion")) {
            unlockAchievement("monthly-champion");
        }
    }, [isUnlocked, unlockAchievement]);

    // Get achievement progress
    const getProgress = useCallback((id: AchievementId, currentValue: number): number => {
        const config = ACHIEVEMENTS_CONFIG.find((a) => a.id === id);
        if (!config?.maxProgress) return isUnlocked(id) ? 100 : 0;
        return Math.min(100, Math.round((currentValue / config.maxProgress) * 100));
    }, [isUnlocked]);

    // Get all achievements with status
    const allAchievements = useMemo(() => {
        return ACHIEVEMENTS_CONFIG.map((config) => {
            const unlocked = state.unlocked.find((a) => a.id === config.id);
            return {
                ...config,
                isUnlocked: !!unlocked,
                unlockedAt: unlocked?.unlockedAt,
            };
        });
    }, [state.unlocked]);

    // Get recent achievements
    const recentAchievements = useMemo(() => {
        return [...state.unlocked]
            .sort((a, b) => new Date(b.unlockedAt!).getTime() - new Date(a.unlockedAt!).getTime())
            .slice(0, 3);
    }, [state.unlocked]);

    // Stats
    const stats = useMemo(() => {
        const total = ACHIEVEMENTS_CONFIG.length;
        const unlocked = state.unlocked.length;
        return {
            total,
            unlocked,
            remaining: total - unlocked,
            percentage: Math.round((unlocked / total) * 100),
        };
    }, [state.unlocked]);

    return {
        achievements: state.unlocked,
        allAchievements,
        recentAchievements,
        stats,
        isUnlocked,
        unlockAchievement,
        checkAchievements,
        getProgress,
    };
}

