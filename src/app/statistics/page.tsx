"use client";

import { useMemo } from "react";
import { useHydration } from "@/hooks/useHydration";
import { useHydrationPlan } from "@/hooks/useHydrationPlan";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BEVERAGES, DAYS_OF_WEEK } from "@/lib/constants";
import { exportToJson, exportToCsv, formatDate, getLastNDays } from "@/lib/utils";
import { format } from "date-fns";
import { motion } from "framer-motion";
import {
    TrendingUp,
    TrendingDown,
    Droplets,
    Target,
    Award,
    Download,
    BarChart3,
    Flame,
} from "lucide-react";
import { BeverageType } from "@/types/hydration";
import { computeTrend, computeMonthlyRollup, formatDelta, buildWeeklySummaryRows, buildMonthlySummaryRows } from "@/lib/analytics";
import { downloadTextFile, toCsv } from "@/lib/csv";
import { expectedByNow } from "@/lib/adherence";
import { generateInsights } from "@/lib/insights";
import { InsightsPanel } from "@/components/features/hydration/InsightsPanel";
import { buildPlannerDailyAnalytics, computePlannerAdherenceRates } from "@/lib/planner-analytics";
import { usePlanHistory } from "@/hooks/usePlanHistory";

// Simple Bar Chart Component
function SimpleBarChart({ data, maxValue }: { data: { label: string; value: number; color?: string }[]; maxValue: number }) {
    return (
        <div className="flex items-end justify-between gap-2 h-40">
            {data.map((item, index) => {
                const height = maxValue > 0 ? (item.value / maxValue) * 100 : 0;
                return (
                    <div key={index} className="flex flex-col items-center flex-1 gap-2">
                        <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: `${height}%` }}
                            transition={{ duration: 0.5, delay: index * 0.05 }}
                            className="w-full rounded-t-md bg-gradient-to-t from-blue-500 to-cyan-400 min-h-[4px]"
                            style={{ backgroundColor: item.color }}
                        />
                        <span className="text-xs text-muted-foreground">{item.label}</span>
                    </div>
                );
            })}
        </div>
    );
}

