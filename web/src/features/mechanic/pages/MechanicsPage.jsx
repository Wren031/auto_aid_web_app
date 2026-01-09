import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import {
  AiOutlineEye,
  AiOutlineEdit,
  AiOutlineDelete,
  AiOutlinePhone,
  AiOutlineTool,
} from "react-icons/ai";
import { useNavigate } from "react-router-dom";

const API_URL = "http://localhost:3000";

export default function MechanicPage() {
  const navigate = useNavigate();
  const [mechanics, setMechanics] = useState([]);
  const [searchText, setSearchText] = useState("");

  useEffect(() => {
    fetchMechanics();
  }, []);

  const fetchMechanics = async () => {
    const res = await axios.get(`${API_URL}/mechanics`);
    setMechanics(res.data);
  };

  const handleDelete = async (id) => {
    const confirm = await Swal.fire({
      title: "Delete mechanic?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      confirmButtonText: "Delete",
    });

    if (!confirm.isConfirmed) return;

    await axios.delete(`${API_URL}/mechanics/${id}`);
    Swal.fire("Deleted", "Mechanic removed successfully", "success");
    fetchMechanics();
  };

  const filtered = mechanics.filter((m) =>
    getDisplayName(m).toLowerCase().includes(searchText.toLowerCase())
  );

  return (
    <div style={page}>
      {/* HEADER */}
      <div style={header}>
        <div>
          <h1 style={title}>Mechanics</h1>
          <p style={subtitle}>Manage registered mechanics</p>
        </div>

        <div style={topActions}>
          <input
            style={search}
            placeholder="Search mechanic..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
          <button style={addBtn} onClick={() => navigate("/mechanics/add")}>
            + Add Mechanic
          </button>
        </div>
      </div>

      {/* CARD GRID */}
      <div style={grid}>
        {filtered.length ? (
          filtered.map((m) => (
            <div
              key={m.id}
              style={card}
              onMouseEnter={(e) =>
                (e.currentTarget.style.transform = "translateY(-6px)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.transform = "translateY(0)")
              }
            >
              {/* TOP */}
              <div style={cardTop}>
                <img
                  src={
                    m.image
                      ? `${API_URL}/uploads/${m.image}`
                      : "/no-image.png"
                  }
                  alt="Mechanic"
                  style={avatar}
                />

                <span
                  style={{
                    ...status,
                    ...(m.status === "AVAILABLE"
                      ? statusAvailable
                      : statusUnavailable),
                  }}
                >
                  ● {m.status}
                </span>
              </div>

              {/* BODY */}
              <h3 style={name}>{getDisplayName(m)}</h3>
              <p style={spec}>
                {m.specialization?.name || "No specialization"}
              </p>

              {/* META INFO */}
              <div style={meta}>
                <div style={metaRow}>
                  <AiOutlinePhone />
                  <span>{formatPhone(m.contactNumber)}</span>
                </div>

                <div style={metaRow}>
                  <AiOutlineTool />
                  <span>
                    {m.jobs?.length ?? 0} Job
                    {m.jobs?.length === 1 ? "" : "s"}
                  </span>
                </div>
              </div>

              <p style={address}>{m.address}</p>

              {/* ACTIONS */}
              <div style={actions}>
                <AiOutlineEye
                  size={20}
                  style={iconView}
                  onClick={() => navigate(`/mechanics/${m.id}/view`)}
                />
                <AiOutlineEdit
                  size={20}
                  style={iconEdit}
                  onClick={() => navigate(`/mechanics/${m.id}/edit`)}
                />
                <AiOutlineDelete
                  size={20}
                  style={iconDelete}
                  onClick={() => handleDelete(m.id)}
                />
              </div>
            </div>
          ))
        ) : (
          <div style={empty}>No mechanics found</div>
        )}
      </div>
    </div>
  );
}

/* ---------- HELPERS ---------- */

function getDisplayName(m) {
  return `${m.firstName} ${m.middleName || ""} ${m.lastName}`.trim();
}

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

const header = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: 28,
};

const title = {
  fontSize: 28,
  fontWeight: 700,
  margin: 0,
};

const subtitle = {
  fontSize: 14,
  color: "#6b7280",
};

const topActions = {
  display: "flex",
  gap: 12,
};

const search = {
  padding: "10px 14px",
  borderRadius: 10,
  border: "1px solid #e5e7eb",
  fontSize: 14,
  width: 240,
};

const addBtn = {
  padding: "10px 18px",
  borderRadius: 10,
  border: "none",
  cursor: "pointer",
  fontWeight: 600,
  color: "#fff",
  background: "linear-gradient(135deg, #2563eb, #1e40af)",
  boxShadow: "0 8px 20px rgba(37,99,235,0.35)",
};

const grid = {
  display: "grid",
  gridTemplateColumns: "repeat(3, 1fr)",
  gap: 24,
};

const card = {
  background: "linear-gradient(180deg, #ffffff, #f9fafb)",
  borderRadius: 18,
  padding: 20,
  boxShadow: "0 14px 30px rgba(0,0,0,0.08)",
  transition: "all 0.25s ease",
  display: "flex",
  flexDirection: "column",
};

const cardTop = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
};

const avatar = {
  width: 64,
  height: 64,
  borderRadius: "50%",
  objectFit: "cover",
  border: "3px solid #e5e7eb",
};

const name = {
  marginTop: 14,
  marginBottom: 4,
  fontSize: 17,
  fontWeight: 600,
};

const spec = {
  fontSize: 14,
  color: "#2563eb",
  fontWeight: 500,
};

const meta = {
  display: "flex",
  gap: 14,
  marginTop: 8,
  flexWrap: "wrap",
};

const metaRow = {
  display: "flex",
  alignItems: "center",
  gap: 6,
  fontSize: 13,
  color: "#374151",
};

const address = {
  fontSize: 13,
  color: "#6b7280",
  marginTop: 8,
  flexGrow: 1,
};

const status = {
  fontSize: 12,
  fontWeight: 600,
  padding: "6px 10px",
  borderRadius: 999,
};

const statusAvailable = {
  background: "#dcfce7",
  color: "#166534",
};

const statusUnavailable = {
  background: "#fee2e2",
  color: "#991b1b",
};

const actions = {
  display: "flex",
  justifyContent: "flex-end",
  gap: 16,
  marginTop: 14,
};

const iconView = { cursor: "pointer", color: "#2563eb" };
const iconEdit = { cursor: "pointer", color: "#f59e0b" };
const iconDelete = { cursor: "pointer", color: "#dc2626" };

const empty = {
  gridColumn: "1 / -1",
  textAlign: "center",
  padding: 40,
  color: "#6b7280",
};
