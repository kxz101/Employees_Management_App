import {
    Navigate,
    createBrowserRouter,
} from "react-router";

import ProtectedRoute from "../auth/ProtectedRoute.jsx";
import RoleView from "../auth/RoleView.jsx";

import AppLayout from "../layouts/AppLayout.jsx";

import LoginPage from "../pages/LoginPage.jsx";
import DashboardPage from "../pages/DashboardPage.jsx";
import EmployeesPage from "../pages/EmployeesPage.jsx";
import ShiftsPage from "../pages/ShiftsPage.jsx";
import VacationsPage from "../pages/VacationsPage.jsx";
import PayrollsPage from "../pages/PayrollsPage.jsx";
import NotFoundPage from "../pages/NotFoundPage.jsx";

import ManagerEmployeesPage from "../pages/manager/ManagerEmployeesPage.jsx";
import ManagerShiftsPage from "../pages/manager/ManagerShiftsPage.jsx";
import ManagerVacationsPage from "../pages/manager/ManagerVacationsPage.jsx";
import ManagerPayrollsPage from "../pages/manager/ManagerPayrollsPage.jsx";

import AdminEmployeesPage from "../pages/admin/AdminEmployeesPage.jsx";
import AdminDepartmentsPage from "../pages/admin/AdminDepartmentsPage.jsx";
import AdminShiftsPage from "../pages/admin/AdminShiftsPage.jsx";
import AdminVacationsPage from "../pages/admin/AdminVacationsPage.jsx";
import AdminPayrollsPage from "../pages/admin/AdminPayrollsPage.jsx";

export const router = createBrowserRouter([
    {
        path: "/login",
        element: <LoginPage />,
    },

    {
        element: <ProtectedRoute />,

        children: [
            {
                element: <AppLayout />,

                children: [
                    {
                        index: true,

                        element: (
                            <Navigate
                                to="/dashboard"
                                replace
                            />
                        ),
                    },

                    {
                        path: "dashboard",
                        element: <DashboardPage />,
                    },

                    {
                        path: "employees",

                        element: (
                            <RoleView
                                employee={<EmployeesPage />}
                                manager={
                                    <ManagerEmployeesPage />
                                }
                                admin={<AdminEmployeesPage />}
                            />
                        ),
                    },

                    {
                        path: "departments",

                        element: (
                            <RoleView
                                employee={
                                    <Navigate
                                        to="/dashboard"
                                        replace
                                    />
                                }
                                manager={
                                    <Navigate
                                        to="/dashboard"
                                        replace
                                    />
                                }
                                admin={
                                    <AdminDepartmentsPage />
                                }
                            />
                        ),
                    },

                    {
                        path: "shifts",

                        element: (
                            <RoleView
                                employee={<ShiftsPage />}
                                manager={<ManagerShiftsPage />}
                                admin={<AdminShiftsPage />}
                            />
                        ),
                    },

                    {
                        path: "vacations",

                        element: (
                            <RoleView
                                employee={<VacationsPage />}
                                manager={
                                    <ManagerVacationsPage />
                                }
                                admin={
                                    <AdminVacationsPage />
                                }
                            />
                        ),
                    },

                    {
                        path: "payrolls",

                        element: (
                            <RoleView
                                employee={<PayrollsPage />}
                                manager={
                                    <ManagerPayrollsPage />
                                }
                                admin={<AdminPayrollsPage />}
                            />
                        ),
                    },

                    {
                        path: "*",
                        element: <NotFoundPage />,
                    },
                ],
            },
        ],
    },

    {
        path: "*",
        element: <NotFoundPage />,
    },
]);