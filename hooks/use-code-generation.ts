"use client";

import { useRef, useCallback, useState } from "react";
import { getAuthToken } from "@/lib/api";
import { detectLanguage } from "@/lib/utils";

const WS_BASE_URL = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8000";

/**
 * WebSocket message types for code generation
 */
export interface CodeGenerationMessage {
    type: string;
    payload: Record<string, unknown>;
}

export interface SCPProgressData {
    stage: string;
    progress: number;
    message?: string;
}

export interface AgentProgressData {
    agent_type: string;
    status: "started" | "in_progress" | "completed" | "error";
    task?: string;
    progress?: number;
    message?: string;
}

export interface CodeGenerationCompleteData {
    project_id: string;
    preview_url: string;
    scp_version: string;
    credits_used: number;
}

// File data structure for code panel
export interface FileData {
    path: string;
    content: string;
    language: string;
}

interface UseCodeGenerationOptions {
    onSCPProgress?: (data: SCPProgressData) => void;
    onAgentProgress?: (data: AgentProgressData) => void;
    onFileUpdate?: (data: { path: string; content: string; action: string; language: string }) => void;
    onProjectCreated?: (projectId: string) => void;
    onPreviewReady?: (url: string) => void;
    onComplete?: (data: CodeGenerationCompleteData) => void;
    onError?: (error: string) => void;
}

/**
 * Custom hook for WebSocket-based code generation (NEW projects)
 * Connects to /ws/generate endpoint for project creation
 * 
 * FIXED: Now collects files from code_token messages for display
 */
