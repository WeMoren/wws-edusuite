import React, { useEffect, useState } from "react";
import "../../styles/developer-schools.css";
import { Link } from "react-router-dom";

const DeveloperSchools = () => {
  const [schools, setSchools] = useState([]);

  const [summary, setSummary] = useState({
    totalSchools: 0,
    activeSchools: 0,
    trialSchools: 0,
    suspendedSchools: 0,
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchSchools = async () => {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams({
          page: String(page),
          limit: String(limit),
          search: search.trim(),
          status: statusFilter,
        });

        const response = await fetch(
          `http://localhost:5000/api/platform/schools?${params}`,
          {
            method: "GET",
            credentials: "include",
            signal: controller.signal,
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load schools."
          );
        }

        if (
          !data.success ||
          !Array.isArray(data.schools) ||
          !data.pagination ||
          !data.summary
        ) {
          throw new Error("Invalid platform schools response.");
        }

        setSchools(data.schools);
        setPagination(data.pagination);
        setSummary(data.summary);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(
            err.message || "Unable to load platform schools."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchSchools();

    return () => {
      controller.abort();
    };
  }, [page, limit, search, statusFilter]);

  const formatDate = (value) => {
    if (!value) {
      return "—";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "Invalid date";
    }

    return date.toLocaleDateString();
  };

  const formatLabel = (value) => {
    if (!value) {
      return "Not Set";
    }

    return value.charAt(0).toUpperCase() + value.slice(1);
  };

  const firstRecord =
    pagination.total === 0
      ? 0
      : (pagination.page - 1) * pagination.limit + 1;

  const lastRecord = Math.min(
    pagination.page * pagination.limit,
    pagination.total
  );

  return (
    <div className="developer-schools">
      <header className="developer-page-header">
        <div>
          <p className="developer-page-header__eyebrow">
            Platform
          </p>

          <h1>Schools</h1>

          <p>
            View and manage schools registered on WWS-EduSuite.
          </p>
        </div>
      </header>

      <section className="developer-stats">
        <article className="developer-stat-card">
          <span>Total Schools</span>
          <strong>
            {loading ? "—" : summary.totalSchools}
          </strong>
          <p>Schools registered on the platform</p>
        </article>

        <article className="developer-stat-card">
          <span>Active Schools</span>
          <strong>
            {loading ? "—" : summary.activeSchools}
          </strong>
          <p>Schools currently active</p>
        </article>

        <article className="developer-stat-card">
          <span>Trial Schools</span>
          <strong>
            {loading ? "—" : summary.trialSchools}
          </strong>
          <p>Schools currently on trial</p>
        </article>

        <article className="developer-stat-card">
          <span>Suspended Schools</span>
          <strong>
            {loading ? "—" : summary.suspendedSchools}
          </strong>
          <p>Schools currently suspended</p>
        </article>
      </section>

      <section className="developer-panel-card developer-schools-panel">
        <div className="developer-panel-card__header">
          <div>
            <h2>Registered Schools</h2>
            <p>
              All visible schools currently registered on the platform.
            </p>
          </div>
        </div>

        <div className="developer-schools-toolbar">
          <div className="developer-schools-search">
            <input
              type="search"
              placeholder="Search schools..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="developer-schools-filter">
            <select
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setPage(1);
              }}
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>
        </div>

        {error && (
          <p role="alert" className="developer-table-empty">
            {error}
          </p>
        )}

        <div className="developer-table-wrapper">
          <table className="developer-table">
            <thead className="developer-table-heading">
              <tr>
                <th>School</th>
                <th>School ID</th>
                <th>Status</th>
                <th>Subscription</th>
                <th>Students</th>
                <th>Registered</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody className="developer-table-body">
              {loading && (
                <tr>
                  <td colSpan="7" className="developer-table-empty">
                    Loading registered schools...
                  </td>
                </tr>
              )}

              {!loading &&
                !error &&
                schools.map((school) => (
                  <tr key={school.id}>
                    <td>
                      <div className="developer-school-name">
                        <strong>
                          {school.name}
                          {school.platform_is_test && (
                            <span className="developer-school-test-label">
                              TEST
                            </span>
                          )}
                        </strong>

                        <span>{school.email}</span>
                      </div>
                    </td>

                    <td>{school.id}</td>

                    <td>
                      <span
                        className={`developer-status-badge developer-status-badge--${school.status}`}
                      >
                        {formatLabel(school.status)}
                      </span>
                    </td>

                    <td>
                      <span className="developer-subscription-badge">
                        {formatLabel(school.subscription_status)}
                      </span>

                      <div className="developer-school-plan">
                        {school.plan_name || "No subscription"}
                      </div>
                    </td>

                    <td>{school.active_student_count ?? 0}</td>

                    <td>{formatDate(school.created_at)}</td>

                    <td>
                      <Link
                        to={`/platform/schools/${school.id}`}
                        className="developer-table-action"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}

              {!loading && !error && schools.length === 0 && (
                <tr>
                  <td
                    colSpan="7"
                    className="developer-table-empty"
                  >
                    No schools match your search or filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="developer-schools-pagination">
          <div className="developer-schools-pagination__info">
            Showing {firstRecord}–{lastRecord} of{" "}
            {pagination.total} schools
          </div>

          <div className="developer-schools-pagination__controls">
            <label htmlFor="schools-page-size">
              Rows per page
            </label>

            <select
              id="schools-page-size"
              value={limit}
              disabled={loading}
              onChange={(event) => {
                setLimit(Number(event.target.value));
                setPage(1);
              }}
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>

            <button
              type="button"
              disabled={loading || page <= 1}
              onClick={() => setPage((current) => current - 1)}
            >
              Previous
            </button>

            <span>
              Page {page} of {Math.max(pagination.totalPages, 1)}
            </span>

            <button
              type="button"
              disabled={
                loading ||
                pagination.totalPages === 0 ||
                page >= pagination.totalPages
              }
              onClick={() => setPage((current) => current + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default DeveloperSchools;
