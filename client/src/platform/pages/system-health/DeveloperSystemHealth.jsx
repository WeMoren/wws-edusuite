import React, { useCallback, useEffect, useState } from "react";
import "../../styles/developer-system-health.css";

const SYSTEM_HEALTH_API_URL =
  "http://localhost:5000/api/platform/system-health";

const formatUptime = (seconds = 0) => {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  return `${days}d ${hours}h ${minutes}m`;
};

const formatMemory = (bytes = 0) =>
  `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

const formatCheckedAt = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
};

const getStatusClass = (status = "") =>
  String(status)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const DeveloperSystemHealth = () => {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [apiResponseTime, setApiResponseTime] = useState(null);

  const fetchHealth = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    const startedAt = performance.now();

    try {
      const response = await fetch(SYSTEM_HEALTH_API_URL, {
        method: "GET",
        credentials: "include",
      });

      const responseTime = Math.round(performance.now() - startedAt);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to load system health information."
        );
      }

      setHealth(data);
      setApiResponseTime(`${responseTime} ms`);
      setError("");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load system health information."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchHealth();
  }, [fetchHealth]);

  const services = (health?.services || []).map((service) => ({
    ...service,
    response:
      service.service === "Backend API"
        ? apiResponseTime || "—"
        : service.responseTime || "—",
    lastChecked: formatCheckedAt(health?.checkedAt),
  }));

  const summary = health?.summary || {};
  const environment = health?.environment;
  const overallStatus = health?.overallStatus || "Unknown";

  const environmentItems = environment
    ? [
        {
          label: "Application Environment",
          value: environment.application,
        },
        {
          label: "Runtime",
          value: environment.runtime,
        },
        {
          label: "Database",
          value: environment.database,
        },
        {
          label: "Process Uptime",
          value: formatUptime(environment.uptimeSeconds),
        },
        {
          label: "Memory Usage",
          value: formatMemory(environment.memoryUsage),
        },
      ]
    : [];

  const overallStatusClass = getStatusClass(overallStatus);

  return (
    <div className="developer-system-health">
      <header className="developer-page-header">
        <div>
          <p className="developer-page-header__eyebrow">
            Platform Monitoring
          </p>

          <h1>System Health</h1>

          <p>
            Monitor the availability and status of core
            WWS-EduSuite services.
          </p>
        </div>

        <div
          className={`developer-health-overall developer-health-overall--${overallStatusClass}`}
        >
          <span className="developer-health-dot" />
          <div>
            <strong>
              {loading ? "Checking System..." : `System ${overallStatus}`}
            </strong>
            <span>
              {error
                ? "Unable to retrieve the latest health information."
                : `Last checked: ${formatCheckedAt(health?.checkedAt)}`}
            </span>
          </div>
        </div>
      </header>

      <section className="developer-stats">
        <article className="developer-stat-card">
          <span>Total Services</span>
          <strong>{loading ? "—" : summary.total ?? 0}</strong>
          <p>Monitored platform components</p>
        </article>

        <article className="developer-stat-card">
          <span>Operational</span>
          <strong>{loading ? "—" : summary.operational ?? 0}</strong>
          <p>Services currently responding</p>
        </article>

        <article className="developer-stat-card">
          <span>Configured</span>
          <strong>{loading ? "—" : summary.configured ?? 0}</strong>
          <p>Provider integrations configured</p>
        </article>

        <article className="developer-stat-card">
          <span>Unavailable</span>
          <strong>{loading ? "—" : summary.unavailable ?? 0}</strong>
          <p>Services reporting failures</p>
        </article>
      </section>

      {error && (
        <section className="developer-health-error" role="alert">
          <strong>Health check failed</strong>
          <p>{error}</p>
          <button
            type="button"
            onClick={() => fetchHealth(true)}
            disabled={refreshing}
          >
            Try again
          </button>
        </section>
      )}

      <section className="developer-health-grid">
        <div className="developer-panel-card developer-health-services">
          <div className="developer-panel-card__header">
            <div>
              <h2>Service Status</h2>
              <p>
                Current status of platform services and infrastructure.
              </p>
            </div>

            <button
              type="button"
              className="developer-health-refresh"
              onClick={() => fetchHealth(true)}
              disabled={loading || refreshing}
            >
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          <div className="developer-table-wrapper">
            <table className="developer-table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Status</th>
                  <th>Response</th>
                  <th>Last Checked</th>
                </tr>
              </thead>

              <tbody>
                {loading && !health ? (
                  <tr>
                    <td colSpan="4">Running system health checks...</td>
                  </tr>
                ) : services.length > 0 ? (
                  services.map((service) => (
                    <tr key={service.id}>
                      <td>
                        <div className="developer-health-service">
                          <strong>{service.service}</strong>
                          <span>{service.description}</span>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`developer-health-status developer-health-status--${getStatusClass(service.status)}`}
                        >
                          <span className="developer-health-status-dot" />
                          {service.status}
                        </span>
                      </td>

                      <td>{service.response}</td>
                      <td>{service.lastChecked}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4">No service information available.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <aside className="developer-panel-card developer-environment-panel">
          <div className="developer-panel-card__header">
            <div>
              <h2>Environment</h2>
              <p>Current backend runtime information.</p>
            </div>
          </div>

          <div className="developer-environment-list">
            {environmentItems.length > 0 ? (
              environmentItems.map((item) => (
                <div
                  className="developer-environment-item"
                  key={item.label}
                >
                  <span>{item.label}</span>
                  <strong>{item.value}</strong>
                </div>
              ))
            ) : (
              <p>
                {loading
                  ? "Loading environment information..."
                  : "Environment information is unavailable."}
              </p>
            )}
          </div>
        </aside>
      </section>

      <section className="developer-panel-card developer-health-note">
        <div className="developer-health-note-icon">i</div>

        <div>
          <h2>Monitoring Information</h2>

          <p>
            Database availability is checked using a live PostgreSQL query.
            API response time is measured from the browser request.
            Payment and email statuses indicate provider configuration,
            not external provider uptime. Integrated application features
            are not independently monitored by this health check.
          </p>
        </div>
      </section>
    </div>
  );
};

export default DeveloperSystemHealth;
