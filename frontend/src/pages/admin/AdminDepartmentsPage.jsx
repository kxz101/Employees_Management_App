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
} from "../../components/ui/PageState.jsx";

const EMPTY_DEPARTMENT = {
    departmentName: "",
    location: "",
    phoneNumber: "",
    email: "",
};

export default function AdminDepartmentsPage() {
    const { request } = useAuth();
    const queryClient = useQueryClient();

    const [isCreateOpen, setIsCreateOpen] =
        useState(false);

    const [managerDepartment, setManagerDepartment] =
        useState(null);

    const [selectedEmployeeId, setSelectedEmployeeId] =
        useState("");

    const [departmentForm, setDepartmentForm] =
        useState(EMPTY_DEPARTMENT);

    const [formError, setFormError] =
        useState("");

    const {
        data: departments = [],
        isPending,
        isError,
        error,
        refetch,
    } = useQuery({
        queryKey: ["admin", "departments"],

        queryFn: () =>
            request("/api/departments/admins/all"),
    });

    const {
        data: employees = [],
        isPending: areEmployeesLoading,
    } = useQuery({
        queryKey: ["admin", "employees"],

        queryFn: () =>
            request("/api/employees/admins/all"),
    });

    const createDepartmentMutation = useMutation({
        mutationFn: (department) =>
            request("/api/departments/admins/create", {
                method: "POST",
                body: department,
            }),

        onSuccess: async () => {
            closeCreateModal();

            await queryClient.invalidateQueries({
                queryKey: ["admin", "departments"],
            });
        },
    });

    const assignManagerMutation = useMutation({
        mutationFn: ({
                         departmentId,
                         employeeId,
                     }) =>
            request(
                `/api/departments/admins/${departmentId}` +
                `/manager?employeeId=${encodeURIComponent(
                    employeeId,
                )}`,
                {
                    method: "PATCH",
                },
            ),

        onSuccess: async () => {
            closeManagerModal();

            await queryClient.invalidateQueries({
                queryKey: ["admin", "departments"],
            });
        },
    });

    const eligibleEmployees = useMemo(() => {
        if (!managerDepartment) {
            return [];
        }

        return employees.filter(
            (employee) =>
                employee.departmentId ===
                managerDepartment.departmentId,
        );
    }, [employees, managerDepartment]);

    function handleFormChange(event) {
        const { name, value } = event.target;

        setDepartmentForm((currentForm) => ({
            ...currentForm,
            [name]: value,
        }));
    }

    function openCreateModal() {
        setDepartmentForm(EMPTY_DEPARTMENT);
        setFormError("");
        createDepartmentMutation.reset();
        setIsCreateOpen(true);
    }

    function closeCreateModal() {
        if (createDepartmentMutation.isPending) {
            return;
        }

        setIsCreateOpen(false);
        setDepartmentForm(EMPTY_DEPARTMENT);
        setFormError("");
        createDepartmentMutation.reset();
    }

    function openManagerModal(department) {
        setManagerDepartment(department);
        setSelectedEmployeeId("");
        assignManagerMutation.reset();
    }

    function closeManagerModal() {
        if (assignManagerMutation.isPending) {
            return;
        }

        setManagerDepartment(null);
        setSelectedEmployeeId("");
        assignManagerMutation.reset();
    }

    function handleDepartmentSubmit(event) {
        event.preventDefault();
        setFormError("");

        const hasEmptyField = Object.values(
            departmentForm,
        ).some((value) => !value.trim());

        if (hasEmptyField) {
            setFormError(
                "Complete every department field.",
            );

            return;
        }

        createDepartmentMutation.mutate(
            departmentForm,
        );
    }

    function handleManagerSubmit(event) {
        event.preventDefault();

        if (
            !managerDepartment ||
            !selectedEmployeeId
        ) {
            return;
        }

        assignManagerMutation.mutate({
            departmentId:
            managerDepartment.departmentId,
            employeeId: Number(selectedEmployeeId),
        });
    }

    return (
        <section>
            <header className="page-header">
                <div>
                    <h1>Departments</h1>

                    <p>
                        Create departments and assign their
                        managers.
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
                        onClick={openCreateModal}
                    >
                        Add department
                    </button>
                </div>
            </header>

            {isPending && (
                <section className="content-card">
                    <LoadingState message="Loading departments..." />
                </section>
            )}

            {isError && (
                <section className="content-card">
                    <ErrorState message={error.message} />
                </section>
            )}

            {!isPending &&
                !isError &&
                departments.length === 0 && (
                    <section className="content-card">
                        <EmptyState
                            title="No departments"
                            message="No departments have been created."
                        />
                    </section>
                )}

            {!isPending &&
                !isError &&
                departments.length > 0 && (
                    <div className="department-grid">
                        {departments.map((department) => (
                            <article
                                className="department-card"
                                key={department.departmentId}
                            >
                                <div className="department-card-header">
                                    <div>
                    <span>
                      Department #
                        {department.departmentId}
                    </span>

                                        <h2>
                                            {department.departmentName}
                                        </h2>
                                    </div>

                                    <span
                                        className={
                                            department.managerName
                                                ? "manager-status assigned"
                                                : "manager-status unassigned"
                                        }
                                    >
                    {department.managerName
                        ? "Managed"
                        : "No manager"}
                  </span>
                                </div>

                                <div className="department-information">
                                    <InformationRow
                                        label="Location"
                                        value={department.location}
                                    />

                                    <InformationRow
                                        label="Phone"
                                        value={department.phoneNumber}
                                    />

                                    <InformationRow
                                        label="Email"
                                        value={department.email}
                                    />

                                    <InformationRow
                                        label="Manager"
                                        value={
                                            department.managerName ||
                                            "Not assigned"
                                        }
                                    />
                                </div>

                                {!department.managerName && (
                                    <button
                                        className="secondary-button"
                                        type="button"
                                        onClick={() =>
                                            openManagerModal(department)
                                        }
                                    >
                                        Assign manager
                                    </button>
                                )}
                            </article>
                        ))}
                    </div>
                )}

            {isCreateOpen && (
                <div className="modal-backdrop">
                    <section
                        className="modal-card"
                        role="dialog"
                        aria-modal="true"
                    >
                        <div className="modal-header">
                            <div>
                                <h2>Create department</h2>
                                <p>
                                    Add a department to the organization.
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
                            onSubmit={handleDepartmentSubmit}
                        >
                            {[
                                ["departmentName", "Department name"],
                                ["location", "Location"],
                                ["phoneNumber", "Phone number"],
                                ["email", "Email address"],
                            ].map(([name, label]) => (
                                <label
                                    className="form-field"
                                    key={name}
                                >
                                    <span>{label}</span>

                                    <input
                                        name={name}
                                        type={
                                            name === "email"
                                                ? "email"
                                                : "text"
                                        }
                                        value={departmentForm[name]}
                                        onChange={handleFormChange}
                                    />
                                </label>
                            ))}

                            {(formError ||
                                createDepartmentMutation.isError) && (
                                <div
                                    className="alert alert-error"
                                    role="alert"
                                >
                                    {formError ||
                                        createDepartmentMutation.error
                                            ?.message}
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
                                    disabled={
                                        createDepartmentMutation.isPending
                                    }
                                >
                                    {createDepartmentMutation.isPending
                                        ? "Creating..."
                                        : "Create department"}
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            )}

            {managerDepartment && (
                <div className="modal-backdrop">
                    <section
                        className="modal-card"
                        role="dialog"
                        aria-modal="true"
                    >
                        <div className="modal-header">
                            <div>
                                <h2>Assign manager</h2>

                                <p>
                                    Select a member of{" "}
                                    {managerDepartment.departmentName}.
                                </p>
                            </div>

                            <button
                                className="modal-close-button"
                                type="button"
                                onClick={closeManagerModal}
                            >
                                ×
                            </button>
                        </div>

                        <form
                            className="modal-form"
                            onSubmit={handleManagerSubmit}
                        >
                            <label className="form-field">
                                <span>Employee</span>

                                <select
                                    value={selectedEmployeeId}
                                    onChange={(event) =>
                                        setSelectedEmployeeId(
                                            event.target.value,
                                        )
                                    }
                                    disabled={areEmployeesLoading}
                                >
                                    <option value="">
                                        Select employee
                                    </option>

                                    {eligibleEmployees.map(
                                        (employee) => (
                                            <option
                                                key={employee.employeeId}
                                                value={employee.employeeId}
                                            >
                                                {employee.firstName}{" "}
                                                {employee.lastName}
                                            </option>
                                        ),
                                    )}
                                </select>
                            </label>

                            <p className="form-help-text">
                                The selected employee must already have
                                a user account.
                            </p>

                            {assignManagerMutation.isError && (
                                <div
                                    className="alert alert-error"
                                    role="alert"
                                >
                                    {
                                        assignManagerMutation.error
                                            ?.message
                                    }
                                </div>
                            )}

                            <div className="modal-actions">
                                <button
                                    className="secondary-button"
                                    type="button"
                                    onClick={closeManagerModal}
                                >
                                    Cancel
                                </button>

                                <button
                                    className="primary-button"
                                    type="submit"
                                    disabled={
                                        !selectedEmployeeId ||
                                        assignManagerMutation.isPending
                                    }
                                >
                                    {assignManagerMutation.isPending
                                        ? "Assigning..."
                                        : "Assign manager"}
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            )}
        </section>
    );
}

function InformationRow({ label, value }) {
    return (
        <div className="information-row">
            <span>{label}</span>
            <strong>{value || "—"}</strong>
        </div>
    );
}