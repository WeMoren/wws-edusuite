
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { usePlatformAuth } from "../auth/PlatformAuthContext";

const API_BASE_URL = "http://localhost:5000/api/platform/auth";

const PlatformChangePassword = () => {
  const { clearPlatformAuth } = usePlatformAuth();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (newPassword !== confirmPassword) {
      setError("Your new passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/change-password`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to change your password.");
        return;
      }

      clearPlatformAuth();
      navigate("/platform/login", { replace: true });
    } catch (requestError) {
      console.error("Platform password change failed:", requestError);
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="platform-password-page">
      <section className="platform-password-card">
        <h1>Change Your Password</h1>

        <p>
          Before accessing the Platform Control Panel, you must establish
          your own password.
        </p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="currentPassword">Current password</label>
          <input
            id="currentPassword"
            type="password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            autoComplete="current-password"
            required
          />

          <label htmlFor="newPassword">New password</label>
          <input
            id="newPassword"
            type="password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            autoComplete="new-password"
            minLength={14}
            required
          />

          <label htmlFor="confirmPassword">Confirm new password</label>
          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            autoComplete="new-password"
            minLength={14}
            required
          />

          <p>
            Use at least 14 characters, including uppercase, lowercase,
            a number and a symbol.
          </p>

          {error && (
            <div role="alert" className="platform-password-error">
              {error}
            </div>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Changing password..." : "Change Password"}
          </button>
        </form>
      </section>
    </main>
  );
};

export default PlatformChangePassword;
