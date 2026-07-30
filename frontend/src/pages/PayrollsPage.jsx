import {
    useEffect,
    useState,
} from "react";

import { useQuery } from "@tanstack/react-query";

import { useAuth } from "../auth/AuthContext.jsx";

import {
    formatCurrency,
    formatMonth,
    formatNumber,
    formatPercentage,
} from "../utils/formatters.js";

export default function PayrollsPage() {
    const { request } = useAuth();

    const [selectedMonth, setSelectedMonth] =
        useState("");

    const [
        hasSelectedMonthManually,
        setHasSelectedMonthManually,
    ] = useState(false);

    const {
        data: currentEmployee,
    } = useQuery({
        queryKey: ["currentEmployee"],

        queryFn: () =>
            request("/api/employees/me"),
    });

    const latestPayrollQuery = useQuery({
        queryKey: [
            "payrolls",
            "me",
            "latest",
        ],

        queryFn: () =>
            request("/api/payrolls/me/latest"),

        retry: false,
    });

    const monthlyPayrollQuery = useQuery({
        queryKey: [
            "payrolls",
            "me",
            selectedMonth,
        ],

        queryFn: () =>
            request(
                `/api/payrolls/me?month=${encodeURIComponent(
                    selectedMonth,
                )}`,
            ),

        enabled:
            Boolean(selectedMonth) &&
            hasSelectedMonthManually,

        retry: false,
    });

    useEffect(() => {
        const payrollMonth =
            latestPayrollQuery.data?.payrollMonth;

        if (
            payrollMonth &&
            !selectedMonth
        ) {
            setSelectedMonth(
                payrollMonth.slice(0, 7),
            );
        }
    }, [
        latestPayrollQuery.data,
        selectedMonth,
    ]);

    const activeQuery =
        hasSelectedMonthManually
            ? monthlyPayrollQuery
            : latestPayrollQuery;

    const payroll = activeQuery.data;
    const isPending = activeQuery.isPending;
    const isError = activeQuery.isError;
    const error = activeQuery.error;

    const payrollNotFound =
        isError && error?.status === 404;

    const deductions = payroll
        ? Number(payroll.grossWage ?? 0) -
        Number(payroll.netWage ?? 0)
        : 0;

    function handleMonthChange(event) {
        setSelectedMonth(event.target.value);

        setHasSelectedMonthManually(true);
    }

    function handleRefresh() {
        activeQuery.refetch();
    }

    function getMissingPayrollMessage() {
        if (!selectedMonth) {
            return "No payroll records are available yet.";
        }

        const employeeHireMonth =
            currentEmployee?.hireDate?.slice(0, 7);

        if (
            employeeHireMonth &&
            selectedMonth < employeeHireMonth
        ) {
            return `You had not started working yet in ${formatMonth(
                selectedMonth,
            )}.`;
        }

        return `No payroll has been generated for ${formatMonth(
            selectedMonth,
        )}.`;
    }

    return (
        <section>
            <header className="page-header">
                <div>
                    <h1>My Payroll</h1>

                    <p>
                        Review your monthly hours,
                        gross wage, deductions, and
                        net wage.
                    </p>
                </div>

                <button
                    className="secondary-button"
                    type="button"
                    onClick={handleRefresh}
                    disabled={isPending}
                >
                    Refresh
                </button>
            </header>

            <div className="filter-toolbar">
                <label className="filter-field">
                    <span>Payroll month</span>

                    <input
                        type="month"
                        value={selectedMonth}
                        onChange={handleMonthChange}
                        disabled={
                            latestPayrollQuery.isPending
                        }
                    />
                </label>

                {!hasSelectedMonthManually &&
                    payroll && (
                        <span className="latest-payroll-label">
              Latest available payroll
            </span>
                    )}
            </div>

            {isPending && (
                <section className="content-card">
                    <LoadingState message="Loading payroll..." />
                </section>
            )}

            {payrollNotFound && (
                <section className="content-card">
                    <EmptyState
                        title="Payroll unavailable"
                        message={getMissingPayrollMessage()}
                    />
                </section>
            )}

            {isError && !payrollNotFound && (
                <section className="content-card">
                    <ErrorState
                        message={error.message}
                    />
                </section>
            )}

            {!isPending &&
                !isError &&
                payroll && (
                    <>
                        <section className="payroll-hero">
                            <div>
                                <span>Net wage</span>

                                <strong>
                                    {formatCurrency(
                                        payroll.netWage,
                                    )}
                                </strong>

                                <p>
                                    {formatMonth(
                                        payroll.payrollMonth.slice(
                                            0,
                                            7,
                                        ),
                                    )}
                                </p>
                            </div>

                            <div className="payroll-employee">
                                <span>Employee</span>

                                <strong>
                                    {payroll.firstName}{" "}
                                    {payroll.lastName}
                                </strong>

                                <p>
                                    {payroll.departmentName}
                                </p>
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
                                value={formatCurrency(
                                    deductions,
                                )}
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
                )}
        </section>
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

function EmptyState({
                        title,
                        message,
                    }) {
    return (
        <div className="content-state">
            <h3>{title}</h3>
            <p>{message}</p>
        </div>
    );
}