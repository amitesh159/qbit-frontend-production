"use client";

import { useState } from "react";
import { X, Code, Eye, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AgentPlan, type AgentTask } from "@/components/ui/agent-plan";
import { cn } from "@/lib/utils";

interface InlineWorkspaceProps {
    isOpen: boolean;
    projectId: string | null;
    initialPrompt: string;
    stage?: string;
    progress?: number;
    agentTasks?: AgentTask[];
    previewUrl?: string | null;
    onClose: () => void;
}

/**
 * Inline Workspace Overlay
 * Displayed during project generation without page redirect
 * Shows real-time SCP progress, agent tasks, and eventual preview
 */
export function InlineWorkspace({
    isOpen,
    projectId,
    initialPrompt,
    stage = "Initializing...",
    progress = 0,
    agentTasks = [],
    previewUrl = null,
    onClose
}: InlineWorkspaceProps) {
    const [activeTab, setActiveTab] = useState<"progress" | "preview">("progress");

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm">
            <div className="absolute inset-4 md:inset-8 bg-gray-950 rounded-2xl border border-white/10 flex flex-col shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between p-4 md:p-6 border-b border-white/10">
                    <div className="flex-1 min-w-0">
                        <h2 className="text-lg md:text-xl font-semibold text-white mb-1">
                            {projectId ? `Project ${projectId.slice(0, 8)}` : "Creating Project..."}
                        </h2>
                        <p className="text-sm text-white/60 truncate max-w-2xl">
                            {initialPrompt}
                        </p>
                    </div>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={onClose}
                        className="flex-shrink-0 ml-4"
                    >
                        <X className="w-5 h-5" />
                    </Button>
                </div>

                {/* Tab Bar */}
                <div className="flex items-center gap-2 px-4 md:px-6 py-3 border-b border-white/10 bg-gray-900/50">
                    <button
                        onClick={() => setActiveTab("progress")}
                        className={cn(
                            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                            activeTab === "progress"
                                ? "bg-white/10 text-white"
                                : "text-white/60 hover:text-white hover:bg-white/5"
                        )}
                    >
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Progress
                    </button>
                    <button
                        onClick={() => setActiveTab("preview")}
                        className={cn(
                            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                            activeTab === "preview"
                                ? "bg-white/10 text-white"
                                : "text-white/60 hover:text-white hover:bg-white/5"
                        )}
                        disabled={!previewUrl}
                    >
                        <Eye className="w-4 h-4" />
                        Preview
                        {!previewUrl && (
                            <span className="text-xs bg-white/10 px-2 py-0.5 rounded">Soon</span>
                        )}
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-hidden">
                    {activeTab === "progress" ? (
                        <div className="h-full p-4 md:p-6 overflow-auto">
                            {/* Main Progress Bar */}
                            <div className="mb-8">
                                <div className="flex items-center justify-between mb-3">
                                    <h3 className="text-sm font-medium text-white">
                                        {stage}
                                    </h3>
                                    <span className="text-sm text-white/60">
                                        {progress}%
                                    </span>
                                </div>
                                <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-to-r from-white/60 via-white/80 to-white transition-all duration-500 ease-out"
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>
                            </div>

                            {/* Agent Tasks */}
                            {agentTasks.length > 0 && (
                                <div className="space-y-4">
                                    <h4 className="text-sm font-medium text-white/80">
                                        Agent Tasks
                                    </h4>
                                    <AgentPlan tasks={agentTasks} />
                                </div>
                            )}

                            {/* Empty State */}
                            {agentTasks.length === 0 && progress < 100 && (
                                <div className="flex flex-col items-center justify-center py-12 text-center">
                                    <Loader2 className="w-12 h-12 text-white/40 animate-spin mb-4" />
                                    <p className="text-white/60 text-sm">
                                        Analyzing your request and planning the project...
                                    </p>
                                </div>
                            )}

                            {/* Completion Message */}
                            {progress >= 100 && (
                                <div className="mt-8 p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
                                    <p className="text-green-400 text-sm font-medium">
                                        ✓ Project created successfully!
                                    </p>
                                    <p className="text-white/60 text-sm mt-1">
                                        {previewUrl ? "Opening workspace..." : "Preparing workspace..."}
                                    </p>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="h-full">
                            {previewUrl ? (
                                <iframe
                                    src={previewUrl}
                                    className="w-full h-full bg-white"
                                    title="Project Preview"
                                />
                            ) : (
                                <div className="flex items-center justify-center h-full text-white/40">
                                    <div className="text-center">
                                        <Eye className="w-12 h-12 mx-auto mb-4 opacity-50" />
                                        <p className="text-sm">Preview will be available soon...</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer */}
                {progress < 100 && (
                    <div className="px-4 md:px-6 py-4 border-t border-white/10 bg-gray-900/50">
                        <p className="text-xs text-white/40 text-center">
                            This may take 30-60 seconds. Don't close this window.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
