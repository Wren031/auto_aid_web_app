import React from "react";
import { ArrowLeft, MapPin, User, Car, Wrench, Calendar, Clock, Image as ImageIcon } from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

const statusColors = {
  PENDING: "pending",
  ACCEPTED: "accepted",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
};

export default function TransactionDetails({ transaction, onBack }) {
  if (!transaction) return null;
  const hasCoords = transaction.lat && transaction.lng;

  return (
    <div className="page">
      <header className="topbar">
        <button onClick={onBack} className="back">
          <ArrowLeft size={18} /> Back
        </button>
        <div className="title">
          <h1>Transaction Overview</h1>
          <span className={`status ${statusColors[transaction.status]}`}>
            {transaction.status}
          </span>
        </div>
      </header>

      <div className="layout">
        {/* TIMELINE */}
        <aside className="timeline">
          <Step icon={<User />} label="Client" value={transaction.user?.name} />
          <Step icon={<Wrench />} label="Service" value={transaction.specialization?.name} />
          <Step icon={<Car />} label="Vehicle" value={transaction.car} />
          <Step icon={<Calendar />} label="Schedule" value={transaction.scheduleDate && new Date(transaction.scheduleDate).toLocaleDateString()} />
          <Step icon={<Clock />} label="Created" value={transaction.createdAt && new Date(transaction.createdAt).toLocaleString()} />
        </aside>

        {/* CONTENT */}
        <main className="content">
          <section className="card">
            <h2><ImageIcon size={18}/> Service Image</h2>
            {transaction.image ? (
              <img src={transaction.image} alt="Service" />
            ) : (
              <p className="muted">No image provided</p>
            )}
          </section>

          <section className="card">
            <h2><MapPin size={18}/> Service Location</h2>
            <p className="muted">{transaction.location}</p>
            {hasCoords && (
              <MapContainer
                center={[transaction.lat, transaction.lng]}
                zoom={15}
                scrollWheelZoom={false}
                className="map"
              >
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <Marker position={[transaction.lat, transaction.lng]}>
                  <Popup>{transaction.location}</Popup>
                </Marker>
              </MapContainer>
            )}
          </section>

          <section className="card">
            <h2>Description</h2>
            <p>{transaction.description || "—"}</p>
          </section>
        </main>
      </div>

      <style>{styles}</style>
    </div>
  );
}

const Step = ({ icon, label, value }) => (
  <div className="step">
    <div className="icon">{icon}</div>
    <div>
      <span className="label">{label}</span>
      <p>{value || "—"}</p>
    </div>
  </div>
);

const styles = `
.page {
  font-family: system-ui;
  background:#f1f5f9;
  padding:24px;
}

.topbar {
  display:flex;
  justify-content:space-between;
  align-items:center;
  margin-bottom:24px;
}

.back {
  background:#fff;
  border:1px solid #e5e7eb;
  padding:8px 12px;
  border-radius:8px;
  cursor:pointer;
  display:flex;
  gap:6px;
  font-weight:600;
}

.title {
  display:flex;
  align-items:center;
  gap:12px;
}

.layout {
  display:grid;
  grid-template-columns: 280px 1fr;
  gap:24px;
}

.timeline {
  background:#fff;
  border-radius:16px;
  padding:20px;
  box-shadow:0 10px 30px rgba(0,0,0,.06);
}

.step {
  display:flex;
  gap:12px;
  padding:14px 0;
  border-left:2px solid #e5e7eb;
  margin-left:10px;
  position:relative;
}

.step::before {
  content:'';
  width:10px;
  height:10px;
  background:#3b82f6;
  border-radius:50%;
  position:absolute;
  left:-6px;
  top:20px;
}

.icon {
  background:#eff6ff;
  padding:6px;
  border-radius:8px;
  color:#2563eb;
}

.label { font-size:.75rem; color:#64748b; text-transform:uppercase }

.content {
  display:grid;
  gap:24px;
}

.card {
  background:#fff;
  border-radius:16px;
  padding:20px;
  box-shadow:0 10px 30px rgba(0,0,0,.06);
}

.card h2 {
  margin:0 0 12px;
  font-size:1rem;
  display:flex;
  align-items:center;
  gap:8px;
}

.card img {
  width:100%;
  border-radius:12px;
}

.map {
  height:260px;
  border-radius:12px;
  overflow:hidden;
  margin-top:12px;
}

.muted { color:#6b7280; font-size:.85rem }

.status {
  padding:6px 12px;
  border-radius:999px;
  font-size:.75rem;
  font-weight:600;
}

.pending { background:#fef3c7;color:#92400e }
.accepted { background:#dbeafe;color:#1e40af }
.completed { background:#dcfce7;color:#166534 }
.cancelled { background:#fee2e2;color:#991b1b }
`;