// Stat Card Component
function StatCard({ icon: Icon, title, value, subtitle, trend }: {
    icon: React.ElementType;
    title: string;
    value: string | number;
    subtitle?: string;
    trend?: "up" | "down" | "neutral";
}) {
    return (
        <Card>
            <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">{title}</p>
                        <p className="text-2xl font-bold">{value}</p>
                        {subtitle && (
                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                                {trend === "up" && <TrendingUp className="w-3 h-3 text-green-500" />}
                                {trend === "down" && <TrendingDown className="w-3 h-3 text-red-500" />}
                                {subtitle}
                            </p>
                        )}
                    </div>
                    <div className="p-3 rounded-full bg-primary/10">
                        <Icon className="w-6 h-6 text-primary" />
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

export default function StatisticsPage() {
    const { state, streakData, weeklyStats, beverageBreakdown } = useHydration();
    const { plan } = useHydrationPlan();
    const { planHistory } = usePlanHistory();

    // Insights for Statistics
    const insights = useMemo(() => {
        const expectedByNowMl = plan.enabled ? expectedByNow(plan, new Date()) : 0;
        return generateInsights({
            now: new Date(),
            currentIntakeMl: state.currentIntake,
            dailyGoalMl: state.dailyGoal,
            todayRecordsCount: state.history.length,
            weeklyHistory: state.weeklyHistory.map((d) => ({
                date: d.date,
                totalIntake: d.totalIntake,
                goal: d.goal,
                completed: d.completed,
            })),
            weeklyCompletionRate: weeklyStats.completionRate,
            planner: {
                enabled: plan.enabled,
                dailyGoalMl: plan.dailyGoalMl,
                plannedTotalMl: plan.schedule.reduce((s, x) => s + x.targetMl, 0),
                expectedByNowMl,
            },
        });
    }, [plan, state.currentIntake, state.dailyGoal, state.history.length, state.weeklyHistory, weeklyStats.completionRate]);

    // Planner analytics
    const plannerDailyRows = useMemo(() => buildPlannerDailyAnalytics(state.weeklyHistory, plan, planHistory), [state.weeklyHistory, plan, planHistory]);
    const plannerRates = useMemo(() => computePlannerAdherenceRates(plannerDailyRows), [plannerDailyRows]);

    const history30 = useMemo(() => state.weeklyHistory.slice(-30), [state.weeklyHistory]);

    const trend7 = useMemo(() => computeTrend(history30, 7), [history30]);
    const monthRollup = useMemo(() => computeMonthlyRollup(state.weeklyHistory, 30), [state.weeklyHistory]);

    // Calculate last 7 days data
    const last7DaysData = useMemo(() => {
        const days = getLastNDays(7);
        return days.map((date) => {
            const dateStr = formatDate(date);
            const dayRecord = state.weeklyHistory.find((r) => r.date === dateStr);
            return {
                date: dateStr,
                label: format(date, "EEE"),
                value: dayRecord?.totalIntake || 0,
                goal: dayRecord?.goal || state.dailyGoal,
                completed: dayRecord?.completed || false,
            };
        });
    }, [state.weeklyHistory, state.dailyGoal]);

    // Calculate last 30 days data
    const last30DaysData = useMemo(() => {
        const totalIntake = history30.reduce((sum, day) => sum + day.totalIntake, 0);
        const completedDays = history30.filter((day) => day.completed).length;
        const averageIntake = history30.length > 0
            ? Math.round(totalIntake / history30.length)
            : 0;

        return {
            totalIntake,
            completedDays,
            averageIntake,
            totalDays: history30.length,
        };
    }, [history30]);

    // Beverage breakdown with percentages
    const beverageStats = useMemo(() => {
        const total = Object.values(beverageBreakdown).reduce((sum, val) => sum + val, 0);
        return Object.entries(beverageBreakdown)
            .filter(([_, value]) => value > 0)
            .map(([type, value]) => ({
                type: type as BeverageType,
                value,
                percentage: total > 0 ? Math.round((value / total) * 100) : 0,
                ...BEVERAGES[type as BeverageType],
            }))
            .sort((a, b) => b.value - a.value);
    }, [beverageBreakdown]);

    // Max value for chart scaling
    const maxIntake = useMemo(() => {
        return Math.max(...last7DaysData.map((d) => d.value), state.dailyGoal);
    }, [last7DaysData, state.dailyGoal]);

    // Export handlers
    const handleExportJson = () => {
        exportToJson({
            exportedAt: new Date().toISOString(),
            hydrationData: state,
            streakData,
        }, `hydroflow-export-${formatDate(new Date())}`);
    };

    const handleExportCsv = () => {
        const csvData = state.weeklyHistory.map((day) => ({
            date: day.date,
            totalIntake: day.totalIntake,
            goal: day.goal,
            completed: day.completed ? "Yes" : "No",
        }));
        exportToCsv(csvData, `hydroflow-history-${formatDate(new Date())}`);
    };

    const handleExportCsvWeeklySummary = () => {
        const rows = buildWeeklySummaryRows(state.weeklyHistory);
        exportToCsv(rows, `hydroflow-weekly-summary-${formatDate(new Date())}`);
    };

    const handleExportCsvMonthlySummary = () => {
        const rows = buildMonthlySummaryRows(state.weeklyHistory);
        exportToCsv(rows, `hydroflow-monthly-summary-${formatDate(new Date())}`);
    };

    const handleExportCsvFullSummary = () => {
        const weekly = buildWeeklySummaryRows(state.weeklyHistory);
        const monthly = buildMonthlySummaryRows(state.weeklyHistory);

        const csv = toCsv([
            { title: "Weekly Summary", rows: weekly as unknown as Array<Record<string, unknown>> },
            { title: "Monthly Summary", rows: monthly as unknown as Array<Record<string, unknown>> },
        ]);

        downloadTextFile(csv, `hydroflow-summary-full-${formatDate(new Date())}.csv`, "text/csv;charset=utf-8;");
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8 pb-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <header className="space-y-2">
                <h1 className="text-3xl font-extrabold tracking-tight lg:text-4xl">
                    Statistics & Analytics
                </h1>
                <p className="text-muted-foreground">
                    Track your hydration patterns and progress over time.
                </p>
            </header>

            {/* Quick Stats Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    icon={Flame}
                    title="Current Streak"
                    value={`${streakData.currentStreak} days`}
                    subtitle={`Best: ${streakData.longestStreak} days`}
                    trend={streakData.currentStreak > 0 ? "up" : "neutral"}
                />
                <StatCard
                    icon={Target}
                    title="Weekly Completion"
                    value={`${weeklyStats.completionRate}%`}
                    subtitle={`${weeklyStats.completedDays}/7 days`}
                    trend={weeklyStats.completionRate >= 70 ? "up" : "down"}
                />
                <StatCard
                    icon={Droplets}
                    title="Weekly Average"
                    value={`${weeklyStats.averageIntake}ml`}
                    subtitle="per day"
                />
                <StatCard
                    icon={Award}
                    title="Total Days Completed"
                    value={streakData.totalDaysCompleted}
                    subtitle="All time"
                />
            </div>

            {/* Trend Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <TrendingUp className="w-5 h-5" />
                            7-day Trend
                        </CardTitle>
                        <CardDescription>Compare last 7 days vs previous 7 days</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        {!trend7 ? (
                            <p className="text-sm text-muted-foreground">Need at least 14 days of history to compute trend.</p>
                        ) : (
                            <>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Avg intake</span>
                                    <span className="font-semibold">{trend7.current.avgIntake}ml</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Δ avg</span>
                                    <span className={`font-semibold ${trend7.deltaAvgIntake >= 0 ? "text-green-600" : "text-red-600"}`}>
                                        {formatDelta(trend7.deltaAvgIntake)}ml
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Δ completion</span>
                                    <span className={`font-semibold ${trend7.deltaCompletionRate >= 0 ? "text-green-600" : "text-red-600"}`}>
                                        {formatDelta(trend7.deltaCompletionRate)}%
                                    </span>
                                </div>
                            </>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Target className="w-5 h-5" />
                            Consistency
                        </CardTitle>
                        <CardDescription>30-day completion distribution</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">Completed days</span>
                            <span className="font-semibold">{monthRollup.completedDays}/{monthRollup.days}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">Completion rate</span>
                            <span className="font-semibold">{monthRollup.completionRate}%</span>
                        </div>
                        <div className="text-xs text-muted-foreground">
                            0%: {monthRollup.buckets.zero} • 1-49%: {monthRollup.buckets.low} • 50-74%: {monthRollup.buckets.mid} • 75-99%: {monthRollup.buckets.high} • 100%+: {monthRollup.buckets.complete}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Droplets className="w-5 h-5" />
                            Average (30d)
                        </CardTitle>
                        <CardDescription>More stable than all-time</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">Avg/day</span>
                            <span className="font-semibold">{monthRollup.avgIntake}ml</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">Total</span>
                            <span className="font-semibold">{monthRollup.totalIntake.toLocaleString()}ml</span>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Insights in Statistics */}
            <InsightsPanel insights={insights} limit={5} />

            <Tabs defaultValue="weekly" className="space-y-6">
                <TabsList className="grid w-full grid-cols-4 lg:w-[520px]">
                    <TabsTrigger value="weekly">Weekly</TabsTrigger>
                    <TabsTrigger value="monthly">Monthly</TabsTrigger>
                    <TabsTrigger value="beverages">Beverages</TabsTrigger>
                    <TabsTrigger value="planner">Planner Analytics</TabsTrigger>
                </TabsList>

                {/* Weekly Tab */}
                <TabsContent value="weekly" className="space-y-6">
                    <div className="grid gap-6 lg:grid-cols-2">
                        {/* Weekly Chart */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <BarChart3 className="w-5 h-5" />
                                    Last 7 Days
                                </CardTitle>
                                <CardDescription>
                                    Your daily water intake this week
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <SimpleBarChart
                                    data={last7DaysData.map((d) => ({
                                        label: d.label,
                                        value: d.value,
                                    }))}
                                    maxValue={maxIntake}
                                />
                                <div className="mt-4 flex items-center justify-center gap-4 text-sm text-muted-foreground">
                                    <div className="flex items-center gap-2">
                                        <div className="w-3 h-3 rounded bg-gradient-to-t from-blue-500 to-cyan-400" />
                                        <span>Intake (ml)</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-3 h-0.5 bg-dashed border-t-2 border-dashed border-muted-foreground" />
                                        <span>Goal: {state.dailyGoal}ml</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Weekly Details */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <BarChart3 className="w-5 h-5" />
                                    Daily Breakdown
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {last7DaysData.map((day, index) => (
                                    <motion.div
                                        key={day.date}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                        className="flex items-center justify-between p-3 rounded-lg bg-secondary/30"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={`w-2 h-2 rounded-full ${day.completed ? "bg-green-500" : "bg-muted"}`} />
                                            <div>
                                                <p className="font-medium">{day.label}</p>
                                                <p className="text-xs text-muted-foreground">
                                                    {format(new Date(day.date), "MMM d")}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-semibold">{day.value}ml</p>
                                            <p className="text-xs text-muted-foreground">
                                                {Math.round((day.value / day.goal) * 100)}% of goal
                                            </p>
                                        </div>
                                    </motion.div>
                                ))}
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                {/* Monthly Tab */}
                <TabsContent value="monthly" className="space-y-6">
                    <div className="grid gap-6 lg:grid-cols-3">
                        <Card>
                            <CardHeader>
                                <CardTitle>Total Intake</CardTitle>
                                <CardDescription>Last 30 days</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="text-4xl font-bold text-primary">
                                    {(last30DaysData.totalIntake / 1000).toFixed(1)}L
                                </div>
                                <p className="text-sm text-muted-foreground mt-2">
                                    {last30DaysData.totalIntake.toLocaleString()}ml total
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Completion Rate</CardTitle>
                                <CardDescription>Days goal was reached</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="text-4xl font-bold text-primary">
                                    {last30DaysData.totalDays > 0
                                        ? Math.round((last30DaysData.completedDays / last30DaysData.totalDays) * 100)
                                        : 0}%
                                </div>
                                <p className="text-sm text-muted-foreground mt-2">
                                    {last30DaysData.completedDays} of {last30DaysData.totalDays} days
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Daily Average</CardTitle>
                                <CardDescription>Average intake per day</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="text-4xl font-bold text-primary">
                                    {last30DaysData.averageIntake}ml
                                </div>
                                <p className="text-sm text-muted-foreground mt-2">
                                    {last30DaysData.averageIntake >= state.dailyGoal ? (
                                        <span className="text-green-500">Above target ✓</span>
                                    ) : (
                                        <span className="text-yellow-500">Below target</span>
                                    )}
                                </p>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Calendar Heatmap Style View */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Activity Calendar</CardTitle>
                            <CardDescription>Your hydration history</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-7 gap-2">
                                {DAYS_OF_WEEK.map((day) => (
                                    <div key={day} className="text-center text-xs text-muted-foreground font-medium py-2">
                                        {day}
                                    </div>
                                ))}
                                {history30.slice(-28).map((day, index) => {
                                    const percentage = (day.totalIntake / day.goal) * 100;
                                    let bgColor = "bg-muted/30";
                                    if (percentage >= 100) bgColor = "bg-green-500";
                                    else if (percentage >= 75) bgColor = "bg-green-400";
                                    else if (percentage >= 50) bgColor = "bg-yellow-400";
                                    else if (percentage >= 25) bgColor = "bg-orange-400";
                                    else if (percentage > 0) bgColor = "bg-red-400";

                                    return (
                                        <motion.div
                                            key={day.date}
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            transition={{ delay: index * 0.02 }}
                                            className={`aspect-square rounded-md ${bgColor} cursor-pointer hover:ring-2 hover:ring-primary transition-all`}
                                            title={`${format(new Date(day.date), "MMM d")}: ${day.totalIntake}ml`}
                                        />
                                    );
                                })}
                            </div>
                            <div className="flex items-center justify-center gap-2 mt-4 text-xs text-muted-foreground">
                                <span>Less</span>
                                <div className="flex gap-1">
                                    <div className="w-3 h-3 rounded bg-muted/30" />
                                    <div className="w-3 h-3 rounded bg-red-400" />
                                    <div className="w-3 h-3 rounded bg-orange-400" />
                                    <div className="w-3 h-3 rounded bg-yellow-400" />
                                    <div className="w-3 h-3 rounded bg-green-400" />
                                    <div className="w-3 h-3 rounded bg-green-500" />
                                </div>
                                <span>More</span>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Beverages Tab */}
                <TabsContent value="beverages" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Today's Beverage Breakdown</CardTitle>
                            <CardDescription>What you've been drinking today</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {beverageStats.length === 0 ? (
                                <p className="text-center text-muted-foreground py-8">
                                    No beverages logged today yet.
                                </p>
                            ) : (
                                <div className="space-y-4">
                                    {beverageStats.map((beverage, index) => (
                                        <motion.div
                                            key={beverage.type}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: index * 0.1 }}
                                            className="space-y-2"
                                        >
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xl">{beverage.icon}</span>
                                                    <span className="font-medium">{beverage.name}</span>
                                                    <Badge variant="secondary" className="text-xs">
                                                        {beverage.hydrationFactor * 100}% hydration
                                                    </Badge>
                                                </div>
                                                <div className="text-right">
                                                    <span className="font-semibold">{beverage.value}ml</span>
                                                    <span className="text-muted-foreground ml-2">
                                                        ({beverage.percentage}%)
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="h-2 bg-secondary rounded-full overflow-hidden">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${beverage.percentage}%` }}
                                                    transition={{ duration: 0.5, delay: index * 0.1 }}
                                                    className="h-full rounded-full"
                                                    style={{ backgroundColor: beverage.color }}
                                                />
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Planner Analytics Tab */}
                <TabsContent value="planner" className="space-y-6">
                    <div className="grid gap-6 lg:grid-cols-3">
                        <Card>
                            <CardHeader>
                                <CardTitle>Adherence (7d)</CardTitle>
                                <CardDescription>Days on-track vs expected total</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="text-4xl font-bold text-primary">{plannerRates.rate7d}%</div>
                                <p className="text-sm text-muted-foreground mt-2">Based on {plannerRates.days7d} days</p>
                                <p className="text-xs text-muted-foreground">On-track = delta ≥ -150ml</p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Adherence (30d)</CardTitle>
                                <CardDescription>Days on-track vs expected total</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="text-4xl font-bold text-primary">{plannerRates.rate30d}%</div>
                                <p className="text-sm text-muted-foreground mt-2">Based on {plannerRates.days30d} days</p>
                                <p className="text-xs text-muted-foreground">On-track = delta ≥ -150ml</p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Expected Total</CardTitle>
                                <CardDescription>Based on current planner schedule</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="text-4xl font-bold text-primary">{plan.schedule.reduce((s, x) => s + x.targetMl, 0)}ml</div>
                                <p className="text-sm text-muted-foreground mt-2">Planner enabled: {plan.enabled ? "Yes" : "No"}</p>
                            </CardContent>
                        </Card>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle>Expected vs Actual (daily)</CardTitle>
                            <CardDescription>Comparing your logged intake with planner expected total per day.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="text-xs text-muted-foreground">
                                Snapshot coverage: {planHistory.length} day(s). Jika masih 0, data lama akan memakai plan yang sekarang.
                            </div>

                            {plannerDailyRows.length === 0 ? (
                                <p className="text-sm text-muted-foreground">No history yet. Come back after a few days of tracking.</p>
                            ) : (
                                plannerDailyRows.slice(0, 14).map((row) => (
                                    <div key={row.date} className="flex items-center justify-between rounded-lg bg-secondary/30 p-3">
                                        <div>
                                            <div className="font-medium">{format(new Date(row.date), "MMM d")}</div>
                                            <div className="text-xs text-muted-foreground">
                                                Expected {row.expectedTotalMl}ml • Actual {row.actualTotalMl}ml
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className={`font-semibold ${row.deltaMl >= 0 ? "text-green-600" : row.deltaMl >= -150 ? "text-blue-600" : "text-red-600"}`}>
                                                {row.deltaMl >= 0 ? "+" : ""}{row.deltaMl}ml
                                            </div>
                                            <div className="text-xs text-muted-foreground">{row.adherencePct}% of expected</div>
                                        </div>
                                    </div>
                                ))
                            )}

                            <div className="text-xs text-muted-foreground">
                                Catatan: analytics akan pakai snapshot plan per hari jika tersedia. Jika tidak ada snapshot untuk tanggal tertentu, fallback ke plan yang sekarang.
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            {/* Export Section */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Download className="w-5 h-5" />
                        Export Data
                    </CardTitle>
                    <CardDescription>
                        Download your hydration data for backup or analysis
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                    <div className="flex flex-wrap gap-3">
                        <Button variant="outline" onClick={handleExportJson}>
                            <Download className="w-4 h-4 mr-2" />
                            Export as JSON
                        </Button>
                        <Button variant="outline" onClick={handleExportCsv}>
                            <Download className="w-4 h-4 mr-2" />
                            Export history (CSV)
                        </Button>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <Button variant="secondary" onClick={handleExportCsvWeeklySummary}>
                            <Download className="w-4 h-4 mr-2" />
                            Export weekly summary (CSV)
                        </Button>
                        <Button variant="secondary" onClick={handleExportCsvMonthlySummary}>
                            <Download className="w-4 h-4 mr-2" />
                            Export monthly summary (CSV)
                        </Button>
                        <Button variant="default" onClick={handleExportCsvFullSummary}>
                            <Download className="w-4 h-4 mr-2" />
                            Export FULL summary (CSV)
                        </Button>
                    </div>

                    <div className="text-xs text-muted-foreground">
                        Summary files berisi: totalIntake, avgIntake, completedDays, completionRate.
                        Versi FULL menambah kolom best/worst/median + streakAtEndOfWeek (weekly).
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
