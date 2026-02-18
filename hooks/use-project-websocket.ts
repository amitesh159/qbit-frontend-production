"use client";

import { useRef, useCallback, useEffect } from "react";
import { getAuthToken } from "@/lib/api";

const WS_BASE_URL = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8000";

/**
 * WebSocket message types from backend
 */
export interface WSMessage {
    type:
    | "connection_established"
    | "scp_progress"
    | "scp_complete"
    | "agent_progress"
    | "agent_complete"
    | "file_update"
    | "preview_ready"
    | "code_generation_complete"
    | "sandbox_log"
    | "sandbox_status"
    | "error"
    | "heartbeat";
    payload: Record<string, unknown>;
    timestamp?: string;
}

/**
 * SCP progress data
 */
export interface SCPProgressData {
    stage: string;
    progress: number;
    message?: string;
}

/**
 * Agent progress data
 */
export interface AgentProgressData {
    agent_type: string;
    status: "started" | "in_progress" | "completed" | "error";
    task?: string;
    progress?: number;
    message?: string;
}

/**
 * File update data
 */
export interface FileUpdateData {
    path: string;
    content: string;
    language?: string;
    action: "create" | "update" | "delete";
}

/**
 * Preview ready data
 */
export interface PreviewReadyData {
    url: string;
    sandbox_type: "e2b" | "sandpack";
}

interface UseProjectWebSocketOptions {
    projectId: string;
    onMessage?: (message: WSMessage) => void;
    onSCPProgress?: (data: SCPProgressData) => void;
    onAgentProgress?: (data: AgentProgressData) => void;
    onFileUpdate?: (data: FileUpdateData) => void;
    onPreviewReady?: (data: PreviewReadyData) => void;
    onSandboxLog?: (log: string, stream: "stdout" | "stderr") => void;
    onError?: (error: string) => void;
    onConnectionChange?: (connected: boolean) => void;
}

/**
 * Custom hook for WebSocket connection to project updates
 */
export function useProjectWebSocket({
    projectId,
    onMessage,
    onSCPProgress,
    onAgentProgress,
    onFileUpdate,
    onPreviewReady,
    onSandboxLog,
    onError,
    onConnectionChange,
}: UseProjectWebSocketOptions) {
    const wsRef = useRef<WebSocket | null>(null);
    const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const reconnectAttemptsRef = useRef(0);
    const maxReconnectAttempts = 5;

    const connect = useCallback(() => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
            return;
        }

        const token = getAuthToken();
        if (!token) {
            onError?.("Not authenticated");
            return;
        }

        const wsUrl = `${WS_BASE_URL}/ws/generate?token=${token}`;

        try {
            wsRef.current = new WebSocket(wsUrl);

            wsRef.current.onopen = () => {
                console.log("[WS] Connected to project:", projectId);
                reconnectAttemptsRef.current = 0;
                onConnectionChange?.(true);

                // Send initial ping to keep connection alive
                // Backend expects messages, so we send a ping to prevent timeout
                wsRef.current?.send(JSON.stringify({
                    type: "ping",
                    payload: { projectId }
                }));
            };

            wsRef.current.onmessage = (event) => {
                try {
                    const message: WSMessage = JSON.parse(event.data);

                    // Call general message handler
                    onMessage?.(message);

                    // Route to specific handlers based on message type
                    switch (message.type) {
                        case "scp_progress":
                            onSCPProgress?.(message.payload as unknown as SCPProgressData);
                            break;
                        case "agent_progress":
                            onAgentProgress?.(message.payload as unknown as AgentProgressData);
                            break;
                        case "file_update":
                            onFileUpdate?.(message.payload as unknown as FileUpdateData);
                            break;
                        case "code_generation_complete":
                            // Backend sends completion with preview_url field
                            const completion = message.payload as any;
                            if (completion.preview_url) {
                                onPreviewReady?.({
                                    url: completion.preview_url,
                                    sandbox_type: "e2b"
                                });
                            }
                            break;
                        case "preview_ready":
                            onPreviewReady?.(message.payload as unknown as PreviewReadyData);
                            break;
                        case "sandbox_log":
                            // Real-time E2B deployment logs
                            const logData = message.payload as any;
                            onSandboxLog?.(logData.log, logData.stream || "stdout");
                            break;
                        case "error":
                            onError?.(message.payload.message as string);
                            break;
                        case "heartbeat":
                            // Respond to heartbeat to keep connection alive
                            wsRef.current?.send(JSON.stringify({ type: "pong" }));
                            break;
                    }
                } catch (err) {
                    console.error("[WS] Failed to parse message:", err);
                }
            };

            wsRef.current.onclose = (event) => {
                console.log("[WS] Connection closed:", event.code, event.reason);
                onConnectionChange?.(false);

                // Attempt to reconnect if not a clean close
                if (!event.wasClean && reconnectAttemptsRef.current < maxReconnectAttempts) {
                    const delay = Math.min(1000 * Math.pow(2, reconnectAttemptsRef.current), 30000);
                    reconnectTimeoutRef.current = setTimeout(() => {
                        reconnectAttemptsRef.current++;
                        console.log(`[WS] Reconnecting (attempt ${reconnectAttemptsRef.current})...`);
                        connect();
                    }, delay);
                }
            };

            wsRef.current.onerror = (error) => {
                console.error("[WS] Error:", error);
                onError?.("WebSocket connection error");
            };
        } catch (err) {
            console.error("[WS] Failed to connect:", err);
            onError?.("Failed to establish WebSocket connection");
        }
    }, [projectId, onMessage, onSCPProgress, onAgentProgress, onFileUpdate, onPreviewReady, onSandboxLog, onError, onConnectionChange]);

    const disconnect = useCallback(() => {
        if (reconnectTimeoutRef.current) {
            clearTimeout(reconnectTimeoutRef.current);
            reconnectTimeoutRef.current = null;
        }

        if (wsRef.current) {
            wsRef.current.close(1000, "Client disconnect");
            wsRef.current = null;
        }
    }, []);

    const sendPrompt = useCallback((prompt: string) => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify({
                type: "modify_code",
                payload: {
                    project_id: projectId,
                    prompt: prompt,
                    discussion_mode: false
                }
            }));
        } else {
            onError?.("WebSocket not connected");
        }
    }, [projectId, onError]);

    // Connect on mount, disconnect on unmount
    useEffect(() => {
        connect();
        return () => disconnect();
    }, [connect, disconnect]);

    return {
        connect,
        disconnect,
        sendPrompt,
        isConnected: wsRef.current?.readyState === WebSocket.OPEN,
    };
}
