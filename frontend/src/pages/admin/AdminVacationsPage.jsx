import { useMemo, useState } from "react";

import {
    useMutation,
    useQuery,
    useQueryClient,
} from "@tanstack/react-query";

import { useAuth } from "../../auth/AuthContext.jsx";

import {
    EmptyState,
    ErrorState,
    LoadingState,
    StatusBadge,
} from "../../components/ui/PageState.jsx";

import { formatDate } from "../../utils/formatters.js";

export default function AdminVacationsPage() {
    const { request } = useAuth();
    const queryClient = useQueryClient();

    const [activeTab, setActiveTab] =
        useState("organization");

    const [statusFilter, setStatusFilter] =
        useState("ALL");

    const [searchText, setSearchText] =
        useState("");

    const [reviewTarget, setReviewTarget] =
        useState(null);

    const { data: currentEmployee } = useQuery({
        queryKey: ["currentEmployee"],

        queryFn: () =>
            request("/api/employees/me"),
    });

    const organizationQuery = useQuery({
        queryKey: ["admin", "vacations", "all"],

        queryFn: () =>
            request("/api/vacations/admins/all"),
    });

    const ownQuery = useQuery({
        queryKey: ["admin", "vacations", "mine"],

        queryFn: () =>
            request("/api/vacations/me"),
    });

    const reviewMutation = useMutation({
        mutationFn: ({
                         vacationId,
                         decision,
                     }) =>
            request(
                `/api/vacations/managers/${vacationId}/${decision}`,
                {
                    method: "PATCH",
                },
            ),

        onSuccess: async () => {
            setReviewTarget(null);

            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: ["admin", "vacations"],
                }),
                queryClient.invalidateQueries({
                    queryKey: ["dashboard"],
                }),
            ]);
        },
    });

    const activeQuery =
        activeTab === "organization"
            ? organizationQuery
            : ownQuery;

    const visibleRequests = useMemo(() => {
        const normalizedSearch =
            searchText.trim().toLowerCase();

        return (activeQuery.data ?? [])
            .filter(
                (vacation) =>
                    statusFilter === "ALL" ||
                    vacation.statusId === statusFilter,
            )
            .filter((vacation) => {
                if (
                    activeTab !== "organization" ||
                    !normalizedSearch
                ) {
                    return true;
                }

                return `${vacation.employeeFirstName} ${vacation.employeeLastName}`
                    .toLowerCase()
                    .includes(normalizedSearch);
            })
            .sort((first, second) =>
                String(
                    second.requestDate ?? "",
                ).localeCompare(
                    String(first.requestDate ?? ""),
                ),
            );
    }, [
        activeQuery.data,
        statusFilter,
        searchText,
        activeTab,
    ]);

    const pendingCount = visibleRequests.filter(
        (vacation) =>
            vacation.statusId === "PENDING",
    ).length;

    function confirmReview() {
        if (!reviewTarget) {
            return;
        }

        reviewMutation.mutate({
            vacationId:
            reviewTarget.vacation.vacationId,
            decision: reviewTarget.decision,
        });
    }

    return (
        <section>
            <header className="page-header">
                <div>
                    <h1>Vacation Management</h1>

                    <p>
                        Review vacation requests from across the
                        organization.
                    </p>
                </div>

                <button
                    className="secondary-button"
                    type="button"
                    onClick={() => activeQuery.refetch()}
                    disabled={activeQuery.isFetching}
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
                    Organization requests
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
                    My requests
                </button>
            </div>

            <div className="filter-toolbar">
                <label className="filter-field">
                    <span>Status</span>

                    <select
                        value={statusFilter}
                        onChange={(event) =>
                            setStatusFilter(event.target.value)
                        }
                    >
                        <option value="ALL">
                            All statuses
                        </option>
                        <option value="PENDING">
                            Pending
                        </option>
                        <option value="APPROVED">
                            Approved
                        </option>
                        <option value="DECLINED">
                            Declined
                        </option>
                        <option value="CANCELLED">
                            Cancelled
                        </option>
                        <option value="COMPLETED">
                            Completed
                        </option>
                    </select>
                </label>

                {activeTab === "organization" && (
                    <label className="filter-field">
                        <span>Employee</span>

                        <input
                            type="search"
                            value={searchText}
                            onChange={(event) =>
                                setSearchText(event.target.value)
                            }
                            placeholder="Search employee..."
                        />
                    </label>
                )}
            </div>

            <div className="stats-grid stats-grid-three">
                <article className="stat-card">
                    <span>Visible requests</span>
                    <strong>{visibleRequests.length}</strong>
                </article>

                <article className="stat-card">
                    <span>Pending</span>
                    <strong>{pendingCount}</strong>
                </article>

                <article className="stat-card">
                    <span>Approved</span>

                    <strong>
                        {
                            visibleRequests.filter(
                                (vacation) =>
                                    vacation.statusId ===
                                    "APPROVED",
                            ).length
                        }
                    </strong>
                </article>
            </div>

            <section className="content-card">
                <div className="card-header">
                    <h2>
                        {activeTab === "organization"
                            ? "Organization vacation requests"
                            : "My vacation requests"}
                    </h2>
                </div>

                {activeQuery.isPending && (
                    <LoadingState message="Loading vacation requests..." />
                )}

                {activeQuery.isError && (
                    <ErrorState
                        message={activeQuery.error.message}
                    />
                )}

                {!activeQuery.isPending &&
                    !activeQuery.isError &&
                    visibleRequests.length === 0 && (
                        <EmptyState
                            title="No vacation requests"
                            message="No requests match the current filters."
                        />
                    )}

                {!activeQuery.isPending &&
                    !activeQuery.isError &&
                    visibleRequests.length > 0 && (
                        <div className="table-wrapper">
                            <table className="data-table">
                                <thead>
                                <tr>
                                    {activeTab ===
                                        "organization" && (
                                            <th>Employee</th>
                                        )}

                                    <th>Requested</th>
                                    <th>Vacation period</th>
                                    <th>Duration</th>
                                    <th>Reviewed by</th>
                                    <th>Status</th>

                                    {activeTab ===
                                        "organization" && (
                                            <th>Actions</th>
                                        )}
                                </tr>
                                </thead>

                                <tbody>
                                {visibleRequests.map(
                                    (vacation) => {
                                        const isOwnRequest =
                                            vacation.employeeId ===
                                            currentEmployee?.employeeId;

                                        return (
                                            <tr
                                                key={vacation.vacationId}
                                            >
                                                {activeTab ===
                                                    "organization" && (
                                                        <td>
                                                            {
                                                                vacation.employeeFirstName
                                                            }{" "}
                                                            {
                                                                vacation.employeeLastName
                                                            }
                                                        </td>
                                                    )}

                                                <td>
                                                    {formatDate(
                                                        vacation.requestDate,
                                                    )}
                                                </td>

                                                <td>
                                                    <div className="date-range-cell">
                                                        <strong>
                                                            {formatDate(
                                                                vacation.startDate,
                                                            )}
                                                        </strong>

                                                        <span>
                                to{" "}
                                                            {formatDate(
                                                                vacation.endDate,
                                                            )}
                              </span>
                                                    </div>
                                                </td>

                                                <td>
                                                    {vacation.duration} days
                                                </td>

                                                <td>
                                                    {vacation.approvedBy ||
                                                        "Not reviewed"}
                                                </td>

                                                <td>
                                                    <StatusBadge
                                                        status={
                                                            vacation.statusId
                                                        }
                                                    />
                                                </td>

                                                {activeTab ===
                                                    "organization" && (
                                                        <td>
                                                            {vacation.statusId ===
                                                            "PENDING" &&
                                                            !isOwnRequest ? (
                                                                <div className="table-actions">
                                                                    <button
                                                                        className="approve-button"
                                                                        type="button"
                                                                        onClick={() =>
                                                                            setReviewTarget({
                                                                                vacation,
                                                                                decision:
                                                                                    "approve",
                                                                            })
                                                                        }
                                                                    >
                                                                        Approve
                                                                    </button>

                                                                    <button
                                                                        className="decline-button"
                                                                        type="button"
                                                                        onClick={() =>
                                                                            setReviewTarget({
                                                                                vacation,
                                                                                decision:
                                                                                    "decline",
                                                                            })
                                                                        }
                                                                    >
                                                                        Decline
                                                                    </button>
                                                                </div>
                                                            ) : (
                                                                <span className="muted-text">
                                  —
                                </span>
                                                            )}
                                                        </td>
                                                    )}
                                            </tr>
                                        );
                                    },
                                )}
                                </tbody>
                            </table>
                        </div>
                    )}
            </section>

            {reviewTarget && (
                <div className="modal-backdrop">
                    <section
                        className="modal-card confirmation-modal"
                        role="dialog"
                        aria-modal="true"
                    >
                        <div className="confirmation-content">
                            <h2>
                                {reviewTarget.decision ===
                                "approve"
                                    ? "Approve request?"
                                    : "Decline request?"}
                            </h2>

                            <p>
                                Confirm the decision for{" "}
                                <strong>
                                    {
                                        reviewTarget.vacation
                                            .employeeFirstName
                                    }{" "}
                                    {
                                        reviewTarget.vacation
                                            .employeeLastName
                                    }
                                </strong>
                                .
                            </p>
                        </div>

                        {reviewMutation.isError && (
                            <div
                                className="alert alert-error"
                                role="alert"
                            >
                                {reviewMutation.error.message}
                            </div>
                        )}

                        <div className="modal-actions">
                            <button
                                className="secondary-button"
                                type="button"
                                onClick={() =>
                                    setReviewTarget(null)
                                }
                            >
                                Cancel
                            </button>

                            <button
                                className={
                                    reviewTarget.decision ===
                                    "approve"
                                        ? "approve-confirm-button"
                                        : "decline-confirm-button"
                                }
                                type="button"
                                onClick={confirmReview}
                                disabled={
                                    reviewMutation.isPending
                                }
                            >
                                {reviewMutation.isPending
                                    ? "Processing..."
                                    : reviewTarget.decision ===
                                    "approve"
                                        ? "Approve request"
                                        : "Decline request"}
                            </button>
                        </div>
                    </section>
                </div>
            )}
        </section>
    );
}