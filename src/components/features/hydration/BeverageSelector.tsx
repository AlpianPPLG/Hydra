"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { intakeSchema, IntakeFormData } from "@/lib/schemas";
import { BeverageType } from "@/types/hydration";
import { BEVERAGES, PRESET_AMOUNTS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Plus, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface BeverageSelectorProps {
    onAdd: (amount: number, beverageType: BeverageType, note?: string) => void;
}

export function BeverageSelector({ onAdd }: BeverageSelectorProps) {
    const [selectedBeverage, setSelectedBeverage] = useState<BeverageType>("water");
    const [showCustom, setShowCustom] = useState(false);
    const [isPopoverOpen, setIsPopoverOpen] = useState(false);

    const form = useForm<IntakeFormData>({
        resolver: zodResolver(intakeSchema),
        defaultValues: {
            amount: 250,
            beverageType: "water",
            note: "",
        },
    });

    const handlePresetClick = (amount: number) => {
        onAdd(amount, selectedBeverage);
    };

    const handleCustomSubmit = (values: IntakeFormData) => {
        onAdd(values.amount, values.beverageType, values.note);
        setShowCustom(false);
        form.reset();
    };

    const beverageOptions = Object.values(BEVERAGES);
    const currentBeverage = BEVERAGES[selectedBeverage];

    return (
        <div className="space-y-4">
            {/* Beverage Type Selector */}
            <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-muted-foreground">Beverage:</span>
                <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
                    <PopoverTrigger asChild>
                        <Button
                            variant="outline"
                            className="flex items-center gap-2 min-w-[140px]"
                        >
                            <span className="text-lg">{currentBeverage.icon}</span>
                            <span>{currentBeverage.name}</span>
                            <ChevronDown className="w-4 h-4 ml-auto opacity-50" />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-64 p-2" align="start">
                        <div className="grid grid-cols-3 gap-1">
                            {beverageOptions.map((beverage) => (
                                <motion.button
                                    key={beverage.id}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => {
                                        setSelectedBeverage(beverage.id);
                                        form.setValue("beverageType", beverage.id);
                                        setIsPopoverOpen(false);
                                    }}
                                    className={cn(
                                        "flex flex-col items-center p-2 rounded-lg transition-colors",
                                        selectedBeverage === beverage.id
                                            ? "bg-primary text-primary-foreground"
                                            : "hover:bg-secondary"
                                    )}
                                >
                                    <span className="text-xl">{beverage.icon}</span>
                                    <span className="text-[10px] mt-1 truncate w-full text-center">
                                        {beverage.name}
                                    </span>
                                </motion.button>
                            ))}
                        </div>
                        {currentBeverage.hydrationFactor < 1 && (
                            <p className="text-xs text-muted-foreground text-center mt-2 pt-2 border-t">
                                {Math.round(currentBeverage.hydrationFactor * 100)}% hydration factor
                            </p>
                        )}
                    </PopoverContent>
                </Popover>
            </div>

            {/* Preset Amounts */}
            <div className="grid grid-cols-4 gap-2">
                {PRESET_AMOUNTS.map((amount) => (
                    <motion.div key={amount} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                        <Button
                            variant="outline"
                            className="w-full h-14 flex flex-col items-center justify-center gap-0.5 border-primary/20 hover:bg-primary/5 hover:border-primary/40"
                            onClick={() => handlePresetClick(amount)}
                        >
                            <span className="text-lg">{currentBeverage.icon}</span>
                            <span className="text-xs font-medium">{amount}ml</span>
                        </Button>
                    </motion.div>
                ))}
            </div>

            {/* Custom Amount Toggle */}
            <Button
                variant="ghost"
                size="sm"
                className="w-full"
                onClick={() => setShowCustom(!showCustom)}
            >
                {showCustom ? "Hide Custom" : "Custom Amount"}
            </Button>

            {/* Custom Amount Form */}
            <AnimatePresence>
                {showCustom && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                    >
                        <Form {...form}>
                            <form
                                onSubmit={form.handleSubmit(handleCustomSubmit)}
                                className="space-y-3 pt-2"
                            >
                                <FormField
                                    control={form.control}
                                    name="amount"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormControl>
                                                <div className="flex gap-2">
                                                    <Input
                                                        type="number"
                                                        placeholder="Amount (ml)"
                                                        className="flex-1"
                                                        {...field}
                                                    />
                                                    <Button type="submit" className="px-6">
                                                        <Plus className="w-4 h-4 mr-1" /> Add
                                                    </Button>
                                                </div>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="note"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormControl>
                                                <Input
                                                    placeholder="Add a note (optional)"
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </form>
                        </Form>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

