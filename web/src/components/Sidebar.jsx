import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import { FaBars, FaEllipsisV } from "react-icons/fa";

export default function Sidebar({ onToggle }) {
  const [collapsed, setCollapsed] = useState(false);

  const menu = [
    { name: "DASHBOARD", path: "/dashboard" },
    { name: "CLIENTS", path: "/clients" },
    { name: "MECHANICS", path: "/mechanics" },
    { name: "SPECIALIZATION", path: "/services" },
    {name: "TRANSACTION", path: "/transaction"},
    { name: "EVENTS", path: "/events" },
    { name: "REPORTS", path: "/reports" },
    { name: "ABOUT", path: "/about" },
    { name: "SETTINGS", path: "/settings" },
  ];

  const toggleSidebar = () => {
    const next = !collapsed;
    setCollapsed(next);
    onToggle && onToggle(next ? 80 : 240);
  };

  return (
    <div
      style={{
        ...sidebar,
        width: collapsed ? 80 : 240,
      }}
    >
      {/* HEADER */}
      <div
        style={{
          ...header,
          justifyContent: collapsed ? "center" : "space-between",
        }}
      >
        {!collapsed && <span style={brand}>Admin Panel</span>}

        {collapsed ? (
          <FaEllipsisV style={toggleIcon} onClick={toggleSidebar} />
        ) : (
          <FaBars style={toggleIcon} onClick={toggleSidebar} />
        )}
      </div>

      {/* MENU */}
      <div style={menuWrapper}>
        {menu.map((item, i) => (
          <NavLink
            key={i}
            to={item.path}
            style={({ isActive }) => ({
              ...menuItem,
              background: isActive
                ? "linear-gradient(135deg, #2563eb, #1e40af)"
                : "transparent",
              color: isActive ? "#fff" : "#334155",
              justifyContent: collapsed ? "center" : "flex-start",
            })}
          >
            {!collapsed && <span>{item.name}</span>}
          </NavLink>
        ))}
      </div>
    </div>
  );
}

/* ================= STYLES ================= */

const sidebar = {
  height: "100vh",
  background: "#ffffff",
  borderRight: "1px solid #e5e7eb",
  position: "fixed",
  top: 0,
  left: 0,
  transition: "width 0.3s ease",
  display: "flex",
  flexDirection: "column",
  zIndex: 1000,
};

const header = {
  height: 64,
  padding: "0 16px",
  display: "flex",
  alignItems: "center",
  borderBottom: "1px solid #e5e7eb",
};

const brand = {
  fontSize: 16, // optional (was 18)
  fontWeight: 700,
  color: "#1e293b",
};

const toggleIcon = {
  fontSize: 16, // optional (was 18)
  cursor: "pointer",
  color: "#334155",
};


const menuWrapper = {
  padding: 12,
  display: "flex",
  flexDirection: "column",
  gap: 6,
};

const menuItem = {
  padding: "12px 16px",
  borderRadius: 10,
  textDecoration: "none",
  fontSize: 16,
  fontWeight: 300 ,
  transition: "all 0.2s ease",
};
