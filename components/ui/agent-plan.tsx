"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { CheckCircle, Circle, Loader2 } from "lucide-react";

/**
 * Agent task interface
 */
export interface AgentTask {
    id: string;
    title: string;
    status: "pending" | "in-progress" | "done" | "error";
    children?: AgentTask[];
}

interface AgentPlanProps {
    tasks: AgentTask[];
    className?: string;
}

/**
 * Agent Plan component for displaying real-time task progress
 * Shows hierarchical task list with status indicators
 */
export function AgentPlan({ tasks, className }: AgentPlanProps) {
    return (
        <div className={cn("liquid-glass p-4 rounded-xl", className)}>
            <h3 className="text-sm font-semibold text-white mb-3">Agent Plan</h3>
            <div className="space-y-2">
                {tasks.map((task) => (
                    <TaskItem key={task.id} task={task} depth={0} />
                ))}
            </div>
        </div>
    );
}

interface TaskItemProps {
    task: AgentTask;
    depth: number;
}

function TaskItem({ task, depth }: TaskItemProps) {
    const getStatusIcon = () => {
        switch (task.status) {
            case "done":
                return <CheckCircle className="w-4 h-4 text-green-400" />;
            case "in-progress":
                return <Loader2 className="w-4 h-4 text-white/80 animate-spin" />;
            case "error":
                return <Circle className="w-4 h-4 text-red-400" />;
            default:
                return <Circle className="w-4 h-4 text-white/30" />;
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2 }}
        >
            <div
                className={cn(
                    "flex items-center gap-2 py-1",
                    task.status === "done" && "opacity-60"
                )}
                style={{ paddingLeft: depth * 16 }}
            >
                {getStatusIcon()}
                <span
                    className={cn(
                        "text-sm",
                        task.status === "done" && "line-through text-white/60",
                        task.status === "in-progress" && "text-white",
                        task.status === "pending" && "text-white/60",
                        task.status === "error" && "text-red-400"
                    )}
                >
                    {task.title}
                </span>
            </div>
            {task.children && task.children.length > 0 && (
                <div className="ml-2 border-l border-white/10 pl-2">
                    {task.children.map((child) => (
                        <TaskItem key={child.id} task={child} depth={depth + 1} />
                    ))}
                </div>
            )}
        </motion.div>
    );
}
