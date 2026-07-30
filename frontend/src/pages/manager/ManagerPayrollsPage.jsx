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

export default function ManagerPayrollsPage() {
    const { request } = useAuth();

    const [activeTab, setActiveTab] =
        useState("department");

    const [selectedMonth, setSelectedMonth] =
        useState(getCurrentMonthValue());

    const hasValidSelectedMonth =
        /^\d{4}-(0[1-9]|1[0-2])$/.test(
            selectedMonth,
        );

    const {
        data: currentEmployee,
        isPending: isEmployeeLoading,
        isError: isEmployeeError,
        error: employeeError,
    } = useQuery({
        queryKey: ["currentEmployee"],

        queryFn: () =>
            request("/api/employees/me"),
    });

    const ownPayrollQuery = useQuery({
        queryKey: [
            "manager",
            "payroll",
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
            hasValidSelectedMonth,

        retry: false,
    });

    const departmentPayrollQuery = useQuery({
        queryKey: [
            "manager",
            "payroll",
            "department",
            currentEmployee?.departmentId,
            selectedMonth,
        ],

        queryFn: () =>
            request(
                `/api/payrolls/managers/departments/` +
                `${currentEmployee.departmentId}` +
                `?month=${encodeURIComponent(
                    selectedMonth,
                )}`,
            ),

        enabled:
            activeTab === "department" &&
            Boolean(currentEmployee?.departmentId) &&
            hasValidSelectedMonth,

        retry: false,
    });

    const departmentPayrolls =
        departmentPayrollQuery.data ?? [];

    const totals = useMemo(() => {
        return departmentPayrolls.reduce(
            (result, payroll) => ({
                workedHours:
                    result.workedHours +
                    Number(payroll.workedHours ?? 0),

                grossWage:
                    result.grossWage +
                    Number(payroll.grossWage ?? 0),

                netWage:
                    result.netWage +
                    Number(payroll.netWage ?? 0),
            }),
            {
                workedHours: 0,
                grossWage: 0,
                netWage: 0,
            },
        );
    }, [departmentPayrolls]);

    function handleRefresh() {
        if (!hasValidSelectedMonth) {
            return;
        }

        if (activeTab === "department") {
            departmentPayrollQuery.refetch();
            return;
        }

        ownPayrollQuery.refetch();
    }

    const activeQueryIsLoading =
        activeTab === "department"
            ? departmentPayrollQuery.isFetching
            : ownPayrollQuery.isFetching;

    if (isEmployeeLoading) {
        return (
            <section className="content-card">
                <LoadingState message="Loading department..." />
            </section>
        );
    }

    if (isEmployeeError) {
        return (
            <section className="content-card">
                <ErrorState
                    message={employeeError.message}
                />
            </section>
        );
    }

    return (
        <section>
            <header className="page-header">
                <div>
                    <h1>Payroll Overview</h1>

                    <p>
                        Review your payroll and monthly department
                        payroll records.
                    </p>
                </div>

                <button
                    className="secondary-button"
                    type="button"
                    onClick={handleRefresh}
                    disabled={
                        !hasValidSelectedMonth ||
                        activeQueryIsLoading
                    }
                >
                    Refresh
                </button>
            </header>

            <div className="page-tabs">
                <button
                    className={
                        activeTab === "department"
                            ? "page-tab active"
                            : "page-tab"
                    }
                    type="button"
                    onClick={() =>
                        setActiveTab("department")
                    }
                >
                    Department payrolls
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
            </div>

            {!hasValidSelectedMonth && (
                <section className="content-card">
                    <EmptyState
                        title="Select a payroll month"
                        message="Choose a complete month and year to view payroll records."
                    />
                </section>
            )}

            {activeTab === "department" &&
                hasValidSelectedMonth && (
                    <>
                        <div className="stats-grid stats-grid-three">
                            <article className="stat-card">
                                <span>Payroll records</span>

                                <strong>
                                    {departmentPayrolls.length}
                                </strong>
                            </article>

                            <article className="stat-card">
                                <span>Total worked hours</span>

                                <strong>
                                    {formatNumber(
                                        totals.workedHours,
                                    )}{" "}
                                    h
                                </strong>
                            </article>

                            <article className="stat-card">
                                <span>Total net wages</span>

                                <strong>
                                    {formatCurrency(
                                        totals.netWage,
                                    )}
                                </strong>
                            </article>
                        </div>

                        <section className="content-card">
                            <div className="card-header">
                                <div>
                                    <h2>Department payrolls</h2>

                                    <p>
                                        {currentEmployee.departmentName} ·{" "}
                                        {formatMonth(selectedMonth)}
                                    </p>
                                </div>
                            </div>

                            {departmentPayrollQuery.isPending && (
                                <LoadingState message="Loading payrolls..." />
                            )}

                            {departmentPayrollQuery.isError && (
                                <ErrorState
                                    message={
                                        departmentPayrollQuery.error
                                            .message
                                    }
                                />
                            )}

                            {!departmentPayrollQuery.isPending &&
                                !departmentPayrollQuery.isError &&
                                departmentPayrolls.length === 0 && (
                                    <EmptyState
                                        title="No payroll records"
                                        message={`No department payrolls exist for ${formatMonth(
                                            selectedMonth,
                                        )}.`}
                                    />
                                )}

                            {!departmentPayrollQuery.isPending &&
                                !departmentPayrollQuery.isError &&
                                departmentPayrolls.length > 0 && (
                                    <div className="table-wrapper">
                                        <table className="data-table">
                                            <thead>
                                            <tr>
                                                <th>Employee</th>
                                                <th>Worked hours</th>
                                                <th>Hourly rate</th>
                                                <th>Gross wage</th>
                                                <th>Tax rate</th>
                                                <th>Net wage</th>
                                            </tr>
                                            </thead>

                                            <tbody>
                                            {departmentPayrolls.map(
                                                (payroll) => (
                                                    <tr
                                                        key={
                                                            payroll.employeeId
                                                        }
                                                    >
                                                        <td>
                                                            <div className="employee-cell">
                                                                <strong>
                                                                    {
                                                                        payroll.firstName
                                                                    }{" "}
                                                                    {payroll.lastName}
                                                                </strong>

                                                                <span>
                                    ID #
                                                                    {
                                                                        payroll.employeeId
                                                                    }
                                  </span>
                                                            </div>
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
                hasValidSelectedMonth && (
                    <OwnPayroll
                        query={ownPayrollQuery}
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
    const payroll = query.data;

    if (query.isPending) {
        return (
            <section className="content-card">
                <LoadingState message="Loading payroll..." />
            </section>
        );
    }

    if (query.isError) {
        if (query.error?.status === 404) {
            return (
                <section className="content-card">
                    <EmptyState
                        title="Payroll unavailable"
                        message={`No payroll has been generated for ${formatMonth(
                            selectedMonth,
                        )}.`}
                    />
                </section>
            );
        }

        return (
            <section className="content-card">
                <ErrorState
                    message={query.error.message}
                />
            </section>
        );
    }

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
                    value={`${formatCurrency(
                        payroll.hourlyRate,
                    )} / hour`}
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