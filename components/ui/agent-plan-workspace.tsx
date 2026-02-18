"use client";

import React, { useState, useEffect } from "react";
import {
    CheckCircle2,
    Circle,
    CircleAlert,
    CircleDotDashed,
    CircleX,
    ChevronDown,
    ChevronUp,
} from "lucide-react";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
import { cn } from "@/lib/utils";

// Type definitions
export interface AgentTask {
    id: string;
    title: string;
    status: "pending" | "in-progress" | "done" | "error";
    description?: string;
    tools?: string[];
}

interface AgentPlanWorkspaceProps {
    tasks: AgentTask[];
    progress: number; // 0-100
    className?: string;
    isGenerating?: boolean;
}

/**
 * Agent Plan component for workspace
 * Auto-expands during generation, auto-collapses at 100%
 */
export function AgentPlanWorkspace({
    tasks,
    progress,
    className,
    isGenerating = false
}: AgentPlanWorkspaceProps) {
    const [isExpanded, setIsExpanded] = useState(true);
    const [expandedTasks, setExpandedTasks] = useState<string[]>([]);

    // Auto-collapse when progress reaches 100%
    useEffect(() => {
        if (progress >= 100 && !isGenerating) {
            setIsExpanded(false);
        } else if (isGenerating && progress < 100) {
            setIsExpanded(true);
        }
    }, [progress, isGenerating]);

    // Add support for reduced motion preference
    const prefersReducedMotion =
        typeof window !== 'undefined'
            ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
            : false;

    // Toggle task expansion
    const toggleTaskExpansion = (taskId: string) => {
        setExpandedTasks((prev) =>
            prev.includes(taskId)
                ? prev.filter((id) => id !== taskId)
                : [...prev, taskId],
        );
    };

    // Animation variants
    const taskVariants = {
        hidden: {
            opacity: 0,
            y: prefersReducedMotion ? 0 : -5
        },
        visible: {
            opacity: 1,
            y: 0,
            transition: {
                type: (prefersReducedMotion ? "tween" : "spring") as "tween" | "spring",
                stiffness: 500,
                damping: 30,
                duration: prefersReducedMotion ? 0.2 : undefined
            }
        },
        exit: {
            opacity: 0,
            y: prefersReducedMotion ? 0 : -5,
            transition: { duration: 0.15 }
        }
    };

    const taskListVariants = {
        hidden: {
            opacity: 0,
            height: 0,
            overflow: "hidden"
        },
        visible: {
            height: "auto",
            opacity: 1,
            overflow: "visible",
            transition: {
                duration: 0.25,
                staggerChildren: prefersReducedMotion ? 0 : 0.05,
                when: "beforeChildren",
                ease: [0.2, 0.65, 0.3, 0.9] as const
            }
        },
        exit: {
            height: 0,
            opacity: 0,
            overflow: "hidden",
            transition: {
                duration: 0.2,
                ease: [0.2, 0.65, 0.3, 0.9] as const
            }
        }
    };

    const taskDetailsVariants = {
        hidden: {
            opacity: 0,
            height: 0,
            overflow: "hidden"
        },
        visible: {
            opacity: 1,
            height: "auto",
            overflow: "visible",
            transition: {
                duration: 0.25,
                ease: [0.2, 0.65, 0.3, 0.9] as const
            }
        }
    };

    if (tasks.length === 0) return null;

    return (
        <motion.div
            className={cn(
                "liquid-glass rounded-2xl overflow-hidden",
                className
            )}
            initial={{ opacity: 0, y: 10 }}
            animate={{
                opacity: 1,
                y: 0,
                transition: {
                    duration: 0.3,
                    ease: [0.2, 0.65, 0.3, 0.9] as const
                }
            }}
        >
            {/* Header */}
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full flex items-center justify-between p-3 hover:bg-white/5 transition-colors"
            >
                <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-white">Agent Progress</span>
                    <span className="text-xs text-white/60">
                        {tasks.filter(t => t.status === "done").length}/{tasks.length}
                    </span>
                </div>
                {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-white/60" />
                ) : (
                    <ChevronDown className="w-4 h-4 text-white/60" />
                )}
            </button>

            {/* Task List */}
            <AnimatePresence mode="wait">
                {isExpanded && (
                    <motion.div
                        variants={taskListVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                    >
                        <LayoutGroup>
                            <div className="p-2 overflow-hidden">
                                <ul className="space-y-1 overflow-hidden">
                                    {tasks.map((task) => {
                                        const isTaskExpanded = expandedTasks.includes(task.id);
                                        const isCompleted = task.status === "done";

                                        return (
                                            <motion.li
                                                key={task.id}
                                                variants={taskVariants}
                                                initial="hidden"
                                                animate="visible"
                                                layout
                                            >
                                                {/* Task row */}
                                                <motion.div
                                                    className="group flex items-center px-2 py-1.5 rounded-md"
                                                    whileHover={{
                                                        backgroundColor: "rgba(255,255,255,0.05)",
                                                        transition: { duration: 0.2 }
                                                    }}
                                                >
                                                    <motion.div
                                                        className="mr-2 flex-shrink-0 cursor-pointer"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            if (task.description || task.tools) {
                                                                toggleTaskExpansion(task.id);
                                                            }
                                                        }}
                                                        whileTap={{ scale: 0.9 }}
                                                        whileHover={{ scale: 1.1 }}
                                                    >
                                                        <AnimatePresence mode="wait">
                                                            <motion.div
                                                                key={task.status}
                                                                initial={{ opacity: 0, scale: 0.8, rotate: -10 }}
                                                                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                                                                exit={{ opacity: 0, scale: 0.8, rotate: 10 }}
                                                                transition={{
                                                                    duration: 0.2,
                                                                    ease: [0.2, 0.65, 0.3, 0.9] as const
                                                                }}
                                                            >
                                                                {task.status === "done" ? (
                                                                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                                                                ) : task.status === "in-progress" ? (
                                                                    <CircleDotDashed className="h-4 w-4 text-blue-500 animate-pulse" />
                                                                ) : task.status === "error" ? (
                                                                    <CircleX className="h-4 w-4 text-red-500" />
                                                                ) : (
                                                                    <Circle className="text-white/30 h-4 w-4" />
                                                                )}
                                                            </motion.div>
                                                        </AnimatePresence>
                                                    </motion.div>

                                                    <motion.div
                                                        className="flex min-w-0 flex-grow cursor-pointer items-center justify-between"
                                                        onClick={() => {
                                                            if (task.description || task.tools) {
                                                                toggleTaskExpansion(task.id);
                                                            }
                                                        }}
                                                    >
                                                        <span
                                                            className={cn(
                                                                "text-sm truncate",
                                                                isCompleted ? "text-white/60 line-through" : "text-white"
                                                            )}
                                                        >
                                                            {task.title}
                                                        </span>
                                                    </motion.div>
                                                </motion.div>

                                                {/* Task details */}
                                                <AnimatePresence mode="wait">
                                                    {isTaskExpanded && (task.description || task.tools) && (
                                                        <motion.div
                                                            className="text-white/60 ml-6 mt-1 text-xs overflow-hidden"
                                                            variants={taskDetailsVariants}
                                                            initial="hidden"
                                                            animate="visible"
                                                            exit="hidden"
                                                            layout
                                                        >
                                                            {task.description && (
                                                                <p className="py-1">{task.description}</p>
                                                            )}
                                                            {task.tools && task.tools.length > 0 && (
                                                                <div className="mt-0.5 mb-1 flex flex-wrap items-center gap-1.5">
                                                                    <span className="text-white/60 font-medium">
                                                                        Tools:
                                                                    </span>
                                                                    <div className="flex flex-wrap gap-1">
                                                                        {task.tools.map((tool, idx) => (
                                                                            <motion.span
                                                                                key={idx}
                                                                                className="bg-white/10 text-white/80 rounded px-1.5 py-0.5 text-[10px] font-medium"
                                                                                initial={{ opacity: 0, y: -5 }}
                                                                                animate={{
                                                                                    opacity: 1,
                                                                                    y: 0,
                                                                                    transition: {
                                                                                        duration: 0.2,
                                                                                        delay: idx * 0.05
                                                                                    }
                                                                                }}
                                                                                whileHover={{
                                                                                    y: -1,
                                                                                    backgroundColor: "rgba(255,255,255,0.15)",
                                                                                    transition: { duration: 0.2 }
                                                                                }}
                                                                            >
                                                                                {tool}
                                                                            </motion.span>
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>
                                            </motion.li>
                                        );
                                    })}
                                </ul>
                            </div>
                        </LayoutGroup>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}
