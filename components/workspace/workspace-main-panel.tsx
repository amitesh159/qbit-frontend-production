"use client";

import { memo, useState, useCallback, useEffect, useRef } from "react";
import { Monitor, Code2, FileCode, FolderTree, Terminal as TerminalIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Terminal, AnimatedSpan, TypingAnimation } from "@/components/ui/terminal";
import { PreviewSkeleton } from "@/components/ui/preview-skeleton";
import { FileTree } from "./file-tree";

interface WorkspaceMainPanelProps {
    projectId: string | null;
    previewUrl: string | null;
    files?: Array<{
        path: string;
        content: string;
        language: string;
    }>;
    isLoading?: boolean;
    logs?: string[];
    stage?: string;
    progress?: number;
}

type TabType = "preview" | "code" | "terminal";

/**
 * Workspace Main Panel - 70% width
 * 
 * Contains:
 * - Tab switcher (Preview / Code)
 * - Preview iframe (when preview URL available)
 * - File tree + code viewer (future)
 * 
 * Performance:
 * - Memoized to prevent re-renders
 * - Lazy iframe loading
 * - Virtual scrolling for file tree
 */
export const WorkspaceMainPanel = memo(function WorkspaceMainPanel({
    projectId,
    previewUrl,
    files = [],
    isLoading = false,
    logs = [],
    stage,
    progress
}: WorkspaceMainPanelProps) {
    const [activeTab, setActiveTab] = useState<TabType>("terminal"); // Start on terminal during generation
    const [selectedFile, setSelectedFile] = useState<string | null>(null);
    const [hasUserInteracted, setHasUserInteracted] = useState(false);

    // Auto-switch to preview tab ONLY when URL becomes available and user hasn't manually switched
    useEffect(() => {
        if (previewUrl && !isLoading && !hasUserInteracted) {
            setActiveTab("preview");
        }
    }, [previewUrl, isLoading, hasUserInteracted]);

    const handleTabChange = useCallback((tab: TabType) => {
        setHasUserInteracted(true); // User manually switched, don't auto-switch anymore
        setActiveTab(tab);
    }, []);

    return (
        <div className="flex flex-col h-full bg-black">
            {/* Tab Header */}
            <div className="flex-shrink-0 border-b border-white/10 bg-gray-950/50">
                <div className="flex items-center gap-1 p-2">
                    {/* Preview Tab */}
                    <button
                        onClick={() => handleTabChange("preview")}
                        className={cn(
                            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                            activeTab === "preview"
                                ? "bg-white/10 text-white"
                                : "text-white/60 hover:text-white hover:bg-white/5"
                        )}
                    >
                        <Monitor className="w-4 h-4" />
                        Preview
                    </button>

                    {/* Code Tab */}
                    <button
                        onClick={() => handleTabChange("code")}
                        className={cn(
                            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                            activeTab === "code"
                                ? "bg-white/10 text-white"
                                : "text-white/60 hover:text-white hover:bg-white/5"
                        )}
                    >
                        <Code2 className="w-4 h-4" />
                        Code
                    </button>

                    {/* Terminal Tab */}
                    <button
                        onClick={() => handleTabChange("terminal")}
                        className={cn(
                            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                            activeTab === "terminal"
                                ? "bg-white/10 text-white"
                                : "text-white/60 hover:text-white hover:bg-white/5"
                        )}
                    >
                        <TerminalIcon className="w-4 h-4" />
                        Terminal
                    </button>

                    {/* Spacer */}
                    <div className="flex-1" />

                    {/* Status indicator */}
                    {isLoading && (
                        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 text-white/80 text-xs">
                            <div className="w-2 h-2 rounded-full bg-white/80 animate-pulse" />
                            Generating...
                        </div>
                    )}
                </div>
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-hidden">
                {activeTab === "preview" ? (
                    <PreviewPanel
                        previewUrl={previewUrl}
                        isLoading={isLoading}
                        stage={stage}
                        progress={progress}
                    />
                ) : activeTab === "code" ? (
                    <CodePanel
                        files={files}
                        selectedFile={selectedFile}
                        onFileSelect={setSelectedFile}
                        projectId={projectId}
                    />
                ) : (
                    <TerminalTab logs={logs} isLoading={isLoading} />
                )}
            </div>
        </div>
    );
});

