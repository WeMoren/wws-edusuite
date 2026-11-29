import React, { useCallback, useEffect, useState } from "react";
import "../../styles/developer-development.css";

const API_URL = "http://localhost:5000/api/platform/development";

const formatStatus = (status = "") =>
  status
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

const statusClass = (status = "") =>
  status.toLowerCase().replaceAll("_", "-").replaceAll(" ", "-");

const DeveloperDevelopment = () => {
  const [development, setDevelopment] = useState(null);
  const [canManage, setCanManage] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingKey, setSavingKey] = useState("");

  const fetchDevelopment = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(API_URL, {
        method: "GET",
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to load development information."
        );
      }

      setDevelopment(data);
      setCanManage(data.canManage === true);
    } catch (fetchError) {
      setError(fetchError.message || "Unable to load development information.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDevelopment();
  }, [fetchDevelopment]);

  const handleStatusChange = async (itemKey, status) => {
    setSavingKey(itemKey);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/${encodeURIComponent(itemKey)}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update development status.");
      }

      await fetchDevelopment();
    } catch (updateError) {
      setError(updateError.message || "Unable to update development status.");
    } finally {
      setSavingKey("");
    }
  };

  const environment = development?.environment || [];
  const integrations = development?.integrations || [];
  const developmentAreas = development?.developmentAreas || [];
  const summary = development?.summary || {};

  const getEnvironmentValue = (label, fallback) =>
    environment.find((item) => item.label === label)?.value || fallback;

  return (
    <div className="developer-development">
      <header className="developer-page-header">
        <div>
          <p className="developer-page-header__eyebrow">
            Platform Engineering
          </p>

          <h1>Development</h1>

          <p>
            Development environment, architecture, integrations,
            and implementation progress for WWS-EduSuite.
          </p>
        </div>

        <div className="developer-development-header-actions">
          <button
            type="button"
            className="developer-development-refresh"
            onClick={fetchDevelopment}
            disabled={loading}
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>

          <div className="developer-development-badge">
            <span />
            Development Environment
          </div>
        </div>
      </header>

      {error && (
        <div className="developer-development-feedback developer-development-feedback--error">
          <span>{error}</span>
          <button type="button" onClick={fetchDevelopment}>
            Retry
          </button>
        </div>
      )}

      {loading && !development ? (
        <div className="developer-development-feedback">
          Loading development information...
        </div>
      ) : development ? (
        <>
          <section className="developer-stats">
            <article className="developer-stat-card">
              <span>Frontend</span>
              <strong>{getEnvironmentValue("Frontend", "—").split(" + ")[0]}</strong>
              <p>{getEnvironmentValue("Frontend", "—")}</p>
            </article>

            <article className="developer-stat-card">
              <span>Backend</span>
              <strong>{getEnvironmentValue("Backend", "—").split(" + ").slice(-1)[0]}</strong>
              <p>{getEnvironmentValue("Backend", "—")}</p>
            </article>

            <article className="developer-stat-card">
              <span>Implemented</span>
              <strong>{summary.implemented ?? 0}</strong>
              <p>Completed development areas</p>
            </article>

            <article className="developer-stat-card">
              <span>In Development</span>
              <strong>{summary.inDevelopment ?? 0}</strong>
              <p>Active development areas</p>
            </article>
          </section>

          <section className="developer-development-grid">
            <div className="developer-panel-card developer-environment-card">
              <div className="developer-panel-card__header">
                <div>
                  <h2>Environment & Architecture</h2>
                  <p>Technology stack and application architecture.</p>
                </div>
              </div>

              <div className="developer-development-list">
                {environment.map((item) => (
                  <div className="developer-development-item" key={item.label}>
                    <span>{item.label}</span>
                    <strong>{item.value}</strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="developer-panel-card developer-integrations-card">
              <div className="developer-panel-card__header">
                <div>
                  <h2>Integrations</h2>
                  <p>Implementation and configuration status.</p>
                </div>
              </div>

              <div className="developer-integration-list">
                {integrations.map((integration) => (
                  <div className="developer-integration-item" key={integration.name}>
                    <div>
                      <strong>{integration.name}</strong>
                      <span>{integration.description}</span>
                      {integration.responseTime && (
                        <span>Response time: {integration.responseTime}</span>
                      )}
                    </div>

                    <span
                      className={`developer-development-status developer-development-status--${statusClass(integration.status)}`}
                    >
                      {integration.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="developer-panel-card developer-progress-card">
            <div className="developer-panel-card__header">
              <div>
                <h2>Development Progress</h2>
                <p>
                  Major engineering areas and their current implementation state.
                </p>
              </div>
              {canManage && <span className="developer-progress-permission">Editing enabled</span>}
            </div>

            <div className="developer-progress-list">
              {developmentAreas.map((area) => (
                <article className="developer-progress-item" key={area.itemKey}>
                  <div className="developer-progress-content">
                    <h3>{area.title}</h3>
                    <p>{area.description}</p>
                  </div>

                  {canManage ? (
                    <select
                      className="developer-progress-status-select"
                      value={area.status}
                      disabled={savingKey === area.itemKey}
                      onChange={(event) =>
                        handleStatusChange(area.itemKey, event.target.value)
                      }
                      aria-label={`Update ${area.title} status`}
                    >
                      <option value="implemented">Implemented</option>
                      <option value="in_development">In Development</option>
                      <option value="pending">Pending</option>
                      <option value="blocked">Blocked</option>
                    </select>
                  ) : (
                    <span
                      className={`developer-development-status developer-development-status--${statusClass(area.status)}`}
                    >
                      {area.statusLabel || formatStatus(area.status)}
                    </span>
                  )}
                </article>
              ))}
            </div>
          </section>

          <section className="developer-panel-card developer-development-note">
            <div className="developer-development-note-icon">
              &lt;/&gt;
            </div>

            <div>
              <h2>Development & Security</h2>
              <p>
                This section provides an internal overview of the WWS-EduSuite
                engineering stack and implementation progress. Live service
                availability is reported separately under System Health.
                Production credentials, API secrets, database passwords,
                and private infrastructure details must never be exposed
                through the developer interface.
              </p>
              {development.checkedAt && (
                <small>
                  Last checked: {new Date(development.checkedAt).toLocaleString()}
                </small>
              )}
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
};

export default DeveloperDevelopment;
