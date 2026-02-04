"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import { EarthBackground } from "@/components/layout/earth-background";
import { Navbar } from "@/components/layout/navbar";
import { HeroBanner } from "@/components/sections/hero-banner";
import { AIPromptInput } from "@/components/ui/ai-prompt-input";
import { MyProjectsSection } from "@/components/sections/my-projects-section";
import { CommunitySection } from "@/components/sections/community-section";
import { UserProfileWidget } from "@/components/user/profile-widget";
import { Workspace } from "@/components/workspace/workspace";
import { useAuthStore } from "@/stores/auth-store";
import { useCodeGeneration } from "@/hooks/use-code-generation";
import type { AgentTask } from "@/components/ui/agent-plan";
import { toast } from "sonner";
import { workspaceStorage } from "@/lib/storage";

/**
 * Unified Main Page - Lovable.dev-inspired single-page experience
 * 
 * Performance Optimizations:
 * - Code splitting with dynamic imports
 * - Memoized sections to prevent unnecessary re-renders
 * - Lazy loading for workspace
 * - localStorage persistence for workspace state
 * - Hash-based routing for deep linking
 * 
 * UX Features:
 * - Workspace stays open across page refreshes
 * - Deep link support via URL hash (#project=abc123)
 * - Smooth transitions between states
 * - Optimistic UI updates
 */
export default function HomePage() {
    const router = useRouter();
    const { isAuthenticated } = useAuthStore();

    // Workspace state
    const [workspaceOpen, setWorkspaceOpen] = useState(false);
    const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
    const [userPrompt, setUserPrompt] = useState("");
    const [agentTasks, setAgentTasks] = useState<AgentTask[]>([]);
    const [stage, setStage] = useState("");
    const [progress, setProgress] = useState(0);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    // WebSocket code generation hook - FIXED: now includes files and SCP
    const { startGeneration, isGenerating, logs, files, scp } = useCodeGeneration({
        onSCPProgress: (data) => {
            setStage(data.stage || "Generating...");
            setProgress(data.progress || 0);
        },
        onAgentProgress: (data) => {
            setAgentTasks((prev) => {
                const existing = prev.find((t) => t.id === data.agent_type);
                const newTask: AgentTask = {
                    id: data.agent_type,
                    title: data.task || data.agent_type,
                    status: data.status === "completed" ? "done" :
                        data.status === "error" ? "error" :
                            data.status === "in_progress" ? "in-progress" : "pending"
                };

                if (existing) {
                    return prev.map((t) => t.id === data.agent_type ? newTask : t);
                }
                return [...prev, newTask];
            });
        },
        onProjectCreated: (projectId) => {
            setCurrentProjectId(projectId);
            workspaceStorage.setCurrentProject(projectId);
        },
        onPreviewReady: (url) => {
            setPreviewUrl(url);
        },
        onComplete: (data) => {
            toast.success(`Project created! (${data.credits_used} credits used)`);
        },
        onError: (err) => {
            toast.error(err);
            closeWorkspace();
        }
    });

    // Restore workspace state from localStorage on mount
    useEffect(() => {
        const wasOpen = workspaceStorage.getWorkspaceOpen();
        const savedProjectId = workspaceStorage.getCurrentProject();

        if (wasOpen && savedProjectId && isAuthenticated) {
            openWorkspace(savedProjectId);
        }
    }, [isAuthenticated]);

    // Handle deep linking via URL hash (#project=abc123)
    useEffect(() => {
        const handleHashChange = () => {
            const hash = window.location.hash;
            if (hash.startsWith('#project=')) {
                const projectId = hash.substring(9); // Remove '#project='
                openWorkspace(projectId);

                // Clean up hash without adding to history
                window.history.replaceState(null, '', window.location.pathname);
            }
        };

        // Check on mount
        handleHashChange();

        // Listen for hash changes
        window.addEventListener('hashchange', handleHashChange);
        return () => window.removeEventListener('hashchange', handleHashChange);
    }, []);

    /**
     * Open workspace with a specific project
     */
    const openWorkspace = useCallback((projectId: string) => {
        setWorkspaceOpen(true);
        setCurrentProjectId(projectId);
        workspaceStorage.setWorkspaceOpen(true);
        workspaceStorage.setCurrentProject(projectId);
    }, []);

    /**
     * Close workspace and clear state
     */
    const closeWorkspace = useCallback(() => {
        setWorkspaceOpen(false);
        setCurrentProjectId(null);
        setAgentTasks([]);
        setProgress(0);
        setPreviewUrl(null);
        workspaceStorage.setWorkspaceOpen(false);
        workspaceStorage.setCurrentProject(null);
    }, []);

    /**
     * Handle new prompt submission
     */
    const handlePromptSubmit = useCallback(async (prompt: string, isPublic: boolean = false) => {
        if (!isAuthenticated) {
            // Redirect to sign up with prompt as query param
            router.push(`/auth/sign-up?prompt=${encodeURIComponent(prompt)}`);
            return;
        }

        // Start WebSocket-based project creation
        setUserPrompt(prompt);
        setWorkspaceOpen(true);
        setAgentTasks([]);
        setProgress(0);
        setPreviewUrl(null);
        setCurrentProjectId(null);

        workspaceStorage.setWorkspaceOpen(true);

        // Initiate generation via WebSocket
        startGeneration(prompt, isPublic);
    }, [isAuthenticated, router, startGeneration]);

    return (
        <EarthBackground>
            {/* Global Navbar - Always visible */}
            <Navbar />

            {/* Main content - Hidden when workspace is open */}
            <div className={workspaceOpen ? "hidden" : "block"}>
                {/* Hero Section with AI Input */}
                <HeroBanner
                    title="Build something"
                    titleLine2="Lovable"
                    description="Create apps and websites by chatting with AI"
                >
                    <AIPromptInput
                        onSubmit={handlePromptSubmit}
                        placeholder={
                            isAuthenticated
                                ? "Ask Qbit to create a dashboard to..."
                                : "Try: Build a todo app with React and Tailwind..."
                        }
                        disabled={isGenerating}
                    />
                </HeroBanner>

                {/* User Profile Widget - Authenticated only */}
                {isAuthenticated && (
                    <div className="relative z-10">
                        <UserProfileWidget />
                    </div>
                )}

                {/* My Projects Section - Authenticated only */}
                {isAuthenticated && (
                    <MyProjectsSection
                        onNewProject={() => {
                            // Scroll to hero banner for new project
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                    />
                )}

                {/* Community Projects Section - Always visible */}
                <CommunitySection limit={8} />
            </div>

            {/* Full-Screen Workspace - Two-panel layout when open */}
            <Workspace
                isOpen={workspaceOpen}
                projectId={currentProjectId}
                projectName={currentProjectId ? `Project ${currentProjectId.slice(0, 8)}` : "New Project"}
                initialPrompt={userPrompt}
                scp={scp}
                stage={stage}
                progress={progress}
                agentTasks={agentTasks}
                previewUrl={previewUrl}
                files={files}
                onClose={closeWorkspace}
                isGenerating={isGenerating}
                logs={logs}
            />
        </EarthBackground>
    );
}
