"use client";

import React, { useState, useMemo, memo } from "react";
import {
    Folder,
    FolderOpen,
    FileCode,
    FileJson,
    FileText,
    ChevronRight,
    ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface FileNode {
    path: string;
    content: string;
    language: string;
}

interface TreeNode {
    name: string;
    path: string;
    type: "file" | "folder";
    children?: TreeNode[];
    content?: string;
    language?: string;
}

interface FileTreeProps {
    files: FileNode[];
    selectedFile: string | null;
    onFileSelect: (path: string) => void;
    className?: string;
}

/**
 * Build hierarchical tree structure from flat file list
 */
function buildFileTree(files: FileNode[]): TreeNode[] {
    const root: TreeNode[] = [];

    files.forEach((file) => {
        const parts = file.path.split("/");
        let currentLevel = root;

        parts.forEach((part, index) => {
            const isFile = index === parts.length - 1;
            const existingNode = currentLevel.find((node) => node.name === part);

            if (existingNode) {
                if (!isFile && existingNode.children) {
                    currentLevel = existingNode.children;
                }
            } else {
                const newNode: TreeNode = {
                    name: part,
                    path: parts.slice(0, index + 1).join("/"),
                    type: isFile ? "file" : "folder",
                    ...(isFile && {
                        content: file.content,
                        language: file.language,
                    }),
                    ...(!isFile && { children: [] }),
                };

                currentLevel.push(newNode);

                if (!isFile && newNode.children) {
                    currentLevel = newNode.children;
                }
            }
        });
    });

    return root;
}

/**
 * Get file icon based on file extension
 */
function getFileIcon(fileName: string) {
    const ext = fileName.split(".").pop()?.toLowerCase();

    switch (ext) {
        case "json":
            return FileJson;
        case "ts":
        case "tsx":
        case "js":
        case "jsx":
        case "py":
        case "java":
        case "cpp":
        case "c":
        case "go":
        case "rs":
            return FileCode;
        default:
            return FileText;
    }
}

/**
 * File Tree Node Component
 */
const TreeNodeComponent = memo(function TreeNodeComponent({
    node,
    selectedFile,
    onFileSelect,
    depth = 0,
}: {
    node: TreeNode;
    selectedFile: string | null;
    onFileSelect: (path: string) => void;
    depth?: number;
}) {
    const [isExpanded, setIsExpanded] = useState(true);

    const handleClick = () => {
        if (node.type === "folder") {
            setIsExpanded(!isExpanded);
        } else {
            onFileSelect(node.path);
        }
    };

    const isSelected = selectedFile === node.path;
    const FileIcon = node.type === "file" ? getFileIcon(node.name) : null;

    return (
        <div>
            {/* Node row */}
            <button
                onClick={handleClick}
                className={cn(
                    "w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm transition-colors",
                    isSelected
                        ? "bg-white/10 text-white"
                        : "text-white/70 hover:text-white hover:bg-white/5"
                )}
                style={{ paddingLeft: `${depth * 12 + 8}px` }}
            >
                {/* Folder chevron */}
                {node.type === "folder" && (
                    <span className="flex-shrink-0">
                        {isExpanded ? (
                            <ChevronDown className="w-3.5 h-3.5" />
                        ) : (
                            <ChevronRight className="w-3.5 h-3.5" />
                        )}
                    </span>
                )}

                {/* Icon */}
                <span className="flex-shrink-0">
                    {node.type === "folder" ? (
                        isExpanded ? (
                            <FolderOpen className="w-4 h-4 text-blue-400" />
                        ) : (
                            <Folder className="w-4 h-4 text-blue-400" />
                        )
                    ) : FileIcon ? (
                        <FileIcon className="w-4 h-4 text-white/60" />
                    ) : null}
                </span>

                {/* Name */}
                <span className="truncate flex-1 text-left">{node.name}</span>
            </button>

            {/* Children (if folder and expanded) */}
            {node.type === "folder" && isExpanded && node.children && (
                <div className="animate-in slide-in-from-top-1 duration-200">
                    {node.children.map((child) => (
                        <TreeNodeComponent
                            key={child.path}
                            node={child}
                            selectedFile={selectedFile}
                            onFileSelect={onFileSelect}
                            depth={depth + 1}
                        />
                    ))}
                </div>
            )}
        </div>
    );
});

/**
 * File Tree Component
 */
export const FileTree = memo(function FileTree({
    files,
    selectedFile,
    onFileSelect,
    className,
}: FileTreeProps) {
    // Build tree structure from flat file list
    const tree = useMemo(() => buildFileTree(files), [files]);

    if (files.length === 0) {
        return (
            <div className={cn("p-4 text-center", className)}>
                <p className="text-xs text-white/40">No files available yet</p>
            </div>
        );
    }

    return (
        <div className={cn("overflow-auto", className)}>
            <div className="p-2 space-y-0.5">
                {tree.map((node) => (
                    <TreeNodeComponent
                        key={node.path}
                        node={node}
                        selectedFile={selectedFile}
                        onFileSelect={onFileSelect}
                    />
                ))}
            </div>
        </div>
    );
});
