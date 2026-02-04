"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    ChevronRight,
    ChevronDown,
    File,
    Folder,
    FolderOpen,
    FileText,
    FileCode,
    FileJson,
    FileImage,
} from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * File node interface for file tree
 */
export interface FileNode {
    name: string;
    path: string;
    type: "file" | "directory";
    language?: string;
    content?: string;
    children?: FileNode[];
}

interface FileTreeProps {
    files: FileNode | null;
    selectedPath: string | null;
    onSelectFile: (file: FileNode) => void;
    className?: string;
}

/**
 * Get icon for file based on extension
 */
function getFileIcon(fileName: string) {
    const ext = fileName.split(".").pop()?.toLowerCase();

    switch (ext) {
        case "ts":
        case "tsx":
        case "js":
        case "jsx":
            return <FileCode className="w-4 h-4 text-white/70" />;
        case "json":
            return <FileJson className="w-4 h-4 text-yellow-400" />;
        case "md":
        case "txt":
            return <FileText className="w-4 h-4 text-gray-400" />;
        case "png":
        case "jpg":
        case "jpeg":
        case "gif":
        case "svg":
        case "webp":
            return <FileImage className="w-4 h-4 text-green-400" />;
        case "css":
        case "scss":
        case "sass":
            return <FileCode className="w-4 h-4 text-pink-400" />;
        case "html":
            return <FileCode className="w-4 h-4 text-orange-400" />;
        case "py":
            return <FileCode className="w-4 h-4 text-yellow-300" />;
        default:
            return <File className="w-4 h-4 text-gray-400" />;
    }
}

/**
 * File Tree component for displaying project structure
 */
export function FileTree({ files, selectedPath, onSelectFile, className }: FileTreeProps) {
    if (!files) {
        return (
            <div className={cn("p-4 text-sm text-white/40", className)}>
                No files to display
            </div>
        );
    }

    return (
        <div className={cn("overflow-auto", className)}>
            <div className="p-2">
                <FileTreeNode
                    node={files}
                    depth={0}
                    selectedPath={selectedPath}
                    onSelectFile={onSelectFile}
                />
            </div>
        </div>
    );
}

interface FileTreeNodeProps {
    node: FileNode;
    depth: number;
    selectedPath: string | null;
    onSelectFile: (file: FileNode) => void;
}

function FileTreeNode({ node, depth, selectedPath, onSelectFile }: FileTreeNodeProps) {
    const [isExpanded, setIsExpanded] = useState(depth < 2);
    const isSelected = selectedPath === node.path;

    const handleClick = useCallback(() => {
        if (node.type === "directory") {
            setIsExpanded(!isExpanded);
        } else {
            onSelectFile(node);
        }
    }, [node, isExpanded, onSelectFile]);

    return (
        <div>
            <button
                onClick={handleClick}
                className={cn(
                    "w-full flex items-center gap-1.5 py-1 px-2 rounded-md text-sm text-left transition-colors",
                    isSelected
                        ? "bg-white/10 text-white"
                        : "text-white/70 hover:bg-white/5 hover:text-white"
                )}
                style={{ paddingLeft: depth * 12 + 8 }}
            >
                {/* Expand/collapse icon for directories */}
                {node.type === "directory" ? (
                    <>
                        {isExpanded ? (
                            <ChevronDown className="w-3 h-3 text-white/40" />
                        ) : (
                            <ChevronRight className="w-3 h-3 text-white/40" />
                        )}
                        {isExpanded ? (
                            <FolderOpen className="w-4 h-4 text-amber-400/80" />
                        ) : (
                            <Folder className="w-4 h-4 text-amber-400/60" />
                        )}
                    </>
                ) : (
                    <>
                        <span className="w-3" /> {/* Spacer */}
                        {getFileIcon(node.name)}
                    </>
                )}
                <span className="truncate">{node.name}</span>
            </button>

            {/* Children */}
            <AnimatePresence>
                {node.type === "directory" && isExpanded && node.children && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.15 }}
                    >
                        {node.children.map((child) => (
                            <FileTreeNode
                                key={child.path}
                                node={child}
                                depth={depth + 1}
                                selectedPath={selectedPath}
                                onSelectFile={onSelectFile}
                            />
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
