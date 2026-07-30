import {
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    useMutation,
    useQuery,
    useQueryClient,
} from "@tanstack/react-query";

import { useAuth } from "../auth/AuthContext.jsx";
import { formatDate } from "../utils/formatters.js";

const EMPTY_FORM = {
    startDate: "",
    endDate: "",
};

export default function VacationsPage() {
    const { request } = useAuth();
    const queryClient = useQueryClient();

    const [statusFilter, setStatusFilter] =
        useState("ALL");

    const [isFormOpen, setIsFormOpen] =
        useState(false);

    const [formData, setFormData] =
        useState(EMPTY_FORM);

    const [formError, setFormError] =
        useState("");

    const {
        data: currentEmployee,
        isPending: isEmployeeLoading,
    } = useQuery({
        queryKey: ["currentEmployee"],
        queryFn: () => request("/api/employees/me"),
    });

    const {
        data: vacations = [],
        isPending,
        isError,
        error,
        refetch,
    } = useQuery({
        queryKey: ["vacations", "me"],
        queryFn: () => request("/api/vacations/me"),
    });

    const createVacationMutation = useMutation({
        mutationFn: (vacationRequest) =>
            request("/api/vacations/submit", {
                method: "POST",
                body: vacationRequest,
            }),

        onSuccess: async () => {
            closeForm();

            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: ["vacations", "me"],
                }),
                queryClient.invalidateQueries({
                    queryKey: ["dashboard"],
                }),
            ]);
        },
    });

    useEffect(() => {
        function handleEscape(event) {
            if (
                event.key === "Escape" &&
                isFormOpen &&
                !createVacationMutation.isPending
            ) {
                closeForm();
            }
        }

        document.addEventListener(
            "keydown",
            handleEscape,
        );

        return () => {
            document.removeEventListener(
                "keydown",
                handleEscape,
            );
        };
    }, [
        isFormOpen,
        createVacationMutation.isPending,
    ]);

    const visibleVacations = useMemo(() => {
        return vacations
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
    }, [vacations, statusFilter]);

    const pendingCount = vacations.filter(
        (vacation) =>
            vacation.statusId === "PENDING",
    ).length;

    const approvedCount = vacations.filter(
        (vacation) =>
            vacation.statusId === "APPROVED",
    ).length;

    const approvedDays = vacations
        .filter(
            (vacation) =>
                vacation.statusId === "APPROVED",
        )
        .reduce(
            (sum, vacation) =>
                sum + Number(vacation.duration ?? 0),
            0,
        );

    function openForm() {
        setFormData(EMPTY_FORM);
        setFormError("");
        createVacationMutation.reset();
        setIsFormOpen(true);
    }

    function closeForm() {
        if (createVacationMutation.isPending) {
            return;
        }

        setIsFormOpen(false);
        setFormData(EMPTY_FORM);
        setFormError("");
        createVacationMutation.reset();
    }

    function handleFormChange(event) {
        const { name, value } = event.target;

        setFormData((currentForm) => ({
            ...currentForm,
            [name]: value,
        }));
    }

    function handleSubmit(event) {
        event.preventDefault();
        setFormError("");

        if (
            !formData.startDate ||
            !formData.endDate
        ) {
            setFormError(
                "Select both a start date and an end date.",
            );

            return;
        }

        if (
            formData.endDate < formData.startDate
        ) {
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

        createVacationMutation.mutate({
            employeeId: currentEmployee.employeeId,
            startDate: formData.startDate,
            endDate: formData.endDate,
        });
    }

    return (
        <section>
            <header className="page-header">
                <div>
                    <h1>My Vacations</h1>

                    <p>
                        Submit vacation requests and follow their
                        approval status.
                    </p>
                </div>

                <div className="page-header-actions">
                    <button
                        className="secondary-button"
                        type="button"
                        onClick={() => refetch()}
                        disabled={isPending}
                    >
                        Refresh
                    </button>

                    <button
                        className="primary-button"
                        type="button"
                        onClick={openForm}
                        disabled={isEmployeeLoading}
                    >
                        Request vacation
                    </button>
                </div>
            </header>

            <div className="stats-grid stats-grid-three">
                <article className="stat-card">
                    <span>Total requests</span>
                    <strong>{vacations.length}</strong>
                </article>

                <article className="stat-card">
                    <span>Pending requests</span>
                    <strong>{pendingCount}</strong>
                </article>

                <article className="stat-card">
                    <span>Approved days</span>
                    <strong>{approvedDays}</strong>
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
            </div>

            <section className="content-card">
                <div className="card-header">
                    <div>
                        <h2>Vacation requests</h2>

                        <p>
                            {approvedCount} approved request
                            {approvedCount === 1 ? "" : "s"}.
                        </p>
                    </div>
                </div>

                {isPending && (
                    <LoadingState message="Loading vacation requests..." />
                )}

                {isError && (
                    <ErrorState message={error.message} />
                )}

                {!isPending &&
                    !isError &&
                    visibleVacations.length === 0 && (
                        <EmptyState
                            title="No vacation requests"
                            message="You have no requests matching the selected status."
                        />
                    )}

                {!isPending &&
                    !isError &&
                    visibleVacations.length > 0 && (
                        <div className="table-wrapper">
                            <table className="data-table">
                                <thead>
                                <tr>
                                    <th>Requested</th>
                                    <th>Vacation period</th>
                                    <th>Duration</th>
                                    <th>Reviewed by</th>
                                    <th>Status</th>
                                </tr>
                                </thead>

                                <tbody>
                                {visibleVacations.map(
                                    (vacation) => (
                                        <tr key={vacation.vacationId}>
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
                                                {vacation.duration ?? 0}{" "}
                                                day
                                                {vacation.duration === 1
                                                    ? ""
                                                    : "s"}
                                            </td>

                                            <td>
                                                {vacation.approvedBy ||
                                                    "Not reviewed"}
                                            </td>

                                            <td>
                          <span
                              className={[
                                  "status-badge",
                                  `status-${vacation.statusId?.toLowerCase()}`,
                              ].join(" ")}
                          >
                            {vacation.statusId ??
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

            {isFormOpen && (
                <div
                    className="modal-backdrop"
                    role="presentation"
                    onMouseDown={(event) => {
                        if (
                            event.target === event.currentTarget
                        ) {
                            closeForm();
                        }
                    }}
                >
                    <section
                        className="modal-card"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="vacation-dialog-title"
                    >
                        <div className="modal-header">
                            <div>
                                <h2 id="vacation-dialog-title">
                                    Request vacation
                                </h2>

                                <p>
                                    Select the first and final day of
                                    your vacation.
                                </p>
                            </div>

                            <button
                                className="modal-close-button"
                                type="button"
                                onClick={closeForm}
                                aria-label="Close vacation form"
                            >
                                ×
                            </button>
                        </div>

                        <form
                            className="modal-form"
                            onSubmit={handleSubmit}
                        >
                            <label className="form-field">
                                <span>Start date</span>

                                <input
                                    name="startDate"
                                    type="date"
                                    value={formData.startDate}
                                    onChange={handleFormChange}
                                    disabled={
                                        createVacationMutation.isPending
                                    }
                                />
                            </label>

                            <label className="form-field">
                                <span>End date</span>

                                <input
                                    name="endDate"
                                    type="date"
                                    value={formData.endDate}
                                    min={
                                        formData.startDate ||
                                        undefined
                                    }
                                    onChange={handleFormChange}
                                    disabled={
                                        createVacationMutation.isPending
                                    }
                                />
                            </label>

                            {(formError ||
                                createVacationMutation.isError) && (
                                <div
                                    className="alert alert-error"
                                    role="alert"
                                >
                                    {formError ||
                                        createVacationMutation.error
                                            ?.message}
                                </div>
                            )}

                            <div className="modal-actions">
                                <button
                                    className="secondary-button"
                                    type="button"
                                    onClick={closeForm}
                                    disabled={
                                        createVacationMutation.isPending
                                    }
                                >
                                    Cancel
                                </button>

                                <button
                                    className="primary-button"
                                    type="submit"
                                    disabled={
                                        createVacationMutation.isPending
                                    }
                                >
                                    {createVacationMutation.isPending
                                        ? "Submitting..."
                                        : "Submit request"}
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            )}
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