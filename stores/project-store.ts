"use client";

import { create } from "zustand";

/**
 * Agent task for real-time progress display
 */
export interface AgentTask {
    id: string;
    title: string;
    status: "pending" | "in-progress" | "done" | "error";
    children?: AgentTask[];
}

/**
 * File node for file tree
 */
export interface FileNode {
    name: string;
    path: string;
    type: "file" | "directory";
    language?: string;
    content?: string;
    children?: FileNode[];
}

/**
 * Project interface matching backend ProjectModel
 */
export interface Project {
    project_id: string;
    user_id: string;
    name: string;
    created_at: string;
    last_updated: string;
    current_snapshot: string | null;
    summary: {
        architecture: string;
        stack: string[];
        entry_points: string[];
        major_modules: string[];
        constraints: string[];
    } | null;
    is_deleted: boolean;
}

/**
 * Conversation turn
 */
export interface ConversationTurn {
    role: "user" | "assistant";
    content: string;
    timestamp: string;
}

/**
 * Project state interface
 */
interface ProjectState {
    // Projects list
    projects: Project[];
    isLoadingProjects: boolean;

    // Current project
    currentProject: Project | null;
    currentFiles: FileNode | null;
    selectedFile: FileNode | null;

    // Code generation
    generationProgress: number;
    generationStage: string;
    agentTasks: AgentTask[];
    isGenerating: boolean;

    // Preview
    previewUrl: string | null;
    showPreview: boolean;

    // Sandbox logs
    sandboxLogs: string[];

    // Conversation
    conversationHistory: ConversationTurn[];

    // SCP
    currentSCP: Record<string, unknown> | null;

    // Actions
    setProjects: (projects: Project[]) => void;
    setCurrentProject: (project: Project | null) => void;
    setCurrentFiles: (files: FileNode | null) => void;
    setSelectedFile: (file: FileNode | null) => void;
    updateProgress: (stage: string, progress: number) => void;
    updateAgentTasks: (tasks: AgentTask[]) => void;
    setPreviewUrl: (url: string | null) => void;
    togglePreview: () => void;
    addSandboxLog: (log: string) => void;
    clearSandboxLogs: () => void;
    addConversationTurn: (turn: ConversationTurn) => void;
    clearConversation: () => void;
    setCurrentSCP: (scp: Record<string, unknown> | null) => void;
    setIsGenerating: (isGenerating: boolean) => void;
    resetGeneration: () => void;
}

/**
 * Zustand project store
 */
export const useProjectStore = create<ProjectState>()((set) => ({
    // Initial state
    projects: [],
    isLoadingProjects: false,
    currentProject: null,
    currentFiles: null,
    selectedFile: null,
    generationProgress: 0,
    generationStage: "",
    agentTasks: [],
    isGenerating: false,
    previewUrl: null,
    showPreview: false,
    sandboxLogs: [],
    conversationHistory: [],
    currentSCP: null,

    // Actions
    setProjects: (projects) => set({ projects }),

    setCurrentProject: (project) => set({ currentProject: project }),

    setCurrentFiles: (files) => set({ currentFiles: files }),

    setSelectedFile: (file) => set({ selectedFile: file }),

    updateProgress: (stage, progress) =>
        set({ generationStage: stage, generationProgress: progress }),

    updateAgentTasks: (tasks) => set({ agentTasks: tasks }),

    setPreviewUrl: (url) => set({ previewUrl: url }),

    togglePreview: () => set((state) => ({ showPreview: !state.showPreview })),

    addSandboxLog: (log) =>
        set((state) => ({
            sandboxLogs: [...state.sandboxLogs, log],
        })),

    clearSandboxLogs: () => set({ sandboxLogs: [] }),

    addConversationTurn: (turn) =>
        set((state) => ({
            conversationHistory: [...state.conversationHistory, turn],
        })),

    clearConversation: () => set({ conversationHistory: [] }),

    setCurrentSCP: (scp) => set({ currentSCP: scp }),

    setIsGenerating: (isGenerating) => set({ isGenerating }),

    resetGeneration: () =>
        set({
            generationProgress: 0,
            generationStage: "",
            agentTasks: [],
            isGenerating: false,
            sandboxLogs: [],
        }),
}));
