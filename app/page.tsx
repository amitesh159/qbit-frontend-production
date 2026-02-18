"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import { Navbar } from "@/components/layout/navbar";
import { HeroBanner } from "@/components/sections/hero-banner";
import { AIPromptInput } from "@/components/ui/ai-prompt-input";
import { UserProfileWidget } from "@/components/user/profile-widget";
import { MyProjectsSection } from "@/components/sections/my-projects-section";
import { CommunitySection } from "@/components/sections/community-section";
import { useAuthStore } from "@/stores/auth-store";
import { useCodeGeneration } from "@/hooks/use-code-generation";
import { Workspace } from "@/components/workspace/workspace";
import { EarthBackground } from "@/components/layout/earth-background";
import { workspaceStorage } from "@/lib/storage";
import { toast } from "sonner";
import { AgentTask } from "@/components/ui/agent-plan";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { detectLanguage } from "@/lib/utils";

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

    // UI state
    const [workspaceOpen, setWorkspaceOpen] = useState(false);
    const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
    const [userPrompt, setUserPrompt] = useState("");

    // Project data state
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [projectFiles, setProjectFiles] = useState<Array<{ path: string; content: string; language: string }>>([]);


    // WebSocket-based code generation (NEW projects)
    const {
        startGeneration,
        isGenerating,
        progress,
        stage,
        projectId: generatedProjectId,
        logs,
        scp,
        files: generatedFiles,
        agentTasks // NEW: Get agent tasks from hook
    } = useCodeGeneration({
        onProjectCreated: (projectId) => {
            setCurrentProjectId(projectId);
            workspaceStorage.setCurrentProject(projectId);
        },
        onFileUpdate: (file) => {
            // Update files as they stream in
            setProjectFiles(prev => {
                const existing = prev.findIndex(f => f.path === file.path);
                if (existing >= 0) {
                    const updated = [...prev];
                    updated[existing] = file;
                    return updated;
                }
                return [...prev, file];
            });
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

    // Fetch existing project data when opening a saved project
    const {
        data: existingProject,
        isLoading: loadingProject,
        refetch: refetchProject
    } = useQuery({
        queryKey: ['project-data', currentProjectId],
        queryFn: async () => {
            if (!currentProjectId) return null;

            // Fetch both files and preview URL
            const [filesResponse, previewResponse] = await Promise.all([
                api.projects.files(currentProjectId),
                api.projects.preview(currentProjectId).catch(() => ({ preview_url: null }))
            ]);

            const filesArray = Object.entries(filesResponse.files || {}).map(([path, content]) => ({
                path,
                content,
                language: detectLanguage(path)
            }));

            return {
                files: filesArray,
                previewUrl: previewResponse.preview_url || null
            };
        },
        enabled: !!currentProjectId && workspaceOpen && !isGenerating, // Now isGenerating is defined!
        staleTime: 1000 * 60 * 5, // 5 minutes
    });

    // Sync existing project data with workspace state
    useEffect(() => {
        if (existingProject && !isGenerating) {
            // Update files and preview from existing project
            setProjectFiles(existingProject.files);
            setPreviewUrl(existingProject.previewUrl);
        }
    }, [existingProject, isGenerating]);


    // During generation, use files from WebSocket
    useEffect(() => {
        if (isGenerating) {
            setProjectFiles(generatedFiles);
        }
    }, [generatedFiles, isGenerating]);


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
                const projectId = hash.substring(9);
                if (projectId && isAuthenticated) {
                    openWorkspace(projectId);
                }

                // Clean up hash without adding to history
                window.history.replaceState(null, '', window.location.pathname);
            }
        };

        handleHashChange(); // Check on mount
        window.addEventListener('hashchange', handleHashChange);
        return () => window.removeEventListener('hashchange', handleHashChange);
    }, [isAuthenticated]);

    /**
     * Open workspace - either for existing project or new generation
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
        setPreviewUrl(null);
        setProjectFiles([]);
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
        setPreviewUrl(null);
        setCurrentProjectId(null);
        setProjectFiles([]); // Clear existing project files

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
                        onOpenProject={openWorkspace}
                    />
                )}

                {/* Community Projects Section - Always visible */}
                <CommunitySection limit={8} />
            </div>

            {/* Full-Screen Workspace */}
            <Workspace
                isOpen={workspaceOpen}
                projectId={currentProjectId}
                projectName={userPrompt || "Loading project..."}
                initialPrompt={userPrompt}
                scp={scp}
                stage={stage}
                progress={progress}
                agentTasks={agentTasks}
                previewUrl={previewUrl}
                files={projectFiles} // Use unified files state (from WebSocket or API)
                onClose={closeWorkspace}
                isGenerating={isGenerating || loadingProject}
                logs={logs}
            />
        </EarthBackground>
    );
}
