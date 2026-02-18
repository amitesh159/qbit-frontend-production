"use client";

import { memo } from "react";
import Image from "next/image";
import { AgentTask } from "@/components/ui/agent-plan-workspace";
import { AgentPlanWorkspace } from "@/components/ui/agent-plan-workspace";
import { SCPPanel } from "./scp-panel";
import { AIPromptInput } from "@/components/ui/ai-prompt-input";
import { GenerationSkeleton } from "@/components/ui/generation-skeleton";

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
    initialPrompt?: string; // User's original message
}

/**
 * Workspace Left Sidebar - Wide Design (45%)
 * 
 * Layout:
 * - Logo + Project Name at top
 * - User's Message (original prompt)
 * - SCP Content (full width, minimal spacing)
 * - Agent Plan (detailed stages)
 * - AI Input (fixed at bottom)
 */
export const WorkspaceSidebar = memo(function WorkspaceSidebar({
    projectName = "Untitled Project",
    agentTasks = [],
    conversationHistory = [],
    scp = null,
    stage,
    progress,
    onPromptSubmit,
    isGenerating = false,
    initialPrompt = ""
}: WorkspaceSidebarProps) {
    return (
        <div className="flex flex-col h-full bg-gray-950">
            {/* Logo + Project Header */}
            <div className="flex-shrink-0 px-3 py-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center overflow-hidden">
                        <Image
                            src="/Elixirlabs_transparent-logo.png"
                            alt="Elixirlabs"
                            width={32}
                            height={32}
                            className="object-contain"
                        />
                    </div>
                    <div className="flex-1 min-w-0">
                        <h2 className="text-base font-semibold text-white truncate">
                            {projectName}
                        </h2>
                        <p className="text-xs text-white/60">SCP Document</p>
                    </div>
                </div>
            </div>

            {/* Scrollable Content Area - Maximum width */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden px-1 space-y-3">
                {/* User's Message */}
                {initialPrompt && (
                    <div className="px-2">
                        <p className="text-base text-white leading-relaxed">
                            {initialPrompt}
                        </p>
                    </div>
                )}

                {/* SCP Content - No container, maximum width */}
                {!scp && isGenerating ? (
                    <div className="px-2">
                        <GenerationSkeleton className="h-full" />
                    </div>
                ) : scp ? (
                    <>
                        {/* SCP Panel - Full width, minimal padding */}
                        <div className="px-2">
                            <SCPPanel scp={scp} />
                        </div>

                        {/* Agent Plan - Only show AFTER SCP is generated */}
                        {agentTasks.length > 0 && (
                            <div className="px-2">
                                <AgentPlanWorkspace
                                    tasks={agentTasks}
                                    progress={progress}
                                    isGenerating={isGenerating}
                                    className="rounded-2xl"
                                />
                            </div>
                        )}
                    </>
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center p-8">
                        <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
                            <svg className="w-8 h-8 text-white/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                        <p className="text-sm text-white/60">
                            Your project specification will appear here
                        </p>
                    </div>
                )}
            </div>

            {/* AI Prompt Input - Fixed at bottom */}
            <div className="flex-shrink-0 p-3">
                <AIPromptInput
                    onSubmit={(prompt: string, _isPublic: boolean) => onPromptSubmit?.(prompt)}
                    placeholder="Modify or ask questions..."
                    disabled={isGenerating}
                />
            </div>
        </div>
    );
});
