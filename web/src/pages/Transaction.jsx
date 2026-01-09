import React, { useEffect, useState, useMemo } from "react";
import {
  Search,
  Clock,
  CheckCircle,
  XCircle,
  ThumbsUp,
  Eye,
} from "lucide-react";
import TransactionDetails from "./TransactionDetails";

const statusStyles = {
  PENDING: "badge pending",
  ACCEPTED: "badge accepted",
  COMPLETED: "badge completed",
  CANCELLED: "badge cancelled",
};

const PAGE_SIZE = 6;

export default function Transaction() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTx, setSelectedTx] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetch("http://localhost:3000/transactions")
      .then((res) => res.json())
      .then((data) => setTransactions(data))
      .finally(() => setLoading(false));
  }, []);

  const totals = useMemo(() => {
    return transactions.reduce(
      (acc, tx) => {
        acc[tx.status] = (acc[tx.status] || 0) + 1;
        return acc;
      },
      { PENDING: 0, ACCEPTED: 0, COMPLETED: 0, CANCELLED: 0 }
    );
  }, [transactions]);

  if (loading) return <div className="loading">Loading transactions…</div>;

  if (selectedTx) {
    return (
      <TransactionDetails
        transaction={selectedTx}
        onBack={() => setSelectedTx(null)}
      />
    );
  }

  const filtered = transactions.filter((tx) => {
    const matchesSearch =
      tx.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
      tx.car?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "ALL" || tx.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <>
      <div className="container">
        <header className="header">
          <h1>Transactions</h1>
          <p>Service activity overview</p>
        </header>

        <section className="cards">
          <Summary label="Pending" value={totals.PENDING} icon={<Clock />} />
          <Summary label="Accepted" value={totals.ACCEPTED} icon={<ThumbsUp />} />
          <Summary label="Completed" value={totals.COMPLETED} icon={<CheckCircle />} />
          <Summary label="Cancelled" value={totals.CANCELLED} icon={<XCircle />} />
        </section>

        <section className="controls">
          <div className="search modern">
            <Search size={18} />
            <input
              placeholder="Search client or car..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="status-dropdown">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="ALL">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="ACCEPTED">Accepted</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </section>

        <section className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Client</th>
                <th>Mechanic</th>
                <th>Service</th>
                <th>Car</th>
                <th>Schedule</th>
                <th>Status</th>
                <th>View</th>
              </tr>
            </thead>
            <tbody>
              {paginated.map((tx) => (
                <tr key={tx.id}>
                  <td>{tx.user?.name}</td>
                  <td>
                    {tx.mechanic
                      ? `${tx.mechanic.firstName} ${tx.mechanic.lastName}`
                      : "—"}
                  </td>
                  <td>{tx.specialization?.name}</td>
                  <td>{tx.car}</td>
                  <td>
                    {tx.scheduleDate
                      ? new Date(tx.scheduleDate).toLocaleDateString()
                      : "—"}
                  </td>
                  <td>
                    <span className={statusStyles[tx.status]}>
                      {tx.status}
                    </span>
                  </td>
                  <td>
                    <button className="icon-btn" onClick={() => setSelectedTx(tx)}>
                      <Eye size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <div className="pagination">
          <button disabled={page === 1} onClick={() => setPage(page - 1)}>
            Prev
          </button>
          <span>Page {page} of {totalPages || 1}</span>
          <button
            disabled={page === totalPages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      </div>

      <style>{styles}</style>
    </>
  );
}

const Summary = ({ label, value, icon }) => (
  <div className="card">
    {icon}
    <div>
      <p style={{ fontSize: ".75rem", color: "#6b7280" }}>{label}</p>
      <h3 style={{ margin: 0 }}>{value}</h3>
    </div>
  </div>
);

const styles = `
.container { font-family: system-ui; }
.header p { color:#6b7280 }

.cards {
  display:grid;
  grid-template-columns:repeat(4,1fr);
  gap:16px;
  margin:24px 0;
}

.card {
  background:#fff;
  padding:16px;
  border-radius:16px;
  display:flex;
  gap:12px;
  align-items:center;
  box-shadow:0 10px 30px rgba(0,0,0,.06);
}

.controls {
  display:flex;
  gap:16px;
  flex-wrap:wrap;
  margin-bottom:20px;
}

.search.modern {
  flex:1;
  max-width:420px;
  display:flex;
  align-items:center;
  gap:10px;
  background:#fff;
  padding:12px 14px;
  border-radius:14px;
  box-shadow:0 8px 24px rgba(0,0,0,.08);
}

.search.modern input {
  border:none;
  outline:none;
  width:100%;
}

.status-dropdown select {
  padding:12px 16px;
  border-radius:14px;
  border:1px solid #e5e7eb;
  background:#fff;
  font-size:.75rem;
  font-weight:600;
  cursor:pointer;
  box-shadow:0 8px 24px rgba(0,0,0,.08);
}

.table-wrap {
  background:#fff;
  border-radius:16px;
  overflow:hidden;
  box-shadow:0 10px 30px rgba(0,0,0,.06);
}

table {
  width:100%;
  border-collapse:collapse;
  text-align:center;
}

th {
  background:#f9fafb;
  font-size:.75rem;
  color:#6b7280;
}

th, td {
  padding:14px;
}

.badge {
  padding:5px 10px;
  border-radius:999px;
  font-size:.7rem;
  font-weight:600;
}

.pending { background:#fef3c7;color:#92400e }
.accepted { background:#dbeafe;color:#1e40af }
.completed { background:#dcfce7;color:#166534 }
.cancelled { background:#fee2e2;color:#991b1b }

.icon-btn {
  background:none;
  border:none;
  cursor:pointer;
}

.pagination {
  display:flex;
  justify-content:center;
  gap:12px;
  margin:20px 0;
}
`;
