/**
 * File Tree Builder Utility
 * Converts flat file dict to hierarchical tree structure for display
 */

import type { FileNode } from "@/stores/project-store";

/**
 * Detect programming language from file extension
 */
function detectLanguage(path: string): string | undefined {
    const ext = path.split(".").pop()?.toLowerCase();

    const languageMap: Record<string, string> = {
        "ts": "typescript",
        "tsx": "tsx",
        "js": "javascript",
        "jsx": "jsx",
        "py": "python",
        "css": "css",
        "scss": "scss",
        "html": "html",
        "json": "json",
        "md": "markdown",
        "yaml": "yaml",
        "yml": "yaml",
        "sql": "sql",
        "sh": "bash",
        "bash": "bash",
        "dockerfile": "dockerfile",
        "env": "dotenv",
        "gitignore": "gitignore",
    };

    return ext ? languageMap[ext] : undefined;
}

/**
 * Insert a file path into the tree structure
 */
function insertPath(
    node: FileNode,
    pathParts: string[],
    content: string,
    fullPath: string
): void {
    if (pathParts.length === 0) return;

    const [current, ...rest] = pathParts;

    if (!node.children) {
        node.children = [];
    }

    // Look for existing child
    let child = node.children.find(c => c.name === current);

    if (!child) {
        // Create new child
        const isFile = rest.length === 0;
        const childPath = node.path === "/"
            ? `/${current}`
            : `${node.path}/${current}`;

        child = {
            name: current,
            path: childPath,
            type: isFile ? "file" : "directory",
            language: isFile ? detectLanguage(current) : undefined,
            content: isFile ? content : undefined,
            children: isFile ? undefined : [],
        };

        node.children.push(child);
    }

    // Continue building tree
    if (rest.length > 0) {
        insertPath(child, rest, content, fullPath);
    }
}

/**
 * Sort children: directories first, then files, both alphabetically
 */
function sortChildren(node: FileNode): void {
    if (!node.children) return;

    node.children.sort((a, b) => {
        // Directories first
        if (a.type !== b.type) {
            return a.type === "directory" ? -1 : 1;
        }
        // Alphabetical within type
        return a.name.localeCompare(b.name);
    });

    // Recursively sort children
    for (const child of node.children) {
        sortChildren(child);
    }
}

/**
 * Build a FileNode tree from a flat files dictionary
 * 
 * @param files - Dict of {file_path: file_content}
 * @param projectName - Optional project name for root node
 * @returns FileNode tree structure
 * 
 * @example
 * const files = {
 *   "src/App.tsx": "...",
 *   "src/index.tsx": "...",
 *   "package.json": "..."
 * };
 * const tree = buildFileTree(files, "my-project");
 */
export function buildFileTree(
    files: Record<string, string>,
    projectName: string = "project"
): FileNode {
    const root: FileNode = {
        name: projectName,
        path: "/",
        type: "directory",
        children: [],
    };

    for (const [path, content] of Object.entries(files)) {
        // Normalize path: remove leading slash and split
        const normalizedPath = path.startsWith("/") ? path.slice(1) : path;
        const parts = normalizedPath.split("/").filter(Boolean);

        if (parts.length > 0) {
            insertPath(root, parts, content, path);
        }
    }

    // Sort tree for consistent display
    sortChildren(root);

    return root;
}

/**
 * Get total file count in a tree
 */
export function getFileCount(node: FileNode): number {
    if (node.type === "file") return 1;

    let count = 0;
    if (node.children) {
        for (const child of node.children) {
            count += getFileCount(child);
        }
    }
    return count;
}

/**
 * Find a file in the tree by path
 */
export function findFileByPath(node: FileNode, path: string): FileNode | null {
    if (node.path === path) return node;

    if (node.children) {
        for (const child of node.children) {
            const found = findFileByPath(child, path);
            if (found) return found;
        }
    }

    return null;
}

/**
 * Get the first file in the tree (for default selection)
 */
export function getFirstFile(node: FileNode): FileNode | null {
    if (node.type === "file") return node;

    if (node.children) {
        for (const child of node.children) {
            const file = getFirstFile(child);
            if (file) return file;
        }
    }

    return null;
}
