import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { useAuth } from "../../auth/AuthContext.jsx";

import {
    EmptyState,
    ErrorState,
    LoadingState,
} from "../../components/ui/PageState.jsx";

import {
    formatCurrency,
    formatDate,
} from "../../utils/formatters.js";

export default function ManagerEmployeesPage() {
    const { request } = useAuth();

    const [activeTab, setActiveTab] = useState("department");
    const [searchText, setSearchText] = useState("");
    const [selectedEmployee, setSelectedEmployee] = useState(null);

    const {
        data: currentEmployee,
        isPending: isProfileLoading,
        isError: isProfileError,
        error: profileError,
    } = useQuery({
        queryKey: ["currentEmployee"],
        queryFn: () => request("/api/employees/me"),
    });

    const {
        data: departmentEmployees = [],
        isPending: areEmployeesLoading,
        isError: areEmployeesError,
        error: employeesError,
        refetch: refetchEmployees,
    } = useQuery({
        queryKey: ["manager", "departmentEmployees"],
        queryFn: () =>
            request("/api/employees/managers/department"),
    });

    const filteredEmployees = useMemo(() => {
        const search = searchText.trim().toLowerCase();

        if (!search) {
            return departmentEmployees;
        }

        return departmentEmployees.filter((employee) => {
            const searchableText = [
                employee.firstName,
                employee.lastName,
                employee.phoneNumber,
                employee.address,
                employee.departmentName,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            return searchableText.includes(search);
        });
    }, [departmentEmployees, searchText]);

    return (
        <section>
            <header className="page-header">
                <div>
                    <h1>Department Employees</h1>

                    <p>
                        View your profile and employees assigned to your
                        department.
                    </p>
                </div>

                {activeTab === "department" && (
                    <button
                        className="secondary-button"
                        type="button"
                        onClick={() => refetchEmployees()}
                        disabled={areEmployeesLoading}
                    >
                        Refresh
                    </button>
                )}
            </header>

            <div className="page-tabs" role="tablist">
                <button
                    className={
                        activeTab === "department"
                            ? "page-tab active"
                            : "page-tab"
                    }
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "department"}
                    onClick={() => setActiveTab("department")}
                >
                    Department employees

                    <span className="tab-count">
            {departmentEmployees.length}
          </span>
                </button>

                <button
                    className={
                        activeTab === "profile"
                            ? "page-tab active"
                            : "page-tab"
                    }
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "profile"}
                    onClick={() => setActiveTab("profile")}
                >
                    My profile
                </button>
            </div>

            {activeTab === "department" && (
                <section className="content-card">
                    <div className="card-header card-header-with-actions">
                        <div>
                            <h2>Department team</h2>

                            <p>
                                Select an employee to view their full
                                employment information.
                            </p>
                        </div>

                        <input
                            className="search-input"
                            type="search"
                            value={searchText}
                            onChange={(event) =>
                                setSearchText(event.target.value)
                            }
                            placeholder="Search employees..."
                            aria-label="Search department employees"
                        />
                    </div>

                    {areEmployeesLoading && (
                        <LoadingState message="Loading employees..." />
                    )}

                    {areEmployeesError && (
                        <ErrorState message={employeesError.message} />
                    )}

                    {!areEmployeesLoading &&
                        !areEmployeesError &&
                        filteredEmployees.length === 0 && (
                            <EmptyState
                                title="No employees found"
                                message={
                                    searchText
                                        ? "No employee matches your search."
                                        : "No employees belong to this department."
                                }
                            />
                        )}

                    {!areEmployeesLoading &&
                        !areEmployeesError &&
                        filteredEmployees.length > 0 && (
                            <div className="table-wrapper">
                                <table className="data-table">
                                    <thead>
                                    <tr>
                                        <th>Employee</th>
                                        <th>Phone</th>
                                        <th>Hire date</th>
                                        <th>Hourly rate</th>
                                        <th />
                                    </tr>
                                    </thead>

                                    <tbody>
                                    {filteredEmployees.map((employee) => (
                                        <tr key={employee.employeeId}>
                                            <td>
                                                <div className="employee-table-cell">
                                                    <div className="small-avatar">
                                                        {employee.firstName?.charAt(0)}
                                                        {employee.lastName?.charAt(0)}
                                                    </div>

                                                    <div className="employee-cell">
                                                        <strong>
                                                            {employee.firstName}{" "}
                                                            {employee.lastName}
                                                        </strong>

                                                        <span>
                                ID #{employee.employeeId}
                              </span>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>{employee.phoneNumber || "—"}</td>

                                            <td>
                                                {formatDate(employee.hireDate)}
                                            </td>

                                            <td>
                                                {formatCurrency(employee.hourlyRate)}
                                            </td>

                                            <td className="table-action-cell">
                                                <button
                                                    className="table-action-button"
                                                    type="button"
                                                    onClick={() =>
                                                        setSelectedEmployee(employee)
                                                    }
                                                >
                                                    View details
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                </section>
            )}

            {activeTab === "profile" && (
                <section className="content-card">
                    <div className="card-header">
                        <div>
                            <h2>Manager profile</h2>
                            <p>Your personal employment information.</p>
                        </div>
                    </div>

                    {isProfileLoading && (
                        <LoadingState message="Loading profile..." />
                    )}

                    {isProfileError && (
                        <ErrorState message={profileError.message} />
                    )}

                    {!isProfileLoading &&
                        !isProfileError &&
                        currentEmployee && (
                            <>
                                <div className="profile-heading">
                                    <div className="profile-avatar">
                                        {currentEmployee.firstName?.charAt(0)}
                                        {currentEmployee.lastName?.charAt(0)}
                                    </div>

                                    <div>
                                        <h2>
                                            {currentEmployee.firstName}{" "}
                                            {currentEmployee.lastName}
                                        </h2>

                                        <p>
                                            Manager · {currentEmployee.departmentName}
                                        </p>
                                    </div>
                                </div>

                                <EmployeeDetails employee={currentEmployee} />
                            </>
                        )}
                </section>
            )}

            {selectedEmployee && (
                <div
                    className="drawer-backdrop"
                    role="presentation"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setSelectedEmployee(null);
                        }
                    }}
                >
                    <aside
                        className="detail-drawer"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="employee-detail-title"
                    >
                        <div className="drawer-header">
                            <div>
                                <h2 id="employee-detail-title">
                                    {selectedEmployee.firstName}{" "}
                                    {selectedEmployee.lastName}
                                </h2>

                                <p>
                                    Employee #{selectedEmployee.employeeId}
                                </p>
                            </div>

                            <button
                                className="modal-close-button"
                                type="button"
                                onClick={() => setSelectedEmployee(null)}
                                aria-label="Close employee details"
                            >
                                ×
                            </button>
                        </div>

                        <EmployeeDetails employee={selectedEmployee} />
                    </aside>
                </div>
            )}
        </section>
    );
}

function EmployeeDetails({ employee }) {
    return (
        <div className="profile-grid">
            <ProfileField
                label="Employee ID"
                value={`#${employee.employeeId}`}
            />

            <ProfileField
                label="Department"
                value={employee.departmentName}
            />

            <ProfileField
                label="Birthday"
                value={formatDate(employee.birthday)}
            />

            <ProfileField
                label="Hire date"
                value={formatDate(employee.hireDate)}
            />

            <ProfileField
                label="Phone number"
                value={employee.phoneNumber}
            />

            <ProfileField
                label="Hourly rate"
                value={`${formatCurrency(employee.hourlyRate)} / hour`}
            />

            <ProfileField
                label="Address"
                value={employee.address}
                wide
            />

            <ProfileField
                label="IBAN"
                value={employee.iban}
                wide
            />
        </div>
    );
}

function ProfileField({ label, value, wide = false }) {
    return (
        <div
            className={
                wide
                    ? "profile-field profile-field-wide"
                    : "profile-field"
            }
        >
            <span>{label}</span>
            <strong>{value || "—"}</strong>
        </div>
    );
}