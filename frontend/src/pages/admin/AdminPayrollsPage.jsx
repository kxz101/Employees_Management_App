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
    formatMonth,
    formatNumber,
    formatPercentage,
    getCurrentMonthValue,
} from "../../utils/formatters.js";

export default function AdminPayrollsPage() {
    const { request } = useAuth();

    const [activeTab, setActiveTab] =
        useState("organization");

    const [selectedMonth, setSelectedMonth] =
        useState(getCurrentMonthValue());

    const [selectedDepartment, setSelectedDepartment] =
        useState("ALL");

    const hasValidMonth =
        /^\d{4}-(0[1-9]|1[0-2])$/.test(
            selectedMonth,
        );

    const { data: departments = [] } = useQuery({
        queryKey: ["admin", "departments"],

        queryFn: () =>
            request("/api/departments/admins/all"),
    });

    const organizationQuery = useQuery({
        queryKey: [
            "admin",
            "payrolls",
            "all",
            selectedMonth,
        ],

        queryFn: () =>
            request(
                `/api/payrolls/admins/all?month=${encodeURIComponent(
                    selectedMonth,
                )}`,
            ),

        enabled:
            activeTab === "organization" &&
            hasValidMonth,

        retry: false,
    });

    const ownQuery = useQuery({
        queryKey: [
            "admin",
            "payrolls",
            "mine",
            selectedMonth,
        ],

        queryFn: () =>
            request(
                `/api/payrolls/me?month=${encodeURIComponent(
                    selectedMonth,
                )}`,
            ),

        enabled:
            activeTab === "mine" &&
            hasValidMonth,

        retry: false,
    });

    const visiblePayrolls = useMemo(() => {
        const payrolls =
            organizationQuery.data ?? [];

        if (selectedDepartment === "ALL") {
            return payrolls;
        }

        const department = departments.find(
            (item) =>
                String(item.departmentId) ===
                selectedDepartment,
        );

        if (!department) {
            return payrolls;
        }

        return payrolls.filter(
            (payroll) =>
                payroll.departmentName ===
                department.departmentName,
        );
    }, [
        organizationQuery.data,
        selectedDepartment,
        departments,
    ]);

    const totals = useMemo(
        () =>
            visiblePayrolls.reduce(
                (result, payroll) => ({
                    hours:
                        result.hours +
                        Number(payroll.workedHours ?? 0),

                    gross:
                        result.gross +
                        Number(payroll.grossWage ?? 0),

                    net:
                        result.net +
                        Number(payroll.netWage ?? 0),
                }),
                {
                    hours: 0,
                    gross: 0,
                    net: 0,
                },
            ),
        [visiblePayrolls],
    );

    const activeQuery =
        activeTab === "organization"
            ? organizationQuery
            : ownQuery;

    return (
        <section>
            <header className="page-header">
                <div>
                    <h1>Payroll Overview</h1>

                    <p>
                        Review organization payroll records by
                        month.
                    </p>
                </div>

                <button
                    className="secondary-button"
                    type="button"
                    onClick={() => activeQuery.refetch()}
                    disabled={
                        !hasValidMonth ||
                        activeQuery.isFetching
                    }
                >
                    Refresh
                </button>
            </header>

            <div className="page-tabs">
                <button
                    className={
                        activeTab === "organization"
                            ? "page-tab active"
                            : "page-tab"
                    }
                    type="button"
                    onClick={() =>
                        setActiveTab("organization")
                    }
                >
                    Organization payrolls
                </button>

                <button
                    className={
                        activeTab === "mine"
                            ? "page-tab active"
                            : "page-tab"
                    }
                    type="button"
                    onClick={() => setActiveTab("mine")}
                >
                    My payroll
                </button>
            </div>

            <div className="filter-toolbar">
                <label className="filter-field">
                    <span>Payroll month</span>

                    <input
                        type="month"
                        value={selectedMonth}
                        onChange={(event) =>
                            setSelectedMonth(event.target.value)
                        }
                    />
                </label>

                {activeTab === "organization" && (
                    <label className="filter-field">
                        <span>Department</span>

                        <select
                            value={selectedDepartment}
                            onChange={(event) =>
                                setSelectedDepartment(
                                    event.target.value,
                                )
                            }
                        >
                            <option value="ALL">
                                All departments
                            </option>

                            {departments.map((department) => (
                                <option
                                    key={department.departmentId}
                                    value={department.departmentId}
                                >
                                    {department.departmentName}
                                </option>
                            ))}
                        </select>
                    </label>
                )}
            </div>

            {!hasValidMonth && (
                <section className="content-card">
                    <EmptyState
                        title="Select a payroll month"
                        message="Choose a complete month and year."
                    />
                </section>
            )}

            {activeTab === "organization" &&
                hasValidMonth && (
                    <>
                        <div className="stats-grid stats-grid-three">
                            <article className="stat-card">
                                <span>Payroll records</span>
                                <strong>
                                    {visiblePayrolls.length}
                                </strong>
                            </article>

                            <article className="stat-card">
                                <span>Total worked hours</span>

                                <strong>
                                    {formatNumber(totals.hours)} h
                                </strong>
                            </article>

                            <article className="stat-card">
                                <span>Total net wages</span>

                                <strong>
                                    {formatCurrency(totals.net)}
                                </strong>
                            </article>
                        </div>

                        <section className="content-card">
                            <div className="card-header">
                                <div>
                                    <h2>Organization payrolls</h2>

                                    <p>
                                        {formatMonth(selectedMonth)}
                                    </p>
                                </div>
                            </div>

                            {organizationQuery.isPending && (
                                <LoadingState message="Loading payrolls..." />
                            )}

                            {organizationQuery.isError && (
                                <ErrorState
                                    message={
                                        organizationQuery.error
                                            .message
                                    }
                                />
                            )}

                            {!organizationQuery.isPending &&
                                !organizationQuery.isError &&
                                visiblePayrolls.length === 0 && (
                                    <EmptyState
                                        title="No payroll records"
                                        message={`No payrolls exist for ${formatMonth(
                                            selectedMonth,
                                        )}.`}
                                    />
                                )}

                            {!organizationQuery.isPending &&
                                !organizationQuery.isError &&
                                visiblePayrolls.length > 0 && (
                                    <div className="table-wrapper">
                                        <table className="data-table">
                                            <thead>
                                            <tr>
                                                <th>Employee</th>
                                                <th>Department</th>
                                                <th>Hours</th>
                                                <th>Hourly rate</th>
                                                <th>Gross wage</th>
                                                <th>Tax rate</th>
                                                <th>Net wage</th>
                                            </tr>
                                            </thead>

                                            <tbody>
                                            {visiblePayrolls.map(
                                                (payroll) => (
                                                    <tr
                                                        key={
                                                            payroll.employeeId
                                                        }
                                                    >
                                                        <td>
                                                            {payroll.firstName}{" "}
                                                            {payroll.lastName}
                                                        </td>

                                                        <td>
                                                            {
                                                                payroll.departmentName
                                                            }
                                                        </td>

                                                        <td>
                                                            {formatNumber(
                                                                payroll.workedHours,
                                                            )}{" "}
                                                            h
                                                        </td>

                                                        <td>
                                                            {formatCurrency(
                                                                payroll.hourlyRate,
                                                            )}
                                                        </td>

                                                        <td>
                                                            {formatCurrency(
                                                                payroll.grossWage,
                                                            )}
                                                        </td>

                                                        <td>
                                                            {formatPercentage(
                                                                payroll.taxRate,
                                                            )}
                                                        </td>

                                                        <td>
                                                            <strong>
                                                                {formatCurrency(
                                                                    payroll.netWage,
                                                                )}
                                                            </strong>
                                                        </td>
                                                    </tr>
                                                ),
                                            )}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                        </section>
                    </>
                )}

            {activeTab === "mine" &&
                hasValidMonth && (
                    <OwnPayroll
                        query={ownQuery}
                        selectedMonth={selectedMonth}
                    />
                )}
        </section>
    );
}

function OwnPayroll({
                        query,
                        selectedMonth,
                    }) {
    if (query.isPending) {
        return (
            <section className="content-card">
                <LoadingState message="Loading payroll..." />
            </section>
        );
    }

    if (query.isError) {
        return (
            <section className="content-card">
                {query.error?.status === 404 ? (
                    <EmptyState
                        title="Payroll unavailable"
                        message={`No payroll has been generated for ${formatMonth(
                            selectedMonth,
                        )}.`}
                    />
                ) : (
                    <ErrorState
                        message={query.error.message}
                    />
                )}
            </section>
        );
    }

    const payroll = query.data;

    if (!payroll) {
        return null;
    }

    const deductions =
        Number(payroll.grossWage ?? 0) -
        Number(payroll.netWage ?? 0);

    return (
        <>
            <section className="payroll-hero">
                <div>
                    <span>Net wage</span>

                    <strong>
                        {formatCurrency(payroll.netWage)}
                    </strong>

                    <p>{formatMonth(selectedMonth)}</p>
                </div>

                <div className="payroll-employee">
                    <span>Employee</span>

                    <strong>
                        {payroll.firstName}{" "}
                        {payroll.lastName}
                    </strong>

                    <p>{payroll.departmentName}</p>
                </div>
            </section>

            <div className="payroll-grid">
                <PayrollField
                    label="Worked hours"
                    value={`${formatNumber(
                        payroll.workedHours,
                    )} hours`}
                />

                <PayrollField
                    label="Hourly rate"
                    value={formatCurrency(
                        payroll.hourlyRate,
                    )}
                />

                <PayrollField
                    label="Gross wage"
                    value={formatCurrency(
                        payroll.grossWage,
                    )}
                />

                <PayrollField
                    label="Tax rate"
                    value={formatPercentage(
                        payroll.taxRate,
                    )}
                />

                <PayrollField
                    label="Deductions"
                    value={formatCurrency(deductions)}
                />

                <PayrollField
                    label="Net wage"
                    value={formatCurrency(
                        payroll.netWage,
                    )}
                    emphasized
                />
            </div>
        </>
    );
}

function PayrollField({
                          label,
                          value,
                          emphasized = false,
                      }) {
    return (
        <article
            className={
                emphasized
                    ? "payroll-field payroll-field-emphasized"
                    : "payroll-field"
            }
        >
            <span>{label}</span>
            <strong>{value}</strong>
        </article>
    );
}