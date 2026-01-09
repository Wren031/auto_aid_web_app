import { useEffect, useState } from "react";
import { api } from "../lib/api";
import {
  FaUsers,
  FaTools,
  FaClock,
  FaCheckCircle,
} from "react-icons/fa";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    users: 0,
    mechanics: 0,
    pending: 0,
    completed: 0,
  });

  const [transactions, setTransactions] = useState([]);
  const [mechanicStatus, setMechanicStatus] = useState({
    available: 0,
    busy: 0,
    offline: 0,
  });
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [searchColumn, setSearchColumn] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [usersRes, mechanicsRes, txRes, eventsRes] = await Promise.all([
          api.get("/users"),
          api.get("/mechanics"),
          api.get("/transactions"),
          api.get("/events"),
        ]);

        const users = usersRes.data;
        const mechanics = mechanicsRes.data;
        const txs = txRes.data;
        const evts = eventsRes.data;

        setStats({
          users: users.length,
          mechanics: mechanics.length,
          pending: txs.filter((t) => t.status === "PENDING").length,
          completed: txs.filter((t) => t.status === "COMPLETED").length,
        });

        setMechanicStatus({
          available: mechanics.filter((m) => m.status === "AVAILABLE").length,
          busy: mechanics.filter((m) => m.status === "BUSY").length,
          offline: mechanics.filter((m) => m.status === "OFFLINE").length,
        });

        setTransactions(
          txs.map((t) => ({
            id: t.id,
            mechanic: t.mechanic
              ? `${t.mechanic.firstName} ${t.mechanic.lastName}`
              : "Unassigned",
            user: t.user?.name ?? "—",
            car: t.car ?? "—",
            status: t.status,
          }))
        );

        setEvents(
          evts.map((e) => ({
            id: e.id,
            name: e.title ?? e.name,
            date: new Date(e.date),
            time: e.time ?? "—",
            location: e.location ?? "—",
          }))
        );
      } catch (err) {
        console.error("Dashboard load failed:", err);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const filteredTransactions = transactions.filter((t) => {
    const key = search.toLowerCase();
    if (!key) return true;

    const fields = {
      mechanic: t.mechanic,
      user: t.user,
      car: t.car,
      status: t.status,
    };

    return searchColumn === "all"
      ? Object.values(fields).some((v) =>
          v.toLowerCase().includes(key)
        )
      : fields[searchColumn].toLowerCase().includes(key);
  });

  if (loading) {
    return <div style={{ padding: 40 }}>Loading dashboard…</div>;
  }

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <h1 style={styles.title}>Admin Dashboard</h1>
        <span style={styles.subtitle}>Overview</span>
      </header>

      {/* STATS */}
      <div style={styles.cardGrid}>
        <StatCard label="Users" value={stats.users} icon={<FaUsers />} />
        <StatCard label="Mechanics" value={stats.mechanics} icon={<FaTools />} />
        <StatCard label="Pending Jobs" value={stats.pending} icon={<FaClock />} />
        <StatCard label="Completed Jobs" value={stats.completed} icon={<FaCheckCircle />} />
      </div>

      {/* MAIN */}
      <div style={styles.mainGrid}>
        {/* TRANSACTIONS */}
        <Card title="Recent Transactions">
          <div style={styles.searchRow}>
            <input
              style={styles.search}
              placeholder="Search transactions…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              style={styles.select}
              value={searchColumn}
              onChange={(e) => setSearchColumn(e.target.value)}
            >
              <option value="all">All</option>
              <option value="mechanic">Mechanic</option>
              <option value="user">User</option>
              <option value="car">Car</option>
              <option value="status">Status</option>
            </select>
          </div>

          <div style={styles.transactionGrid}>
            {filteredTransactions.length ? (
              filteredTransactions.map((t) => (
                <div
                  key={t.id}
                  style={styles.transactionCard}
                  onMouseEnter={(e) =>
                    Object.assign(e.currentTarget.style, styles.transactionHover)
                  }
                  onMouseLeave={(e) =>
                    Object.assign(e.currentTarget.style, styles.transactionCard)
                  }
                >
                  <div style={styles.txHeader}>
                    <span style={styles.txId}>TX #{t.id}</span>
                    <StatusBadge status={t.status} />
                  </div>

                  <div style={styles.txBody}>
                    <TxItem label="Mechanic" value={t.mechanic} />
                    <TxItem label="User" value={t.user} />
                    <TxItem label="Car" value={t.car} />
                  </div>
                </div>
              ))
            ) : (
              <div style={styles.noData}>No transactions found</div>
            )}
          </div>
        </Card>

        {/* SIDE */}
        <div style={styles.sideStack}>
          <Card title="Mechanic Status">
            <KeyValue label="Available" value={mechanicStatus.available} />
            <KeyValue label="Busy" value={mechanicStatus.busy} />
            <KeyValue label="Offline" value={mechanicStatus.offline} />
          </Card>

          <Card title="Upcoming Events">
            {events.map((e) => (
              <div key={e.id} style={styles.eventRow}>
                <div style={styles.eventDate}>{e.date.getDate()}</div>
                <div>
                  <div style={styles.eventTitle}>{e.name}</div>
                  <div style={styles.eventMeta}>
                    {e.time} • {e.location}
                  </div>
                </div>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </div>
  );
}

/* COMPONENTS */

function Card({ title, children }) {
  return (
    <div style={styles.card}>
      <div style={styles.cardHeader}>{title}</div>
      <div style={styles.cardBody}>{children}</div>
    </div>
  );
}

function StatCard({ label, value, icon }) {
  return (
    <div style={styles.statCard}>
      <div style={styles.statIcon}>{icon}</div>
      <div style={styles.statLabel}>{label}</div>
      <div style={styles.statValue}>{value}</div>
    </div>
  );
}

function TxItem({ label, value }) {
  return (
    <div style={styles.txItem}>
      <span style={styles.txItemLabel}>{label}</span>
      <span style={styles.txItemValue}>{value}</span>
    </div>
  );
}

function StatusBadge({ status }) {
  const map = {
    COMPLETED: { bg: "#dcfce7", color: "#166534" },
    PENDING: { bg: "#fef9c3", color: "#854d0e" },
    CANCELLED: { bg: "#fee2e2", color: "#991b1b" },
  };

  const style = map[status] || { bg: "#e5e7eb", color: "#374151" };

  return (
    <span style={{ ...styles.badge, background: style.bg, color: style.color }}>
      {status}
    </span>
  );
}

function KeyValue({ label, value }) {
  return (
    <div style={styles.kvRow}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

/* STYLES */

const styles = {
  page: { padding: 24, fontFamily: "Inter, system-ui", background: "#fff" },
  header: { marginBottom: 24 },
  title: { fontSize: 24, fontWeight: 600 },
  subtitle: { color: "#64748b", fontSize: 13 },

  cardGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: 20,
    marginBottom: 28,
  },

  statCard: {
    background: "#fff",
    borderRadius: 12,
    padding: 20,
    textAlign: "center",
    boxShadow: "0 4px 16px rgba(0,0,0,.06)",
  },

  statIcon: { fontSize: 22, color: "#2563eb" },
  statLabel: { fontSize: 13, color: "#64748b" },
  statValue: { fontSize: 28, fontWeight: 700 },

  mainGrid: { display: "grid", gridTemplateColumns: "2fr 1fr", gap: 24 },
  sideStack: { display: "flex", flexDirection: "column", gap: 24 },

  card: { borderRadius: 12, background: "#fff", boxShadow: "0 4px 16px rgba(0,0,0,.06)" },
  cardHeader: { padding: "14px 18px", fontWeight: 600, borderBottom: "1px solid #e5e7eb" },
  cardBody: { padding: "16px 18px" },

  searchRow: { display: "flex", gap: 10, marginBottom: 14 },
  search: { flex: 1, padding: 10, borderRadius: 8, border: "1px solid #e5e7eb" },
  select: { padding: 10, borderRadius: 8, border: "1px solid #e5e7eb" },

  transactionGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
    gap: 16,
  },

  transactionCard: {
    border: "1px solid #e5e7eb",
    borderRadius: 14,
    padding: 16,
    background: "#fff",
    transition: "all .2s ease",
    boxShadow: "0 1px 4px rgba(0,0,0,.04)",
  },

  transactionHover: {
    transform: "translateY(-2px)",
    boxShadow: "0 10px 24px rgba(0,0,0,.08)",
  },

  txHeader: {
    display: "flex",
    justifyContent: "space-between",
    borderBottom: "1px solid #f1f5f9",
    paddingBottom: 8,
    marginBottom: 12,
  },

  txId: { fontSize: 10, color: "#64748b", fontWeight: 600 },

  txBody: { display: "flex", flexDirection: "column", gap: 10 },

  txItem: { display: "flex", justifyContent: "space-between" },
  txItemLabel: { color: "#64748b" },
  txItemValue: { fontWeight: 500 },

  badge: {
    padding: "4px 12px",
    fontSize: 12,
    borderRadius: 999,
    fontWeight: 600,
  },

  kvRow: {
    display: "flex",
    justifyContent: "space-between",
    padding: "8px 0",
    borderBottom: "1px solid #f1f5f9",
  },

  eventRow: { display: "flex", gap: 12, padding: "10px 0" },
  eventDate: {
    width: 36,
    height: 36,
    borderRadius: 10,
    background: "#e5e7eb",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 600,
  },
  eventTitle: { fontWeight: 600 },
  eventMeta: { fontSize: 12, color: "#64748b" },

  noData: { textAlign: "center", padding: 20, color: "#64748b" },
};
