"use client";

import { memo, useEffect, useState } from "react";
import { X } from "lucide-react";
import { WorkspaceSidebar } from "./workspace-sidebar";
import { WorkspaceMainPanel } from "./workspace-main-panel";
import { AgentTask } from "@/components/ui/agent-plan";
import { cn } from "@/lib/utils";

interface WorkspaceProps {
    isOpen: boolean;
    projectId: string | null;
    projectName?: string;
    initialPrompt?: string;
    scp?: any | null; // SCP document from backend
    stage?: string;
    progress?: number;
    agentTasks?: AgentTask[];
    previewUrl?: string | null;
    files?: Array<{
        path: string;
        content: string;
        language: string;
    }>;
    onClose: () => void;
    onPromptSubmit?: (prompt: string) => void; // Handler for AI chat input
    isGenerating?: boolean;
    logs?: string[];
}

/**
 * Full-Screen Workspace Component
 * 
 * Replaces InlineWorkspace with a lovable.dev-inspired two-panel layout:
 * - Left panel (30%): Sidebar with project info, agents, chat
 * - Right panel (70%): Main panel with preview/code tabs
 * 
 * Features:
 * - Slide-in animation from right
 * - Backdrop blur when opening
 * - Escape key to close
 * - Responsive breakpoints
 * - Memoized for performance
 * 
 * Performance optimizations:
 * - Only renders when isOpen = true
 * - Memoized sub-components prevent cascading re-renders
 * - CSS transitions (GPU-accelerated)
 * - No inline styles (better browser optimization)
 */
export const Workspace = memo(function Workspace({
    isOpen,
    projectId,
    projectName = "Untitled Project",
    initialPrompt = "",
    scp = null,
    stage = "Initializing...",
    progress = 0,
    agentTasks = [],
    previewUrl = null,
    files = [],
    onClose,
    onPromptSubmit,
    isGenerating = false,
    logs = []
}: WorkspaceProps) {

    const [isAnimating, setIsAnimating] = useState(false);

    // Handle escape key to close
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === "Escape" && isOpen) {
                onClose();
            }
        };

        window.addEventListener("keydown", handleEscape);
        return () => window.removeEventListener("keydown", handleEscape);
    }, [isOpen, onClose]);

    // Handle animation state
    useEffect(() => {
        if (isOpen) {
            setIsAnimating(true);
        } else {
            // Delay unmounting to allow exit animation
            const timer = setTimeout(() => setIsAnimating(false), 300);
            return () => clearTimeout(timer);
        }
    }, [isOpen]);

    // Don't render if not open and not animating
    if (!isOpen && !isAnimating) {
        return null;
    }

    return (
        <>
            {/* Backdrop overlay */}
            <div
                className={cn(
                    "fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300 z-40",
                    isOpen ? "opacity-100" : "opacity-0"
                )}
                onClick={onClose}
                aria-hidden="true"
            />

            {/* Workspace container */}
            <div
                className={cn(
                    "fixed inset-4 z-50 flex transition-transform duration-300 ease-out rounded-2xl overflow-hidden",
                    isOpen ? "translate-x-0" : "translate-x-full"
                )}
            >
                {/* Close button (floating) */}
                <button
                    onClick={onClose}
                    className="absolute top-4 left-4 z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors backdrop-blur-md"
                    aria-label="Close workspace"
                >
                    <X className="w-5 h-5" />
                </button>

                {/* Two-panel layout */}
                <div className="flex w-full h-full">
                    {/* Left Sidebar - 45% on desktop (wider for better readability) */}
                    <div className="hidden md:block md:w-[45%] h-full">
                        <WorkspaceSidebar
                            projectName={projectName}
                            agentTasks={agentTasks}
                            scp={scp}
                            stage={stage}
                            progress={progress}
                            onPromptSubmit={onPromptSubmit}
                            isGenerating={isGenerating}
                            initialPrompt={initialPrompt}
                        />
                    </div>

                    {/* Right Main Panel - 55% on desktop */}
                    <div className="w-full md:w-[55%] h-full">
                        <WorkspaceMainPanel
                            projectId={projectId}
                            previewUrl={previewUrl}
                            files={files}
                            isLoading={isGenerating}
                            logs={logs}
                        />
                    </div>
                </div>

                {/* Mobile: Bottom sheet sidebar (future enhancement) */}
                {/* <div className="md:hidden">
                    <MobileSidebar {...sidebarProps} />
                </div> */}
            </div>
        </>
    );
});
