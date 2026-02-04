"use client";

import { memo } from "react";
import { Loader2 } from "lucide-react";
import { AgentTask } from "@/components/ui/agent-plan";
import { SCPPanel } from "./scp-panel";
import { AIPromptInput } from "@/components/ui/ai-prompt-input";

interface WorkspaceSidebarProps {
    projectName?: string;
    agentTasks: AgentTask[];
    conversationHistory?: Array<{
        role: "user" | "assistant";
        content: string;
        timestamp: string;
    }>;
    scp?: any | null; // SCP document from WebSocket
    stage: string;
    progress: number;
    onPromptSubmit?: (prompt: string) => void;
    isGenerating?: boolean;
}

/**
 * Workspace Left Sidebar - 30% width
 * 
 * Contains:
 * - Project info header
 * - Agent task progress
 * - Conversation history (future)
 * - Prompt input at bottom (future)
 * 
 * Performance:
 * - Memoized to prevent re-renders
 * - Virtualized list ready for long conversations
 */
export const WorkspaceSidebar = memo(function WorkspaceSidebar({
    projectName = "Untitled Project",
    agentTasks = [],
    conversationHistory = [],
    scp = null,
    stage,
    progress,
    onPromptSubmit,
    isGenerating = false
}: WorkspaceSidebarProps) {
    return (
        <div className="flex flex-col h-full bg-gray-950 border-r border-white/10">
            {/* Project Header */}
            <div className="flex-shrink-0 p-4 border-b border-white/10">
                <h2 className="text-lg font-semibold text-white truncate">
                    {projectName}
                </h2>
                <p className="text-sm text-white/60 mt-1">
                    Building your application...
                </p>
            </div>

            {/* Main Progress Bar */}
            {isGenerating && (
                <div className="flex-shrink-0 p-4 border-b border-white/10">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-white">
                            {stage}
                        </span>
                        <span className="text-sm text-white/60">
                            {progress}%
                        </span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-white/60 via-white/80 to-white transition-all duration-500 ease-out"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>
            )}

            {/* Agent Tasks Section */}
            {agentTasks.length > 0 && (
                <div className="flex-shrink-0 p-4 border-b border-white/10">
                    <h3 className="text-sm font-medium text-white/80 mb-3">
                        Agent Progress
                    </h3>
                    <div className="space-y-2">
                        {agentTasks.map((task) => (
                            <div
                                key={task.id}
                                className="flex items-center gap-3 p-2 rounded-lg bg-white/5"
                            >
                                {/* Status icon */}
                                <div className="flex-shrink-0">
                                    {task.status === "done" ? (
                                        <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
                                            <svg
                                                className="w-3 h-3 text-green-400"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M5 13l4 4L19 7"
                                                />
                                            </svg>
                                        </div>
                                    ) : task.status === "in-progress" ? (
                                        <Loader2 className="w-5 h-5 text-white/80 animate-spin" />
                                    ) : task.status === "error" ? (
                                        <div className="w-5 h-5 rounded-full bg-red-500/20 flex items-center justify-center">
                                            <span className="text-red-400 text-xs">✕</span>
                                        </div>
                                    ) : (
                                        <div className="w-5 h-5 rounded-full bg-white/10" />
                                    )}
                                </div>

                                {/* Task title */}
                                <span className="text-sm text-white/80 truncate flex-1">
                                    {task.title}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* SCP Document Panel */}
            <div className="flex-1 overflow-hidden flex flex-col min-h-0">
                <SCPPanel scp={scp} className="flex-1" />
            </div>

            {/* AI Prompt Input at bottom */}
            <div className="flex-shrink-0 p-4 border-t border-white/10">
                <AIPromptInput
                    onSubmit={(prompt: string, _isPublic: boolean) => onPromptSubmit?.(prompt)}
                    placeholder="Modify or ask questions about your project..."
                    disabled={isGenerating}
                />
            </div>
        </div>
    );
});
// Force recompile
