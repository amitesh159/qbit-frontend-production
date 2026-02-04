/**
 * Local Storage Utilities for Workspace Persistence
 * 
 * Provides type-safe localStorage operations with automatic serialization
 * and error handling following senior developer best practices.
 */

const STORAGE_KEYS = {
    WORKSPACE_OPEN: 'qbit_workspace_open',
    CURRENT_PROJECT: 'qbit_current_project',
    WORKSPACE_TAB: 'qbit_workspace_tab',
    SIDEBAR_WIDTH: 'qbit_sidebar_width',
} as const;

type StorageKey = typeof STORAGE_KEYS[keyof typeof STORAGE_KEYS];

/**
 * Safely get item from localStorage with error handling
 */
export function getStorageItem<T>(key: StorageKey): T | null {
    if (typeof window === 'undefined') {
        return null;
    }

    try {
        const item = window.localStorage.getItem(key);
        return item ? (JSON.parse(item) as T) : null;
    } catch (error) {
        console.error(`Error reading from localStorage (${key}):`, error);
        return null;
    }
}

/**
 * Safely set item in localStorage with error handling
 */
export function setStorageItem<T>(key: StorageKey, value: T): boolean {
    if (typeof window === 'undefined') {
        return false;
    }

    try {
        window.localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        console.error(`Error writing to localStorage (${key}):`, error);
        return false;
    }
}

/**
 * Remove item from localStorage
 */
export function removeStorageItem(key: StorageKey): boolean {
    if (typeof window === 'undefined') {
        return false;
    }

    try {
        window.localStorage.removeItem(key);
        return true;
    } catch (error) {
        console.error(`Error removing from localStorage (${key}):`, error);
        return false;
    }
}

/**
 * Clear all Qbit-related localStorage items
 */
export function clearQbitStorage(): boolean {
    if (typeof window === 'undefined') {
        return false;
    }

    try {
        Object.values(STORAGE_KEYS).forEach(key => {
            window.localStorage.removeItem(key);
        });
        return true;
    } catch (error) {
        console.error('Error clearing localStorage:', error);
        return false;
    }
}

// Workspace-specific helpers
export const workspaceStorage = {
    /**
     * Get workspace state (whether it should be open)
     */
    getWorkspaceOpen: (): boolean => {
        return getStorageItem<boolean>(STORAGE_KEYS.WORKSPACE_OPEN) || false;
    },

    /**
     * Set workspace open state
     */
    setWorkspaceOpen: (isOpen: boolean): boolean => {
        return setStorageItem(STORAGE_KEYS.WORKSPACE_OPEN, isOpen);
    },

    /**
     * Get current project ID
     */
    getCurrentProject: (): string | null => {
        return getStorageItem<string>(STORAGE_KEYS.CURRENT_PROJECT);
    },

    /**
     * Set current project ID
     */
    setCurrentProject: (projectId: string | null): boolean => {
        if (projectId === null) {
            return removeStorageItem(STORAGE_KEYS.CURRENT_PROJECT);
        }
        return setStorageItem(STORAGE_KEYS.CURRENT_PROJECT, projectId);
    },

    /**
     * Get active workspace tab
     */
    getWorkspaceTab: (): string => {
        return getStorageItem<string>(STORAGE_KEYS.WORKSPACE_TAB) || 'code';
    },

    /**
     * Set active workspace tab
     */
    setWorkspaceTab: (tab: string): boolean => {
        return setStorageItem(STORAGE_KEYS.WORKSPACE_TAB, tab);
    },

    /**
     * Get sidebar width percentage
     */
    getSidebarWidth: (): number => {
        return getStorageItem<number>(STORAGE_KEYS.SIDEBAR_WIDTH) || 30;
    },

    /**
     * Set sidebar width percentage
     */
    setSidebarWidth: (width: number): boolean => {
        return setStorageItem(STORAGE_KEYS.SIDEBAR_WIDTH, width);
    },

    /**
     * Clear all workspace-related storage
     */
    clear: (): boolean => {
        return clearQbitStorage();
    }
};
