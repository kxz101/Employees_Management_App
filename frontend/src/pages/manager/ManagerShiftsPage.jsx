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

import {
    formatDate,
    formatNumber,
    formatTime,
    getCurrentMonthValue,
} from "../../utils/formatters.js";

const EMPTY_SHIFT = {
    employeeId: "",
    shiftDate: "",
    startTime: "",
    endTime: "",
};

function getTodayValue() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

export default function ManagerShiftsPage() {
    const { request } = useAuth();
    const queryClient = useQueryClient();

    const [activeTab, setActiveTab] = useState("department");
    const [selectedMonth, setSelectedMonth] =
        useState(getCurrentMonthValue());

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [formData, setFormData] = useState(EMPTY_SHIFT);
    const [formError, setFormError] = useState("");

    const {
        data: departmentEmployees = [],
        isPending: areEmployeesLoading,
    } = useQuery({
        queryKey: ["manager", "departmentEmployees"],
        queryFn: () =>
            request("/api/employees/managers/department"),
    });

    const ownShiftsQuery = useQuery({
        queryKey: ["manager", "shifts", "mine"],
        queryFn: () => request("/api/shifts/me"),
    });

    const departmentShiftsQuery = useQuery({
        queryKey: ["manager", "shifts", "department"],
        queryFn: () => request("/api/shifts/department"),
    });

    const createShiftMutation = useMutation({
        mutationFn: (newShift) =>
            request("/api/shifts/managers/create", {
                method: "POST",
                body: newShift,
            }),

        onSuccess: async () => {
            setIsCreateOpen(false);
            setFormData(EMPTY_SHIFT);
            setFormError("");

            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: ["manager", "shifts"],
                }),
                queryClient.invalidateQueries({
                    queryKey: ["dashboard"],
                }),
            ]);
        },
    });

    const activeQuery =
        activeTab === "department"
            ? departmentShiftsQuery
            : ownShiftsQuery;

    const visibleShifts = useMemo(() => {
        return (activeQuery.data ?? [])
            .filter((shift) =>
                shift.shiftDate?.startsWith(selectedMonth),
            )
            .sort((firstShift, secondShift) => {
                const firstValue =
                    `${firstShift.shiftDate}T` +
                    `${firstShift.startTime ?? "00:00"}`;

                const secondValue =
                    `${secondShift.shiftDate}T` +
                    `${secondShift.startTime ?? "00:00"}`;

                return firstValue.localeCompare(secondValue);
            });
    }, [activeQuery.data, selectedMonth]);

    const scheduledHours = visibleShifts.reduce(
        (sum, shift) =>
            sum + Number(shift.shiftTime ?? 0),
        0,
    );

    const employeeCount = new Set(
        visibleShifts.map((shift) => shift.employeeId),
    ).size;

    const upcomingCount = visibleShifts.filter((shift) => {
        if (!shift.shiftDate || !shift.startTime) {
            return false;
        }

        return (
            new Date(`${shift.shiftDate}T${shift.startTime}`) >=
            new Date()
        );
    }).length;

    function handleFormChange(event) {
        const { name, value } = event.target;

        setFormData((currentForm) => ({
            ...currentForm,
            [name]: value,
        }));
    }

    function openCreateModal() {
        setFormData(EMPTY_SHIFT);
        setFormError("");
        createShiftMutation.reset();
        setIsCreateOpen(true);
    }

    function closeCreateModal() {
        if (createShiftMutation.isPending) {
            return;
        }

        setIsCreateOpen(false);
        setFormData(EMPTY_SHIFT);
        setFormError("");
        createShiftMutation.reset();
    }

    function handleCreateShift(event) {
        event.preventDefault();
        setFormError("");

        if (
            !formData.employeeId ||
            !formData.shiftDate ||
            !formData.startTime ||
            !formData.endTime
        ) {
            setFormError("Complete every shift field.");
            return;
        }

        if (formData.endTime <= formData.startTime) {
            setFormError("End time must be after start time.");
            return;
        }

        createShiftMutation.mutate({
            employeeId: Number(formData.employeeId),
            shiftDate: formData.shiftDate,
            startTime: formData.startTime,
            endTime: formData.endTime,
        });
    }

    return (
        <section>
            <header className="page-header">
                <div>
                    <h1>Shift Management</h1>

                    <p>
                        Review department schedules and assign new
                        employee shifts.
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
                        onClick={openCreateModal}
                        disabled={areEmployeesLoading}
                    >
                        Create shift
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
                    Department schedule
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
                    My shifts
                </button>
            </div>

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
          <span>
            {activeTab === "department"
                ? "Scheduled employees"
                : "Upcoming shifts"}
          </span>

                    <strong>
                        {activeTab === "department"
                            ? employeeCount
                            : upcomingCount}
                    </strong>
                </article>

                <article className="stat-card">
                    <span>Scheduled hours</span>
                    <strong>
                        {formatNumber(scheduledHours)} h
                    </strong>
                </article>
            </div>

            <section className="content-card">
                <div className="card-header">
                    <div>
                        <h2>
                            {activeTab === "department"
                                ? "Department shifts"
                                : "My shifts"}
                        </h2>

                        <p>Schedule for the selected month.</p>
                    </div>
                </div>

                {activeQuery.isPending && (
                    <LoadingState message="Loading shifts..." />
                )}

                {activeQuery.isError && (
                    <ErrorState message={activeQuery.error.message} />
                )}

                {!activeQuery.isPending &&
                    !activeQuery.isError &&
                    visibleShifts.length === 0 && (
                        <EmptyState
                            title="No shifts scheduled"
                            message="No shifts exist for the selected month."
                        />
                    )}

                {!activeQuery.isPending &&
                    !activeQuery.isError &&
                    visibleShifts.length > 0 && (
                        <div className="table-wrapper">
                            <table className="data-table">
                                <thead>
                                <tr>
                                    {activeTab === "department" && (
                                        <th>Employee</th>
                                    )}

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
                                        {activeTab === "department" && (
                                            <td>
                                                <div className="employee-cell">
                                                    <strong>
                                                        {shift.employeeFirstName}{" "}
                                                        {shift.employeeLastName}
                                                    </strong>

                                                    <span>
                              ID #{shift.employeeId}
                            </span>
                                                </div>
                                            </td>
                                        )}

                                        <td>{formatDate(shift.shiftDate)}</td>
                                        <td>{formatTime(shift.startTime)}</td>
                                        <td>{formatTime(shift.endTime)}</td>

                                        <td>
                                            {formatNumber(shift.shiftTime)} hours
                                        </td>

                                        <td>
                                            <StatusBadge status={shift.status} />
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    )}
            </section>

            {isCreateOpen && (
                <div
                    className="modal-backdrop"
                    role="presentation"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            closeCreateModal();
                        }
                    }}
                >
                    <section
                        className="modal-card"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="create-shift-title"
                    >
                        <div className="modal-header">
                            <div>
                                <h2 id="create-shift-title">
                                    Create shift
                                </h2>

                                <p>
                                    Assign a shift to an employee in your
                                    department.
                                </p>
                            </div>

                            <button
                                className="modal-close-button"
                                type="button"
                                onClick={closeCreateModal}
                                aria-label="Close shift form"
                            >
                                ×
                            </button>
                        </div>

                        <form
                            className="modal-form"
                            onSubmit={handleCreateShift}
                        >
                            <label className="form-field">
                                <span>Employee</span>

                                <select
                                    name="employeeId"
                                    value={formData.employeeId}
                                    onChange={handleFormChange}
                                    disabled={createShiftMutation.isPending}
                                >
                                    <option value="">
                                        Select employee
                                    </option>

                                    {departmentEmployees.map((employee) => (
                                        <option
                                            key={employee.employeeId}
                                            value={employee.employeeId}
                                        >
                                            {employee.firstName}{" "}
                                            {employee.lastName}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label className="form-field">
                                <span>Shift date</span>

                                <input
                                    name="shiftDate"
                                    type="date"
                                    min={getTodayValue()}
                                    value={formData.shiftDate}
                                    onChange={handleFormChange}
                                    disabled={createShiftMutation.isPending}
                                />
                            </label>

                            <div className="form-row">
                                <label className="form-field">
                                    <span>Start time</span>

                                    <input
                                        name="startTime"
                                        type="time"
                                        value={formData.startTime}
                                        onChange={handleFormChange}
                                        disabled={createShiftMutation.isPending}
                                    />
                                </label>

                                <label className="form-field">
                                    <span>End time</span>

                                    <input
                                        name="endTime"
                                        type="time"
                                        value={formData.endTime}
                                        onChange={handleFormChange}
                                        disabled={createShiftMutation.isPending}
                                    />
                                </label>
                            </div>

                            {(formError || createShiftMutation.isError) && (
                                <div className="alert alert-error" role="alert">
                                    {formError ||
                                        createShiftMutation.error?.message}
                                </div>
                            )}

                            <div className="modal-actions">
                                <button
                                    className="secondary-button"
                                    type="button"
                                    onClick={closeCreateModal}
                                    disabled={createShiftMutation.isPending}
                                >
                                    Cancel
                                </button>

                                <button
                                    className="primary-button"
                                    type="submit"
                                    disabled={createShiftMutation.isPending}
                                >
                                    {createShiftMutation.isPending
                                        ? "Creating..."
                                        : "Create shift"}
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            )}
        </section>
    );
}