export function useCodeGeneration({
    onSCPProgress,
    onAgentProgress,
    onFileUpdate,
    onProjectCreated,
    onPreviewReady,
    onComplete,
    onError
}: UseCodeGenerationOptions) {
    const wsRef = useRef<WebSocket | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [progress, setProgress] = useState(0);
    const [stage, setStage] = useState("");
    const [projectId, setProjectId] = useState<string | null>(null);
    const [logs, setLogs] = useState<string[]>([]);
    // Track SCP document received from WebSocket
    const [scp, setScp] = useState<any | null>(null);
    // NEW: Track files as they stream in
    const [files, setFiles] = useState<FileData[]>([]);
    // NEW: Track partial file content being streamed
    const fileBufferRef = useRef<Map<string, { content: string; language: string }>>(new Map());
    // NEW: Track agent tasks for agent plan display
    const [agentTasks, setAgentTasks] = useState<Array<{
        id: string;
        title: string;
        status: "pending" | "in-progress" | "done" | "error";
        description?: string;
    }>>([]);

    const disconnect = useCallback(() => {
        if (wsRef.current) {
            wsRef.current.close(1000, "Client disconnect");
            wsRef.current = null;
        }
        setIsGenerating(false);
    }, []);

    const startGeneration = useCallback(async (prompt: string, discussionMode: boolean = false) => {
        const token = getAuthToken();
        if (!token) {
            onError?.("Not authenticated");
            return;
        }

        const wsUrl = `${WS_BASE_URL}/ws/generate?token=${token}`;

        try {
            wsRef.current = new WebSocket(wsUrl);

            wsRef.current.onopen = () => {
                console.log("[CodeGen] WebSocket connected");

                // Send generate_code message
                wsRef.current?.send(JSON.stringify({
                    type: "generate_code",
                    payload: {
                        project_id: null,  // null = new project
                        prompt: prompt,
                        discussion_mode: discussionMode
                    }
                }));

                setIsGenerating(true);
                setProgress(0);
                setStage("Connecting...");
            };

            wsRef.current.onmessage = (event) => {
                try {
                    const message: CodeGenerationMessage = JSON.parse(event.data);

                    switch (message.type) {
                        case "scp_generation":
                        case "code_generation_progress": {
                            const data = message.payload as unknown as SCPProgressData;
                            setStage(data.stage || "Generating...");
                            setProgress(data.progress || 0);
                            onSCPProgress?.(data);
                            break;
                        }

                        case "agent_execution":
                        case "agent_progress": {
                            const data = message.payload as unknown as AgentProgressData;
                            onAgentProgress?.(data);
                            break;
                        }

                        case "file_update": {
                            const data = message.payload as { path: string; content: string; action: string; language?: string };
                            onFileUpdate?.({
                                ...data,
                                language: data.language || detectLanguage(data.path)
                            });
                            break;
                        }

                        case "code_generation_complete": {
                            const data = message.payload as unknown as CodeGenerationCompleteData;
                            const newProjectId = data.project_id;

                            setProjectId(newProjectId);
                            setIsGenerating(false);
                            setProgress(100);
                            setStage("Complete!");

                            onProjectCreated?.(newProjectId);
                            onPreviewReady?.(data.preview_url);
                            onComplete?.(data);

                            // Close WebSocket after completion
                            setTimeout(() => disconnect(), 1000);
                            break;
                        }

                        case "error": {
                            const errorMsg = (message.payload.message as string) || "Generation failed";
                            console.error("[CodeGen] Error:", errorMsg);
                            onError?.(errorMsg);
                            setIsGenerating(false);
                            disconnect();
                            break;
                        }

                        case "response": {
                            // Conversation/discussion response (not code generation)
                            const response = message.payload.response as string;
                            onError?.(`Unexpected response: ${response}`);
                            setIsGenerating(false);
                            disconnect();
                            break;
                        }

                        case "pong":
                            // Heartbeat response, ignore
                            break;

                        // NEW: Project Created (Early ID)
                        case "project_created": {
                            const { project_id: pid } = message.payload as { project_id: string };
                            console.log("[CodeGen] Project Created:", pid);
                            setProjectId(pid);
                            onProjectCreated?.(pid);
                            break;
                        }

                        // NEW: Prompt Received (acknowledgment)
                        case "prompt_received": {
                            console.log("[CodeGen] Prompt received by backend");
                            break;
                        }

                        // NEW: SCP Generated
                        case "scp_generated": {
                            const { scp: scpData, summary, complexity, file_count, credits_required } = message.payload as {
                                scp?: any;
                                summary?: string;
                                complexity?: string;
                                file_count?: number;
                                credits_required?: number;
                            };

                            console.log("[CodeGen] SCP Generated:", summary);
                            console.log("  → Complexity:", complexity);
                            console.log("  → Files:", file_count);
                            console.log("  → Credits:", credits_required);

                            // Store SCP document for display in sidebar
                            if (scpData) {
                                setScp(scpData);
                            }

                            // Call existing callback if provided
                            if (onSCPProgress) {
                                onSCPProgress({
                                    stage: "scp_generated",
                                    progress: 30,
                                    message: summary
                                });
                            }

                            break;
                        }

                        // NEW: Agent Task Update
                        case "agent_task_update": {
                            const { tasks, current_task_id } = message.payload as {
                                tasks?: any[];
                                current_task_id?: string;
                            };

                            console.log("[CodeGen] Agent Tasks:", tasks?.length || 0, "tasks");
                            console.log("  → Current Task ID:", current_task_id);

                            // Call existing callback if provided
                            if (onAgentProgress && tasks && tasks.length > 0) {
                                const currentTask = tasks.find(t => t.id === current_task_id);
                                onAgentProgress({
                                    agent_type: "fullstack",
                                    status: currentTask?.status === "done" ? "completed" : "in_progress",
                                    task: currentTask?.title,
                                    message: currentTask?.description
                                });
                            }

                            break;
                        }

                        // NEW: Sandbox Status
                        case "sandbox_status": {
                            const { stage, message: msg, progress, logs: sandboxLogs, sandbox_id } = message.payload as {
                                stage?: string;
                                message?: string;
                                progress?: number;
                                logs?: string[];
                                sandbox_id?: string;
                            };

                            console.log(`[CodeGen] Sandbox [${stage}]:`, msg, progress !== undefined ? `${progress}%` : "");

                            // Update progress and stage
                            if (progress !== undefined) {
                                setProgress(progress);
                            }
                            if (msg) {
                                setStage(msg);
                            }

                            // Add human-readable stage logs
                            const stageEmojis: Record<string, string> = {
                                "deploying": "📦 Deploying files to sandbox...",
                                "installing": "📥 Installing dependencies...",
                                "starting": "🚀 Starting development server...",
                                "ready": "✅ Preview ready!",
                                "error": "❌ Deployment error"
                            };
                            if (stage && stageEmojis[stage]) {
                                setLogs(prev => [...prev, stageEmojis[stage]]);
                            }

                            // Add real E2B sandbox logs if available
                            if (sandboxLogs && sandboxLogs.length > 0) {
                                setLogs(prev => [...prev, ...sandboxLogs]);
                            }

                            // Show logs if error
                            if (stage === "error" && sandboxLogs && sandboxLogs.length > 0) {
                                console.error("[CodeGen] Sandbox Error Logs:", sandboxLogs);
                                onError?.(msg || "Sandbox deployment failed");
                            }

                            // Notify when ready
                            if (stage === "ready" && sandbox_id) {
                                console.log("[CodeGen] ✅ Sandbox ready:", sandbox_id);
                            }

                            // Note: sandboxLogs already added above at line 291-293

                            break;
                        }

                        case "sandbox_log": {
                            const { log, stream } = message.payload as { log: string, stream: string };
                            // Filter out noise, keep important lines
                            if (log && log.trim()) {
                                // Mark errors with emoji
                                const formattedLog = stream === "stderr" && (log.includes("error") || log.includes("Error"))
                                    ? `❌ ${log}`
                                    : log;
                                setLogs(prev => [...prev, formattedLog]);
                            }
                            break;
                        }

                        // NEW: SCP Planning Updates
                        case "scp_planning": {
                            const { step, details } = message.payload as { step: string, details?: string };
                            console.log(`[CodeGen] 🧠 SCP Planning: ${step}`, details || "");
                            setStage(details || step);

                            // Call existing callback
                            if (onSCPProgress) {
                                onSCPProgress({
                                    stage: step,
                                    progress: 15,  // Early planning stage
                                    message: details
                                });
                            }
                            break;
                        }

                        // NEW: Agent Planning Updates
                        case "agent_planning": {
                            const { agent, step, current_file, progress: agentProgress } = message.payload as {
                                agent: string;
                                step: string;
                                current_file?: string;
                                progress?: number;
                            };

                            console.log(`[CodeGen] 🤖 ${agent}: ${step}`, current_file ? `→ ${current_file}` : "");
                            setStage(step);

                            if (agentProgress !== undefined) {
                                setProgress(agentProgress);
                            }

                            // Update agent tasks for display
                            const taskId = `${agent}-${step.toLowerCase().replace(/\s+/g, '-')}`;
                            setAgentTasks(prev => {
                                const existing = prev.find(t => t.id === taskId);
                                if (existing) {
                                    return prev.map(t => t.id === taskId ? { ...t, status: "in-progress" as const } : t);
                                }
                                return [...prev, {
                                    id: taskId,
                                    title: step,
                                    status: "in-progress" as const,
                                    description: current_file
                                }];
                            });

                            // Call existing callback
                            if (onAgentProgress) {
                                onAgentProgress({
                                    agent_type: agent,
                                    status: "in_progress",
                                    task: step,
                                    progress: agentProgress,
                                    message: current_file
                                });
                            }
                            break;
                        }

                        // NEW: Conversation Turn
                        case "conversation_turn": {
                            const { role, content, metadata } = message.payload as {
                                role?: string;
                                content?: string;
                                metadata?: any;
                            };

                            console.log(`[CodeGen] 💬 ${role}:`, content?.substring(0, 100));

                            break;
                        }

                        // CODE TOKEN: Collect streaming file content
                        case "code_token": {
                            const { file_path, token, is_complete, language } = message.payload as {
                                file_path?: string;
                                token?: string;
                                is_complete?: boolean;
                                language?: string;
                            };

                            // Only process if we have a file path
                            if (file_path) {
                                const buffer = fileBufferRef.current;

                                // Initialize buffer for new file
                                if (!buffer.has(file_path)) {
                                    buffer.set(file_path, {
                                        content: "",
                                        language: language || detectLanguage(file_path)
                                    });
                                    // Log new file start
                                    setLogs(prev => [...prev, `📝 Creating: ${file_path}`]);
                                }

                                // Append token content
                                if (token) {
                                    const existing = buffer.get(file_path)!;
                                    buffer.set(file_path, {
                                        ...existing,
                                        content: existing.content + token
                                    });
                                }

                                // When file is complete, add to files state
                                if (is_complete) {
                                    const fileData = buffer.get(file_path);
                                    if (fileData) {
                                        setFiles(prev => {
                                            // Remove existing entry if present (update)
                                            const filtered = prev.filter(f => f.path !== file_path);
                                            return [...filtered, {
                                                path: file_path,
                                                content: fileData.content,
                                                language: fileData.language
                                            }];
                                        });
                                        setLogs(prev => [...prev, `✅ Complete: ${file_path}`]);
                                        console.log(`[CodeGen] ✓ File complete: ${file_path}`);

                                        // Call the callback if provided
                                        onFileUpdate?.({
                                            path: file_path,
                                            content: fileData.content,
                                            action: "created",
                                            language: fileData.language
                                        });
                                    }
                                }
                            }
                            break;
                        }

                        default:
                            console.warn("[CodeGen] Unknown message type:", message.type);
                    }
                } catch (err) {
                    console.error("[CodeGen] Failed to parse message:", err);
                }
            };

            wsRef.current.onerror = (error) => {
                console.error("[CodeGen] WebSocket error:", error);
                onError?.("WebSocket connection error");
                setIsGenerating(false);
            };

            wsRef.current.onclose = (event) => {
                console.log("[CodeGen] WebSocket closed:", event.code, event.reason);
                setIsGenerating(false);
            };

        } catch (err) {
            console.error("[CodeGen] Failed to connect:", err);
            onError?.("Failed to establish WebSocket connection");
            setIsGenerating(false);
        }
    }, [onSCPProgress, onAgentProgress, onFileUpdate, onProjectCreated, onPreviewReady, onComplete, onError, disconnect]);

    return {
        startGeneration,
        disconnect,
        isGenerating,
        progress,
        stage,
        projectId,
        logs,
        files,  // NEW: Expose collected files for display
        agentTasks, // NEW: Export agent tasks for agent plan display
        scp     // NEW: Expose SCP document for sidebar display
    };
}

// Helper to detect language from file extension
// Force recompile
