import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "../../styles/developer-users.css";

const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatStatus = (value) => {
  if (!value) return "Unknown";

  return value.charAt(0).toUpperCase() + value.slice(1);
};

const DeveloperUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [schoolFilter, setSchoolFilter] = useState("all");

  useEffect(() => {
    const controller = new AbortController();

    const fetchPlatformUsers = async () => {
      setLoading(true);
      setUsers([]);
      setError("");

      try {
        const response = await fetch(
          "http://localhost:5000/api/platform/users",
          {
            credentials: "include",
            signal: controller.signal,
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Failed to load platform users."
          );
        }

        if (!Array.isArray(data.users)) {
          throw new Error("The server returned an invalid users response.");
        }

        const formattedUsers = data.users.map((user) => {
          const roles = Array.isArray(user.roles)
            ? user.roles
            : [];

          const firstName = user.first_name || "";
          const lastName = user.last_name || "";

          return {
            id: user.id,
            name: `${firstName} ${lastName}`.trim() || "Unnamed User",
            email: user.email || "No email available",
            roles,
            role: roles.length > 0
              ? roles.join(", ")
              : "Unassigned",
            status: formatStatus(user.status),
            schoolId: user.school_id,
            school: user.school_name || "Unknown School",
            joined: formatDate(user.created_at),
          };
        });

        setUsers(formattedUsers);
      } catch (fetchError) {
        if (fetchError.name === "AbortError") {
          return;
        }

        console.error(
          "Failed to fetch platform users:",
          fetchError
        );

        setError(
          fetchError.message ||
            "Failed to load platform users."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchPlatformUsers();

    return () => {
      controller.abort();
    };
  }, []);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const searchValue = search.trim().toLowerCase();

      const matchesSearch =
        user.name.toLowerCase().includes(searchValue) ||
        user.email.toLowerCase().includes(searchValue) ||
        user.id.toLowerCase().includes(searchValue) ||
        user.school.toLowerCase().includes(searchValue);

      const matchesRole =
        roleFilter === "all" ||
        user.roles.some(
          (role) => role.toLowerCase() === roleFilter
        );

      const matchesStatus =
        statusFilter === "all" ||
        user.status.toLowerCase() === statusFilter;

      const matchesSchool =
        schoolFilter === "all" ||
        user.schoolId === schoolFilter;

      return (
        matchesSearch &&
        matchesRole &&
        matchesStatus &&
        matchesSchool
      );
    });
  }, [users, search, roleFilter, statusFilter, schoolFilter]);

  const activeUsers = users.filter(
    (user) => user.status === "Active"
  ).length;

  const inactiveUsers = users.filter(
    (user) => user.status === "Inactive"
  ).length;

  const adminUsers = users.filter(
    (user) =>
      user.roles.includes("School Admin") ||
      user.roles.includes("Principal")
  ).length;

  const teacherUsers = users.filter(
    (user) => user.roles.includes("Teacher")
  ).length;

  const accountantUsers = users.filter(
    (user) => user.roles.includes("Accountant")
  ).length;

  const examOfficerUsers = users.filter(
    (user) => user.roles.includes("Exam Officer")
  ).length;

  const schoolOptions = users.filter(
    (user, index, allUsers) =>
      allUsers.findIndex(
        (candidate) => candidate.schoolId === user.schoolId
      ) === index
  );

  return (
    <div className="developer-users">
      <header className="developer-page-header">
        <div>
          <p className="developer-page-header__eyebrow">
            Platform
          </p>

          <h1>Users & Staff</h1>

          <p>
            View and monitor user accounts across all schools.
          </p>
        </div>
      </header>

      <section className="developer-stats">
        <article className="developer-stat-card">
          <span>Total Users</span>
          <strong>{users.length}</strong>
          <p>Registered school user accounts</p>
        </article>

        <article className="developer-stat-card">
          <span>Active Users</span>
          <strong>{activeUsers}</strong>
          <p>Currently active accounts</p>
        </article>

        <article className="developer-stat-card">
          <span>Inactive Users</span>
          <strong>{inactiveUsers}</strong>
          <p>Currently inactive accounts</p>
        </article>

        <article className="developer-stat-card">
          <span>Administrators</span>
          <strong>{adminUsers}</strong>
          <p>School administrator and principal accounts</p>
        </article>
      </section>

      <section className="developer-users-role-summary">
        <article className="developer-panel-card">
          <span>Teachers</span>
          <strong>{teacherUsers}</strong>
          <p>Registered teacher accounts</p>
        </article>

        <article className="developer-panel-card">
          <span>Accountants</span>
          <strong>{accountantUsers}</strong>
          <p>Registered accountant accounts</p>
        </article>

        <article className="developer-panel-card">
          <span>Exam Officers</span>
          <strong>{examOfficerUsers}</strong>
          <p>Registered exam officer accounts</p>
        </article>
      </section>

      <section className="developer-panel-card developer-users-panel">
        <div className="developer-panel-card__header">
          <div>
            <h2>Platform Users</h2>

            <p>
              All staff accounts currently registered across schools.
            </p>
          </div>
        </div>

        <div className="developer-users-toolbar">
          <div className="developer-users-search">
            <input
              type="search"
              placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="developer-users-filter">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="all">All roles</option>
              <option value="school admin">School Admin</option>
              <option value="principal">Principal</option>
              <option value="teacher">Teacher</option>
              <option value="accountant">Accountant</option>
              <option value="exam officer">Exam Officer</option>
            </select>
          </div>

          <div className="developer-users-filter">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div className="developer-users-filter">
            <select
              value={schoolFilter}
              onChange={(e) => setSchoolFilter(e.target.value)}
            >
              <option value="all">All schools</option>

              {schoolOptions.map((school) => (
                <option
                  value={school.schoolId}
                  key={school.schoolId}
                >
                  {school.school}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="developer-table-wrapper">
          <table className="developer-table">
            <thead>
              <tr>
                <th>User</th>
                <th>User ID</th>
                <th>School</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="developer-table-empty">
                    Loading platform users...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="7" className="developer-table-empty">
                    {error}
                  </td>
                </tr>
              ) : filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="developer-platform-user">
                        <strong>{user.name}</strong>
                        <span>{user.email}</span>
                      </div>
                    </td>

                    <td>{user.id}</td>

                    <td>
                      <div className="developer-platform-school">
                        <strong>{user.school}</strong>
                        <span>{user.schoolId}</span>
                      </div>
                    </td>

                    <td>
                      <span className="developer-role-badge">
                        {user.role}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`developer-status-badge developer-status-badge--${user.status.toLowerCase()}`}
                      >
                        {user.status}
                      </span>
                    </td>

                    <td>{user.joined}</td>

                    <td>
                      <Link
                        to={`/platform/schools/${user.schoolId}/users`}
                        className="developer-table-action"
                      >
                        View School
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="7"
                    className="developer-table-empty"
                  >
                    {users.length === 0
                      ? "No registered school user accounts found."
                      : "No users match your filters."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default DeveloperUsers;
