import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";

const API_URL = "http://localhost:3000";

export default function ServicesPage() {
  const [specializations, setSpecializations] = useState([]);
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [showDialog, setShowDialog] = useState(false);

  useEffect(() => {
    fetchSpecializations();
  }, []);

  const fetchSpecializations = async () => {
    const res = await axios.get(`${API_URL}/specializations`);
    setSpecializations(res.data);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Swal.fire("Warning", "Specialization name is required", "warning");
      return;
    }

    try {
      if (editingId) {
        await axios.put(`${API_URL}/specializations/${editingId}`, { name });
        Swal.fire("Updated", "Specialization updated", "success");
      } else {
        await axios.post(`${API_URL}/specializations`, { name });
        Swal.fire("Success", "Specialization added", "success");
      }

      setName("");
      setEditingId(null);
      setShowDialog(false);
      fetchSpecializations();
    } catch {
      Swal.fire("Error", "Operation failed", "error");
    }
  };

  const handleDelete = async (id) => {
    const confirm = await Swal.fire({
      title: "Delete specialization?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      confirmButtonText: "Delete",
    });

    if (!confirm.isConfirmed) return;

    await axios.delete(`${API_URL}/specializations/${id}`);
    Swal.fire("Deleted", "Specialization removed", "success");
    fetchSpecializations();
  };

  return (
    <div style={page}>
      {/* HEADER */}
      <div style={header}>
        <div>
          <h1 style={title}>Mechanic Specializations</h1>
          <p style={subtitle}>Manage available mechanic services</p>
        </div>

        <button
          style={addBtn}
          onClick={() => {
            setName("");
            setEditingId(null);
            setShowDialog(true);
          }}
        >
          + Add Specialization
        </button>
      </div>

      {/* CARD GRID */}
      <div style={grid}>
        {specializations.length ? (
          specializations.map((s) => (
            <div key={s.id} style={card}>
              <h3 style={cardTitle}>{s.name}</h3>

              <p style={date}>
                Created {new Date(s.createdAt).toLocaleDateString()}
              </p>

              <div style={actions}>
                <button
                  style={editBtn}
                  onClick={() => {
                    setEditingId(s.id);
                    setName(s.name);
                    setShowDialog(true);
                  }}
                >
                  Edit
                </button>
                <button
                  style={deleteBtn}
                  onClick={() => handleDelete(s.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        ) : (
          <div style={empty}>No specialization found</div>
        )}
      </div>

      {/* MODAL */}
      {showDialog && (
        <Modal
          title={editingId ? "Update Specialization" : "Add Specialization"}
          name={name}
          setName={setName}
          onCancel={() => setShowDialog(false)}
          onConfirm={handleSave}
        />
      )}
    </div>
  );
}

/* ---------- MODAL ---------- */

function Modal({ title, name, setName, onCancel, onConfirm }) {
  return (
    <div style={overlay}>
      <div style={modal}>
        <h2 style={modalTitle}>{title}</h2>

        <input
          style={input}
          placeholder="Specialization name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <div style={modalActions}>
          <button style={cancelBtn} onClick={onCancel}>
            Cancel
          </button>
          <button style={confirmBtn} onClick={onConfirm}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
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
};

const subtitle = {
  fontSize: 14,
  color: "#6b7280",
};

const addBtn = {
  padding: "12px 22px",
  borderRadius: 12,
  background: "linear-gradient(135deg,#2563eb,#1e40af)",
  color: "#fff",
  border: "none",
  fontWeight: 600,
  cursor: "pointer",
  boxShadow: "0 8px 20px rgba(37,99,235,0.35)",
};

const grid = {
  display: "grid",
  gridTemplateColumns: "repeat(4, 1fr)", // ✅ EXACTLY 4 COLUMNS
  gap: 24,
};

const card = {
  background: "linear-gradient(180deg,#ffffff,#f9fafb)",
  borderRadius: 18,
  padding: 22,
  boxShadow: "0 14px 30px rgba(0,0,0,0.08)",
  display: "flex",
  flexDirection: "column",
};

const cardTitle = {
  fontSize: 16,
  fontWeight: 600,
};

const date = {
  fontSize: 13,
  color: "#6b7280",
  marginTop: 6,
};

const actions = {
  marginTop: "auto",
  display: "flex",
  justifyContent: "flex-end",
  gap: 10,
};

const editBtn = {
  padding: "8px 14px",
  borderRadius: 8,
  background: "#f59e0b",
  color: "#fff",
  border: "none",
  cursor: "pointer",
};

const deleteBtn = {
  padding: "8px 14px",
  borderRadius: 8,
  background: "#ef4444",
  color: "#fff",
  border: "none",
  cursor: "pointer",
};

const empty = {
  gridColumn: "1 / -1",
  textAlign: "center",
  padding: 40,
  color: "#6b7280",
};

/* ---------- MODAL STYLES ---------- */

const overlay = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.55)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 1000,
};

const modal = {
  background: "#fff",
  borderRadius: 18,
  padding: 24,
  width: 420,
  boxShadow: "0 20px 40px rgba(0,0,0,0.2)",
};

const modalTitle = {
  fontSize: 20,
  fontWeight: 700,
  marginBottom: 12,
};

const input = {
  width: "95%",
  padding: 12,
  borderRadius: 10,
  border: "1px solid #e5e7eb",
};

const modalActions = {
  display: "flex",
  justifyContent: "flex-end",
  gap: 12,
  marginTop: 20,
};

const cancelBtn = {
  padding: "10px 18px",
  background: "#e5e7eb",
  borderRadius: 10,
  border: "none",
};

const confirmBtn = {
  padding: "10px 18px",
  background: "#2563eb",
  color: "#fff",
  borderRadius: 10,
  border: "none",
};
