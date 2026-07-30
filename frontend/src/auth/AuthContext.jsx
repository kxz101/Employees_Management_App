

import { useQueryClient } from "@tanstack/react-query";
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

import {
    ApiError,
    apiRequest,
    loadCsrfToken,
    resetCsrfToken,
} from "../api/httpClient.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [accessToken, setAccessToken] =
        useState(null);

    const queryClient = useQueryClient();
    const [role, setRole] = useState(null);

    const [isInitializing, setIsInitializing] =
        useState(true);

    const accessTokenRef = useRef(null);
    const initializationStarted = useRef(false);

    const applySession = useCallback((data) => {
        const newAccessToken =
            data?.accessToken ?? null;

        const newRole = data?.role ?? null;

        accessTokenRef.current = newAccessToken;

        setAccessToken(newAccessToken);
        setRole(newRole);
    }, []);

    const clearSession = useCallback(() => {
        accessTokenRef.current = null;

        setAccessToken(null);
        setRole(null);
    }, []);

    const refreshSession = useCallback(async () => {
        try {
            await loadCsrfToken();

            const data = await apiRequest(
                "/api/auth/refresh",
                {
                    method: "POST",
                },
            );

            applySession(data);

            return data.accessToken;
        } catch {
            await queryClient.cancelQueries();
            queryClient.clear();

            clearSession();

            return null;
        }
    }, [applySession, clearSession, queryClient]);

    useEffect(() => {

        if (initializationStarted.current) {
            return;
        }

        initializationStarted.current = true;

        async function initializeAuthentication() {
            try {
                await loadCsrfToken();
                await refreshSession();
            } finally {
                setIsInitializing(false);
            }
        }

        initializeAuthentication();
    }, [refreshSession]);

    const login = useCallback(
        async ({ username, password }) => {
            await loadCsrfToken();

            const data = await apiRequest(
                "/api/auth/login",
                {
                    method: "POST",
                    body: {
                        username,
                        password,
                    },
                },
            );


            queryClient.clear();

            applySession(data);

            await loadCsrfToken(true);

            return data;
        },
        [
            applySession,
            queryClient,
        ],
    );

    const logout = useCallback(async () => {
        try {
            await apiRequest(
                "/api/auth/logout",
                {
                    method: "POST",
                    accessToken:
                    accessTokenRef.current,
                },
            );
        } finally {

            await queryClient.cancelQueries();
            queryClient.clear();

            clearSession();
            resetCsrfToken();

            try {
                await loadCsrfToken(true);
            } catch {
                // The user remains logged out locally.
            }
        }
    }, [
        clearSession,
        queryClient,
    ]);

    const request = useCallback(
        async (path, options = {}) => {
            try {
                return await apiRequest(path, {
                    ...options,
                    accessToken:
                    accessTokenRef.current,
                });
            } catch (error) {
                const shouldTryRefresh =
                    error instanceof ApiError &&
                    error.status === 401 &&
                    options.retryAfterRefresh !== false;

                if (!shouldTryRefresh) {
                    throw error;
                }

                const newAccessToken =
                    await refreshSession();

                if (!newAccessToken) {
                    throw error;
                }

                return apiRequest(path, {
                    ...options,
                    retryAfterRefresh: false,
                    accessToken: newAccessToken,
                });
            }
        },
        [refreshSession],
    );

    const value = useMemo(
        () => ({
            accessToken,
            role,
            isInitializing,
            isAuthenticated: Boolean(accessToken),
            login,
            logout,
            refreshSession,
            request,
        }),
        [
            accessToken,
            role,
            isInitializing,
            login,
            logout,
            refreshSession,
            request,
        ],
    );

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider",
        );
    }

    return context;
}