"use client";

import { useState } from "react";
import { useHydration } from "@/hooks/useHydration";
import { useReminder } from "@/hooks/useReminder";
import { useProfile } from "@/hooks/useProfile";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { motion } from "framer-motion";
import {
    User,
    Target,
    Bell,
    Palette,
    Download,
    Upload,
    Trash2,
    RefreshCw,
    Info,
    Calculator,
    Activity,
    Thermometer,
    Scale,
} from "lucide-react";
import { ACTIVITY_MULTIPLIERS, CLIMATE_MULTIPLIERS, ML_PER_KG_BASE } from "@/lib/constants";
import { calculateRecommendedIntake, exportToJson, formatDate } from "@/lib/utils";

export default function SettingsPage() {
    const { state, setGoal, resetDay } = useHydration();
    const { settings: reminderSettings, updateSettings: updateReminder, requestPermission } = useReminder(false);
    const { profile, updateProfile, resetProfile } = useProfile();

    const [goalInput, setGoalInput] = useState(state.dailyGoal.toString());
    const [weightInput, setWeightInput] = useState(profile.weight?.toString() || "70");
    const [showResetDialog, setShowResetDialog] = useState(false);
    const [showClearDataDialog, setShowClearDataDialog] = useState(false);

    // Calculate recommended intake
    const recommendedIntake = calculateRecommendedIntake(
        profile.weight || 70,
        ACTIVITY_MULTIPLIERS[profile.activityLevel || "moderate"],
        CLIMATE_MULTIPLIERS[profile.climate || "temperate"]
    );

    const handleGoalUpdate = () => {
        const val = parseInt(goalInput);
        if (!isNaN(val) && val >= 500 && val <= 5000) {
            setGoal(val);
        } else {
            toast.error("Please enter a valid goal (500-5000ml)");
        }
    };

    const handleUseRecommended = () => {
        setGoalInput(recommendedIntake.toString());
        setGoal(recommendedIntake);
    };

    const handleProfileUpdate = (field: string, value: any) => {
        updateProfile({ [field]: value });
    };

    const handleWeightUpdate = () => {
        const weight = parseInt(weightInput);
        if (!isNaN(weight) && weight >= 30 && weight <= 300) {
            updateProfile({ weight });
        } else {
            toast.error("Please enter a valid weight (30-300 kg)");
        }
    };

    const handleReminderToggle = async (enabled: boolean) => {
        if (enabled) {
            const granted = await requestPermission();
            if (!granted) return;
        }
        updateReminder({ enabled });
    };

    const handleExportAll = () => {
        const allData = {
            version: "1.0.0",
            exportedAt: new Date().toISOString(),
            hydrationState: state,
            reminderSettings,
            profile,
        };
        exportToJson(allData, `hydroflow-backup-${formatDate(new Date())}`);
        toast.success("Data exported successfully!");
    };

    const handleClearAllData = () => {
        localStorage.clear();
        toast.success("All data cleared. Refreshing...");
        setTimeout(() => window.location.reload(), 1000);
    };

    return (
        <div className="max-w-3xl mx-auto space-y-8 pb-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <header className="space-y-2">
                <h1 className="text-3xl font-extrabold tracking-tight lg:text-4xl">
                    Settings
                </h1>
                <p className="text-muted-foreground">
                    Customize your hydration tracking experience.
                </p>
            </header>

            {/* Profile Section */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <User className="w-5 h-5" />
                        Profile
                    </CardTitle>
                    <CardDescription>
                        Your personal information for personalized recommendations
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="name">Name</Label>
                            <Input
                                id="name"
                                placeholder="Your name"
                                value={profile.name || ""}
                                onChange={(e) => handleProfileUpdate("name", e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="weight" className="flex items-center gap-2">
                                <Scale className="w-4 h-4" />
                                Weight (kg)
                            </Label>
                            <div className="flex gap-2">
                                <Input
                                    id="weight"
                                    type="number"
                                    placeholder="70"
                                    value={weightInput}
                                    onChange={(e) => setWeightInput(e.target.value)}
                                />
                                <Button variant="secondary" onClick={handleWeightUpdate}>
                                    Save
                                </Button>
                            </div>
                        </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label className="flex items-center gap-2">
                                <Activity className="w-4 h-4" />
                                Activity Level
                            </Label>
                            <Select
                                value={profile.activityLevel || "moderate"}
                                onValueChange={(v) => handleProfileUpdate("activityLevel", v)}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="sedentary">Sedentary (little exercise)</SelectItem>
                                    <SelectItem value="light">Light (1-3 days/week)</SelectItem>
                                    <SelectItem value="moderate">Moderate (3-5 days/week)</SelectItem>
                                    <SelectItem value="active">Active (6-7 days/week)</SelectItem>
                                    <SelectItem value="very-active">Very Active (athlete)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label className="flex items-center gap-2">
                                <Thermometer className="w-4 h-4" />
                                Climate
                            </Label>
                            <Select
                                value={profile.climate || "temperate"}
                                onValueChange={(v) => handleProfileUpdate("climate", v)}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="cold">Cold</SelectItem>
                                    <SelectItem value="temperate">Temperate</SelectItem>
                                    <SelectItem value="hot">Hot / Humid</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Daily Goal Section */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Target className="w-5 h-5" />
                        Daily Goal
                    </CardTitle>
                    <CardDescription>
                        Set your daily water intake target
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex flex-col md:flex-row gap-4 md:items-end">
                        <div className="flex-1 space-y-2">
                            <Label>Goal (ml)</Label>
                            <Input
                                type="number"
                                value={goalInput}
                                onChange={(e) => setGoalInput(e.target.value)}
                                min={500}
                                max={5000}
                            />
                        </div>
                        <Button onClick={handleGoalUpdate}>
                            Update Goal
                        </Button>
                    </div>

                    <div className="p-4 bg-secondary/30 rounded-lg space-y-3">
                        <div className="flex items-center gap-2">
                            <Calculator className="w-4 h-4 text-primary" />
                            <span className="font-medium">Recommended for you</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <div>
                                <span className="text-2xl font-bold text-primary">{recommendedIntake}ml</span>
                                <p className="text-sm text-muted-foreground">
                                    Based on your weight ({profile.weight || 70}kg), activity level, and climate
                                </p>
                            </div>
                            <Button variant="outline" onClick={handleUseRecommended}>
                                Use This
                            </Button>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Quick Adjust</Label>
                        <Slider
                            value={[parseInt(goalInput) || 2000]}
                            onValueChange={([v]) => setGoalInput(v.toString())}
                            min={500}
                            max={5000}
                            step={100}
                        />
                        <div className="flex justify-between text-xs text-muted-foreground">
                            <span>500ml</span>
                            <span>2500ml</span>
                            <span>5000ml</span>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Reminders Section */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Bell className="w-5 h-5" />
                        Reminders
                    </CardTitle>
                    <CardDescription>
                        Configure notifications to stay hydrated
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                            <Label className="text-base">Enable Reminders</Label>
                            <p className="text-sm text-muted-foreground">
                                Receive notifications to drink water
                            </p>
                        </div>
                        <Switch
                            checked={reminderSettings.enabled}
                            onCheckedChange={handleReminderToggle}
                        />
                    </div>

                    {reminderSettings.enabled && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            className="space-y-4 pt-4 border-t"
                        >
                            <div className="space-y-2">
                                <Label>Reminder Interval</Label>
                                <Select
                                    value={reminderSettings.intervalMinutes.toString()}
                                    onValueChange={(v) => updateReminder({ intervalMinutes: parseInt(v) })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="30">Every 30 minutes</SelectItem>
                                        <SelectItem value="45">Every 45 minutes</SelectItem>
                                        <SelectItem value="60">Every 1 hour</SelectItem>
                                        <SelectItem value="90">Every 1.5 hours</SelectItem>
                                        <SelectItem value="120">Every 2 hours</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label>Start Time</Label>
                                    <Input
                                        type="time"
                                        value={reminderSettings.startTime}
                                        onChange={(e) => updateReminder({ startTime: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>End Time</Label>
                                    <Input
                                        type="time"
                                        value={reminderSettings.endTime}
                                        onChange={(e) => updateReminder({ endTime: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label>Sound</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Play a sound with notifications
                                    </p>
                                </div>
                                <Switch
                                    checked={reminderSettings.sound}
                                    onCheckedChange={(v) => updateReminder({ sound: v })}
                                />
                            </div>
                        </motion.div>
                    )}
                </CardContent>
            </Card>

            {/* Data Management Section */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Download className="w-5 h-5" />
                        Data Management
                    </CardTitle>
                    <CardDescription>
                        Export, import, or reset your data
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex flex-wrap gap-3">
                        <Button variant="outline" onClick={handleExportAll}>
                            <Download className="w-4 h-4 mr-2" />
                            Export All Data
                        </Button>

                        <Dialog open={showResetDialog} onOpenChange={setShowResetDialog}>
                            <DialogTrigger asChild>
                                <Button variant="outline">
                                    <RefreshCw className="w-4 h-4 mr-2" />
                                    Reset Today
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Reset Today's Data?</DialogTitle>
                                    <DialogDescription>
                                        This will clear all water intake logged today. This action cannot be undone.
                                    </DialogDescription>
                                </DialogHeader>
                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setShowResetDialog(false)}>
                                        Cancel
                                    </Button>
                                    <Button
                                        variant="destructive"
                                        onClick={() => {
                                            resetDay();
                                            setShowResetDialog(false);
                                        }}
                                    >
                                        Reset
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>

                        <Dialog open={showClearDataDialog} onOpenChange={setShowClearDataDialog}>
                            <DialogTrigger asChild>
                                <Button variant="destructive">
                                    <Trash2 className="w-4 h-4 mr-2" />
                                    Clear All Data
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Clear All Data?</DialogTitle>
                                    <DialogDescription>
                                        This will permanently delete all your hydration data, achievements, and settings. This action cannot be undone.
                                    </DialogDescription>
                                </DialogHeader>
                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setShowClearDataDialog(false)}>
                                        Cancel
                                    </Button>
                                    <Button variant="destructive" onClick={handleClearAllData}>
                                        Delete Everything
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>
                </CardContent>
            </Card>

            {/* About Section */}
            <Card className="bg-secondary/20">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Info className="w-5 h-5" />
                        About HydroFlow
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center gap-4">
                        <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-3 rounded-xl">
                            <span className="text-2xl">💧</span>
                        </div>
                        <div>
                            <h3 className="font-bold text-lg">HydroFlow</h3>
                            <p className="text-sm text-muted-foreground">Version 1.0.0</p>
                        </div>
                    </div>
                    <p className="text-sm text-muted-foreground">
                        A modern hydration tracking app built with Next.js, TypeScript, and Shadcn UI.
                        Track your daily water intake, receive smart reminders, and achieve your hydration goals.
                    </p>
                    <div className="flex flex-wrap gap-2">
                        <Badge variant="secondary">Next.js 16</Badge>
                        <Badge variant="secondary">TypeScript</Badge>
                        <Badge variant="secondary">Tailwind CSS</Badge>
                        <Badge variant="secondary">Shadcn UI</Badge>
                        <Badge variant="secondary">Framer Motion</Badge>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
