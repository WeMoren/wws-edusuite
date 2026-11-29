
import React, { useEffect, useState } from "react";

const DASHBOARD_API_URL =
  "http://localhost:5000/api/platform/dashboard/overview";

const DeveloperOverview = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchDashboard = async () => {
      try {
        const response = await fetch(DASHBOARD_API_URL, {
          method: "GET",
          credentials: "include",
        });

        const data = await response.json();

        if (!response.ok || !data.success || !data.dashboard) {
          throw new Error(
            data.message || "Unable to load platform dashboard."
          );
        }

        if (isMounted) {
          setDashboard(data.dashboard);
          setError("");
        }
      } catch (requestError) {
        if (isMounted) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Unable to load platform dashboard."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchDashboard();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (dashboard) {
      console.log("Platform dashboard loaded:", dashboard);
    }

    if (error) {
      console.error("Platform dashboard error:", error);
    }
  }, [dashboard, error]);

    const statistics = dashboard?.statistics;

    const stats = [
      {
        label: "Total Schools",
        value: statistics?.totalSchools ?? "—",
        description: "Schools registered on WWS-EduSuite",
      },
      {
        label: "Active Schools",
        value: statistics?.activeSchools ?? "—",
        description: "Schools currently active",
      },
      {
        label: "Trial Schools",
        value: statistics?.trialSchools ?? "—",
        description: "Schools currently on trial",
      },
      {
        label: "Total Students",
        value: statistics?.totalStudents ?? "—",
        description: "Students across all schools",
      },
    ];
  return (
    <div className="developer-overview">
      <header className="developer-page-header">
        <div>
          <p className="developer-page-header__eyebrow">
            Platform
          </p>

          <h1>Developer Control Panel</h1>

          <p>
            Monitor and manage the WWS-EduSuite platform.
          </p>
        </div>
      </header>

      <section className="developer-stats">
        {stats.map((stat) => (
          <article
            className="developer-stat-card"
            key={stat.label}
          >
            <span>{stat.label}</span>

            <strong>
              {loading ? "..." : stat.value}
            </strong>

            <p>{stat.description}</p>
          </article>
        ))}
      </section>

      <section className="developer-overview-grid">
        <article className="developer-panel-card">
          <div className="developer-panel-card__header">
            <div>
              <h2>Recent Schools</h2>
              <p>Recently registered schools.</p>
            </div>
          </div>

         {loading ? (
          <div className="developer-empty-state">
                    <p>Loading schools...</p>
                  </div>
                ) : error ? (
                  <div className="developer-empty-state">
                    <p>Unable to load recent schools.</p>
                  </div>
                ) : !dashboard?.recentSchools?.length ? (
                  <div className="developer-empty-state">
                    <p>No schools registered yet.</p>
                  </div>
                ) : (
              <div className="developer-recent-schools">
                {dashboard.recentSchools.map((school) => (
                  <div
                    className="developer-recent-school"
                    key={school.id}
                  >
                    <div className="developer-recent-school__info">
                      <strong>
                        {school.name}

                        {school.platform_is_test && (
                          <sup className="developer-test-label">
                            TEST
                          </sup>
                        )}
                      </strong>

                      <span>{school.email}</span>
                    </div>

                    <span className="developer-recent-school__date">
                      {new Date(school.created_at).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
            </article>

            <article className="developer-panel-card">
              <div className="developer-panel-card__header">
                <div>
                  <h2>Platform Activity</h2>
                  <p>Recent activity across the platform.</p>
                </div>
              </div>

              <div className="developer-empty-state">
                <p>No recent platform activity.</p>
              </div>
            </article>
          </section>

          <section className="developer-system-status">
            <article className="developer-panel-card">
              <div className="developer-panel-card__header">
                <div>
                  <h2>System Status</h2>
                  <p>Core platform services.</p>
                </div>
              </div>

              <div className="developer-status-list">
                <div className="developer-status-item">
                  <span>Frontend</span>
                  <strong>Development</strong>
                </div>

                <div className="developer-status-item">
                  <span>Backend API</span>
                  <strong>Development</strong>
                </div>

                <div className="developer-status-item">
                  <span>PostgreSQL</span>
                  <strong>Development</strong>
                </div>
              </div>
            </article>
          </section>
        </div>
      );
    };

export default DeveloperOverview;
