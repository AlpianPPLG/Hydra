"use client";

import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { PRESET_AMOUNTS } from "@/lib/constants";
import { Plus, GlassWater } from "lucide-react";
import { motion } from "framer-motion";

const formSchema = z.object({
    amount: z.coerce.number().min(1, "Amount must be positive").max(2000, "That's a lot of water!"),
});

interface WaterFormProps {
    onAdd: (amount: number) => void;
}

export function WaterForm({ onAdd }: WaterFormProps) {
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            amount: 250,
        },
    });

    const onSubmit: SubmitHandler<z.infer<typeof formSchema>> = (values) => {
        onAdd(values.amount);
        // Optional: Reset to default or keep last
        // form.reset(); 
    };

    const handlePreset = (amount: number) => {
        onAdd(amount);
    };

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-4 gap-3">
                {PRESET_AMOUNTS.map((amount) => (
                    <motion.div key={amount} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        <Button
                            variant="outline"
                            className="w-full h-16 flex flex-col items-center justify-center gap-1 border-primary/20 hover:bg-primary/5 dark:hover:bg-primary/20"
                            onClick={() => handlePreset(amount)}
                        >
                            <GlassWater className="h-4 w-4 text-primary" />
                            <span className="text-xs font-semibold">{amount}ml</span>
                        </Button>
                    </motion.div>
                ))}
            </div>

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="flex gap-3">
                    <FormField
                        control={form.control}
                        name="amount"
                        render={({ field }) => (
                            <FormItem className="flex-1">
                                <FormControl>
                                    <Input
                                        placeholder="Custom amount"
                                        type="number"
                                        className="h-11 text-lg"
                                        value={field.value ?? ""}
                                        onChange={(e) => field.onChange(e.target.value === "" ? undefined : Number(e.target.value))}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <Button type="submit" size="lg" className="h-11 px-6">
                        <Plus className="mr-2 h-5 w-5" /> Add
                    </Button>
                </form>
            </Form>
        </div>
    );
}
