export interface User {
    id: string;
    username: string;
    avatar: string;
}

export interface AuthResponse {
    accessToken: string;
}

export interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
}

export class JWTService {
    private static TOKEN_KEY = 'access_token';

    static getToken(): string | null {
        return localStorage.getItem(JWTService.TOKEN_KEY);
    }

    static setToken(token: string) {
        localStorage.setItem(JWTService.TOKEN_KEY, token);
    }

    static removeToken() {
        localStorage.removeItem(JWTService.TOKEN_KEY);
    }

    static isTokenExpired(token: string): boolean {
        try {
            const base64Url = token.split(".")[1];
            if (!base64Url) return true;

            const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
            const payload = JSON.parse(atob(base64));

            if (!payload.exp) return true;

            return Date.now() >= payload.exp * 1000;
        } catch {
            return true;
        }
    }

    static decodeToken(token: string): any {
        try {
            const payload = token.split(".")[1]; // середина
            const decoded = atob(payload.replace(/-/g, "+").replace(/_/g, "/")); // base64url → base64
            return JSON.parse(decoded);
        } catch {
            return null;
        }
    }
}

export class AuthAPI {
    private static BASE_URL = import.meta.env.VITE_AUTH_API_URL ?? "http://localhost:8000";

    static redirectToLogin() {
        window.location.replace(`${this.BASE_URL}/oauth2/authorization/github`);
    }

    static async refreshToken(): Promise<AuthResponse> {
        try {
            const res = await fetch(`${this.BASE_URL}/auth/refresh`, {
                method: 'POST',
                credentials: 'include'
            });

            if (!res.ok) {
                await this.logout();
                return null;
            }

            return await res.json() as AuthResponse;

        } catch (e) {
            await this.logout();
        }
    }

    static async logout(): Promise<void> {
        const token = JWTService.getToken();
        if (token) {
            await fetch(`${this.BASE_URL}/logout`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
                credentials: 'include',
            });
        }
        JWTService.removeToken();
    }

    static async getCurrentUser(): Promise<User> {
        const token = JWTService.getToken();
        if (!token) {
            throw new Error('No token found');
        }

        const decoded = JWTService.decodeToken(token)

        return {
            id: decoded["sub"],
            username: decoded["username"],
            avatar: decoded["avatar"]
        };
    }
}

import {createContext, useContext, useEffect, useReducer} from 'react';
import * as React from "react";
import {useNavigate, useSearchParams} from "react-router-dom";


interface AuthAction {
    type: 'LOGIN_SUCCESS' | 'LOGOUT' | 'SET_USER' | 'SET_LOADING';
    payload?: any;
}

const authReducer = (state: AuthState, action: AuthAction): AuthState => {
    switch (action.type) {
        case 'LOGIN_SUCCESS':
            return {
                ...state,
                user: action.payload.user,
                token: action.payload.token,
                isAuthenticated: true,
                isLoading: false
            };
        case 'LOGOUT':
            return {user: null, token: null, isAuthenticated: false, isLoading: false};
        case 'SET_USER':
            return {...state, user: action.payload};
        case 'SET_LOADING':
            return {...state, isLoading: action.payload};
        default:
            return state;
    }
};

const AuthContext = createContext<{
    state: AuthState;
    loginWithGitHub: () => void;
    logout: () => Promise<void>;
    checkAuth: () => Promise<void>;
} | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({children}) => {
    const [state, dispatch] = useReducer(authReducer, {
        user: null,
        token: JWTService.getToken(),
        isAuthenticated: !!JWTService.getToken(),
        isLoading: true,
    });

    const loginWithGitHub = () => {
        AuthAPI.redirectToLogin();
    }

    const logout = async () => {
        await AuthAPI.logout();
        dispatch({type: 'LOGOUT'});
    };

    const checkAuth = async () => {
        const token = JWTService.getToken();
        console.log("CHECK")
        if (!token || JWTService.isTokenExpired(token)) {
            const refreshed = await AuthAPI.refreshToken();
            if (refreshed) {
                JWTService.setToken(refreshed.accessToken);
                const user = await AuthAPI.getCurrentUser();
                dispatch({type: 'LOGIN_SUCCESS', payload: {user: user, token: refreshed.accessToken}});
            } else {
                await logout();
            }
        }

        try {
            const user = await AuthAPI.getCurrentUser();
            dispatch({type: 'LOGIN_SUCCESS', payload: {user, token}});
        } catch {
            await logout();
        } finally {
            dispatch({type: 'SET_LOADING', payload: false});
        }
    };

    useEffect(() => {
        checkAuth();
    }, []);

    return React.createElement(
        AuthContext.Provider,
        {value: {state, loginWithGitHub, logout, checkAuth}},
        children
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within AuthProvider');
    return context;
};

export const AuthSuccess: React.FC = () => {
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const {checkAuth} = useAuth();

    React.useEffect(() => {
        const token = params.get('token');
        if (!token) {
            navigate('/login');
            return;
        }

        JWTService.setToken(token);
        checkAuth().then(() => navigate('/'));
    }, []);

    return <div>Авторизация через GitHub...</div>;
};