import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "../../styles/developer-subscriptions.css";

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

const formatMoney = (amount, currency) => {
  const value = Number(amount);

  if (!Number.isFinite(value)) return "Not available";

  try {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: currency || "NGN",
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    return `${currency || "NGN"} ${value.toLocaleString()}`;
  }
};

const DeveloperSubscriptions = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    const controller = new AbortController();

    const fetchSubscriptions = async () => {
      setLoading(true);
      setSubscriptions([]);
      setError("");

      try {
        const response = await fetch(
          "http://localhost:5000/api/platform/subscriptions",
          {
            credentials: "include",
            signal: controller.signal,
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Failed to load platform subscriptions."
          );
        }

        if (!Array.isArray(data.subscriptions)) {
          throw new Error(
            "The server returned an invalid subscriptions response."
          );
        }

        const formattedSubscriptions = data.subscriptions.map(
          (subscription) => ({
            id: subscription.id,
            schoolId: subscription.school_id,
            school: subscription.school_name || "Unknown School",
            status: formatStatus(subscription.status),
            statusValue: subscription.status || "",
            students: Number(subscription.active_student_count) || 0,
            amount: Number(subscription.amount) || 0,
            currency: subscription.currency || "NGN",
            billingCycle: subscription.billing_period
              ? formatStatus(subscription.billing_period)
              : "Not available",
            plan: subscription.plan_name || "Subscription",
            startDate: formatDate(
              subscription.trial_start || subscription.start_date
            ),
            endDate: formatDate(
              subscription.trial_end || subscription.end_date
            ),
            renewal: formatDate(
              subscription.effective_grace_period_end ||
                subscription.grace_period_end
            ),
          })
        );

        setSubscriptions(formattedSubscriptions);
      } catch (fetchError) {
        if (fetchError.name === "AbortError") return;

        console.error(
          "Failed to fetch platform subscriptions:",
          fetchError
        );

        setError(
          fetchError.message ||
            "Failed to load platform subscriptions."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchSubscriptions();

    return () => {
      controller.abort();
    };
  }, []);

  const filteredSubscriptions = useMemo(() => {
    return subscriptions.filter((subscription) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        subscription.school.toLowerCase().includes(searchValue) ||
        subscription.schoolId.toLowerCase().includes(searchValue) ||
        subscription.id.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "all" ||
        subscription.statusValue.toLowerCase() === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [subscriptions, search, statusFilter]);

  const totalSubscriptions = subscriptions.length;

  const activeSubscriptions = subscriptions.filter(
    (subscription) => subscription.statusValue === "active"
  ).length;

  const trialSubscriptions = subscriptions.filter(
    (subscription) => subscription.statusValue === "trial"
  ).length;

  const expiredSubscriptions = subscriptions.filter(
    (subscription) =>
      subscription.statusValue === "expired" ||
      subscription.statusValue === "suspended"
  ).length;

  const totalAnnualValue = subscriptions.reduce(
    (total, subscription) => total + subscription.amount,
    0
  );

  return (
    <div className="developer-subscriptions">
      <header className="developer-page-header">
        <div>
          <p className="developer-page-header__eyebrow">
            Platform
          </p>

          <h1>Subscriptions</h1>

          <p>
            Monitor subscription status and billing across all schools.
          </p>
        </div>
      </header>

      <section className="developer-stats">
        <article className="developer-stat-card">
          <span>Total Subscriptions</span>
          <strong>{loading ? "—" : totalSubscriptions}</strong>
          <p>Schools with subscription records</p>
        </article>

        <article className="developer-stat-card">
          <span>Active</span>
          <strong>{loading ? "—" : activeSubscriptions}</strong>
          <p>Schools with active subscriptions</p>
        </article>

        <article className="developer-stat-card">
          <span>Trial</span>
          <strong>{loading ? "—" : trialSubscriptions}</strong>
          <p>Schools currently on trial</p>
        </article>

        <article className="developer-stat-card">
          <span>Expired / Suspended</span>
          <strong>{loading ? "—" : expiredSubscriptions}</strong>
          <p>Subscriptions requiring attention</p>
        </article>
      </section>

      <section className="developer-panel-card developer-subscriptions-summary">
        <div>
          <span>Current Annual Subscription Value</span>

          <strong>
            {loading
              ? "—"
              : formatMoney(totalAnnualValue, "NGN")}
          </strong>

          <p>
            Based on the current subscription amounts across registered schools.
          </p>
        </div>
      </section>

      <section className="developer-panel-card developer-subscriptions-panel">
        <div className="developer-panel-card__header">
          <div>
            <h2>School Subscriptions</h2>

            <p>
              All subscription records currently registered on the platform.
            </p>
          </div>
        </div>

        <div className="developer-subscriptions-toolbar">
          <div className="developer-subscriptions-search">
            <input
              type="search"
              placeholder="Search schools..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="developer-subscriptions-filter">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="trial">Trial</option>
              <option value="expired">Expired</option>
              <option value="suspended">Suspended</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="developer-table-wrapper">
          <table className="developer-table">
            <thead>
              <tr>
                <th>School</th>
                <th>Subscription</th>
                <th>Students</th>
                <th>Amount</th>
                <th>Billing</th>
                <th>Period</th>
                <th>Renewal</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="developer-table-empty">
                    Loading subscriptions...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="8" className="developer-table-empty">
                    {error}
                  </td>
                </tr>
              ) : filteredSubscriptions.length > 0 ? (
                filteredSubscriptions.map((subscription) => (
                  <tr key={subscription.id}>
                    <td>
                      <div className="developer-subscription-school">
                        <strong>{subscription.school}</strong>
                        <span>{subscription.schoolId}</span>
                      </div>
                    </td>

                    <td>
                      <span
                        className={`developer-status-badge developer-status-badge--${subscription.statusValue}`}
                      >
                        {subscription.status}
                      </span>
                      <small>{subscription.plan}</small>
                    </td>

                    <td>{subscription.students.toLocaleString()}</td>

                    <td>
                      {formatMoney(
                        subscription.amount,
                        subscription.currency
                      )}
                    </td>

                    <td>{subscription.billingCycle}</td>

                    <td>
                      <div className="developer-subscription-period">
                        <span>{subscription.startDate}</span>
                        <small>to {subscription.endDate}</small>
                      </div>
                    </td>

                    <td>{subscription.renewal}</td>

                    <td>
                      <Link
                        to={`/platform/schools/${subscription.schoolId}/subscription`}
                        className="developer-table-action"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="developer-table-empty">
                    {subscriptions.length === 0
                      ? "No subscription records found."
                      : "No subscriptions match your search."}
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

export default DeveloperSubscriptions;
