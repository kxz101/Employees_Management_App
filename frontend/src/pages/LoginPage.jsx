import { useState } from "react";

import {
    Navigate,
    useLocation,
    useNavigate,
} from "react-router";

import { useAuth } from "../auth/AuthContext.jsx";
const DEMO_ACCOUNTS = [
    {
        role: "EMPLOYEE",
        title: "Employee",
        description: "View your shifts, payroll, colleagues, and vacation requests.",
        initials: "E",
        username: "sales_emp3",
        password: "hello123",
    },
    {
        role: "MANAGER",
        title: "Manager",
        description: "Manage department shifts, employees, and vacation requests.",
        initials: "M",
        username: "sales_manager",
        password: "hello123",
    },
    {
        role: "ADMIN",
        title: "Administrator",
        description: "Access organization-wide employees, departments, and records.",
        initials: "A",
        username: "admin",
        password: "hello123",
    },
];

export default function LoginPage() {
    const {
        login,
        isAuthenticated,
        isInitializing,
    } = useAuth();

    const navigate = useNavigate();
    const location = useLocation();

    const [selectedRole, setSelectedRole] =
        useState(null);

    const [errorMessage, setErrorMessage] =
        useState("");

    async function handleDemoLogin(account) {
        setSelectedRole(account.role);
        setErrorMessage("");

        try {
            await login({
                username: account.username,
                password: account.password,
            });

            const destination =
                location.state?.from?.pathname ??
                "/dashboard";

            navigate(destination, {
                replace: true,
            });
        } catch (error) {
            setErrorMessage(
                error.message ??
                `Could not sign in as ${account.role.toLowerCase()}.`,
            );
        } finally {
            setSelectedRole(null);
        }
    }

    if (isInitializing) {
        return (
            <div className="loading-screen">
                <div className="loading-spinner" />
                <p>Loading...</p>
            </div>
        );
    }

    if (isAuthenticated) {
        return (
            <Navigate
                to="/dashboard"
                replace
            />
        );
    }

    return (
        <main className="login-page">
            <section className="login-card">
                <div className="login-heading">
                    <div className="login-logo">
                        EM
                    </div>

                    <div>
                        <h1>Employee Management</h1>

                        <p>
                            Explore the application from
                            the perspective of an employee,
                            manager, or administrator.
                        </p>
                    </div>
                </div>

                <div className="demo-login-options">
                    {DEMO_ACCOUNTS.map((account) => {
                        const isSelected = selectedRole === account.role;

                        return (
                            <button
                                key={account.role}
                                className={`role-login-card role-login-${account.role.toLowerCase()}`}
                                type="button"
                                onClick={() => handleDemoLogin(account)}
                                disabled={selectedRole !== null}
                            >
        <span className="role-login-icon">
          {isSelected ? (
              <span className="role-button-spinner" />
          ) : (
              account.initials
          )}
        </span>

                                <span className="role-login-content">
          <span className="role-login-title">
            {isSelected
                ? `Signing in as ${account.title}...`
                : `Continue as ${account.title}`}
          </span>

          <span className="role-login-description">
            {account.description}
          </span>
        </span>

                                <span className="role-login-arrow" aria-hidden="true">
          →
        </span>
                            </button>
                        );
                    })}
                </div>

                {errorMessage && (
                    <div
                        className="alert alert-error"
                        role="alert"
                    >
                        {errorMessage}
                    </div>
                )}
            </section>
        </main>
    );
}