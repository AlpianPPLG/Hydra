"use client";

import { IntakeRecord } from "@/types/hydration";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

interface DailySummaryProps {
    history: IntakeRecord[];
    onRemove: (id: string) => void;
}

export function DailySummary({ history, onRemove }: DailySummaryProps) {
    return (
        <Card className="h-full border-none shadow-none bg-secondary/20">
            <CardHeader>
                <CardTitle className="text-lg font-medium">Today&apos;s Log</CardTitle>
            </CardHeader>
            <CardContent>
                {history.length === 0 ? (
                    <p className="text-muted-foreground text-sm text-center py-8">
                        No water intake recorded yet.
                    </p>
                ) : (
                    <ul className="space-y-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                        <AnimatePresence initial={false}>
                            {history.map((record) => (
                                <motion.li
                                    key={record.id}
                                    initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                                    animate={{ opacity: 1, height: "auto", marginBottom: 8 }}
                                    exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                                    className="flex items-center justify-between p-3 bg-background rounded-lg shadow-sm"
                                >
                                    <div className="flex flex-col">
                                        <span className="font-semibold text-primary">
                                            {record.amount}ml
                                        </span>
                                        <span className="text-xs text-muted-foreground">
                                            {new Date(record.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => onRemove(record.id)}
                                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </motion.li>
                            ))}
                        </AnimatePresence>
                    </ul>
                )}
            </CardContent>
        </Card>
    );
}
