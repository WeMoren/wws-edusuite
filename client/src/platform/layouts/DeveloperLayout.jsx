import React, { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { usePlatformAuth } from "../auth/PlatformAuthContext";
import "../styles/developer.css";

const DeveloperLayout = () => {
  const { developer, logout } = usePlatformAuth();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isSidebarOpen) return undefined;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsSidebarOpen(false);
      }
    };

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isSidebarOpen]);

  const closeSidebar = () => setIsSidebarOpen(false);

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);
    setLogoutError("");

    try {
      const success = await logout();

      if (!success) {
        setLogoutError("Unable to securely end your session. Please try again.");
        return;
      }

      navigate("/platform/login", { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="developer-layout">


      {isSidebarOpen && (
        <button
          type="button"
          className="developer-sidebar-backdrop"
          onClick={closeSidebar}
          aria-label="Close navigation menu"
        />
      )}

      <aside
        id="developer-sidebar"
        className={`developer-sidebar${isSidebarOpen ? " is-open" : ""}`}
      >
        <div className="developer-sidebar__brand">
          <div>
            <h2>WWS-EduSuite</h2>
            <span>Developer Panel</span>
          </div>

          <button
            type="button"
            className="developer-sidebar__close"
            onClick={closeSidebar}
            aria-label="Close navigation menu"
          >
            <X size={21} />
          </button>
        </div>

        <nav className="developer-sidebar__nav">
          <NavLink to="/platform" end onClick={closeSidebar} className={({ isActive }) => isActive ? "developer-nav-link active" : "developer-nav-link"}>
            Overview
          </NavLink>

          <NavLink to="/platform/schools" onClick={closeSidebar} className={({ isActive }) => isActive ? "developer-nav-link active" : "developer-nav-link"}>
            Schools
          </NavLink>

          <NavLink to="/platform/users" onClick={closeSidebar} className={({ isActive }) => isActive ? "developer-nav-link active" : "developer-nav-link"}>
            Users & Staff
          </NavLink>

          <NavLink to="/platform/subscriptions" onClick={closeSidebar} className={({ isActive }) => isActive ? "developer-nav-link active" : "developer-nav-link"}>
            Subscriptions
          </NavLink>

          <NavLink to="/platform/activity" onClick={closeSidebar} className={({ isActive }) => isActive ? "developer-nav-link active" : "developer-nav-link"}>
            Activity Log
          </NavLink>

          <NavLink to="/platform/system-health" onClick={closeSidebar} className={({ isActive }) => isActive ? "developer-nav-link active" : "developer-nav-link"}>
            System Health
          </NavLink>

          <NavLink to="/platform/development" onClick={closeSidebar} className={({ isActive }) => isActive ? "developer-nav-link active" : "developer-nav-link"}>
            Development
          </NavLink>
        </nav>

        <div className="developer-sidebar__footer">
          <p>
            {developer?.firstName} {developer?.lastName}
          </p>

          {logoutError && (
            <p className="platform-login-error">{logoutError}</p>
          )}

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </aside>

      <main className="developer-content">
              <div className="developer-mobile-header">
        <button
          type="button"
          className="developer-mobile-menu"
          onClick={() => setIsSidebarOpen(true)}
          aria-label="Open navigation menu"
          aria-expanded={isSidebarOpen}
          aria-controls="developer-sidebar"
        >
          <Menu size={22} />
        </button>
        <span>Platform Control Panel</span>
      </div>
        <Outlet />
      </main>
    </div>
  );
};

export default DeveloperLayout;
