"use client";

import { useAchievements } from "@/hooks/useAchievements";
import { useHydration } from "@/hooks/useHydration";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Lock, Award, Star, Clock } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const rarityColors = {
    common: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100",
    rare: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100",
    epic: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100",
    legendary: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100",
};

const rarityGlow = {
    common: "",
    rare: "ring-2 ring-blue-500/30",
    epic: "ring-2 ring-purple-500/30",
    legendary: "ring-2 ring-yellow-500/50 shadow-lg shadow-yellow-500/20",
};

export default function AchievementsPage() {
    const { allAchievements, stats, getProgress } = useAchievements();
    const { streakData, weeklyStats, state } = useHydration();

    // Get current progress for achievements with progress
    const getAchievementProgress = (id: string): number => {
        switch (id) {
            case "streak-3":
                return getProgress("streak-3", streakData.currentStreak);
            case "streak-7":
                return getProgress("streak-7", streakData.currentStreak);
            case "streak-30":
                return getProgress("streak-30", streakData.currentStreak);
            case "consistent-week":
                return getProgress("consistent-week", weeklyStats.completedDays);
            case "monthly-champion":
                return getProgress("monthly-champion", streakData.monthlyCompletions);
            default:
                return 0;
        }
    };

    const unlockedAchievements = allAchievements.filter((a) => a.isUnlocked);
    const lockedAchievements = allAchievements.filter((a) => !a.isUnlocked);

    return (
        <div className="max-w-4xl mx-auto space-y-8 pb-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <header className="space-y-2">
                <h1 className="text-3xl font-extrabold tracking-tight lg:text-4xl flex items-center gap-3">
                    <Trophy className="w-8 h-8 text-yellow-500" />
                    Achievements
                </h1>
                <p className="text-muted-foreground">
                    Track your progress and unlock rewards for staying hydrated.
                </p>
            </header>

            {/* Progress Overview */}
            <Card className="bg-gradient-to-br from-primary/5 to-primary/10">
                <CardContent className="pt-6">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                        <div className="space-y-2">
                            <h2 className="text-2xl font-bold">Your Progress</h2>
                            <p className="text-muted-foreground">
                                {stats.unlocked} of {stats.total} achievements unlocked
                            </p>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="relative w-24 h-24">
                                <svg className="w-24 h-24 rotate-[-90deg]">
                                    <circle
                                        cx="48"
                                        cy="48"
                                        r="40"
                                        stroke="currentColor"
                                        strokeWidth="8"
                                        fill="transparent"
                                        className="text-muted/20"
                                    />
                                    <motion.circle
                                        cx="48"
                                        cy="48"
                                        r="40"
                                        stroke="currentColor"
                                        strokeWidth="8"
                                        fill="transparent"
                                        strokeLinecap="round"
                                        className="text-primary"
                                        initial={{ strokeDasharray: "0 251.2" }}
                                        animate={{ strokeDasharray: `${(stats.percentage / 100) * 251.2} 251.2` }}
                                        transition={{ duration: 1, ease: "easeOut" }}
                                    />
                                </svg>
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <span className="text-xl font-bold">{stats.percentage}%</span>
                                </div>
                            </div>
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <Award className="w-4 h-4 text-green-500" />
                                    <span className="text-sm">{stats.unlocked} Unlocked</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Lock className="w-4 h-4 text-muted-foreground" />
                                    <span className="text-sm">{stats.remaining} Remaining</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Unlocked Achievements */}
            {unlockedAchievements.length > 0 && (
                <section className="space-y-4">
                    <div className="flex items-center gap-2">
                        <Star className="w-5 h-5 text-yellow-500" />
                        <h2 className="text-xl font-semibold">Unlocked</h2>
                        <Badge variant="secondary">{unlockedAchievements.length}</Badge>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <AnimatePresence>
                            {unlockedAchievements.map((achievement, index) => (
                                <motion.div
                                    key={achievement.id}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: index * 0.05 }}
                                >
                                    <Card className={cn(
                                        "overflow-hidden transition-all hover:shadow-md",
                                        rarityGlow[achievement.rarity]
                                    )}>
                                        <CardContent className="p-4">
                                            <div className="flex items-start gap-4">
                                                <div className="text-4xl">{achievement.icon}</div>
                                                <div className="flex-1 space-y-1">
                                                    <div className="flex items-center gap-2">
                                                        <h3 className="font-semibold">{achievement.name}</h3>
                                                        <Badge className={cn("text-xs", rarityColors[achievement.rarity])}>
                                                            {achievement.rarity}
                                                        </Badge>
                                                    </div>
                                                    <p className="text-sm text-muted-foreground">
                                                        {achievement.description}
                                                    </p>
                                                    {achievement.unlockedAt && (
                                                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                            <Clock className="w-3 h-3" />
                                                            Unlocked {format(new Date(achievement.unlockedAt), "MMM d, yyyy")}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </section>
            )}

            <Separator />

            {/* Locked Achievements */}
            <section className="space-y-4">
                <div className="flex items-center gap-2">
                    <Lock className="w-5 h-5 text-muted-foreground" />
                    <h2 className="text-xl font-semibold">Locked</h2>
                    <Badge variant="outline">{lockedAchievements.length}</Badge>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    {lockedAchievements.map((achievement, index) => {
                        const progress = getAchievementProgress(achievement.id);
                        return (
                            <motion.div
                                key={achievement.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                            >
                                <Card className="opacity-70 hover:opacity-100 transition-opacity">
                                    <CardContent className="p-4">
                                        <div className="flex items-start gap-4">
                                            <div className="text-4xl grayscale opacity-50">
                                                {achievement.icon}
                                            </div>
                                            <div className="flex-1 space-y-2">
                                                <div className="flex items-center gap-2">
                                                    <h3 className="font-semibold text-muted-foreground">
                                                        {achievement.name}
                                                    </h3>
                                                    <Badge variant="outline" className="text-xs">
                                                        {achievement.rarity}
                                                    </Badge>
                                                </div>
                                                <p className="text-sm text-muted-foreground">
                                                    {achievement.description}
                                                </p>
                                                {achievement.maxProgress && (
                                                    <div className="space-y-1">
                                                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                                                            <span>Progress</span>
                                                            <span>{progress}%</span>
                                                        </div>
                                                        <Progress value={progress} className="h-1.5" />
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        );
                    })}
                </div>
            </section>

            {/* Achievement Tips */}
            <Card className="bg-secondary/20">
                <CardHeader>
                    <CardTitle className="text-lg">💡 Tips to Unlock More</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-muted-foreground">
                    <p>• Log your water intake consistently every day to build streaks</p>
                    <p>• Try different beverage types to unlock variety achievements</p>
                    <p>• Drink water early in the morning or late at night for time-based achievements</p>
                    <p>• Exceed your daily goal by 50% to unlock super hydrated</p>
                </CardContent>
            </Card>
        </div>
    );
}
