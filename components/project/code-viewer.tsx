"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface CodeViewerProps {
    code: string;
    language?: string;
    filename?: string;
    className?: string;
}

/**
 * Code Viewer component with syntax highlighting
 * Uses a simple approach for now, can be enhanced with Shiki later
 */
export function CodeViewer({
    code,
    language = "typescript",
    filename,
    className,
}: CodeViewerProps) {
    const [highlightedCode, setHighlightedCode] = useState<string>(code);
    const codeRef = useRef<HTMLPreElement>(null);

    // Simple line number generation
    const lines = code.split("\n");
    const lineNumbers = lines.map((_, i) => i + 1);

    return (
        <div className={cn("relative h-full bg-gray-950 rounded-lg overflow-hidden", className)}>
            {/* Filename header */}
            {filename && (
                <div className="flex items-center gap-2 px-4 py-2 bg-gray-900 border-b border-white/10 text-sm text-white/60">
                    <span>{filename}</span>
                    <span className="text-white/30">•</span>
                    <span className="text-white/40">{language}</span>
                </div>
            )}

            {/* Code area */}
            <div className="flex overflow-auto h-[calc(100%-40px)]">
                {/* Line numbers */}
                <div className="flex-shrink-0 py-4 bg-gray-900/50 text-right text-white/30 text-sm font-mono select-none">
                    {lineNumbers.map((num) => (
                        <div key={num} className="px-4 leading-6">
                            {num}
                        </div>
                    ))}
                </div>

                {/* Code content */}
                <pre
                    ref={codeRef}
                    className="flex-1 py-4 px-4 overflow-x-auto text-sm font-mono leading-6"
                >
                    <code className="text-white/90 whitespace-pre">
                        {code}
                    </code>
                </pre>
            </div>
        </div>
    );
}

interface LivePreviewProps {
    url: string | null;
    className?: string;
}

/**
 * Live Preview component for displaying the running application
 */
export function LivePreview({ url, className }: LivePreviewProps) {
    return (
        <div className={cn("relative h-full bg-white rounded-lg overflow-hidden", className)}>
            {url ? (
                <iframe
                    src={url}
                    className="w-full h-full border-0"
                    title="Live Preview"
                    sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                />
            ) : (
                <div className="flex items-center justify-center h-full bg-gray-900 text-white/40">
                    <div className="text-center">
                        <div className="text-4xl mb-4">🚀</div>
                        <p className="text-sm">Preview will appear here</p>
                        <p className="text-xs text-white/30 mt-1">
                            Start generating to see your app
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
