import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";

const API_URL = "http://localhost:3000";

export default function ViewMechanicPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [mechanic, setMechanic] = useState(null);

  useEffect(() => {
    axios.get(`${API_URL}/mechanics/${id}`).then((res) => {
      setMechanic(res.data);
    });
  }, [id]);

  if (!mechanic) return null;

  return (
    <div style={page}>
      {/* Breadcrumb */}
      <div style={breadcrumb}>
        <span style={link} onClick={() => navigate("/mechanics")}>
          Mechanics
        </span>
        <span> / View Mechanic</span>
      </div>

      {/* PROFILE CARD */}
      <div style={profileCard}>
        {/* HEADER */}
        <div style={profileHeader}>
          <img
            src={
              mechanic.image
                ? `${API_URL}/uploads/${mechanic.image}`
                : "/no-image.png"
            }
            alt="Mechanic"
            style={avatar}
          />

          <div>
            <h2 style={name}>
              {mechanic.firstName} {mechanic.lastName}
            </h2>
            <p style={role}>
              {mechanic.specialization?.name || "Mechanic"}
            </p>

            <span
              style={{
                ...statusBadge,
                background:
                  mechanic.status === "AVAILABLE"
                    ? "#dcfce7"
                    : "#fee2e2",
                color:
                  mechanic.status === "AVAILABLE"
                    ? "#166534"
                    : "#991b1b",
              }}
            >
              ● {mechanic.status}
            </span>
          </div>
        </div>

        {/* INFO GRID */}
        <div style={infoGrid}>
          {/* ACCOUNT */}
          <InfoCard title="Account">
            <Info label="Email" value={mechanic.email} />
            <Info
              label="Contact Number"
              value={formatPhone(mechanic.contactNumber)}
            />
          </InfoCard>

          {/* PERSONAL */}
          <InfoCard title="Personal Information">
            <Info
              label="Full Name"
              value={`${mechanic.firstName} ${
                mechanic.middleName || ""
              } ${mechanic.lastName}`}
            />
            <Info label="Address" value={mechanic.address} />
          </InfoCard>

          {/* WORK */}
          <InfoCard title="Work Information">
            <Info
              label="Specialization"
              value={mechanic.specialization?.name || "-"}
            />
            <Info label="Experience" value={mechanic.experience || "-"} />
            <Info
              label="About"
              value={mechanic.about || "No description"}
              multiline
            />
          </InfoCard>
        </div>

        {/* ACTIONS */}
        <div style={actions}>
          <button style={btnSecondary} onClick={() => navigate("/mechanics")}>
            Back
          </button>
          <button
            style={btnPrimary}
            onClick={() => navigate(`/mechanics/${id}/edit`)}
          >
            Edit
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- REUSABLE COMPONENTS ---------- */

const InfoCard = ({ title, children }) => (
  <div style={infoCard}>
    <h3 style={cardTitle}>{title}</h3>
    <div style={cardContent}>{children}</div>
  </div>
);

const Info = ({ label, value, multiline }) => (
  <div style={infoRow}>
    <span style={infoLabel}>{label}</span>
    <span style={{ ...infoValue, ...(multiline && multilineText) }}>
      {value}
    </span>
  </div>
);

/* ---------- HELPERS ---------- */

function formatPhone(phone) {
  if (!phone) return "N/A";
  return phone.startsWith("+63")
    ? phone.replace("+63", "+63 ")
    : phone;
}

/* ---------- STYLES ---------- */

const page = {

  margin: "0 auto",
  fontFamily: "Inter, system-ui, sans-serif",
};

const breadcrumb = {
  marginBottom: 16,
  display: "flex",
  justifyContent: "flex-end",
  gap: 6,
};

const link = {
  color: "#2563eb",
  cursor: "pointer",
};

const profileCard = {
  background: "#ffffff",
  borderRadius: 20,
  padding: 28,
  boxShadow: "0 14px 34px rgba(0,0,0,0.08)",
};

const profileHeader = {
  display: "flex",
  gap: 24,
  alignItems: "center",
  marginBottom: 28,
};

const avatar = {
  width: 120,
  height: 120,
  borderRadius: "50%",
  objectFit: "cover",
  border: "4px solid #e5e7eb",
};

const name = {
  margin: 0,
  fontSize: 24,
  fontWeight: 700,
};

const role = {
  marginTop: 4,
  fontSize: 14,
  color: "#6b7280",
};

const statusBadge = {
  display: "inline-block",
  marginTop: 8,
  padding: "6px 12px",
  borderRadius: 999,
  fontSize: 12,
  fontWeight: 600,
};

const infoGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
  gap: 20,
};

const infoCard = {
  background: "#f9fafb",
  borderRadius: 14,
  padding: 18,
};

const cardTitle = {
  margin: 0,
  marginBottom: 14,
  fontSize: 16,
  fontWeight: 600,
};

const cardContent = {
  display: "flex",
  flexDirection: "column",
  gap: 10,
};

const infoRow = {
  display: "flex",
  flexDirection: "column",
};

const infoLabel = {
  fontSize: 12,
  color: "#6b7280",
};

const infoValue = {
  fontSize: 14,
  color: "#111827",
  fontWeight: 500,
};

const multilineText = {
  lineHeight: 1.6,
};

const actions = {
  marginTop: 28,
  display: "flex",
  justifyContent: "flex-end",
  gap: 12,
};

const btnPrimary = {
  padding: "12px 26px",
  background: "linear-gradient(135deg, #2563eb, #1e40af)",
  color: "#fff",
  borderRadius: 10,
  border: "none",
  cursor: "pointer",
  fontWeight: 600,
};

const btnSecondary = {
  padding: "12px 26px",
  background: "#e5e7eb",
  borderRadius: 10,
  border: "none",
  cursor: "pointer",
};
