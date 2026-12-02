import React from "react";
import { Link } from "react-router-dom";
import "./ActionButton.css";

const ActionButton = ({ label, path, icon: Icon }) => {
  return (
    <Link to={path} className="action-button">
      <span className="action-button__icon">
        {Icon && <Icon size={21} strokeWidth={2} aria-hidden="true" />}
      </span>
      <span className="action-button__label">{label}</span>
    </Link>
  );
};

export default ActionButton;
