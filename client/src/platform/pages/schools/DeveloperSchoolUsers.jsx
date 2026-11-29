
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "../../styles/developer-school-users.css";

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
  if (!value) return "Not available";

  return value.charAt(0).toUpperCase() + value.slice(1);
};

const DeveloperSchoolUsers = () => {
  const { schoolId } = useParams();

  const [school, setSchool] = useState(null);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchSchoolUsers = async () => {
      setLoading(true);
      setSchool(null);
      setStaff([]);
      setNotFound(false);
      setError("");

      try {
        const [schoolResponse, staffResponse] = await Promise.all([
          fetch(
            `http://localhost:5000/api/platform/schools/${schoolId}`,
            {
              credentials: "include",
              signal: controller.signal,
            }
          ),

          fetch(
            `http://localhost:5000/api/platform/schools/${schoolId}/users`,
            {
              credentials: "include",
              signal: controller.signal,
            }
          ),
        ]);

        const schoolData = await schoolResponse.json();
        const staffData = await staffResponse.json();

        if (
          schoolResponse.status === 404 ||
          staffResponse.status === 404
        ) {
          setNotFound(true);
          return;
        }

        if (
          !schoolResponse.ok ||
          !schoolData.success ||
          !schoolData.school
        ) {
          throw new Error(
            schoolData.message || "Failed to load school details."
          );
        }

        if (
          !staffResponse.ok ||
          !staffData.success ||
          !Array.isArray(staffData.staff)
        ) {
          throw new Error(
            staffData.message || "Failed to load school users and staff."
          );
        }

        setSchool(schoolData.school);
        setStaff(staffData.staff);
      } catch (fetchError) {
        if (fetchError.name === "AbortError") {
          return;
        }

        console.error(
          "Failed to fetch school users and staff:",
          fetchError
        );

        setError(
          fetchError.message ||
            "Failed to load school users and staff."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchSchoolUsers();

    return () => {
      controller.abort();
    };
  }, [schoolId]);

  if (loading) {
    return (
      <div className="developer-school-users">
        <Link
          to="/platform/schools"
          className="developer-back-link"
        >
          ← Back to Schools
        </Link>

        <section className="developer-panel-card">
          <h1>Loading Users & Staff</h1>
          <p>Please wait while we retrieve the school records.</p>
        </section>
      </div>
    );
  }

  if (notFound || !school) {
    return (
      <div className="developer-school-users">
        <Link
          to="/platform/schools"
          className="developer-back-link"
        >
          ← Back to Schools
        </Link>

        <section className="developer-panel-card">
          <h1>
            {notFound ? "School Not Found" : "Unable to Load School"}
          </h1>

          <p>
            {notFound
              ? "The requested school could not be found."
              : error || "The school information is unavailable."}
          </p>
        </section>
      </div>
    );
  }

  const totalUsers = staff.filter(
    (member) => Boolean(member.user_id)
  ).length;

  const activeUsers = staff.filter(
    (member) =>
      Boolean(member.user_id) &&
      member.account_status === "active"
  ).length;

  const inactiveUsers = staff.filter(
    (member) =>
      Boolean(member.user_id) &&
      member.account_status === "inactive"
  ).length;

  return (
    <div className="developer-school-users">
      <Link
        to={`/platform/schools/${schoolId}`}
        className="developer-back-link"
      >
        ← Back to School
      </Link>

      {error && (
        <section className="developer-panel-card">
          <h2>Notice</h2>
          <p>{error}</p>
        </section>
      )}

      <header className="developer-page-header">
        <div>
          <p className="developer-page-header__eyebrow">
            {school.name}
          </p>

          <h1>Users & Staff</h1>

          <p>
            View staff profiles, login accounts, positions and roles
            belonging to this school.
          </p>
        </div>
      </header>

      <section className="developer-stats">
        <article className="developer-stat-card">
          <span>Total Users</span>
          <strong>{totalUsers}</strong>
          <p>Registered school accounts</p>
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
          <span>School ID</span>
          <strong>{school.id}</strong>
          <p>Platform school identifier</p>
        </article>
      </section>

      <section className="developer-panel-card developer-users-panel">
        <div className="developer-panel-card__header">
          <div>
            <h2>School Users & Staff</h2>
            <p>
              Staff profiles and their associated login accounts.
            </p>
          </div>
        </div>

        <div className="developer-table-wrapper">
          <table className="developer-table">
            <thead>
              <tr>
                <th>Staff Member</th>
                <th>Staff No.</th>
                <th>Positions & Account Roles</th>
                <th>Account</th>
                <th>Invitation</th>
                <th>Added</th>
              </tr>
            </thead>

            <tbody>
              {staff.length === 0 ? (
                <tr>
                  <td colSpan="6">
                    No staff profiles have been registered for this school.
                  </td>
                </tr>
              ) : (
                staff.map((member) => {
                  const fullName = [
                    member.first_name,
                    member.last_name,
                  ]
                    .filter((name) => name && name.trim())
                    .join(" ");

                  const displayName =
                    fullName || "Unnamed Staff Member";

                  const hasAccount = Boolean(member.user_id);

                  const email =
                    member.account_email ||
                    member.staff_email ||
                    "No email provided";

                  const addedDate = hasAccount
                    ? member.account_created_at
                    : member.staff_created_at;

                  return (
                    <tr key={member.staff_id}>
                      <td>
                        <div className="developer-user-name">
                          <strong>{displayName}</strong>
                          <span>
                            {email}
                            {!hasAccount && " · No login account"}
                          </span>
                        </div>
                      </td>

                      <td>{member.staff_number || "—"}</td>

                      <td>
                        <div className="developer-user-name">
                          {member.positions?.length > 0 && (
                            <div>
                              <span>Positions</span>

                              {member.positions.map((position) => (
                                <span
                                  className="developer-role-badge"
                                  key={position.code}
                                >
                                  {position.name}
                                </span>
                              ))}
                            </div>
                          )}

                          {member.account_roles?.length > 0 && (
                            <div>
                              <span>Account roles</span>

                              {member.account_roles.map((role) => (
                                <span
                                  className="developer-role-badge"
                                  key={role.name}
                                >
                                  {role.name}
                                </span>
                              ))}
                            </div>
                          )}

                          {(!member.positions ||
                            member.positions.length === 0) &&
                            (!member.account_roles ||
                              member.account_roles.length === 0) && (
                              <span>No assigned roles</span>
                            )}
                        </div>
                      </td>

                      <td>
                        {hasAccount ? (
                          <span
                            className={`developer-status-badge developer-status-badge--${member.account_status}`}
                          >
                            {formatStatus(member.account_status)}
                          </span>
                        ) : (
                          <span className="developer-role-badge">
                            No Account
                          </span>
                        )}
                      </td>

                      <td>
                        {member.invitation_status ? (
                          <span
                            className={`developer-status-badge developer-status-badge--${member.invitation_status}`}
                          >
                            {formatStatus(member.invitation_status)}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>

                      <td>
                        <div className="developer-user-name">
                          <strong>{formatDate(addedDate)}</strong>
                          <span>
                            {hasAccount
                              ? "Account created"
                              : "Staff profile created"}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default DeveloperSchoolUsers;
