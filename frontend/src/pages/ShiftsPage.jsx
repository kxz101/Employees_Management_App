import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { useAuth } from "../auth/AuthContext.jsx";
import {
    formatDate,
    formatNumber,
    formatTime,
    getCurrentMonthValue,
} from "../utils/formatters.js";

export default function ShiftsPage() {
    const { request } = useAuth();

    const [selectedMonth, setSelectedMonth] =
        useState(getCurrentMonthValue());

    const {
        data: shifts = [],
        isPending,
        isError,
        error,
        refetch,
    } = useQuery({
        queryKey: ["shifts", "me"],
        queryFn: () => request("/api/shifts/me"),
    });

    const visibleShifts = useMemo(() => {
        return shifts
            .filter((shift) =>
                shift.shiftDate?.startsWith(selectedMonth),
            )
            .sort((firstShift, secondShift) => {
                const firstValue =
                    `${firstShift.shiftDate}T` +
                    `${firstShift.startTime ?? "00:00:00"}`;

                const secondValue =
                    `${secondShift.shiftDate}T` +
                    `${secondShift.startTime ?? "00:00:00"}`;

                return firstValue.localeCompare(secondValue);
            });
    }, [shifts, selectedMonth]);

    const totalHours = visibleShifts.reduce(
        (sum, shift) =>
            sum + Number(shift.shiftTime ?? 0),
        0,
    );

    const upcomingCount = visibleShifts.filter(
        (shift) => {
            if (!shift.shiftDate || !shift.startTime) {
                return false;
            }

            const shiftDateTime = new Date(
                `${shift.shiftDate}T${shift.startTime}`,
            );

            return shiftDateTime >= new Date();
        },
    ).length;

    const completedCount = visibleShifts.filter(
        (shift) => shift.status === "COMPLETED",
    ).length;

    return (
        <section>
            <header className="page-header">
                <div>
                    <h1>My Shifts</h1>

                    <p>
                        View your assigned work schedule and monthly
                        hours.
                    </p>
                </div>

                <button
                    className="secondary-button"
                    type="button"
                    onClick={() => refetch()}
                    disabled={isPending}
                >
                    Refresh
                </button>
            </header>

            <div className="filter-toolbar">
                <label className="filter-field">
                    <span>Month</span>

                    <input
                        type="month"
                        value={selectedMonth}
                        onChange={(event) =>
                            setSelectedMonth(event.target.value)
                        }
                    />
                </label>
            </div>

            <div className="stats-grid stats-grid-three">
                <article className="stat-card">
                    <span>Scheduled shifts</span>
                    <strong>{visibleShifts.length}</strong>
                </article>

                <article className="stat-card">
                    <span>Upcoming shifts</span>
                    <strong>{upcomingCount}</strong>
                </article>

                <article className="stat-card">
                    <span>Scheduled hours</span>
                    <strong>
                        {formatNumber(totalHours)} h
                    </strong>
                </article>
            </div>

            <section className="content-card">
                <div className="card-header">
                    <div>
                        <h2>Shift schedule</h2>

                        <p>
                            {completedCount} completed shift
                            {completedCount === 1 ? "" : "s"} in the
                            selected month.
                        </p>
                    </div>
                </div>

                {isPending && (
                    <LoadingState message="Loading shifts..." />
                )}

                {isError && (
                    <ErrorState message={error.message} />
                )}

                {!isPending &&
                    !isError &&
                    visibleShifts.length === 0 && (
                        <EmptyState
                            title="No shifts scheduled"
                            message="You have no assigned shifts for the selected month."
                        />
                    )}

                {!isPending &&
                    !isError &&
                    visibleShifts.length > 0 && (
                        <div className="table-wrapper">
                            <table className="data-table">
                                <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Start</th>
                                    <th>End</th>
                                    <th>Duration</th>
                                    <th>Status</th>
                                </tr>
                                </thead>

                                <tbody>
                                {visibleShifts.map((shift) => (
                                    <tr key={shift.shiftId}>
                                        <td>
                                            {formatDate(shift.shiftDate)}
                                        </td>

                                        <td>
                                            {formatTime(shift.startTime)}
                                        </td>

                                        <td>
                                            {formatTime(shift.endTime)}
                                        </td>

                                        <td>
                                            {formatNumber(
                                                shift.shiftTime,
                                            )}{" "}
                                            hours
                                        </td>

                                        <td>
                        <span
                            className={[
                                "status-badge",
                                `status-${shift.status?.toLowerCase()}`,
                            ].join(" ")}
                        >
                          {shift.status ?? "UNKNOWN"}
                        </span>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    )}
            </section>
        </section>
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