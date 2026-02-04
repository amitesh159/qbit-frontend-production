/**
 * API Client for Qbit Backend
 * Base URL is configured via NEXT_PUBLIC_API_URL in .env.local
 */

// Read API URL from environment variables (.env.local)
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const WS_BASE_URL = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8000";

/**
 * Get authentication token from localStorage
 */
export function getAuthToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("auth_token");
}

/**
 * Set authentication token in localStorage
 */
export function setAuthToken(token: string): void {
    if (typeof window === "undefined") return;
    localStorage.setItem("auth_token", token);
}

/**
 * Remove authentication token from localStorage
 */
export function removeAuthToken(): void {
    if (typeof window === "undefined") return;
    localStorage.removeItem("auth_token");
}

/**
 * Create headers with authentication
 */
export function createAuthHeaders(): HeadersInit {
    const token = getAuthToken();
    const headers: HeadersInit = {
        "Content-Type": "application/json",
    };

    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    return headers;
}

/**
 * Make authenticated API request
 */
export async function apiRequest<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = createAuthHeaders();

    const response = await fetch(url, {
        ...options,
        headers: {
            ...headers,
            ...options.headers,
        },
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: "Request failed" }));
        throw new Error(error.detail || `HTTP ${response.status}`);
    }

    return response.json();
}

/**
 * API endpoints
 */
export const api = {
    // Auth endpoints
    auth: {
        register: (data: { email: string; password: string; display_name?: string }) =>
            apiRequest("/api/v1/auth/register", {
                method: "POST",
                body: JSON.stringify(data),
            }),
        login: (data: { email: string; password: string }) =>
            apiRequest("/api/v1/auth/login", {
                method: "POST",
                body: JSON.stringify(data),
            }),
        githubLogin: () => {
            window.location.href = `${API_BASE_URL}/api/v1/auth/github/login`;
        },
    },

    // User endpoints
    user: {
        me: () => apiRequest("/api/v1/user/me"),
        credits: () => apiRequest("/api/v1/user/credits"),
    },

    // Project endpoints
    projects: {
        list: () => apiRequest("/api/v1/projects/"),
        get: (id: string) => apiRequest(`/api/v1/projects/${id}`),
        delete: (id: string) =>
            apiRequest(`/api/v1/projects/${id}`, { method: "DELETE" }),
        snapshots: (id: string) => apiRequest(`/api/v1/projects/${id}/snapshots`),
        rollback: (id: string, snapshotId: string) =>
            apiRequest(`/api/v1/projects/${id}/rollback`, {
                method: "POST",
                body: JSON.stringify({ snapshot_id: snapshotId }),
            }),
        // Get all files for a project (from database)
        files: (id: string) => apiRequest<{ files: Record<string, string>; file_count: number }>(
            `/api/v1/projects/${id}/files`
        ),
        // Get preview URL (revives sandbox if expired)
        preview: (id: string) => apiRequest<{ preview_url: string | null; status: string; message?: string }>(
            `/api/v1/projects/${id}/preview`
        ),
    },
};
