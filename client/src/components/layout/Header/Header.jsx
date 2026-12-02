import React from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Moon, Sun } from "lucide-react";
import { useAuth } from "../../../auth/AuthContext";
import { useTheme } from "../../../context/ThemeContext";
import logo from "../../../assets/wws-edusuite-logo.png";
import "./Header.css";

const Header = ({ onMenuToggle }) => {
  const { currentUser, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isDark = theme === "dark";

  return (
    <header className="header">
      <div className="header__brand">
        <button
          type="button"
          className="header__menu-toggle"
          aria-label="Open navigation menu"
          aria-controls="dashboard-sidebar"
          onClick={onMenuToggle}
        >
          <span />
          <span />
          <span />
        </button>

        <div className="header__logo">
          <img src={logo} alt="WWS-EduSuite" />
        </div>
      </div>

      <div className="header__actions">
        <button
          type="button"
          className="header__theme-toggle"
          onClick={toggleTheme}
          aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
          title={`Switch to ${isDark ? "light" : "dark"} mode`}
        >
          {isDark ? <Sun size={19} /> : <Moon size={19} />}
        </button>

        <button type="button" aria-label="Notifications">
          <Bell size={19} />
        </button>

        <div className="header__profile">
          <div className="header__profile-info">
            <span className="header__profile-name">
              {currentUser
                ? `${currentUser.firstName} ${currentUser.lastName}`
                : "User"}
            </span>

            {currentUser && (
              <sup className="header__profile-role">
                {currentUser.role}
              </sup>
            )}
          </div>

          <button
            type="button"
            className="header__profile-logout"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
