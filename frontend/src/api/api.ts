import {AuthAPI, JWTService} from "@/lib/auth.tsx";

export class ApiError extends Error {
    code: number;
    message: string;
    timestamp: string;

    constructor(code: number, message: string, timestamp: string) {
        super(message);
        this.code = code;
        this.timestamp = timestamp;
        this.message = message;
    }
}

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080/api"

export async function apiFetch<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {
    const apiUrl = API_URL;
    const token = JWTService.getToken();

    const headers: HeadersInit = {
        "Content-Type": "application/json",
        ...(options.headers as Record<string, string>),
    };

    if (token) headers["Authorization"] = `Bearer ${token}`;

    const res = await fetch(`${apiUrl}${endpoint}`, {
        ...options,
        headers,
        credentials: "include",
    });

    if (res.status === 401) {
        const newToken = await AuthAPI.refreshToken();
        if (newToken) {
            JWTService.setToken(newToken.accessToken);
            headers["Authorization"] = `Bearer ${newToken.accessToken}`;
            const retry = await fetch(`${apiUrl}${endpoint}`, {
                ...options,
                headers,
                credentials: "include",
            });
            return retry.json();
        } else {
            JWTService.removeToken();
            window.location.href = `/login`;
        }
    }

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    if (res.status === 204) return undefined as T;
    return res.json();
}