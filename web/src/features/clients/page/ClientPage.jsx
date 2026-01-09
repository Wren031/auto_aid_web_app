import React, { useState, useEffect } from "react";

export default function ClientPage() {
  const [search, setSearch] = useState("");
  const [clients, setClients] = useState([]);

  /* ---------- FETCH CLIENTS ---------- */
  useEffect(() => {
   fetch("http://localhost:3000/auth/clients")

      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        setClients(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        console.error("Failed to load clients", err);
        setClients([]);
      });
  }, []);

  /* ---------- STATUS HELPERS ---------- */
  const isActive = (u) =>
    u.status === "ACTIVE" || u.status === "Active";

  /* ---------- STATS ---------- */
  const totalClients = clients.length;
  const activeClients = clients.filter(isActive).length;
  const offlineClients = totalClients - activeClients;

  /* ---------- ANIMATED COUNTERS ---------- */
  const [counts, setCounts] = useState({
    total: 0,
    active: 0,
    offline: 0,
  });

  useEffect(() => {
    const steps = 30;
    let step = 0;

    const interval = setInterval(() => {
      step++;
      setCounts({
        total: Math.min((totalClients / steps) * step, totalClients),
        active: Math.min((activeClients / steps) * step, activeClients),
        offline: Math.min((offlineClients / steps) * step, offlineClients),
      });

      if (step >= steps) clearInterval(interval);
    }, 20);

    return () => clearInterval(interval);
  }, [totalClients, activeClients, offlineClients]);

  /* ---------- SEARCH ---------- */
  const filteredClients = clients.filter((u) =>
    Object.values(u)
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div style={page}>
      {/* HEADER */}
      <div style={header}>
        <div>
          <h1 style={title}>Clients</h1>
          <p style={subtitle}>List of registered client information</p>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div style={statsGrid}>
        <StatCard icon="👥" label="Total Clients" value={counts.total} />
        <StatCard icon="🟢" label="Active" value={counts.active} green />
        <StatCard icon="🔴" label="Offline" value={counts.offline} red />
      </div>

      {/* SEARCH */}
      <input
        style={searchInput}
        placeholder="Search clients..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* CLIENT CARDS */}
      <div style={grid}>
        {filteredClients.length ? (
          filteredClients.map((u) => {
            const active = isActive(u);

            return (
              <div key={u.id} style={card}>
                <div style={cardTop}>
                  <div style={avatar}>{u.fullName?.charAt(0)}</div>

                  {/* ✅ FAIL-SAFE STATUS */}
                  <span
                    style={{
                      ...status,
                      ...(active ? statusActive : statusOffline),
                    }}
                  >
                    ● {active ? "Active" : "Offline"}
                  </span>
                </div>

                <h3 style={name}>{u.fullName}</h3>
                <p style={email}>{u.email}</p>

                <div style={meta}>
                  <span style={metaItem}>
                    🎂{" "}
                    {u.birthday
                      ? new Date(u.birthday).toLocaleDateString()
                      : "—"}
                  </span>
                  <span style={metaItem}>
                    👤 <span style={genderBadge}>{u.gender}</span>
                  </span>
                </div>

                <p style={address}>{u.address}</p>
              </div>
            );
          })
        ) : (
          <div style={empty}>No clients found</div>
        )}
      </div>
    </div>
  );
}

/* ---------- COMPONENTS ---------- */

const StatCard = ({ icon, label, value, green, red }) => (
  <div style={statCard}>
    <div style={statIcon}>{icon}</div>
    <span style={statLabel}>{label}</span>
    <span
      style={{
        ...statValue,
        ...(green && { color: "#16a34a" }),
        ...(red && { color: "#dc2626" }),
      }}
    >
      {Math.round(value)}
    </span>
  </div>
);

/* ---------- STYLES ---------- */

const page = { margin: "0 auto", fontFamily: "Inter, system-ui, sans-serif" };
const header = { marginBottom: 24 };
const title = { fontSize: 28, fontWeight: 700, margin: 0 };
const subtitle = { fontSize: 14, color: "#6b7280" };

const statsGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: 16,
  marginBottom: 24,
};

const statCard = {
  background: "#fff",
  borderRadius: 16,
  padding: 20,
  boxShadow: "0 10px 24px rgba(0,0,0,0.08)",
};

const statIcon = { fontSize: 22, marginBottom: 8 };
const statLabel = { fontSize: 14, color: "#6b7280", marginRight: 20 };
const statValue = { fontSize: 30, fontWeight: 700 };

const searchInput = {
  width: "31%",
  padding: "12px 14px",
  borderRadius: 10,
  border: "1px solid #e5e7eb",
  marginBottom: 24,
};

const grid = {
  display: "grid",
  gridTemplateColumns: "repeat(3, 1fr)",
  gap: 24,
};

const card = {
  background: "linear-gradient(180deg,#fff,#f9fafb)",
  borderRadius: 18,
  padding: 20,
  boxShadow: "0 14px 30px rgba(0,0,0,0.08)",
};

const cardTop = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
};

const avatar = {
  width: 52,
  height: 52,
  borderRadius: "50%",
  background: "#2563eb",
  color: "#fff",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontWeight: 700,
};

const name = { marginTop: 14, fontSize: 17, fontWeight: 600 };
const email = { fontSize: 13, color: "#6b7280" };

const meta = {
  display: "flex",
  gap: 12,
  marginTop: 8,
  fontSize: 13,
};

const metaItem = { color: "#374151" };
const address = { fontSize: 13, color: "#6b7280", marginTop: 10 };

const genderBadge = {
  padding: "3px 8px",
  borderRadius: 999,
  background: "#e0e7ff",
  color: "#3730a3",
  fontSize: 12,
  fontWeight: 600,
};

const status = {
  fontSize: 12,
  fontWeight: 600,
  padding: "6px 10px",
  borderRadius: 999,
};

const statusActive = {
  background: "#dcfce7",
  color: "#166534",
};

const statusOffline = {
  background: "#fee2e2",
  color: "#991b1b",
};

const empty = {
  gridColumn: "1 / -1",
  textAlign: "center",
  padding: 40,
  color: "#6b7280",
};
