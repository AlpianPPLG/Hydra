"use client";

import { useCallback } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { UserProfile } from "@/types/hydration";
import { STORAGE_KEYS, ACTIVITY_MULTIPLIERS, CLIMATE_MULTIPLIERS } from "@/lib/constants";
import { calculateRecommendedIntake } from "@/lib/utils";
import { toast } from "sonner";

const INITIAL_PROFILE: UserProfile = {
    name: "",
    weight: 70,
    activityLevel: "moderate",
    climate: "temperate",
    createdAt: new Date().toISOString(),
};

export function useProfile() {
    const [profile, setProfile] = useLocalStorage<UserProfile>(
        STORAGE_KEYS.PROFILE,
        INITIAL_PROFILE
    );

    const updateProfile = useCallback((updates: Partial<UserProfile>) => {
        setProfile((prev) => ({ ...prev, ...updates }));
        toast.success("Profile updated!");
    }, [setProfile]);

    const resetProfile = useCallback(() => {
        setProfile(INITIAL_PROFILE);
        toast.info("Profile reset to defaults");
    }, [setProfile]);

    const getRecommendedGoal = useCallback(() => {
        const activityMultiplier = ACTIVITY_MULTIPLIERS[profile.activityLevel];
        const climateMultiplier = CLIMATE_MULTIPLIERS[profile.climate];
        return calculateRecommendedIntake(profile.weight, activityMultiplier, climateMultiplier);
    }, [profile.weight, profile.activityLevel, profile.climate]);

    const isProfileComplete = profile.name !== "";

    return {
        profile,
        updateProfile,
        resetProfile,
        getRecommendedGoal,
        isProfileComplete,
    };
}
