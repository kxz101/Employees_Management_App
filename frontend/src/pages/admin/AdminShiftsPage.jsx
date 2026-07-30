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

export default function AdminShiftsPage() {
    const { request } = useAuth();
    const queryClient = useQueryClient();

    const [activeTab, setActiveTab] =
        useState("organization");

    const [selectedMonth, setSelectedMonth] =
        useState(getCurrentMonthValue());

    const [selectedDepartment, setSelectedDepartment] =
        useState("ALL");

    const [isCreateOpen, setIsCreateOpen] =
        useState(false);

    const [formData, setFormData] =
        useState(EMPTY_SHIFT);

    const [formError, setFormError] =
        useState("");

    const {
        data: employees = [],
        isPending: areEmployeesLoading,
    } = useQuery({
        queryKey: ["admin", "employees"],

        queryFn: () =>
            request("/api/employees/admins/all"),
    });

    const { data: departments = [] } = useQuery({
        queryKey: ["admin", "departments"],

        queryFn: () =>
            request("/api/departments/admins/all"),
    });

    const organizationQuery = useQuery({
        queryKey: ["admin", "shifts", "all"],

        queryFn: () =>
            request("/api/shifts/admins/all"),
    });

    const ownQuery = useQuery({
        queryKey: ["admin", "shifts", "mine"],

        queryFn: () =>
            request("/api/shifts/me"),
    });

    const createMutation = useMutation({
        mutationFn: (shift) =>
            request("/api/shifts/managers/create", {
                method: "POST",
                body: shift,
            }),

        onSuccess: async () => {
            closeCreateModal();

            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: ["admin", "shifts"],
                }),
                queryClient.invalidateQueries({
                    queryKey: ["dashboard"],
                }),
            ]);
        },
    });

    const employeeMap = useMemo(
        () =>
            new Map(
                employees.map((employee) => [
                    employee.employeeId,
                    employee,
                ]),
            ),
        [employees],
    );

    const activeQuery =
        activeTab === "organization"
            ? organizationQuery
            : ownQuery;

    const visibleShifts = useMemo(() => {
        return (activeQuery.data ?? [])
            .filter((shift) =>
                shift.shiftDate?.startsWith(
                    selectedMonth,
                ),
            )
            .filter((shift) => {
                if (
                    activeTab !== "organization" ||
                    selectedDepartment === "ALL"
                ) {
                    return true;
                }

                return (
                    String(
                        employeeMap.get(shift.employeeId)
                            ?.departmentId,
                    ) === selectedDepartment
                );
            })
            .sort((first, second) =>
                `${first.shiftDate}T${first.startTime}`.localeCompare(
                    `${second.shiftDate}T${second.startTime}`,
                ),
            );
    }, [
        activeQuery.data,
        selectedMonth,
        selectedDepartment,
        activeTab,
        employeeMap,
    ]);

    const totalHours = visibleShifts.reduce(
        (sum, shift) =>
            sum + Number(shift.shiftTime ?? 0),
        0,
    );

    function openCreateModal() {
        setFormData(EMPTY_SHIFT);
        setFormError("");
        createMutation.reset();
        setIsCreateOpen(true);
    }

    function closeCreateModal() {
        if (createMutation.isPending) {
            return;
        }

        setIsCreateOpen(false);
        setFormData(EMPTY_SHIFT);
        setFormError("");
        createMutation.reset();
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
            !formData.employeeId ||
            !formData.shiftDate ||
            !formData.startTime ||
            !formData.endTime
        ) {
            setFormError("Complete every shift field.");
            return;
        }

        if (formData.endTime <= formData.startTime) {
            setFormError(
                "End time must be after start time.",
            );
            return;
        }

        createMutation.mutate({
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
                        View organization schedules and create
                        shifts for any employee.
                    </p>
                </div>

                <div className="page-header-actions">
                    <button
                        className="secondary-button"
                        type="button"
                        onClick={() => activeQuery.refetch()}
                        disabled={activeQuery.isFetching}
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
                    Organization shifts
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

            <div className="stats-grid stats-grid-three">
                <article className="stat-card">
                    <span>Visible shifts</span>
                    <strong>{visibleShifts.length}</strong>
                </article>

                <article className="stat-card">
                    <span>Scheduled employees</span>

                    <strong>
                        {
                            new Set(
                                visibleShifts.map(
                                    (shift) => shift.employeeId,
                                ),
                            ).size
                        }
                    </strong>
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
                    <h2>
                        {activeTab === "organization"
                            ? "Organization schedule"
                            : "My schedule"}
                    </h2>
                </div>

                {activeQuery.isPending && (
                    <LoadingState message="Loading shifts..." />
                )}

                {activeQuery.isError && (
                    <ErrorState
                        message={activeQuery.error.message}
                    />
                )}

                {!activeQuery.isPending &&
                    !activeQuery.isError &&
                    visibleShifts.length === 0 && (
                        <EmptyState
                            title="No shifts"
                            message="No shifts match the selected filters."
                        />
                    )}

                {!activeQuery.isPending &&
                    !activeQuery.isError &&
                    visibleShifts.length > 0 && (
                        <div className="table-wrapper">
                            <table className="data-table">
                                <thead>
                                <tr>
                                    {activeTab ===
                                        "organization" && (
                                            <>
                                                <th>Employee</th>
                                                <th>Department</th>
                                            </>
                                        )}

                                    <th>Date</th>
                                    <th>Start</th>
                                    <th>End</th>
                                    <th>Duration</th>
                                    <th>Status</th>
                                </tr>
                                </thead>

                                <tbody>
                                {visibleShifts.map((shift) => {
                                    const employee =
                                        employeeMap.get(
                                            shift.employeeId,
                                        );

                                    return (
                                        <tr key={shift.shiftId}>
                                            {activeTab ===
                                                "organization" && (
                                                    <>
                                                        <td>
                                                            {shift.employeeFirstName}{" "}
                                                            {shift.employeeLastName}
                                                        </td>

                                                        <td>
                                                            {employee?.departmentName ||
                                                                "—"}
                                                        </td>
                                                    </>
                                                )}

                                            <td>
                                                {formatDate(
                                                    shift.shiftDate,
                                                )}
                                            </td>

                                            <td>
                                                {formatTime(
                                                    shift.startTime,
                                                )}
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
                                                <StatusBadge
                                                    status={shift.status}
                                                />
                                            </td>
                                        </tr>
                                    );
                                })}
                                </tbody>
                            </table>
                        </div>
                    )}
            </section>

            {isCreateOpen && (
                <div className="modal-backdrop">
                    <section
                        className="modal-card"
                        role="dialog"
                        aria-modal="true"
                    >
                        <div className="modal-header">
                            <div>
                                <h2>Create shift</h2>
                                <p>
                                    Assign a shift to any employee.
                                </p>
                            </div>

                            <button
                                className="modal-close-button"
                                type="button"
                                onClick={closeCreateModal}
                            >
                                ×
                            </button>
                        </div>

                        <form
                            className="modal-form"
                            onSubmit={handleSubmit}
                        >
                            <label className="form-field">
                                <span>Employee</span>

                                <select
                                    name="employeeId"
                                    value={formData.employeeId}
                                    onChange={handleFormChange}
                                >
                                    <option value="">
                                        Select employee
                                    </option>

                                    {employees.map((employee) => (
                                        <option
                                            key={employee.employeeId}
                                            value={employee.employeeId}
                                        >
                                            {employee.firstName}{" "}
                                            {employee.lastName} —{" "}
                                            {employee.departmentName}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label className="form-field">
                                <span>Date</span>

                                <input
                                    name="shiftDate"
                                    type="date"
                                    value={formData.shiftDate}
                                    onChange={handleFormChange}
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
                                    />
                                </label>

                                <label className="form-field">
                                    <span>End time</span>

                                    <input
                                        name="endTime"
                                        type="time"
                                        value={formData.endTime}
                                        onChange={handleFormChange}
                                    />
                                </label>
                            </div>

                            {(formError ||
                                createMutation.isError) && (
                                <div
                                    className="alert alert-error"
                                    role="alert"
                                >
                                    {formError ||
                                        createMutation.error?.message}
                                </div>
                            )}

                            <div className="modal-actions">
                                <button
                                    className="secondary-button"
                                    type="button"
                                    onClick={closeCreateModal}
                                >
                                    Cancel
                                </button>

                                <button
                                    className="primary-button"
                                    type="submit"
                                    disabled={createMutation.isPending}
                                >
                                    {createMutation.isPending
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