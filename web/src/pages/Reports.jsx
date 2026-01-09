import React, { useEffect, useState } from "react";
import { api } from "../lib/api";

export default function Reports() {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [loading, setLoading] = useState(true);

  const [kpis, setKpis] = useState({
    total: 0,
    completed: 0,
    pending: 0,
    mechanics: 0,
  });

  const [transactions, setTransactions] = useState([]);

  const loadReports = async () => {
    try {
      setLoading(true);

      const res = await api.get("/transactions", {
        params: {
          startDate: fromDate || undefined,
          endDate: toDate || undefined,
        },
      });

      const txs = res.data;
      setTransactions(txs);

      setKpis({
        total: txs.length,
        completed: txs.filter((t) => t.status === "COMPLETED").length,
        pending: txs.filter((t) => t.status === "PENDING").length,
        mechanics: new Set(
          txs.filter((t) => t.mechanic).map((t) => t.mechanic.id)
        ).size,
      });
    } catch (err) {
      console.error("Failed to load reports:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  /* ===============================
     GENERATE REPORT (CSV)
  =============================== */
  const generateReport = () => {
    if (!transactions.length) {
      alert("No data to generate report");
      return;
    }

    const headers = [
      "Transaction ID",
      "User",
      "Mechanic",
      "Car",
      "Status",
      "Date",
    ];

    const rows = transactions.map((t) => [
      `TX-${t.id}`,
      t.user?.name ?? "—",
      t.mechanic
        ? `${t.mechanic.firstName} ${t.mechanic.lastName}`
        : "Unassigned",
      t.car ?? "—",
      t.status,
      t.createdAt ? new Date(t.createdAt).toLocaleDateString() : "—",
    ]);

    const csvContent =
      [headers, ...rows].map((r) => r.join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `transaction-report-${Date.now()}.csv`;
    a.click();

    window.URL.revokeObjectURL(url);
  };

  return (
    <div style={styles.page}>
      {/* HEADER */}
      <div style={styles.header}>
        <h1 style={styles.title}>Reports</h1>
        <p style={styles.subtitle}>
          System analytics and transaction summaries
        </p>
      </div>

      {/* FILTERS */}
      <div style={styles.filters}>
        <input
          type="date"
          style={styles.input}
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
        />
        <input
          type="date"
          style={styles.input}
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
        />

        <button style={styles.button} onClick={loadReports}>
          Apply Filter
        </button>

        <button
          style={{ ...styles.button, background: "#16a34a" }}
          onClick={generateReport}
        >
          Generate Report
        </button>
      </div>

      {/* KPI CARDS */}
      <div style={styles.kpiGrid}>
        <KpiCard label="Total Transactions" value={kpis.total} />
        <KpiCard label="Completed Jobs" value={kpis.completed} />
        <KpiCard label="Pending Jobs" value={kpis.pending} />
        <KpiCard label="Active Mechanics" value={kpis.mechanics} />
      </div>

      {/* TABLE */}
      <div style={styles.tableCard}>
        <div style={styles.tableHeader}>Recent Transaction Report</div>

        {loading ? (
          <div style={{ padding: 20 }}>Loading report…</div>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Transaction ID</th>
                <th style={styles.th}>User</th>
                <th style={styles.th}>Mechanic</th>
                <th style={styles.th}>Car</th>
                <th style={styles.th}>Status</th>
              </tr>
            </thead>
            <tbody>
              {transactions.length ? (
                transactions.map((t) => (
                  <ReportRow
                    key={t.id}
                    id={`TX-${t.id}`}
                    user={t.user?.name ?? "—"}
                    mechanic={
                      t.mechanic
                        ? `${t.mechanic.firstName} ${t.mechanic.lastName}`
                        : "Unassigned"
                    }
                    car={t.car ?? "—"}
                    status={t.status}
                  />
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ padding: 20, textAlign: "center" }}>
                    No transactions found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

/* COMPONENTS */

function KpiCard({ label, value }) {
  return (
    <div style={styles.kpiCard}>
      <div style={styles.kpiLabel}>{label}</div>
      <div style={styles.kpiValue}>{value}</div>
    </div>
  );
}

function ReportRow({ id, user, mechanic, car, status }) {
  const isCompleted = status === "COMPLETED";

  return (
    <tr style={styles.tr}>
      <td style={styles.td}>{id}</td>
      <td style={styles.td}>{user}</td>
      <td style={styles.td}>{mechanic}</td>
      <td style={styles.td}>{car}</td>
      <td style={styles.td}>
        <span
          style={{
            ...styles.status,
            background: isCompleted ? "#dcfce7" : "#fef9c3",
            color: isCompleted ? "#166534" : "#854d0e",
          }}
        >
          {status}
        </span>
      </td>
    </tr>
  );
}

/* STYLES */

const styles = {
  page: { padding: 24, background: "#fff", fontFamily: "Inter, system-ui" },
  header: { marginBottom: 24 },
  title: { fontSize: 24, fontWeight: 600 },
  subtitle: { color: "#64748b", marginTop: 4 },

  filters: { display: "flex", gap: 12, marginBottom: 24 },
  input: {
    padding: "8px 12px",
    borderRadius: 8,
    border: "1px solid #e5e7eb",
  },

  button: {
    padding: "8px 16px",
    borderRadius: 8,
    border: "none",
    background: "#2563eb",
    color: "#fff",
    fontWeight: 500,
    cursor: "pointer",
  },

  kpiGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: 16,
    marginBottom: 24,
  },

  kpiCard: {
    padding: 20,
    borderRadius: 12,
    background: "#fff",
    boxShadow: "0 4px 16px rgba(0,0,0,.06)",
  },

  kpiLabel: { fontSize: 13, color: "#64748b" },
  kpiValue: { fontSize: 26, fontWeight: 700 },

  tableCard: {
    borderRadius: 12,
    background: "#fff",
    boxShadow: "0 4px 16px rgba(0,0,0,.06)",
  },

  tableHeader: {
    padding: "14px 18px",
    fontWeight: 600,
    borderBottom: "1px solid #e5e7eb",
  },

  table: { width: "100%", borderCollapse: "collapse" },
  th: { padding: 12, background: "#f8fafc", borderBottom: "1px solid #e5e7eb" },
  tr: { borderBottom: "1px solid #f1f5f9" },
  td: { padding: 12 },

  status: {
    padding: "4px 10px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 600,
  },
};
