
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "../../styles/developer-school-details.css";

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
  if (!value) return "Not subscribed";

  return value.charAt(0).toUpperCase() + value.slice(1);
};

const getTrialDaysRemaining = (subscriptionStatus, trialEnd) => {
  if (subscriptionStatus !== "trial" || !trialEnd) {
    return null;
  }

  const endDate = new Date(trialEnd);

  if (Number.isNaN(endDate.getTime())) {
    return null;
  }

  const remainingMilliseconds = endDate.getTime() - Date.now();

  if (remainingMilliseconds <= 0) {
    return 0;
  }

  return Math.ceil(remainingMilliseconds / (1000 * 60 * 60 * 24));
};

const formatBilling = (school) => {
  if (!school.subscription_status) {
    return "Not subscribed";
  }

  if (school.subscription_amount == null) {
    return "Amount unavailable";
  }

  const currency = school.subscription_currency || "NGN";
  const amount = Number(school.subscription_amount);

  if (!Number.isFinite(amount)) {
    return "Amount unavailable";
  }

  const formattedAmount = new Intl.NumberFormat("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

  const billingPeriod = school.billing_period
    ? ` / ${school.billing_period}`
    : "";

  return `${currency} ${formattedAmount}${billingPeriod}`;
};

const DeveloperSchoolDetails = () => {
  const { schoolId } = useParams();

  const [school, setSchool] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchSchoolDetails = async () => {
      setLoading(true);
      setSchool(null);
      setNotFound(false);
      setError("");

      try {
        const response = await fetch(
          `http://localhost:5000/api/platform/schools/${schoolId}`,
          {
            credentials: "include",
            signal: controller.signal,
          }
        );

        const data = await response.json();

        if (response.status === 404) {
          setNotFound(true);
          return;
        }

        if (!response.ok || !data.success || !data.school) {
          throw new Error(
            data.message || "Failed to load school details."
          );
        }

        setSchool(data.school);
      } catch (fetchError) {
        if (fetchError.name === "AbortError") {
          return;
        }

        console.error(
          "Failed to fetch school details:",
          fetchError
        );

        setError(
          fetchError.message || "Failed to load school details."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchSchoolDetails();

    return () => {
      controller.abort();
    };
  }, [schoolId]);

  if (loading) {
    return (
      <div className="developer-school-details">
        <Link
          to="/platform/schools"
          className="developer-back-link"
        >
          ← Back to Schools
        </Link>

        <section className="developer-panel-card developer-details-not-found">
          <h1>Loading School Details</h1>
          <p>Please wait while we retrieve the school information.</p>
        </section>
      </div>
    );
  }

  if (notFound || !school) {
    return (
      <div className="developer-school-details">
        <Link
          to="/platform/schools"
          className="developer-back-link"
        >
          ← Back to Schools
        </Link>

        <section className="developer-panel-card developer-details-not-found">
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

  const trialDaysRemaining = getTrialDaysRemaining(
    school.subscription_status,
    school.trial_end
  );

  const subscriptionStatus = formatStatus(
    school.subscription_status
  );

  return (
    <div className="developer-school-details">
      <Link
        to="/platform/schools"
        className="developer-back-link"
      >
        ← Back to Schools
      </Link>

      {error && (
        <section className="developer-panel-card developer-details-not-found">
          <h1>Notice</h1>
          <p>{error}</p>
        </section>
      )}

      <header className="developer-page-header developer-details-header">
        <div>
          <p className="developer-page-header__eyebrow">
            School
          </p>

          <h1>{school.name}</h1>

          <p>
            Platform details and subscription information.
          </p>
        </div>

        <span
          className={`developer-status-badge developer-status-badge--${school.status}`}
        >
          {formatStatus(school.status)}
        </span>
      </header>

      <section className="developer-details-grid">
        <article className="developer-panel-card">
          <div className="developer-panel-card__header">
            <div>
              <h2>School Profile</h2>
              <p>Basic information about the school.</p>
            </div>
          </div>

          <div className="developer-details-list">
            <div>
              <span>School Name</span>
              <strong>{school.name}</strong>
            </div>

            <div>
              <span>School ID</span>
              <strong>{school.id}</strong>
            </div>

            <div>
              <span>Admin Email</span>
              <strong>{school.email || "Not provided"}</strong>
            </div>

            <div>
              <span>Phone</span>
              <strong>{school.phone || "Not provided"}</strong>
            </div>

            <div>
              <span>Address</span>
              <strong>{school.address || "Not provided"}</strong>
            </div>

            <div>
              <span>Registered</span>
              <strong>{formatDate(school.created_at)}</strong>
            </div>
          </div>
        </article>

        <article className="developer-panel-card">
          <div className="developer-panel-card__header">
            <div>
              <h2>Subscription</h2>
              <p>Current subscription status.</p>
            </div>
          </div>

          <div className="developer-details-list">
            <div>
              <span>Status</span>

              <strong className="developer-detail-highlight">
                {subscriptionStatus}
              </strong>
            </div>

            <div>
              <span>Plan</span>
              <strong>{school.plan_name || "No plan assigned"}</strong>
            </div>

            <div>
              <span>Trial Remaining</span>
              <strong>
                {trialDaysRemaining === null
                  ? "Not on trial"
                  : `${trialDaysRemaining} days`}
              </strong>
            </div>

            <div>
              <span>Billing</span>
              <strong>{formatBilling(school)}</strong>
            </div>

            <div>
              <span>Subscription Start</span>
              <strong>
                {formatDate(school.subscription_start_date)}
              </strong>
            </div>

            <div>
              <span>Subscription End</span>
              <strong>
                {formatDate(school.subscription_end_date)}
              </strong>
            </div>
          </div>
        </article>
      </section>

      <section className="developer-details-stats">
        <article className="developer-stat-card">
          <span>Students</span>
          <strong>{school.active_student_count ?? 0}</strong>
          <p>Currently active students</p>
        </article>

        <article className="developer-stat-card">
          <span>Staff</span>
          <strong>{school.active_staff_count ?? 0}</strong>
          <p>Currently active school staff</p>
        </article>

        <article className="developer-stat-card">
          <span>Subscription</span>
          <strong>{subscriptionStatus}</strong>
          <p>Current subscription state</p>
        </article>

        <article className="developer-stat-card">
          <span>Trial</span>
          <strong>
            {trialDaysRemaining === null
              ? "—"
              : trialDaysRemaining}
          </strong>
          <p>
            {trialDaysRemaining === null
              ? "School is not on trial"
              : "Days remaining"}
          </p>
        </article>
      </section>

      <section className="developer-panel-card developer-school-actions">
        <div className="developer-panel-card__header">
          <div>
            <h2>Platform Actions</h2>
            <p>
              Administrative actions for this school.
            </p>
          </div>
        </div>

        <div className="developer-action-buttons">
          <Link
            to={`/platform/schools/${schoolId}/users`}
            className="developer-action-button"
          >
            View Users & Staff
          </Link>

          <Link
            to={`/platform/schools/${schoolId}/activity`}
            className="developer-action-button"
          >
            View Activity
          </Link>

          <Link
            to={`/platform/schools/${schoolId}/subscription`}
            className="developer-action-button"
          >
            View Subscription
          </Link>
        </div>
      </section>
    </div>
  );
};

export default DeveloperSchoolDetails;
