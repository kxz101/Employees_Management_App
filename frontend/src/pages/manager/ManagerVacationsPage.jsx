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

const EMPTY_REQUEST = {
    startDate: "",
    endDate: "",
};

export default function ManagerVacationsPage() {
    const { request } = useAuth();
    const queryClient = useQueryClient();

    const [activeTab, setActiveTab] = useState("department");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [isRequestOpen, setIsRequestOpen] = useState(false);
    const [requestForm, setRequestForm] =
        useState(EMPTY_REQUEST);

    const [formError, setFormError] = useState("");
    const [reviewTarget, setReviewTarget] = useState(null);

    const { data: currentEmployee } = useQuery({
        queryKey: ["currentEmployee"],
        queryFn: () => request("/api/employees/me"),
    });

    const ownRequestsQuery = useQuery({
        queryKey: ["manager", "vacations", "mine"],
        queryFn: () => request("/api/vacations/me"),
    });

    const departmentRequestsQuery = useQuery({
        queryKey: ["manager", "vacations", "department"],
        queryFn: () =>
            request("/api/vacations/managers/department"),
    });

    const submitMutation = useMutation({
        mutationFn: (vacationRequest) =>
            request("/api/vacations/submit", {
                method: "POST",
                body: vacationRequest,
            }),

        onSuccess: async () => {
            setIsRequestOpen(false);
            setRequestForm(EMPTY_REQUEST);
            setFormError("");

            await refreshVacationData();
        },
    });

    const reviewMutation = useMutation({
        mutationFn: ({ vacationId, decision }) =>
            request(
                `/api/vacations/managers/${vacationId}/${decision}`,
                {
                    method: "PATCH",
                },
            ),

        onSuccess: async () => {
            setReviewTarget(null);
            await refreshVacationData();
        },
    });

    async function refreshVacationData() {
        await Promise.all([
            queryClient.invalidateQueries({
                queryKey: ["manager", "vacations"],
            }),
            queryClient.invalidateQueries({
                queryKey: ["dashboard"],
            }),
        ]);
    }

    const activeQuery =
        activeTab === "department"
            ? departmentRequestsQuery
            : ownRequestsQuery;

    const visibleRequests = useMemo(() => {
        return (activeQuery.data ?? [])
            .filter(
                (vacation) =>
                    statusFilter === "ALL" ||
                    vacation.statusId === statusFilter,
            )
            .sort((firstVacation, secondVacation) =>
                String(
                    secondVacation.requestDate ?? "",
                ).localeCompare(
                    String(firstVacation.requestDate ?? ""),
                ),
            );
    }, [activeQuery.data, statusFilter]);

    const pendingCount = visibleRequests.filter(
        (vacation) => vacation.statusId === "PENDING",
    ).length;

    const approvedCount = visibleRequests.filter(
        (vacation) => vacation.statusId === "APPROVED",
    ).length;

    function openRequestModal() {
        setRequestForm(EMPTY_REQUEST);
        setFormError("");
        submitMutation.reset();
        setIsRequestOpen(true);
    }

    function closeRequestModal() {
        if (submitMutation.isPending) {
            return;
        }

        setIsRequestOpen(false);
        setRequestForm(EMPTY_REQUEST);
        setFormError("");
        submitMutation.reset();
    }

    function handleRequestChange(event) {
        const { name, value } = event.target;

        setRequestForm((currentForm) => ({
            ...currentForm,
            [name]: value,
        }));
    }

    function handleVacationSubmit(event) {
        event.preventDefault();
        setFormError("");

        if (
            !requestForm.startDate ||
            !requestForm.endDate
        ) {
            setFormError(
                "Select both a start date and an end date.",
            );
            return;
        }

        if (requestForm.endDate < requestForm.startDate) {
            setFormError(
                "The end date cannot be before the start date.",
            );
            return;
        }

        if (!currentEmployee?.employeeId) {
            setFormError(
                "Your employee profile could not be loaded.",
            );
            return;
        }

        submitMutation.mutate({
            employeeId: currentEmployee.employeeId,
            startDate: requestForm.startDate,
            endDate: requestForm.endDate,
        });
    }

    function confirmReview() {
        if (!reviewTarget) {
            return;
        }

        reviewMutation.mutate({
            vacationId: reviewTarget.vacation.vacationId,
            decision: reviewTarget.decision,
        });
    }

    return (
        <section>
            <header className="page-header">
                <div>
                    <h1>Vacation Management</h1>

                    <p>
                        Review department requests and manage your own
                        vacations.
                    </p>
                </div>

                <div className="page-header-actions">
                    <button
                        className="secondary-button"
                        type="button"
                        onClick={() => activeQuery.refetch()}
                        disabled={activeQuery.isPending}
                    >
                        Refresh
                    </button>

                    <button
                        className="primary-button"
                        type="button"
                        onClick={openRequestModal}
                    >
                        Request vacation
                    </button>
                </div>
            </header>

            <div className="page-tabs" role="tablist">
                <button
                    className={
                        activeTab === "department"
                            ? "page-tab active"
                            : "page-tab"
                    }
                    type="button"
                    onClick={() => setActiveTab("department")}
                >
                    Department requests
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
                    <strong>{approvedCount}</strong>
                </article>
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
                        <option value="ALL">All statuses</option>
                        <option value="PENDING">Pending</option>
                        <option value="APPROVED">Approved</option>
                        <option value="DECLINED">Declined</option>
                        <option value="CANCELLED">Cancelled</option>
                        <option value="COMPLETED">Completed</option>
                    </select>
                </label>
            </div>

            <section className="content-card">
                <div className="card-header">
                    <div>
                        <h2>
                            {activeTab === "department"
                                ? "Department vacation requests"
                                : "My vacation requests"}
                        </h2>

                        <p>
                            {activeTab === "department"
                                ? "Approve or decline pending requests from your team."
                                : "Track the status of your own requests."}
                        </p>
                    </div>
                </div>

                {activeQuery.isPending && (
                    <LoadingState message="Loading vacation requests..." />
                )}

                {activeQuery.isError && (
                    <ErrorState message={activeQuery.error.message} />
                )}

                {!activeQuery.isPending &&
                    !activeQuery.isError &&
                    visibleRequests.length === 0 && (
                        <EmptyState
                            title="No vacation requests"
                            message="No requests match the selected status."
                        />
                    )}

                {!activeQuery.isPending &&
                    !activeQuery.isError &&
                    visibleRequests.length > 0 && (
                        <div className="table-wrapper">
                            <table className="data-table">
                                <thead>
                                <tr>
                                    {activeTab === "department" && (
                                        <th>Employee</th>
                                    )}

                                    <th>Requested</th>
                                    <th>Vacation period</th>
                                    <th>Duration</th>
                                    <th>Reviewed by</th>
                                    <th>Status</th>

                                    {activeTab === "department" && (
                                        <th>Actions</th>
                                    )}
                                </tr>
                                </thead>

                                <tbody>
                                {visibleRequests.map((vacation) => {
                                    const isOwnRequest =
                                        vacation.employeeId ===
                                        currentEmployee?.employeeId;

                                    return (
                                        <tr key={vacation.vacationId}>
                                            {activeTab === "department" && (
                                                <td>
                                                    <div className="employee-cell">
                                                        <strong>
                                                            {
                                                                vacation.employeeFirstName
                                                            }{" "}
                                                            {vacation.employeeLastName}
                                                        </strong>

                                                        {isOwnRequest && (
                                                            <span>Your request</span>
                                                        )}
                                                    </div>
                                                </td>
                                            )}

                                            <td>
                                                {formatDate(vacation.requestDate)}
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
                                                        {formatDate(vacation.endDate)}
                            </span>
                                                </div>
                                            </td>

                                            <td>
                                                {vacation.duration} day
                                                {vacation.duration === 1
                                                    ? ""
                                                    : "s"}
                                            </td>

                                            <td>
                                                {vacation.approvedBy ||
                                                    "Not reviewed"}
                                            </td>

                                            <td>
                                                <StatusBadge
                                                    status={vacation.statusId}
                                                />
                                            </td>

                                            {activeTab === "department" && (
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
                                                                        decision: "approve",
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
                                                                        decision: "decline",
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
                                })}
                                </tbody>
                            </table>
                        </div>
                    )}
            </section>

            {isRequestOpen && (
                <div className="modal-backdrop">
                    <section
                        className="modal-card"
                        role="dialog"
                        aria-modal="true"
                    >
                        <div className="modal-header">
                            <div>
                                <h2>Request vacation</h2>
                                <p>
                                    Submit a vacation request for yourself.
                                </p>
                            </div>

                            <button
                                className="modal-close-button"
                                type="button"
                                onClick={closeRequestModal}
                            >
                                ×
                            </button>
                        </div>

                        <form
                            className="modal-form"
                            onSubmit={handleVacationSubmit}
                        >
                            <label className="form-field">
                                <span>Start date</span>

                                <input
                                    name="startDate"
                                    type="date"
                                    value={requestForm.startDate}
                                    onChange={handleRequestChange}
                                />
                            </label>

                            <label className="form-field">
                                <span>End date</span>

                                <input
                                    name="endDate"
                                    type="date"
                                    min={requestForm.startDate || undefined}
                                    value={requestForm.endDate}
                                    onChange={handleRequestChange}
                                />
                            </label>

                            {(formError || submitMutation.isError) && (
                                <div className="alert alert-error">
                                    {formError ||
                                        submitMutation.error?.message}
                                </div>
                            )}

                            <div className="modal-actions">
                                <button
                                    className="secondary-button"
                                    type="button"
                                    onClick={closeRequestModal}
                                >
                                    Cancel
                                </button>

                                <button
                                    className="primary-button"
                                    type="submit"
                                    disabled={submitMutation.isPending}
                                >
                                    {submitMutation.isPending
                                        ? "Submitting..."
                                        : "Submit request"}
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            )}

            {reviewTarget && (
                <div className="modal-backdrop">
                    <section
                        className="modal-card confirmation-modal"
                        role="dialog"
                        aria-modal="true"
                    >
                        <div className="confirmation-content">
                            <h2>
                                {reviewTarget.decision === "approve"
                                    ? "Approve request?"
                                    : "Decline request?"}
                            </h2>

                            <p>
                                This will{" "}
                                {reviewTarget.decision === "approve"
                                    ? "approve"
                                    : "decline"}{" "}
                                the vacation request from{" "}
                                <strong>
                                    {
                                        reviewTarget.vacation
                                            .employeeFirstName
                                    }{" "}
                                    {reviewTarget.vacation.employeeLastName}
                                </strong>
                                .
                            </p>
                        </div>

                        {reviewMutation.isError && (
                            <div className="alert alert-error">
                                {reviewMutation.error.message}
                            </div>
                        )}

                        <div className="modal-actions confirmation-actions">
                            <button
                                className="secondary-button"
                                type="button"
                                onClick={() => setReviewTarget(null)}
                                disabled={reviewMutation.isPending}
                            >
                                Cancel
                            </button>

                            <button
                                className={
                                    reviewTarget.decision === "approve"
                                        ? "approve-confirm-button"
                                        : "decline-confirm-button"
                                }
                                type="button"
                                onClick={confirmReview}
                                disabled={reviewMutation.isPending}
                            >
                                {reviewMutation.isPending
                                    ? "Processing..."
                                    : reviewTarget.decision === "approve"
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