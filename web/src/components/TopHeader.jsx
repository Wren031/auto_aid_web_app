import React from "react";
import { Link, useLocation } from "react-router-dom";

export default function TopHeader() {
  const location = useLocation();

  const pageName =
    location.pathname === "/" ? "Dashboard" : location.pathname.replace("/", "");

  return (
    <div
      style={{
          width: "100%",
          maxWidth: "100%",
          padding: "15px 0",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid #eee",
      }}
    >
      {/* Greeting */}
      <div>
        <h2 style={{ margin: 0, fontSize: "15px", fontWeight: 700 }}>
          Good morning, <br></br>John Doe
        </h2>
      </div>

      {/* Breadcrumb + Logout */}
      <div style={{ display: "flex", alignItems: "center", gap: "25px" }}>


        </div>

        <button
          style={{
            background: "#ef4444",
            boxShadow: "0px 6px 18px rgba(0, 0, 0, 0.25)",
            color: "#fff",
            border: "none",
            fontSize: 10,
            padding: "8px 16px",
            borderRadius: "5px",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Signout
        </button>
      </div>

  );
}
