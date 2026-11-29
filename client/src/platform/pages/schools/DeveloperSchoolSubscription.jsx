import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "../../styles/developer-schools.css";
import "../../styles/developer-school-details.css";
import "../../styles/developer-school-subscription.css";

const DeveloperSchoolSubscription = () => {
  const { schoolId } = useParams();

  const [school, setSchool] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const [selectedAction, setSelectedAction] = useState("");
  const [actionReason, setActionReason] = useState("");
  const [addedDays, setAddedDays] = useState(7);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");
  const [activationConfirmed, setActivationConfirmed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const fetchSubscription = async () => {
      try {
        setLoading(true);
        setError("");
        setNotFound(false);

        const response = await fetch(
          `http://localhost:5000/api/platform/schools/${schoolId}/subscription`,
          {
            method: "GET",
            credentials: "include",
            signal: controller.signal,
          }
        );

        const data = await response.json();

        if (response.status === 404) {
          setNotFound(true);
          return;
        }

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Failed to load school subscription."
          );
        }

        setSchool(data.school || null);
        setSubscription(data.subscription || null);
        setPaymentHistory(
          Array.isArray(data.payments) ? data.payments : []
        );
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Failed to load school subscription:", err);
          setError(err.message || "Failed to load school subscription.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchSubscription();

    return () => controller.abort();
   }, [schoolId, refreshKey]);

  const handleSubscriptionAction = async (event) => {
    event.preventDefault();

    if (!selectedAction || actionLoading) return;

    if (!actionReason.trim()) {
      setActionError("Please provide a reason for this action.");
      return;
    }

    if (
      selectedAction === "extend-trial" &&
      (!Number.isInteger(Number(addedDays)) ||
        Number(addedDays) < 1 ||
        Number(addedDays) > 14)
    ) {
      setActionError("Trial extension must be between 1 and 14 days.");
      return;
    }

    if (
      selectedAction === "activate" &&
      !activationConfirmed
    ) {
      setActionError("Please confirm the subscription activation.");
      return;
    }

    try {
      setActionLoading(true);
      setActionError("");
      setActionSuccess("");

      const payload = {
        reason: actionReason.trim(),
      };

      if (selectedAction === "extend-trial") {
        payload.addedDays = Number(addedDays);
      }

      const response = await fetch(
        `http://localhost:5000/api/platform/schools/${schoolId}/subscription/actions/${selectedAction}`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "The subscription action could not be completed."
        );
      }

      setActionSuccess(data.message);
      setActionReason("");
      setActivationConfirmed(false);
      setSelectedAction("");
      setRefreshKey((current) => current + 1);
    } catch (err) {
      console.error("Subscription action failed:", err);
      setActionError(
        err.message || "The subscription action could not be completed."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const formatCurrency = (amount, currency = "NGN") => {
    if (amount === null || amount === undefined) {
      return "—";
    }

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount)) {
      return "—";
    }

    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(numericAmount);
  };

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "—";
    }

    return parsedDate.toLocaleDateString("en-NG", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatStatus = (status) => {
    if (!status) return "Not available";

    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const formatNumber = (value) => {
    if (value === null || value === undefined) return "—";

    const number = Number(value);

    return Number.isFinite(number)
      ? number.toLocaleString("en-NG")
      : "—";
  };

  const getRenewalStatus = () => {
    if (!subscription) return "No subscription";

    if (subscription.status === "trial") return "Trial";

    if (subscription.status === "active") return "Active";

    return "Not available";
  };

  if (loading) {
    return (
      <div className="developer-school-subscription">
        <p>Loading school subscription...</p>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="developer-school-subscription">
        <Link
          to={`/platform/schools/${schoolId}`}
          className="developer-back-link"
        >
          ← Back to School
        </Link>

        <div className="developer-empty-state">
          <p>School not found or is no longer available.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="developer-school-subscription">
        <Link
          to={`/platform/schools/${schoolId}`}
          className="developer-back-link"
        >
          ← Back to School
        </Link>

        <div className="developer-empty-state">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  const activeStudents = school?.active_student_count ?? 0;
  const currency = subscription?.currency || "NGN";
  const subscriptionStatus = subscription?.status || "No subscription";
  const billingCycle = subscription?.billing_period || "—";
  const trialDaysRemaining = subscription?.remaining_trial_days ?? 0;

  const hasTrial =
    subscription?.status === "trial" && subscription?.trial_end;

  const calculatedAmount = subscription?.amount;
  const pricePerStudent = subscription?.price_per_student;

  return (
    <div className="developer-school-subscription">
      <Link
        to={`/platform/schools/${schoolId}`}
        className="developer-back-link"
      >
        ← Back to School
      </Link>

      <header className="developer-page-header">
        <div>
          <p className="developer-page-header__eyebrow">
            {school?.name || "School"}
          </p>

          <h1>Subscription</h1>

          <p>
            View subscription status, billing information, and payment history.
          </p>
        </div>

        <span className="developer-status-badge developer-status-badge--active">
          {formatStatus(subscriptionStatus)}
        </span>
      </header>

      <section className="developer-subscription-overview">
        <article className="developer-panel-card developer-subscription-status-card">
          <div className="developer-panel-card__header">
            <div>
              <h2>Current Subscription</h2>
              <p>Current billing and access state.</p>
            </div>
          </div>

          <div className="developer-subscription-status">
            <span className="developer-subscription-label">
              Subscription Status
            </span>

            <strong>{formatStatus(subscriptionStatus)}</strong>

            <p>
              {subscription
                ? `Plan: ${subscription.plan_name || "Not available"}`
                : "No subscription record is currently available for this school."}
            </p>
          </div>
        </article>

        <article className="developer-panel-card">
          <div className="developer-panel-card__header">
            <div>
              <h2>Trial</h2>
              <p>Current trial information.</p>
            </div>
          </div>

          <div className="developer-subscription-highlight">
            <strong>
              {hasTrial ? formatNumber(trialDaysRemaining) : "—"}
            </strong>
            <span>
              {hasTrial ? "days remaining" : "No active trial"}
            </span>
          </div>
        </article>
      </section>

      <section className="developer-details-stats">
        <article className="developer-stat-card">
          <span>Active Students</span>
          <strong>{formatNumber(activeStudents)}</strong>
          <p>Students currently active</p>
        </article>

        <article className="developer-stat-card">
          <span>Subscription Amount</span>
          <strong>
            {subscription
              ? formatCurrency(calculatedAmount, currency)
              : "—"}
          </strong>
          <p>Recorded subscription amount</p>
        </article>

        <article className="developer-stat-card">
          <span>Billing Cycle</span>
          <strong>{formatStatus(billingCycle)}</strong>
          <p>Current billing period</p>
        </article>

        <article className="developer-stat-card">
          <span>Subscription State</span>
          <strong>{formatStatus(subscriptionStatus)}</strong>
          <p>Current recorded status</p>
        </article>
      </section>

      <section className="developer-subscription-grid">
        <article className="developer-panel-card">
          <div className="developer-panel-card__header">
            <div>
              <h2>Billing Information</h2>
              <p>Recorded subscription pricing and billing details.</p>
            </div>
          </div>

          <div className="developer-details-list">
            <div>
              <span>Subscription Plan</span>
              <strong>{subscription?.plan_name || "—"}</strong>
            </div>

            <div>
              <span>Price Per Student</span>
              <strong>
                {subscription
                  ? formatCurrency(pricePerStudent, currency)
                  : "—"}
              </strong>
            </div>

            <div>
              <span>Active Students</span>
              <strong>{formatNumber(activeStudents)}</strong>
            </div>

            <div>
              <span>Students at Subscription Creation</span>
              <strong>
                {subscription
                  ? formatNumber(subscription.active_student_count)
                  : "—"}
              </strong>
            </div>

            <div>
              <span>Recorded Subscription Amount</span>
              <strong className="developer-detail-highlight">
                {subscription
                  ? formatCurrency(calculatedAmount, currency)
                  : "—"}
              </strong>
            </div>

            <div>
              <span>Billing Cycle</span>
              <strong>{formatStatus(billingCycle)}</strong>
            </div>
          </div>
        </article>

        <article className="developer-panel-card">
          <div className="developer-panel-card__header">
            <div>
              <h2>Subscription Period</h2>
              <p>Recorded subscription dates and trial information.</p>
            </div>
          </div>

          <div className="developer-details-list">
            <div>
              <span>Trial Start</span>
              <strong>{formatDate(subscription?.trial_start)}</strong>
            </div>

            <div>
              <span>Trial End</span>
              <strong>{formatDate(subscription?.trial_end)}</strong>
            </div>

            <div>
              <span>Subscription Start</span>
              <strong>{formatDate(subscription?.start_date)}</strong>
            </div>

            <div>
              <span>Subscription End</span>
              <strong>{formatDate(subscription?.end_date)}</strong>
            </div>

            <div>
              <span>Grace Period End</span>
              <strong>
                {formatDate(
                  subscription?.effective_grace_period_end ??
                  subscription?.grace_period_end
                )}
              </strong>
            </div>

            <div>
              <span>Renewal State</span>
              <strong className="developer-detail-highlight">
                {getRenewalStatus()}
              </strong>
            </div>
          </div>
        </article>
      </section>

      <section className="developer-panel-card developer-payment-history">
        <div className="developer-panel-card__header">
          <div>
            <h2>Payment History</h2>
            <p>Recorded subscription payments made by this school.</p>
          </div>
        </div>

        {paymentHistory.length === 0 ? (
          <div className="developer-empty-state">
            <p>No subscription payments recorded yet.</p>
          </div>
        ) : (
          <div className="developer-table-wrapper">
            <table className="developer-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {paymentHistory.map((payment) => (
                  <tr key={payment.id}>
                    <td>{payment.payment_reference || "—"}</td>
                    <td>
                      {formatCurrency(payment.amount, payment.currency)}
                    </td>
                    <td><span className="developer-payment-method-badge">{formatStatus(payment.payment_method)}</span></td>
                    <td>
                      {formatDate(payment.paid_at || payment.created_at)}
                    </td>
                    <td><span className={"developer-payment-status-badge developer-payment-status-badge--" + String(payment.status || "unknown").toLowerCase().replace(/[^a-z0-9]+/g, "-")}>{formatStatus(payment.status)}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

            <section className="developer-panel-card developer-subscription-actions">
        <div className="developer-panel-card__header">
          <div>
            <h2>Subscription Actions</h2>
            <p>
              Platform-level administrative actions for this subscription.
            </p>
          </div>
        </div>

        {actionSuccess && (
          <div className="developer-action-feedback developer-action-feedback--success">
            {actionSuccess}
          </div>
        )}

        {actionError && (
          <div className="developer-action-feedback developer-action-feedback--error">
            {actionError}
          </div>
        )}

        <div className="developer-action-buttons">
          <button
            type="button"
            disabled={actionLoading}
            onClick={() => {
              setSelectedAction(
                selectedAction === "extend-trial" ? "" : "extend-trial"
              );
              setActionError("");
              setActionSuccess("");
              setActivationConfirmed(false);
            }}
          >
            Extend Trial
          </button>

          <button
            type="button"
            disabled={actionLoading}
            onClick={() => {
              setSelectedAction(
                selectedAction === "activate" ? "" : "activate"
              );
              setActionError("");
              setActionSuccess("");
              setActivationConfirmed(false);
            }}
          >
            Activate Subscription
          </button>

          <button type="button" disabled>
            Suspend Subscription
          </button>
        </div>

        {selectedAction === "extend-trial" && (
          <form
            className="developer-subscription-action-form"
            onSubmit={handleSubscriptionAction}
          >
            <h3>Extend Trial Period</h3>
            <p>
              Add days to the school's existing trial deadline. The maximum
              extension is 14 days, including previous trial extensions.
            </p>

            <label htmlFor="trial-extension-days">
              Additional days
            </label>
            <input
              id="trial-extension-days"
              type="number"
              min="1"
              max="14"
              step="1"
              required
              value={addedDays}
              onChange={(event) => setAddedDays(event.target.value)}
              disabled={actionLoading}
            />

            <label htmlFor="trial-extension-reason">
              Administrative reason
            </label>
            <textarea
              id="trial-extension-reason"
              rows="3"
              maxLength="1000"
              required
              value={actionReason}
              onChange={(event) => setActionReason(event.target.value)}
              placeholder="Explain why this trial extension is being granted."
              disabled={actionLoading}
            />

            <button type="submit" disabled={actionLoading}>
              {actionLoading ? "Extending Trial..." : "Confirm Trial Extension"}
            </button>
          </form>
        )}

        {selectedAction === "activate" && (
          <form
            className="developer-subscription-action-form"
            onSubmit={handleSubscriptionAction}
          >
            <h3>Activate Subscription</h3>
            <p>
              This will manually activate the annual subscription using the
              current billing settings and active student count. A current
              academic session is required.
            </p>

            <label htmlFor="activation-reason">
              Administrative reason
            </label>
            <textarea
              id="activation-reason"
              rows="3"
              maxLength="1000"
              required
              value={actionReason}
              onChange={(event) => setActionReason(event.target.value)}
              placeholder="Explain why this subscription is being activated."
              disabled={actionLoading}
            />

            <label className="developer-activation-confirmation">
              <input
                type="checkbox"
                checked={activationConfirmed}
                onChange={(event) =>
                  setActivationConfirmed(event.target.checked)
                }
                disabled={actionLoading}
              />
              I understand this activates a one-year subscription and updates
              its billing dates and amount.
            </label>

            <button
              type="submit"
              disabled={actionLoading || !activationConfirmed}
            >
              {actionLoading ? "Activating..." : "Confirm Activation"}
            </button>
          </form>
        )}
      </section>
    </div>
  );
};

export default DeveloperSchoolSubscription;
