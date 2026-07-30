import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { useAuth } from "../auth/AuthContext.jsx";
import {
    formatCurrency,
    formatDate,
} from "../utils/formatters.js";

export default function EmployeesPage() {
    const { request } = useAuth();

    const [activeTab, setActiveTab] = useState("profile");
    const [searchText, setSearchText] = useState("");

    const {
        data: currentEmployee,
        isPending: isProfileLoading,
        isError: isProfileError,
        error: profileError,
        refetch: refetchProfile,
    } = useQuery({
        queryKey: ["currentEmployee"],
        queryFn: () => request("/api/employees/me"),
    });

    const {
        data: colleagues = [],
        isPending: areColleaguesLoading,
        isError: areColleaguesError,
        error: colleaguesError,
        refetch: refetchColleagues,
    } = useQuery({
        queryKey: ["employees", "colleagues"],
        queryFn: () => request("/api/employees/colleagues"),
    });

    const filteredColleagues = useMemo(() => {
        const normalizedSearch = searchText.trim().toLowerCase();

        if (!normalizedSearch) {
            return colleagues;
        }

        return colleagues.filter((colleague) => {
            const searchableText = [
                colleague.firstName,
                colleague.lastName,
                colleague.phoneNumber,
                colleague.departmentName,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            return searchableText.includes(normalizedSearch);
        });
    }, [colleagues, searchText]);

    function refreshCurrentTab() {
        if (activeTab === "profile") {
            refetchProfile();
            return;
        }

        refetchColleagues();
    }

    return (
        <section>
            <header className="page-header">
                <div>
                    <h1>My Profile &amp; Team</h1>

                    <p>
                        View your employment information and department colleagues.
                    </p>
                </div>

                <button
                    className="secondary-button"
                    type="button"
                    onClick={refreshCurrentTab}
                    disabled={isProfileLoading || areColleaguesLoading}
                >
                    Refresh
                </button>
            </header>

            <div className="page-tabs" role="tablist">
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

                <button
                    className={
                        activeTab === "colleagues"
                            ? "page-tab active"
                            : "page-tab"
                    }
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "colleagues"}
                    onClick={() => setActiveTab("colleagues")}
                >
                    Department team

                    <span className="tab-count">
            {colleagues.length}
          </span>
                </button>
            </div>

            {activeTab === "profile" && (
                <section className="content-card">
                    <div className="card-header">
                        <div>
                            <h2>Employment profile</h2>

                            <p>
                                Your personal and employment information.
                            </p>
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
                                            {currentEmployee.departmentName}
                                        </p>
                                    </div>
                                </div>

                                <div className="profile-grid">
                                    <ProfileField
                                        label="Employee ID"
                                        value={`#${currentEmployee.employeeId}`}
                                    />

                                    <ProfileField
                                        label="Department"
                                        value={currentEmployee.departmentName}
                                    />

                                    <ProfileField
                                        label="Birthday"
                                        value={formatDate(
                                            currentEmployee.birthday,
                                        )}
                                    />

                                    <ProfileField
                                        label="Hire date"
                                        value={formatDate(
                                            currentEmployee.hireDate,
                                        )}
                                    />

                                    <ProfileField
                                        label="Phone number"
                                        value={currentEmployee.phoneNumber}
                                    />

                                    <ProfileField
                                        label="Hourly rate"
                                        value={`${formatCurrency(
                                            currentEmployee.hourlyRate,
                                        )} / hour`}
                                    />

                                    <ProfileField
                                        label="Address"
                                        value={currentEmployee.address}
                                        wide
                                    />

                                    <ProfileField
                                        label="IBAN"
                                        value={currentEmployee.iban}
                                        wide
                                    />
                                </div>
                            </>
                        )}
                </section>
            )}

            {activeTab === "colleagues" && (
                <section className="content-card">
                    <div className="card-header card-header-with-actions">
                        <div>
                            <h2>Department team</h2>

                            <p>
                                Employees assigned to your department.
                            </p>
                        </div>

                        <input
                            className="search-input"
                            type="search"
                            value={searchText}
                            onChange={(event) =>
                                setSearchText(event.target.value)
                            }
                            placeholder="Search by name or phone..."
                            aria-label="Search department employees"
                        />
                    </div>

                    {areColleaguesLoading && (
                        <LoadingState message="Loading colleagues..." />
                    )}

                    {areColleaguesError && (
                        <ErrorState message={colleaguesError.message} />
                    )}

                    {!areColleaguesLoading &&
                        !areColleaguesError &&
                        filteredColleagues.length === 0 && (
                            <EmptyState
                                title="No employees found"
                                message={
                                    searchText
                                        ? "No department employee matches your search."
                                        : "No employees were returned for this department."
                                }
                            />
                        )}

                    {!areColleaguesLoading &&
                        !areColleaguesError &&
                        filteredColleagues.length > 0 && (
                            <div className="table-wrapper">
                                <table className="data-table">
                                    <thead>
                                    <tr>
                                        <th>Employee</th>
                                        <th>Department</th>
                                        <th>Phone number</th>
                                    </tr>
                                    </thead>

                                    <tbody>
                                    {filteredColleagues.map(
                                        (colleague, index) => (
                                            <tr
                                                key={[
                                                    colleague.firstName,
                                                    colleague.lastName,
                                                    colleague.phoneNumber,
                                                    index,
                                                ].join("-")}
                                            >
                                                <td>
                                                    <div className="employee-table-cell">
                                                        <div className="small-avatar">
                                                            {colleague.firstName?.charAt(
                                                                0,
                                                            )}
                                                            {colleague.lastName?.charAt(
                                                                0,
                                                            )}
                                                        </div>

                                                        <strong>
                                                            {colleague.firstName}{" "}
                                                            {colleague.lastName}
                                                        </strong>
                                                    </div>
                                                </td>

                                                <td>
                                                    {colleague.departmentName ||
                                                        "—"}
                                                </td>

                                                <td>
                                                    {colleague.phoneNumber || "—"}
                                                </td>
                                            </tr>
                                        ),
                                    )}
                                    </tbody>
                                </table>
                            </div>
                        )}
                </section>
            )}
        </section>
    );
}

function ProfileField({
                          label,
                          value,
                          wide = false,
                      }) {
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

function LoadingState({ message }) {
    return (
        <div className="content-state">
            <div className="loading-spinner" />
            <p>{message}</p>
        </div>
    );
}

function ErrorState({ message }) {
    return (
        <div className="content-state">
            <div
                className="alert alert-error"
                role="alert"
            >
                {message}
            </div>
        </div>
    );
}

function EmptyState({ title, message }) {
    return (
        <div className="content-state">
            <h3>{title}</h3>
            <p>{message}</p>
        </div>
    );
}