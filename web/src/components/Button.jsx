import React from "react";

export default function Button({ title, onClick }) {
  return (
    <button
      style={{
                width: 180,
                height: 44,
                padding: "10px 20px",
                fontSize: 16,
                fontWeight: 600,
                color: "#fff",
                backgroundColor: "#078211ff",
                border: "none",
                borderRadius: 8,
                cursor: "pointer",
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
      }}
      onClick={onClick}
    >
      {title}
    </button>
  );
}
