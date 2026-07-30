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

import {
    formatCurrency,
    formatDate,
} from "../../utils/formatters.js";

const EMPTY_EMPLOYEE_FORM = {
    firstName: "",
    lastName: "",
    birthday: "",
    address: "",
    phoneNumber: "",
    iban: "",
    departmentId: "",
    hourlyRate: "",
    hireDate: "",
};

const EMPTY_USER_FORM = {
    employeeId: "",
    username: "",
    password: "",
    role: "EMPLOYEE",
};

export default function AdminEmployeesPage() {
    const { request } = useAuth();
    const queryClient = useQueryClient();

    const [activeTab, setActiveTab] =
        useState("employees");

    const [searchText, setSearchText] =
        useState("");

    const [selectedEmployee, setSelectedEmployee] =
        useState(null);

    const [
        isEmployeeFormOpen,
        setIsEmployeeFormOpen,
    ] = useState(false);

    const [
        isUserFormOpen,
        setIsUserFormOpen,
    ] = useState(false);

    const [employeeForm, setEmployeeForm] =
        useState(EMPTY_EMPLOYEE_FORM);

    const [userForm, setUserForm] =
        useState(EMPTY_USER_FORM);

    const [
        employeeFormError,
        setEmployeeFormError,
    ] = useState("");

    const [userFormError, setUserFormError] =
        useState("");

    const [successMessage, setSuccessMessage] =
        useState("");

    const employeesQuery = useQuery({
        queryKey: ["admin", "employees"],

        queryFn: () =>
            request("/api/employees/admins/all"),
    });

    const usersQuery = useQuery({
        queryKey: ["admin", "users"],

        queryFn: () =>
            request("/api/users/admins/all"),
    });

    const departmentsQuery = useQuery({
        queryKey: ["admin", "departments"],

        queryFn: () =>
            request("/api/departments/admins/all"),
    });

    const employees = employeesQuery.data ?? [];
    const users = usersQuery.data ?? [];
    const departments =
        departmentsQuery.data ?? [];

    const userByEmployeeId = useMemo(() => {
        return new Map(
            users.map((user) => [
                user.employeeId,
                user,
            ]),
        );
    }, [users]);

    const filteredEmployees = useMemo(() => {
        const normalizedSearch =
            searchText.trim().toLowerCase();

        if (!normalizedSearch) {
            return employees;
        }

        return employees.filter((employee) => {
            const account = userByEmployeeId.get(
                employee.employeeId,
            );

            const searchableText = [
                employee.employeeId,
                employee.firstName,
                employee.lastName,
                employee.departmentName,
                employee.phoneNumber,
                account?.username,
                account?.role,
            ]
                .filter(
                    (value) =>
                        value !== null &&
                        value !== undefined,
                )
                .join(" ")
                .toLowerCase();

            return searchableText.includes(
                normalizedSearch,
            );
        });
    }, [
        employees,
        searchText,
        userByEmployeeId,
    ]);

    const filteredUsers = useMemo(() => {
        const normalizedSearch =
            searchText.trim().toLowerCase();

        if (!normalizedSearch) {
            return users;
        }

        return users.filter((user) => {
            const searchableText = [
                user.userId,
                user.username,
                user.role,
                user.employeeId,
                user.employeeFirstName,
                user.employeeLastName,
                user.departmentName,
            ]
                .filter(
                    (value) =>
                        value !== null &&
                        value !== undefined,
                )
                .join(" ")
                .toLowerCase();

            return searchableText.includes(
                normalizedSearch,
            );
        });
    }, [users, searchText]);

    const createEmployeeMutation = useMutation({
        mutationFn: (newEmployee) =>
            request("/api/employees/admins/create", {
                method: "POST",
                body: newEmployee,
            }),

        onSuccess: async () => {
            setIsEmployeeFormOpen(false);
            setEmployeeForm(EMPTY_EMPLOYEE_FORM);
            setEmployeeFormError("");

            setSuccessMessage(
                "Employee created successfully.",
            );

            await queryClient.invalidateQueries({
                queryKey: ["admin", "employees"],
            });
        },

        onError: () => {
            setSuccessMessage("");
        },
    });

    const createUserMutation = useMutation({
        mutationFn: (newUser) =>
            request("/api/users/admins/create", {
                method: "POST",
                body: newUser,
            }),

        onSuccess: async (response) => {
            setIsUserFormOpen(false);
            setUserForm(EMPTY_USER_FORM);
            setUserFormError("");

            setSuccessMessage(
                response?.message ??
                "User account created successfully.",
            );

            await queryClient.invalidateQueries({
                queryKey: ["admin", "users"],
            });
        },

        onError: () => {
            setSuccessMessage("");
        },
    });

    function openEmployeeForm() {
        setEmployeeForm(EMPTY_EMPLOYEE_FORM);
        setEmployeeFormError("");
        setSuccessMessage("");

        createEmployeeMutation.reset();
        setIsEmployeeFormOpen(true);
    }

    function closeEmployeeForm() {
        if (createEmployeeMutation.isPending) {
            return;
        }

        setIsEmployeeFormOpen(false);
        setEmployeeForm(EMPTY_EMPLOYEE_FORM);
        setEmployeeFormError("");

        createEmployeeMutation.reset();
    }

    function openUserForm(employee) {
        const existingUser =
            userByEmployeeId.get(
                employee.employeeId,
            );

        if (existingUser) {
            setSuccessMessage(
                `${employee.firstName} ${employee.lastName} already has the username "${existingUser.username}".`,
            );

            return;
        }

        setUserForm({
            ...EMPTY_USER_FORM,
            employeeId: String(
                employee.employeeId,
            ),
        });

        setUserFormError("");
        setSuccessMessage("");

        createUserMutation.reset();
        setIsUserFormOpen(true);
    }

    function closeUserForm() {
        if (createUserMutation.isPending) {
            return;
        }

        setIsUserFormOpen(false);
        setUserForm(EMPTY_USER_FORM);
        setUserFormError("");

        createUserMutation.reset();
    }

    function handleEmployeeFormChange(event) {
        const { name, value } = event.target;

        setEmployeeForm((currentForm) => ({
            ...currentForm,
            [name]: value,
        }));
    }

    function handleUserFormChange(event) {
        const { name, value } = event.target;

        setUserForm((currentForm) => ({
            ...currentForm,
            [name]: value,
        }));
    }

    function handleEmployeeSubmit(event) {
        event.preventDefault();

        setEmployeeFormError("");
        setSuccessMessage("");

        const hasEmptyField = Object.values(
            employeeForm,
        ).some(
            (value) =>
                !String(value).trim(),
        );

        if (hasEmptyField) {
            setEmployeeFormError(
                "Complete every employee field.",
            );

            return;
        }

        createEmployeeMutation.mutate({
            ...employeeForm,

            departmentId: Number(
                employeeForm.departmentId,
            ),

            hourlyRate: Number(
                employeeForm.hourlyRate,
            ),
        });
    }

    function handleUserSubmit(event) {
        event.preventDefault();

        setUserFormError("");
        setSuccessMessage("");

        if (
            !userForm.employeeId ||
            !userForm.username.trim() ||
            !userForm.password
        ) {
            setUserFormError(
                "Complete every account field.",
            );

            return;
        }

        createUserMutation.mutate({
            employeeId: Number(
                userForm.employeeId,
            ),

            username:
                userForm.username.trim(),

            password: userForm.password,
            role: userForm.role,
        });
    }

    function handleRefresh() {
        employeesQuery.refetch();
        usersQuery.refetch();
    }

    const selectedEmployeeUser =
        selectedEmployee
            ? userByEmployeeId.get(
                selectedEmployee.employeeId,
            )
            : null;

    return (
        <section>
            <header className="page-header">
                <div>
                    <h1>Employees and Accounts</h1>

                    <p>
                        View employee records and their linked
                        application accounts.
                    </p>
                </div>

                <div className="page-header-actions">
                    <button
                        className="secondary-button"
                        type="button"
                        onClick={handleRefresh}
                        disabled={
                            employeesQuery.isFetching ||
                            usersQuery.isFetching
                        }
                    >
                        Refresh
                    </button>

                    <button
                        className="primary-button"
                        type="button"
                        onClick={openEmployeeForm}
                        disabled={
                            departmentsQuery.isPending
                        }
                    >
                        Add employee
                    </button>
                </div>
            </header>

            {successMessage && (
                <div
                    className="alert alert-success success-alert"
                    role="status"
                >
                    <span>{successMessage}</span>

                    <button
                        type="button"
                        onClick={() =>
                            setSuccessMessage("")
                        }
                        aria-label="Dismiss message"
                    >
                        ×
                    </button>
                </div>
            )}

            <div
                className="page-tabs"
                role="tablist"
            >
                <button
                    className={
                        activeTab === "employees"
                            ? "page-tab active"
                            : "page-tab"
                    }
                    type="button"
                    role="tab"
                    aria-selected={
                        activeTab === "employees"
                    }
                    onClick={() => {
                        setActiveTab("employees");
                        setSearchText("");
                    }}
                >
                    Employees

                    <span className="tab-count">
            {employees.length}
          </span>
                </button>

                <button
                    className={
                        activeTab === "users"
                            ? "page-tab active"
                            : "page-tab"
                    }
                    type="button"
                    role="tab"
                    aria-selected={
                        activeTab === "users"
                    }
                    onClick={() => {
                        setActiveTab("users");
                        setSearchText("");
                    }}
                >
                    User accounts

                    <span className="tab-count">
            {users.length}
          </span>
                </button>
            </div>

            <div className="stats-grid stats-grid-three">
                <article className="stat-card">
                    <span>Total employees</span>
                    <strong>{employees.length}</strong>
                </article>

                <article className="stat-card">
                    <span>Employees with accounts</span>
                    <strong>{users.length}</strong>
                </article>

                <article className="stat-card">
                    <span>Employees without accounts</span>

                    <strong>
                        {Math.max(
                            employees.length - users.length,
                            0,
                        )}
                    </strong>
                </article>
            </div>

            {activeTab === "employees" && (
                <section className="content-card">
                    <div className="card-header card-header-with-actions">
                        <div>
                            <h2>Organization employees</h2>

                            <p>
                                Each row shows whether the employee has
                                an application account.
                            </p>
                        </div>

                        <input
                            className="search-input"
                            type="search"
                            value={searchText}
                            onChange={(event) =>
                                setSearchText(
                                    event.target.value,
                                )
                            }
                            placeholder="Search name, ID or username..."
                            aria-label="Search employees"
                        />
                    </div>

                    {(employeesQuery.isPending ||
                        usersQuery.isPending) && (
                        <LoadingState message="Loading employees and accounts..." />
                    )}

                    {employeesQuery.isError && (
                        <ErrorState
                            message={
                                employeesQuery.error.message
                            }
                        />
                    )}

                    {usersQuery.isError && (
                        <ErrorState
                            message={usersQuery.error.message}
                        />
                    )}

                    {!employeesQuery.isPending &&
                        !usersQuery.isPending &&
                        !employeesQuery.isError &&
                        !usersQuery.isError &&
                        filteredEmployees.length === 0 && (
                            <EmptyState
                                title="No employees found"
                                message={
                                    searchText
                                        ? "No employee matches your search."
                                        : "There are no employee records."
                                }
                            />
                        )}

                    {!employeesQuery.isPending &&
                        !usersQuery.isPending &&
                        !employeesQuery.isError &&
                        !usersQuery.isError &&
                        filteredEmployees.length > 0 && (
                            <div className="table-wrapper">
                                <table className="data-table">
                                    <thead>
                                    <tr>
                                        <th>Employee</th>
                                        <th>Department</th>
                                        <th>Account</th>
                                        <th>Role</th>
                                        <th>Hire date</th>
                                        <th>Actions</th>
                                    </tr>
                                    </thead>

                                    <tbody>
                                    {filteredEmployees.map(
                                        (employee) => {
                                            const account =
                                                userByEmployeeId.get(
                                                    employee.employeeId,
                                                );

                                            return (
                                                <tr
                                                    key={
                                                        employee.employeeId
                                                    }
                                                >
                                                    <td>
                                                        <div className="employee-table-cell">
                                                            <div className="small-avatar">
                                                                {employee.firstName?.charAt(
                                                                    0,
                                                                )}

                                                                {employee.lastName?.charAt(
                                                                    0,
                                                                )}
                                                            </div>

                                                            <div className="employee-cell">
                                                                <strong>
                                                                    {
                                                                        employee.firstName
                                                                    }{" "}
                                                                    {
                                                                        employee.lastName
                                                                    }
                                                                </strong>

                                                                <span>
                                    Employee ID #
                                                                    {
                                                                        employee.employeeId
                                                                    }
                                  </span>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    <td>
                                                        {
                                                            employee.departmentName
                                                        }
                                                    </td>

                                                    <td>
                                                        {account ? (
                                                            <div className="employee-cell">
                                                                <strong>
                                                                    {account.username}
                                                                </strong>

                                                                <span>
                                    User ID #
                                                                    {account.userId}
                                  </span>
                                                            </div>
                                                        ) : (
                                                            <span className="account-status account-missing">
                                  No account
                                </span>
                                                        )}
                                                    </td>

                                                    <td>
                                                        {account ? (
                                                            <span className="account-status account-exists">
                                  {formatRole(
                                      account.role,
                                  )}
                                </span>
                                                        ) : (
                                                            "—"
                                                        )}
                                                    </td>

                                                    <td>
                                                        {formatDate(
                                                            employee.hireDate,
                                                        )}
                                                    </td>

                                                    <td>
                                                        <div className="table-actions">
                                                            <button
                                                                className="table-action-button"
                                                                type="button"
                                                                onClick={() =>
                                                                    setSelectedEmployee(
                                                                        employee,
                                                                    )
                                                                }
                                                            >
                                                                Details
                                                            </button>

                                                            <button
                                                                className="table-action-button"
                                                                type="button"
                                                                onClick={() =>
                                                                    openUserForm(
                                                                        employee,
                                                                    )
                                                                }
                                                                disabled={Boolean(
                                                                    account,
                                                                )}
                                                            >
                                                                {account
                                                                    ? "Account exists"
                                                                    : "Create account"}
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        },
                                    )}
                                    </tbody>
                                </table>
                            </div>
                        )}
                </section>
            )}

            {activeTab === "users" && (
                <section className="content-card">
                    <div className="card-header card-header-with-actions">
                        <div>
                            <h2>User accounts</h2>

                            <p>
                                Every account and its linked employee
                                record.
                            </p>
                        </div>

                        <input
                            className="search-input"
                            type="search"
                            value={searchText}
                            onChange={(event) =>
                                setSearchText(
                                    event.target.value,
                                )
                            }
                            placeholder="Search username or employee..."
                            aria-label="Search user accounts"
                        />
                    </div>

                    {usersQuery.isPending && (
                        <LoadingState message="Loading user accounts..." />
                    )}

                    {usersQuery.isError && (
                        <ErrorState
                            message={usersQuery.error.message}
                        />
                    )}

                    {!usersQuery.isPending &&
                        !usersQuery.isError &&
                        filteredUsers.length === 0 && (
                            <EmptyState
                                title="No user accounts"
                                message={
                                    searchText
                                        ? "No user account matches your search."
                                        : "No employee accounts have been created."
                                }
                            />
                        )}

                    {!usersQuery.isPending &&
                        !usersQuery.isError &&
                        filteredUsers.length > 0 && (
                            <div className="table-wrapper">
                                <table className="data-table">
                                    <thead>
                                    <tr>
                                        <th>Username</th>
                                        <th>Employee</th>
                                        <th>Employee ID</th>
                                        <th>Department</th>
                                        <th>Role</th>
                                        <th>Created</th>
                                        <th>Status</th>
                                    </tr>
                                    </thead>

                                    <tbody>
                                    {filteredUsers.map((user) => (
                                        <tr key={user.userId}>
                                            <td>
                                                <div className="employee-cell">
                                                    <strong>
                                                        {user.username}
                                                    </strong>

                                                    <span>
                              User ID #{user.userId}
                            </span>
                                                </div>
                                            </td>

                                            <td>
                                                {user.employeeFirstName}{" "}
                                                {user.employeeLastName}
                                            </td>

                                            <td>
                                                #{user.employeeId}
                                            </td>

                                            <td>
                                                {user.departmentName ||
                                                    "—"}
                                            </td>

                                            <td>
                          <span className="account-status account-exists">
                            {formatRole(
                                user.role,
                            )}
                          </span>
                                            </td>

                                            <td>
                                                {formatDate(
                                                    user.creationDate,
                                                )}
                                            </td>

                                            <td>
                          <span
                              className={
                                  user.enabled
                                      ? "account-status account-enabled"
                                      : "account-status account-disabled"
                              }
                          >
                            {user.enabled
                                ? "Enabled"
                                : "Disabled"}
                          </span>
                                            </td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                </section>
            )}

            {selectedEmployee && (
                <div
                    className="drawer-backdrop"
                    role="presentation"
                    onMouseDown={(event) => {
                        if (
                            event.target ===
                            event.currentTarget
                        ) {
                            setSelectedEmployee(null);
                        }
                    }}
                >
                    <aside
                        className="detail-drawer"
                        role="dialog"
                        aria-modal="true"
                    >
                        <div className="drawer-header">
                            <div>
                                <h2>
                                    {selectedEmployee.firstName}{" "}
                                    {selectedEmployee.lastName}
                                </h2>

                                <p>
                                    Employee #
                                    {selectedEmployee.employeeId}
                                </p>
                            </div>

                            <button
                                className="modal-close-button"
                                type="button"
                                onClick={() =>
                                    setSelectedEmployee(null)
                                }
                            >
                                ×
                            </button>
                        </div>

                        <div className="profile-grid">
                            <ProfileField
                                label="Employee ID"
                                value={`#${selectedEmployee.employeeId}`}
                            />

                            <ProfileField
                                label="Department"
                                value={
                                    selectedEmployee.departmentName
                                }
                            />

                            <ProfileField
                                label="Username"
                                value={
                                    selectedEmployeeUser?.username ??
                                    "No account"
                                }
                            />

                            <ProfileField
                                label="Account role"
                                value={
                                    selectedEmployeeUser
                                        ? formatRole(
                                            selectedEmployeeUser.role,
                                        )
                                        : "—"
                                }
                            />

                            <ProfileField
                                label="Birthday"
                                value={formatDate(
                                    selectedEmployee.birthday,
                                )}
                            />

                            <ProfileField
                                label="Hire date"
                                value={formatDate(
                                    selectedEmployee.hireDate,
                                )}
                            />

                            <ProfileField
                                label="Phone"
                                value={
                                    selectedEmployee.phoneNumber
                                }
                            />

                            <ProfileField
                                label="Hourly rate"
                                value={formatCurrency(
                                    selectedEmployee.hourlyRate,
                                )}
                            />

                            <ProfileField
                                label="Address"
                                value={selectedEmployee.address}
                                wide
                            />

                            <ProfileField
                                label="IBAN"
                                value={selectedEmployee.iban}
                                wide
                            />
                        </div>
                    </aside>
                </div>
            )}

            {isEmployeeFormOpen && (
                <div className="modal-backdrop">
                    <section
                        className="modal-card modal-card-large"
                        role="dialog"
                        aria-modal="true"
                    >
                        <div className="modal-header">
                            <div>
                                <h2>Add employee</h2>

                                <p>
                                    Register a new employee in the
                                    organization.
                                </p>
                            </div>

                            <button
                                className="modal-close-button"
                                type="button"
                                onClick={closeEmployeeForm}
                            >
                                ×
                            </button>
                        </div>

                        <form
                            className="modal-form"
                            onSubmit={handleEmployeeSubmit}
                        >
                            <div className="form-grid">
                                <FormInput
                                    label="First name"
                                    name="firstName"
                                    value={employeeForm.firstName}
                                    onChange={
                                        handleEmployeeFormChange
                                    }
                                />

                                <FormInput
                                    label="Last name"
                                    name="lastName"
                                    value={employeeForm.lastName}
                                    onChange={
                                        handleEmployeeFormChange
                                    }
                                />

                                <FormInput
                                    label="Birthday"
                                    name="birthday"
                                    type="date"
                                    value={employeeForm.birthday}
                                    onChange={
                                        handleEmployeeFormChange
                                    }
                                />

                                <FormInput
                                    label="Hire date"
                                    name="hireDate"
                                    type="date"
                                    value={employeeForm.hireDate}
                                    onChange={
                                        handleEmployeeFormChange
                                    }
                                />

                                <FormInput
                                    label="Phone number"
                                    name="phoneNumber"
                                    value={
                                        employeeForm.phoneNumber
                                    }
                                    onChange={
                                        handleEmployeeFormChange
                                    }
                                />

                                <FormInput
                                    label="Hourly rate"
                                    name="hourlyRate"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={employeeForm.hourlyRate}
                                    onChange={
                                        handleEmployeeFormChange
                                    }
                                />

                                <label className="form-field">
                                    <span>Department</span>

                                    <select
                                        name="departmentId"
                                        value={
                                            employeeForm.departmentId
                                        }
                                        onChange={
                                            handleEmployeeFormChange
                                        }
                                    >
                                        <option value="">
                                            Select department
                                        </option>

                                        {departments.map(
                                            (department) => (
                                                <option
                                                    key={
                                                        department.departmentId
                                                    }
                                                    value={
                                                        department.departmentId
                                                    }
                                                >
                                                    {
                                                        department.departmentName
                                                    }
                                                </option>
                                            ),
                                        )}
                                    </select>
                                </label>

                                <FormInput
                                    label="IBAN"
                                    name="iban"
                                    value={employeeForm.iban}
                                    onChange={
                                        handleEmployeeFormChange
                                    }
                                />

                                <FormInput
                                    label="Address"
                                    name="address"
                                    value={employeeForm.address}
                                    onChange={
                                        handleEmployeeFormChange
                                    }
                                    wide
                                />
                            </div>

                            {(employeeFormError ||
                                createEmployeeMutation.isError) && (
                                <div
                                    className="alert alert-error"
                                    role="alert"
                                >
                                    {employeeFormError ||
                                        createEmployeeMutation.error
                                            ?.message}
                                </div>
                            )}

                            <div className="modal-actions">
                                <button
                                    className="secondary-button"
                                    type="button"
                                    onClick={closeEmployeeForm}
                                    disabled={
                                        createEmployeeMutation.isPending
                                    }
                                >
                                    Cancel
                                </button>

                                <button
                                    className="primary-button"
                                    type="submit"
                                    disabled={
                                        createEmployeeMutation.isPending
                                    }
                                >
                                    {createEmployeeMutation.isPending
                                        ? "Creating..."
                                        : "Create employee"}
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            )}

            {isUserFormOpen && (
                <div className="modal-backdrop">
                    <section
                        className="modal-card"
                        role="dialog"
                        aria-modal="true"
                    >
                        <div className="modal-header">
                            <div>
                                <h2>Create user account</h2>

                                <p>
                                    Create login credentials for
                                    employee #{userForm.employeeId}.
                                </p>
                            </div>

                            <button
                                className="modal-close-button"
                                type="button"
                                onClick={closeUserForm}
                            >
                                ×
                            </button>
                        </div>

                        <form
                            className="modal-form"
                            onSubmit={handleUserSubmit}
                        >
                            <FormInput
                                label="Username"
                                name="username"
                                value={userForm.username}
                                onChange={handleUserFormChange}
                            />

                            <FormInput
                                label="Password"
                                name="password"
                                type="password"
                                value={userForm.password}
                                onChange={handleUserFormChange}
                            />

                            <label className="form-field">
                                <span>Role</span>

                                <select
                                    name="role"
                                    value={userForm.role}
                                    onChange={
                                        handleUserFormChange
                                    }
                                >
                                    <option value="EMPLOYEE">
                                        Employee
                                    </option>

                                    <option value="MANAGER">
                                        Manager
                                    </option>
                                </select>
                            </label>

                            {(userFormError ||
                                createUserMutation.isError) && (
                                <div
                                    className="alert alert-error"
                                    role="alert"
                                >
                                    {userFormError ||
                                        createUserMutation.error
                                            ?.message}
                                </div>
                            )}

                            <div className="modal-actions">
                                <button
                                    className="secondary-button"
                                    type="button"
                                    onClick={closeUserForm}
                                    disabled={
                                        createUserMutation.isPending
                                    }
                                >
                                    Cancel
                                </button>

                                <button
                                    className="primary-button"
                                    type="submit"
                                    disabled={
                                        createUserMutation.isPending
                                    }
                                >
                                    {createUserMutation.isPending
                                        ? "Creating..."
                                        : "Create account"}
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            )}
        </section>
    );
}

function FormInput({
                       label,
                       wide = false,
                       ...inputProperties
                   }) {
    return (
        <label
            className={
                wide
                    ? "form-field form-field-wide"
                    : "form-field"
            }
        >
            <span>{label}</span>
            <input {...inputProperties} />
        </label>
    );
}

function ProfileField({
                          label,
                          value,
                          wide = false,
                      }) {
    return (
        <div
            className={
                wide
                    ? "profile-field profile-field-wide"
                    : "profile-field"
            }
        >
            <span>{label}</span>
            <strong>{value || "—"}</strong>
        </div>
    );
}

function formatRole(role) {
    if (!role) {
        return "—";
    }

    return role
        .toLowerCase()
        .replaceAll("_", " ")
        .replace(/\b\w/g, (letter) =>
            letter.toUpperCase(),
        );
}