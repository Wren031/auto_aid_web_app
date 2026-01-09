import React from "react";

export default function MechanicCard({ mechanic, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "flex-start",
        background: "transparent",
        borderRadius: 12,
        boxShadow: "0 6px 18px rgba(0,0,0,0.08)",
        padding: 16,
        cursor: "pointer",
      }}
    >
      <img
        src={mechanic.image}
        alt={mechanic.name}
        style={{
          width: 180,
          height: 170,
          borderRadius: 12,
          objectFit: "cover",
          marginRight: 50,
        }}
      />
      <div style={{ flex: 1 }}>
        {[
          ["ID", mechanic.id],
          ["Name", mechanic.name],
          ["Address", mechanic.address],
          ["Specialization", mechanic.specialization],
          ["Status", mechanic.status],
        ].map(([label, value], idx) => (
          <div key={idx} style={{ display: "flex", justifyContent: "space-between" }}>
            <div style={{ fontWeight: 600, color: "#4e5969", marginBottom: 6, minWidth: 90, padding: 2,  marginTop: 5 }}>
              {label}:
            </div>
            <div
              style={{
                color: "#8c9bb3",
                marginTop: 5,
                marginBottom: 6,
                marginRight: 20,
                textDecoration: "underline",
                cursor: "pointer",
              }}
            >
              {value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