/**
 * Preview Panel - Shows iframe with app preview
 */
const PreviewPanel = memo(function PreviewPanel({
    previewUrl,
    isLoading,
    stage,
    progress
}: {
    previewUrl: string | null;
    isLoading: boolean;
    stage?: string;
    progress?: number;
}) {
    const [deviceSize, setDeviceSize] = useState<"desktop" | "tablet" | "mobile">("desktop");
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [iframeKey, setIframeKey] = useState(0);

    // Device size configurations
    const deviceSizes = {
        desktop: { width: "100%", height: "100%", label: "Desktop" },
        tablet: { width: "768px", height: "1024px", label: "Tablet" },
        mobile: { width: "375px", height: "667px", label: "Mobile" }
    };

    const handleRefresh = () => {
        setIsRefreshing(true);
        setIframeKey(prev => prev + 1);
        setTimeout(() => setIsRefreshing(false), 500);
    };

    const handleOpenInNewTab = () => {
        if (previewUrl) {
            window.open(previewUrl, '_blank');
        }
    };

    if (!previewUrl || isLoading) {
        return (
            <PreviewSkeleton
                stage={stage || "Preparing preview..."}
                progress={progress || 0}
            />
        );
    }

    const currentSize = deviceSizes[deviceSize];

    return (
        <div className="relative h-full bg-gray-900 flex flex-col">
            {/* Preview Controls */}
            <div className="flex-shrink-0 flex items-center justify-between px-4 py-2 bg-gray-950 border-b border-white/10">
                {/* Device Size Toggles */}
                <div className="flex items-center gap-1">
                    <button
                        onClick={() => setDeviceSize("desktop")}
                        className={cn(
                            "p-2 rounded-md transition-colors",
                            deviceSize === "desktop"
                                ? "bg-white/10 text-white"
                                : "text-white/60 hover:text-white hover:bg-white/5"
                        )}
                        title="Desktop"
                    >
                        <Monitor className="w-4 h-4" />
                    </button>
                    <button
                        onClick={() => setDeviceSize("tablet")}
                        className={cn(
                            "p-2 rounded-md transition-colors",
                            deviceSize === "tablet"
                                ? "bg-white/10 text-white"
                                : "text-white/60 hover:text-white hover:bg-white/5"
                        )}
                        title="Tablet"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <rect x="6" y="4" width="12" height="16" rx="2" strokeWidth="2" />
                            <circle cx="12" cy="17" r="0.5" fill="currentColor" />
                        </svg>
                    </button>
                    <button
                        onClick={() => setDeviceSize("mobile")}
                        className={cn(
                            "p-2 rounded-md transition-colors",
                            deviceSize === "mobile"
                                ? "bg-white/10 text-white"
                                : "text-white/60 hover:text-white hover:bg-white/5"
                        )}
                        title="Mobile"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <rect x="7" y="3" width="10" height="18" rx="2" strokeWidth="2" />
                            <line x1="12" y1="18" x2="12" y2="18" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                    </button>
                    <span className="ml-2 text-xs text-white/60">{currentSize.label}</span>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-1">
                    <button
                        onClick={handleRefresh}
                        disabled={isRefreshing}
                        className="p-2 rounded-md text-white/60 hover:text-white hover:bg-white/5 transition-colors disabled:opacity-50"
                        title="Refresh"
                    >
                        <svg className={cn("w-4 h-4", isRefreshing && "animate-spin")} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                    </button>
                    <button
                        onClick={handleOpenInNewTab}
                        className="p-2 rounded-md text-white/60 hover:text-white hover:bg-white/5 transition-colors"
                        title="Open in new tab"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Preview Container */}
            <div className="flex-1 flex items-center justify-center p-4 overflow-auto">
                <div
                    className="bg-white rounded-lg shadow-2xl overflow-hidden transition-all duration-300"
                    style={{
                        width: currentSize.width,
                        height: currentSize.height,
                        maxWidth: "100%",
                        maxHeight: "100%"
                    }}
                >
                    {/* Preview iframe */}
                    <iframe
                        key={iframeKey}
                        src={previewUrl}
                        className="w-full h-full border-0"
                        sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
                        title="App Preview"
                        loading="lazy"
                    />
                </div>
            </div>

            {/* Refresh overlay */}
            {isRefreshing && (
                <div className="absolute inset-0 bg-black/20 flex items-center justify-center backdrop-blur-sm pointer-events-none">
                    <div className="bg-white/10 rounded-lg px-4 py-2 text-white text-sm">
                        Refreshing...
                    </div>
                </div>
            )}
        </div>
    );
});


