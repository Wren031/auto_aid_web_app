import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import {
  fetchEvents,
  createEvent,
  updateEvent,
  deleteEvent as apiDeleteEvent,
} from "../api/events.api";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const formatTime = (time) => {
  if (!time || typeof time !== "string") return "—";

  const [h, m] = time.split(":");
  if (!h || !m) return "—";

  const hour = Number(h);
  return hour > 12 ? `${hour - 12}:${m} PM` : `${hour}:${m} AM`;
};


const getMonthDays = (year, month) => {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let d = 1; d <= daysInMonth; d++) days.push(d);
  return days;
};

async function getAddress(lat, lng) {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
    );
    const data = await res.json();
    return data.display_name || "Unknown location";
  } catch {
    return "Unknown location";
  }
}

/* ================= PIN LOCATION PICKER ================= */
function LocationPicker({ lat, lng, onChange }) {
  const map = useMapEvents({
    click(e) {
      onChange(e.latlng);
    },
  });

  useEffect(() => {
    map.setView([lat, lng]);
  }, [lat, lng, map]);

  return (
    <Marker
      position={[lat, lng]}
      draggable
      eventHandlers={{
        dragend: (e) => onChange(e.target.getLatLng()),
      }}
    />
  );
}

const toBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export default function Events() {
  const today = new Date();
  const [view, setView] = useState("cards");
  const [events, setEvents] = useState([]);
  const [draggingId, setDraggingId] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const [year] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const days = getMonthDays(year, month);

  const [form, setForm] = useState({
    id: null,
    name: "",
    description: "",
    date: "",
    time: "",
    lat: 8.0,
    lng: 125.0,
    image: null,
    preview: null,
  });

  /* ✅ LOAD EVENTS */
  useEffect(() => {
    fetchEvents().then(setEvents);
  }, []);

  const openAdd = () => {
    setForm({
      id: null,
      name: "",
      description: "",
      date: "",
      time: "",
      lat: 8.0,
      lng: 125.0,
      image: null,
      preview: null,
    });
    setShowModal(true);
  };

  const openEdit = (event) => {
    setForm({ ...event, preview: event.image });
    setShowModal(true);
  };

  const saveEvent = async () => {
    if (!form.name || !form.date || !form.time) return;

    const address = await getAddress(form.lat, form.lng);

    let imageBase64 = form.preview;
    if (form.image instanceof File) {
      imageBase64 = await toBase64(form.image);
    }

    const payload = {
      name: form.name,
      description: form.description,
      date: form.date,
      time: form.time,
      location: address,
      lat: form.lat,
      lng: form.lng,
      image: imageBase64,
    };

    if (form.id) {
      const updated = await updateEvent(form.id, payload);
      setEvents(events.map(e => (e.id === form.id ? updated : e)));
    } else {
      const created = await createEvent(payload);
      setEvents([...events, created]);
    }

    setShowModal(false);
  };

  /* ✅ FIXED DELETE */
  const deleteEvent = async (id) => {
    if (!window.confirm("Delete this event?")) return;
    await apiDeleteEvent(id);
    setEvents(events.filter(e => e.id !== id));
    setShowModal(false);
  };

  /* ================= DRAG & DROP CALENDAR ================= */
  const onDrop = (day) => {
    if (!draggingId || !day) return;
    const newDate = new Date(year, month, day).toISOString().split("T")[0];
    setEvents(events.map((e) =>
      e.id === draggingId ? { ...e, date: newDate } : e
    ));
    setDraggingId(null);
  };

  return (
    <div style={page}>
      {/* HEADER */}
      <div style={header}>

        <div>
          <h1 style={title}>Events</h1>
          <p style={subtitle}>Click a card to edit</p>
        </div>

        <div style={headerActions}>
          <div style={toggle}>
            <button
              style={view === "cards" ? toggleActive : toggleBtn}
              onClick={() => setView("cards")}
            >
              Cards
            </button>
            <button
              style={view === "calendar" ? toggleActive : toggleBtn}
              onClick={() => setView("calendar")}
            >
              Calendar
            </button>
          </div>
          <button style={addBtn} onClick={openAdd}>
            + Add Event
          </button>
        </div>
        
      </div>

      {/* CARDS */}
      {view === "cards" && (
        <div style={grid}>
          {events.map((e) => (
            <div key={e.id} style={card} onClick={() => openEdit(e)}>
              <img src={e.image || "/no-image.png"} alt="" style={image} />
              <div style={cardBody}>
                <h3 style={cardTitle}>{e.name}</h3>
                <p style={cardText}>📍 {e.location}</p>
                <p style={cardText}>📅 {new Date(e.date).toLocaleDateString()}</p>
                <p style={cardText}>⏰ {formatTime(e.time)}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CALENDAR */}
      {view === "calendar" && (
        <div style={calendarCard}>
          <div style={calendarHeader}>
            <button onClick={() => setMonth(m => (m === 0 ? 11 : m - 1))}>‹</button>
            <h3>
              {new Date(year, month).toLocaleString("default", {
                month: "long",
                year: "numeric",
              })}
            </h3>
            <button onClick={() => setMonth(m => (m === 11 ? 0 : m + 1))}>›</button>
          </div>

          <div style={calendarGrid}>
            {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d => (
              <div key={d} style={dayLabel}>{d}</div>
            ))}

            {days.map((day, i) => (
              <div
                key={i}
                style={dayCell}
                onDragOver={e => e.preventDefault()}
                onDrop={() => onDrop(day)}
              >
                <strong>{day}</strong>
                {events
                  .filter(e =>
                    day &&
                    new Date(e.date).toDateString() ===
                    new Date(year, month, day).toDateString()
                  )
                  .map(e => (
                    <div
                      key={e.id}
                      style={calendarEvent}
                      draggable
                      onDragStart={() => setDraggingId(e.id)}
                    >
                      {e.name}
                    </div>
                  ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL */}
      {showModal && (
        <div style={overlay}>
          <div style={modal}>
            <h2>{form.id ? "Edit Event" : "Create Event"}</h2>

            <input
              style={input}
              placeholder="Event name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />

            <div style={twoCol}>
              <input
                type="date"
                style={input}
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
              <input
                type="time"
                style={input}
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
              />
            </div>

            <MapContainer
              center={[form.lat, form.lng]}
              zoom={12}
              style={{ height: 220, borderRadius: 14 }}
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <LocationPicker
                lat={form.lat}
                lng={form.lng}
                onChange={(pos) =>
                  setForm({ ...form, lat: pos.lat, lng: pos.lng })
                }
              />
            </MapContainer>

            <p style={pinHint}>
              📌 {form.lat.toFixed(5)}, {form.lng.toFixed(5)}
            </p>

            <textarea
              style={textarea}
              placeholder="Description"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />

            <input
              type="file"
              accept="image/*"
              style={input}
              onChange={(e) => {
                const file = e.target.files[0];
                if (file) {
                  setForm({
                    ...form,
                    image: file,
                    preview: URL.createObjectURL(file),
                  });
                }
              }}
            />

            {form.preview && (
              <img src={form.preview} alt="" style={preview} />
            )}

            {form.id && (
              <button style={deleteBtn} onClick={() => deleteEvent(form.id)}>
                Delete Event
              </button>
            )}

            <div style={modalActions}>
              <button style={cancelBtn} onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button style={saveBtn} onClick={saveEvent}>
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const page = { fontFamily: "Inter, system-ui" };
const header = { display: "flex", justifyContent: "space-between", marginBottom: 20 };
const headerActions = { display: "flex", gap: 10, marginTop: 40 };
const title = { fontSize: 26, fontWeight: 700 };
const subtitle = { fontSize: 13, color: "#6b7280" };

const toggle = { display: "flex", background: "#e5e7eb", borderRadius: 8, height: 36 };
const toggleBtn = { padding: "8px 12px", border: "none", background: "transparent", height: 36 };
const toggleActive = { ...toggleBtn, background: "#2563eb", color: "#fff", borderRadius: 8, height: 36 };
const addBtn = { padding: "8px 16px", background: "#2563eb", color: "#fff", border: "none", borderRadius: 8, height: 36 };

const grid = { display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20 };
const card = { background: "#fff", borderRadius: 14, boxShadow: "0 8px 18px rgba(0,0,0,.08)", cursor: "pointer" };
const image = { width: "100%", height: 150, objectFit: "cover", borderRadius: "14px 14px 0 0" };
const cardBody = { padding: 12 };
const cardTitle = { fontSize: 15, fontWeight: 600 };
const cardText = { fontSize: 12.5 };

const calendarCard = { background: "#fff", padding: 20, borderRadius: 14 };
const calendarHeader = { display: "flex", justifyContent: "space-between" };
const calendarGrid = { display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 6 };
const dayLabel = { fontSize: 11, textAlign: "center" };
const dayCell = { minHeight: 90, background: "#f9fafb", padding: 6, borderRadius: 6 };
const calendarEvent = { background: "#2563eb", color: "#fff", borderRadius: 6, fontSize: 11, padding: "2px 6px", marginTop: 4 };

const overlay = { position: "fixed", inset: 0, background: "rgba(0,0,0,.55)", display: "flex", justifyContent: "center", alignItems: "center" };
const modal = { background: "#fff", padding: 24, width: 520, borderRadius: 20 };
const input = { width: "95%", padding: 10, marginBottom: 10 };
const textarea = { ...input, height: 80, width: "95%" };
const twoCol = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, width: "97%" };
const preview = { width: "100%", height: 160, objectFit: "cover", borderRadius: 14 };
const pinHint = { fontSize: 12, color: "#6b7280", marginTop: 6 };
const modalActions = { display: "flex", justifyContent: "flex-end", gap: 10 };
const cancelBtn = { padding: "8px 14px" };
const saveBtn = { padding: "8px 18px", background: "#2563eb", color: "#fff", border: "none" };
const deleteBtn = { width: "100%", padding: 8, background: "#fee2e2", color: "#991b1b", borderRadius: 8, marginBottom: 10, marginTop: 10 };
