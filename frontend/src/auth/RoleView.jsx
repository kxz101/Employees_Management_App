import { Navigate } from "react-router";

import { useAuth } from "./AuthContext.jsx";

export default function RoleView({
                                     employee,
                                     manager,
                                     admin,
                                 }) {
    const { role } = useAuth();

    if (role === "EMPLOYEE") {
        return employee;
    }

    if (role === "MANAGER") {
        return manager;
    }

    if (role === "ADMIN") {
        return admin;
    }

    return <Navigate to="/login" replace />;
}