/**
 * Code Panel - Shows file tree and code viewer
 */
const CodePanel = memo(function CodePanel({
    files,
    selectedFile,
    onFileSelect,
    projectId
}: {
    files: Array<{ path: string; content: string; language: string }>;
    selectedFile: string | null;
    onFileSelect: (path: string) => void;
    projectId: string | null;
}) {
    if (!projectId) {
        return (
            <div className="h-full flex items-center justify-center bg-gradient-to-br from-gray-950 to-black">
                <div className="text-center max-w-md">
                    <div className="w-20 h-20 rounded-2xl bg-white/5 mx-auto mb-4 flex items-center justify-center">
                        <FileCode className="w-10 h-10 text-white/40" />
                    </div>
                    <h3 className="text-lg font-medium text-white mb-2">
                        No project loaded
                    </h3>
                    <p className="text-sm text-white/60">
                        Select a project to view its code.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-full">
            {/* File tree sidebar */}
            <div className="w-64 border-r border-white/10 bg-gray-950/50 overflow-hidden flex flex-col">
                <div className="flex-shrink-0 flex items-center gap-2 px-3 py-2 border-b border-white/10">
                    <FolderTree className="w-4 h-4 text-white/60" />
                    <span className="text-sm font-medium text-white/80">Files</span>
                </div>
                <FileTree
                    files={files}
                    selectedFile={selectedFile}
                    onFileSelect={onFileSelect}
                    className="flex-1"
                />
            </div>

            {/* Code viewer */}
            <div className="flex-1 overflow-auto bg-gray-950">
                {selectedFile ? (
                    <div className="p-4">
                        <div className="mb-3 text-xs text-white/60">
                            {selectedFile}
                        </div>
                        <pre className="text-sm text-white/90 font-mono">
                            <code>
                                {files.find((f) => f.path === selectedFile)?.content ||
                                    "// File content will appear here"}
                            </code>
                        </pre>
                    </div>
                ) : (
                    <div className="h-full flex items-center justify-center">
                        <p className="text-sm text-white/40">
                            Select a file to view its contents
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
});

/**
 * Terminal Tab - Shows sandbox deployment logs with auto-scroll
 */
const TerminalTab = memo(function TerminalTab({
    logs,
    isLoading
}: {
    logs: string[];
    isLoading: boolean;
}) {
    const terminalRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom when new logs arrive
    useEffect(() => {
        if (terminalRef.current) {
            terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
        }
    }, [logs]);

    return (
        <div
            ref={terminalRef}
            className="h-full bg-black p-4 overflow-y-auto"
        >
            <Terminal className="h-auto min-h-full w-full bg-gray-950 border-white/10">
                {logs.length === 0 && !isLoading ? (
                    <TypingAnimation duration={30} className="text-white/60">
                        Waiting for sandbox...
                    </TypingAnimation>
                ) : (
                    <>
                        {logs.map((log, i) => {
                            // Detect log type for color coding
                            const isError = log.includes("❌") || log.includes("Error") || log.includes("error") || log.toLowerCase().includes("failed");
                            const isSuccess = log.includes("✅") || log.includes("✓") || log.includes("Complete");
                            const isInfo = log.includes("📦") || log.includes("📥") || log.includes("🚀") || log.includes("📝");

                            let colorClass = "text-gray-300"; // Default
                            if (isError) colorClass = "text-red-400";
                            else if (isSuccess) colorClass = "text-green-400";
                            else if (isInfo) colorClass = "text-blue-400";

                            return (
                                <AnimatedSpan
                                    key={i}
                                    delay={Math.min(i * 20, 500)} // Cap delay for long logs
                                    className={cn("font-mono text-xs block", colorClass)}
                                >
                                    {log}
                                </AnimatedSpan>
                            );
                        })}
                        {isLoading && (
                            <TypingAnimation duration={50} className="text-yellow-400 block mt-2">
                                Processing...
                            </TypingAnimation>
                        )}
                    </>
                )}
            </Terminal>
        </div>
    );
});
