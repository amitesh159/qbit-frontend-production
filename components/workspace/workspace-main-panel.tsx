"use client";

import { memo, useState, useCallback, useEffect } from "react";
import { Monitor, Code2, FileCode, FolderTree, Terminal as TerminalIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Terminal, AnimatedSpan, TypingAnimation } from "@/components/ui/terminal";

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
    logs = []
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
                    <PreviewPanel previewUrl={previewUrl} isLoading={isLoading} />
                ) : activeTab === "code" ? (
                    <CodePanel
                        files={files}
                        selectedFile={selectedFile}
                        onFileSelect={setSelectedFile}
                        projectId={projectId}
                    />
                ) : (
                    <div className="h-full bg-black p-4 overflow-hidden">
                        <Terminal className="h-full max-h-full w-full max-w-full bg-gray-950 border-white/10">
                            <TypingAnimation duration={30}>Initializing Sandbox Environment...</TypingAnimation>
                            {logs.map((log, i) => (
                                <AnimatedSpan key={i} delay={i * 50} className={cn("font-mono text-xs", log.includes("Error") || log.includes("error") ? "text-red-400" : "text-green-400")}>
                                    {log}
                                </AnimatedSpan>
                            ))}
                            {isLoading && (
                                <TypingAnimation duration={50} className="text-blue-400">...</TypingAnimation>
                            )}
                        </Terminal>
                    </div>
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
    isLoading
}: {
    previewUrl: string | null;
    isLoading: boolean;
}) {
    if (!previewUrl) {
        return (
            <div className="h-full flex items-center justify-center bg-gradient-to-br from-gray-950 to-black">
                <div className="text-center max-w-md">
                    <div className="w-20 h-20 rounded-2xl bg-white/5 mx-auto mb-4 flex items-center justify-center">
                        <Monitor className="w-10 h-10 text-white/40" />
                    </div>
                    <h3 className="text-lg font-medium text-white mb-2">
                        {isLoading ? "Preparing preview..." : "Preview not available"}
                    </h3>
                    <p className="text-sm text-white/60">
                        {isLoading
                            ? "Your app is being generated. Preview will appear shortly."
                            : "Preview will appear once your app is deployed."}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="relative h-full bg-white">
            {/* Preview iframe */}
            <iframe
                src={previewUrl}
                className="w-full h-full border-0"
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
                title="App Preview"
                loading="lazy"
            />

            {/* Refresh overlay (future enhancement) */}
            {/* {isRefreshing && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center backdrop-blur-sm">
                    <Loader2 className="w-8 h-8 text-white animate-spin" />
                </div>
            )} */}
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
            {/* File tree sidebar (30%) */}
            <div className="w-64 border-r border-white/10 bg-gray-950/50 overflow-auto">
                <div className="p-3">
                    <div className="flex items-center gap-2 mb-3">
                        <FolderTree className="w-4 h-4 text-white/60" />
                        <span className="text-sm font-medium text-white/80">Files</span>
                    </div>

                    {files.length === 0 ? (
                        <p className="text-xs text-white/40 py-4">
                            No files available yet
                        </p>
                    ) : (
                        <div className="space-y-1">
                            {files.map((file) => (
                                <button
                                    key={file.path}
                                    onClick={() => onFileSelect(file.path)}
                                    className={cn(
                                        "w-full text-left px-2 py-1.5 rounded text-sm transition-colors",
                                        selectedFile === file.path
                                            ? "bg-white/10 text-white"
                                            : "text-white/60 hover:text-white hover:bg-white/5"
                                    )}
                                >
                                    <FileCode className="w-3 h-3 inline mr-2" />
                                    {file.path.split("/").pop()}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Code viewer (70%) */}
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
