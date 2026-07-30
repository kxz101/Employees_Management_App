import {
    Navigate,
    Outlet,
    useLocation,
} from "react-router";

import { useAuth } from "./AuthContext.jsx";

export default function ProtectedRoute({
                                           allowedRoles,
                                       }) {
    const {
        isAuthenticated,
        isInitializing,
        role,
    } = useAuth();

    const location = useLocation();

    if (isInitializing) {
        return (
            <div className="loading-screen">
                <div className="loading-spinner" />
                <p>Checking your session...</p>
            </div>
        );
    }

    if (!isAuthenticated) {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: location }}
            />
        );
    }

    if (
        allowedRoles &&
        !allowedRoles.includes(role)
    ) {
        return (
            <Navigate
                to="/dashboard"
                replace
            />
        );
    }

    return <Outlet />;
}