
import React, { useEffect, useState } from "react";
import "../../styles/developer-activity.css";

const DeveloperActivity = () => {
  const [activities, setActivities] = useState([]);
  const [actionOptions, setActionOptions] = useState([]);
  const [summary, setSummary] = useState({
    total_activities: 0,
    schools_affected: 0,
    test_school_activities: 0,
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [actionFilter, setActionFilter] = useState("All");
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

    const fetchActivities = async () => {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams({
          page: String(page),
          limit: String(limit),
          search: searchTerm.trim(),
          action: actionFilter,
        });

        const response = await fetch(
          `http://localhost:5000/api/platform/activity?${params}`,
          {
            method: "GET",
            credentials: "include",
            signal: controller.signal,
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load platform activities."
          );
        }

        if (
          !data.success ||
          !Array.isArray(data.activities) ||
          !data.pagination ||
          !data.summary ||
          !Array.isArray(data.actionOptions)
        ) {
          throw new Error("Invalid platform activity response.");
        }

        setActivities(data.activities);
        setPagination(data.pagination);
        setSummary(data.summary);
        setActionOptions(data.actionOptions);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(
            err.message || "Unable to load platform activities."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchActivities();

    return () => {
      controller.abort();
    };
  }, [page, limit, searchTerm, actionFilter]);

  const formatDate = (value) => {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "Invalid date";
    }

    return date.toLocaleDateString();
  };

  const formatTime = (value) => {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "";
    }

    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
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
    <div className="developer-activity">
      <header className="developer-page-header">
        <div>
          <p className="developer-page-header__eyebrow">
            Platform Monitoring
          </p>

          <h1>Activity Log</h1>

          <p>
            Monitor activity and important events across the
            WWS-EduSuite platform.
          </p>
        </div>
      </header>

      <section className="developer-stats">
        <article className="developer-stat-card">
          <span>Total Activities</span>
          <strong>
            {loading ? "—" : summary.total_activities}
          </strong>
          <p>Recorded school activities</p>
        </article>

        <article className="developer-stat-card">
          <span>Schools Affected</span>
          <strong>
            {loading ? "—" : summary.schools_affected}
          </strong>
          <p>Schools with recorded activity</p>
        </article>

        <article className="developer-stat-card">
          <span>Test School Activities</span>
          <strong>
            {loading ? "—" : summary.test_school_activities}
          </strong>
          <p>Activities from visible test schools</p>
        </article>
      </section>

      <section className="developer-panel-card developer-activity-panel">
        <div className="developer-panel-card__header">
          <div>
            <h2>Platform Activity</h2>
            <p>
              Recent events recorded across visible schools.
            </p>
          </div>
        </div>

        <div className="developer-activity-toolbar">
          <div className="developer-search">
            <input
              type="text"
              placeholder="Search activity..."
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(event.target.value);
                setPage(1);
              }}
            />
          </div>

          <select
            value={actionFilter}
            onChange={(event) => {
              setActionFilter(event.target.value);
              setPage(1);
            }}
          >
            <option value="All">All Actions</option>

            {actionOptions.map((action) => (
              <option key={action} value={action}>
                {action}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <p role="alert" className="developer-table-empty">
            {error}
          </p>
        )}

        <div className="developer-table-wrapper">
          <table className="developer-table">
            <thead>
              <tr>
                <th>Activity</th>
                <th>Activity ID</th>
                <th>School</th>
                <th>Actor</th>
                <th>Date & Time</th>
              </tr>
            </thead>

            <tbody>
              {loading && (
                <tr>
                  <td colSpan="5" className="developer-table-empty">
                    Loading platform activities...
                  </td>
                </tr>
              )}

              {!loading &&
                !error &&
                activities.map((activity) => (
                  <tr key={activity.id}>
                    <td>
                      <div className="developer-activity-name">
                        <strong>{activity.action}</strong>
                        <span>{activity.description}</span>
                      </div>
                    </td>

                    <td>{activity.id}</td>

                    <td>
                      <div className="developer-activity-school">
                        <strong>{activity.school_name}</strong>
                        <span>
                          {activity.school_id}
                          {activity.platform_is_test && " · TEST"}
                        </span>
                      </div>
                    </td>

                    <td>
                      {activity.performed_by || "Unknown"}
                    </td>

                    <td>
                      <div className="developer-activity-time">
                        <strong>
                          {formatDate(activity.created_at)}
                        </strong>
                        <span>
                          {formatTime(activity.created_at)}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}

              {!loading && !error && activities.length === 0 && (
                <tr>
                  <td
                    colSpan="5"
                    className="developer-table-empty"
                  >
                    No activities match your current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="developer-activity-pagination">
          <div className="developer-activity-pagination__info">
            Showing {firstRecord}–{lastRecord} of{" "}
            {pagination.total} activities
          </div>

          <div className="developer-activity-pagination__controls">
            <label htmlFor="activity-page-size">
              Rows per page
            </label>

            <select
              id="activity-page-size"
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

export default DeveloperActivity;
