
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "../../styles/developer-school-activity.css";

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

const formatTime = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const DeveloperSchoolActivity = () => {
  const { schoolId } = useParams();

  const [school, setSchool] = useState(null);
  const [activities, setActivities] = useState([]);
  const [summary, setSummary] = useState({
    totalActivities: 0,
    latestActivityAt: null,
  });
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchSchoolActivity = async () => {
      setLoading(true);
      setSchool(null);
      setActivities([]);
      setSummary({
        totalActivities: 0,
        latestActivityAt: null,
      });
      setNotFound(false);
      setError("");

      try {
        const [schoolResponse, activityResponse] = await Promise.all([
          fetch(
            `http://localhost:5000/api/platform/schools/${schoolId}`,
            {
              credentials: "include",
              signal: controller.signal,
            }
          ),

          fetch(
            `http://localhost:5000/api/platform/schools/${schoolId}/activity`,
            {
              credentials: "include",
              signal: controller.signal,
            }
          ),
        ]);

        const schoolData = await schoolResponse.json();
        const activityData = await activityResponse.json();

        if (
          schoolResponse.status === 404 ||
          activityResponse.status === 404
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
          !activityResponse.ok ||
          !activityData.success ||
          !Array.isArray(activityData.activities) ||
          !activityData.summary
        ) {
          throw new Error(
            activityData.message || "Failed to load school activity."
          );
        }

        setSchool(schoolData.school);
        setActivities(activityData.activities);
        setSummary(activityData.summary);
      } catch (fetchError) {
        if (fetchError.name === "AbortError") {
          return;
        }

        console.error(
          "Failed to fetch school activity:",
          fetchError
        );

        setError(
          fetchError.message || "Failed to load school activity."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchSchoolActivity();

    return () => {
      controller.abort();
    };
  }, [schoolId]);

  if (loading) {
    return (
      <div className="developer-school-activity">
        <Link
          to="/platform/schools"
          className="developer-back-link"
        >
          ← Back to Schools
        </Link>

        <section className="developer-panel-card">
          <h1>Loading School Activity</h1>
          <p>Please wait while we retrieve the activity records.</p>
        </section>
      </div>
    );
  }

  if (notFound || !school) {
    return (
      <div className="developer-school-activity">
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

  return (
    <div className="developer-school-activity">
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

          <h1>Activity</h1>

          <p>
            View recorded platform and administrative activity for this school.
          </p>
        </div>
      </header>

      <section className="developer-stats">
        <article className="developer-stat-card">
          <span>Total Activities</span>
          <strong>{summary.totalActivities}</strong>
          <p>All recorded school activities</p>
        </article>

        <article className="developer-stat-card">
          <span>Latest Activity</span>
          <strong>
            {summary.latestActivityAt
              ? formatDate(summary.latestActivityAt)
              : "None"}
          </strong>
          <p>
            {summary.latestActivityAt
              ? formatTime(summary.latestActivityAt)
              : "No recorded activity yet"}
          </p>
        </article>

        <article className="developer-stat-card">
          <span>School ID</span>
          <strong>{school.id}</strong>
          <p>Platform school identifier</p>
        </article>
      </section>

      <section className="developer-panel-card developer-school-activity-panel">
        <div className="developer-panel-card__header">
          <div>
            <h2>Activity History</h2>
            <p>
              Latest recorded events associated with this school.
            </p>
          </div>
        </div>

        <div className="developer-activity-list">
          {activities.length === 0 ? (
            <p>
              No activity has been recorded for this school yet.
            </p>
          ) : (
            activities.map((activity) => (
              <article
                className="developer-activity-item"
                key={activity.id}
              >
                <div className="developer-activity-marker" />

                <div className="developer-activity-content">
                  <div className="developer-activity-top">
                    <div>
                      <h3>{activity.action}</h3>
                      <p>{activity.description}</p>
                    </div>
                  </div>

                  <div className="developer-activity-meta">
                    <span>
                      Actor: {activity.performed_by || "Not available"}
                    </span>
                    <span>
                      {formatDate(activity.created_at)} ·{" "}
                      {formatTime(activity.created_at)}
                    </span>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
};

export default DeveloperSchoolActivity;
