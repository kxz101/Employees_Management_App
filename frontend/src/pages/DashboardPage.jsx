import { useQuery } from "@tanstack/react-query";

import { useAuth } from "../auth/AuthContext.jsx";

function formatDate(value) {
    if (!value) {
        return "—";
    }

    const date = new Date(`${value}T00:00:00`);

    return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(date);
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

export default function DashboardPage() {
    const { role, request } = useAuth();

    const endpoint =
        role === "ADMIN"
            ? "/api/dashboard/admins"
            : "/api/dashboard/me";

    const {
        data: activities = [],
        isPending,
        isError,
        error,
        refetch,
    } = useQuery({
        queryKey: ["dashboard", role],
        queryFn: () => request(endpoint),
        enabled: Boolean(role),
    });

    const pendingCount = activities.filter(
        (activity) =>
            activity.status === "PENDING",
    ).length;

    const approvedCount = activities.filter(
        (activity) =>
            activity.status === "APPROVED",
    ).length;

    const completedCount = activities.filter(
        (activity) =>
            activity.status === "COMPLETED",
    ).length;

    return (
        <section>
            <header className="page-header">
                <div>
                    <h1>Dashboard</h1>

                    <p>
                        {role === "ADMIN"
                            ? "Organization-wide activity overview."
                            : `Your recent activity as ${formatRole(role)}.`}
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

            <div className="stats-grid">
                <article className="stat-card">
                    <span>Total activities</span>
                    <strong>
                        {activities.length}
                    </strong>
                </article>

                <article className="stat-card">
                    <span>Pending</span>
                    <strong>{pendingCount}</strong>
                </article>

                <article className="stat-card">
                    <span>Approved</span>
                    <strong>{approvedCount}</strong>
                </article>

                <article className="stat-card">
                    <span>Completed</span>
                    <strong>{completedCount}</strong>
                </article>
            </div>

            <section className="content-card">
                <div className="card-header">
                    <div>
                        <h2>Recent activity</h2>

                        <p>
                            Shifts, vacation requests,
                            payrolls, and other activity.
                        </p>
                    </div>
                </div>

                {isPending && (
                    <div className="content-state">
                        <div className="loading-spinner" />
                        <p>Loading activities...</p>
                    </div>
                )}

                {isError && (
                    <div className="content-state">
                        <div
                            className="alert alert-error"
                            role="alert"
                        >
                            {error.message}
                        </div>

                        <button
                            className="secondary-button"
                            type="button"
                            onClick={() => refetch()}
                        >
                            Try again
                        </button>
                    </div>
                )}

                {!isPending &&
                    !isError &&
                    activities.length === 0 && (
                        <div className="content-state">
                            <h3>No recent activity</h3>

                            <p>
                                Activity will appear here
                                when records are created.
                            </p>
                        </div>
                    )}

                {!isPending &&
                    !isError &&
                    activities.length > 0 && (
                        <div className="table-wrapper">
                            <table className="data-table">
                                <thead>
                                <tr>
                                    {role === "ADMIN" && (
                                        <th>Employee</th>
                                    )}

                                    <th>Type</th>
                                    <th>Activity</th>
                                    <th>Date</th>
                                    <th>Status</th>
                                </tr>
                                </thead>

                                <tbody>
                                {activities.map(
                                    (activity) => (
                                        <tr
                                            key={`${activity.activityType}-${activity.activityId}`}
                                        >
                                            {role === "ADMIN" && (
                                                <td>
                                                    <div className="employee-cell">
                                                        <strong>
                                                            {activity.employeeName}
                                                        </strong>

                                                        <span>
                                                                 ID #{activity.employeeId}
                                                        </span>
                                                    </div>
                                                </td>
                                            )}

                                            <td>
                                                {
                                                    activity.activityType
                                                }
                                            </td>

                                            <td>
                                                {
                                                    activity.activity
                                                }
                                            </td>

                                            <td>
                                                {formatDate(
                                                    activity.activityDate,
                                                )}
                                            </td>

                                            <td>
                                                    <span
                                                        className={`status-badge status-${activity.status?.toLowerCase()}`}
                                                    >
                                                        {activity.status ??
                                                            "UNKNOWN"}
                                                    </span>
                                            </td>
                                        </tr>
                                    ),
                                )}
                                </tbody>
                            </table>
                        </div>
                    )}
            </section>
        </section>
    );
}