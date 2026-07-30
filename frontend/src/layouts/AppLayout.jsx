import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import {
    NavLink,
    Outlet,
    useLocation,
    useNavigate,
} from "react-router";

import { useAuth } from "../auth/AuthContext.jsx";

function getNavigationItems(role) {
    return [
        {
            path: "/dashboard",
            label: "Dashboard",
        },

        {
            path: "/employees",
            label:
                role === "EMPLOYEE"
                    ? "My Profile & Team"
                    : role === "MANAGER"
                        ? "Department Employees"
                        : "Employees",
        },

        {
            path: "/departments",
            label: "Departments",
            hidden: role !== "ADMIN",
        },

        {
            path: "/shifts",
            label:
                role === "EMPLOYEE"
                    ? "My Shifts"
                    : "Shift Management",
        },

        {
            path: "/vacations",
            label:
                role === "EMPLOYEE"
                    ? "My Vacations"
                    : "Vacation Management",
        },

        {
            path: "/payrolls",
            label:
                role === "EMPLOYEE"
                    ? "My Payroll"
                    : "Payroll Overview",
        },
    ].filter((item) => !item.hidden);
}

function getPageTitle(pathname, role) {
    const pageTitles = {
        "/dashboard": "Dashboard",

        "/employees":
            role === "EMPLOYEE"
                ? "My Profile & Team"
                : role === "MANAGER"
                    ? "Department Employees"
                    : "Employees",

        "/departments": "Departments",

        "/shifts":
            role === "EMPLOYEE"
                ? "My Shifts"
                : "Shift Management",

        "/vacations":
            role === "EMPLOYEE"
                ? "My Vacations"
                : "Vacation Management",

        "/payrolls":
            role === "EMPLOYEE"
                ? "My Payroll"
                : "Payroll Overview",
    };

    return pageTitles[pathname] ?? "Application";
}

function formatRole(role) {
    if (!role) {
        return "";
    }

    return role
        .toLowerCase()
        .replaceAll("_", " ")
        .replace(/\b\w/g, (letter) =>
            letter.toUpperCase(),
        );
}

export default function AppLayout() {
    const {
        role,
        logout,
        request,
    } = useAuth();

    const navigate = useNavigate();
    const location = useLocation();

    const [isLoggingOut, setIsLoggingOut] =
        useState(false);

    const navigationItems =
        getNavigationItems(role);

    const currentPageTitle = getPageTitle(
        location.pathname,
        role,
    );

    const {
        data: currentEmployee,
        isPending: isEmployeeLoading,
    } = useQuery({
        queryKey: ["currentEmployee"],
        queryFn: () =>
            request("/api/employees/me"),
    });

    const employeeName = currentEmployee
        ? `${currentEmployee.firstName} ${currentEmployee.lastName}`
        : "";

    const employeeInitials = currentEmployee
        ? `${
            currentEmployee.firstName?.charAt(0) ??
            ""
        }${
            currentEmployee.lastName?.charAt(0) ??
            ""
        }`
        : "";

    async function handleLogout() {
        setIsLoggingOut(true);

        try {
            await logout();

            navigate("/login", {
                replace: true,
            });
        } finally {
            setIsLoggingOut(false);
        }
    }

    return (
        <div className="app-shell">
            <aside className="sidebar">
                <div className="brand">
                    <div className="brand-logo">
                        EM
                    </div>

                    <div>
                        <strong>Employee</strong>
                        <span>Management</span>
                    </div>
                </div>

                <nav
                    className="sidebar-navigation"
                    aria-label="Main navigation"
                >
                    {navigationItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={
                                item.path === "/dashboard"
                            }
                            className={({ isActive }) =>
                                isActive
                                    ? "navigation-link active"
                                    : "navigation-link"
                            }
                        >
                            {item.label}
                        </NavLink>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    <span>Signed in as</span>

                    <strong>
                        {employeeName ||
                            formatRole(role)}
                    </strong>
                </div>
            </aside>

            <div className="application-area">
                <header className="topbar">
                    <h2>{currentPageTitle}</h2>

                    <div className="topbar-actions">
                        <div className="current-user">
                            <div className="current-user-avatar">
                                {isEmployeeLoading
                                    ? "..."
                                    : employeeInitials || "?"}
                            </div>

                            <div className="current-user-information">
                                <strong>
                                    {isEmployeeLoading
                                        ? "Loading..."
                                        : employeeName ||
                                        "Unknown employee"}
                                </strong>

                                <span>
                  {formatRole(role)}
                </span>
                            </div>
                        </div>

                        <button
                            className="secondary-button"
                            type="button"
                            onClick={handleLogout}
                            disabled={isLoggingOut}
                        >
                            {isLoggingOut
                                ? "Logging out..."
                                : "Logout"}
                        </button>
                    </div>
                </header>

                <main className="page-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}