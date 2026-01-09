import React, { useEffect, useRef, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-rotatedmarker";
import { useNavigation } from "@react-navigation/native";

/* ===================== CONFIG ===================== */
const REROUTE_DISTANCE_METERS = 50;

/* ===================== ASSETS ===================== */
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import mechanicIconImg from "../../assets/icons/mechanic.png";
import clientIconImg from "../../assets/icons/client.png";

/* ===================== ICONS ===================== */
const mechanicIcon = L.icon({
  iconUrl: mechanicIconImg,
  shadowUrl: markerShadow,
  iconSize: [42, 42],
  iconAnchor: [21, 21],
});

const clientIcon = L.icon({
  iconUrl: clientIconImg,
  shadowUrl: markerShadow,
  iconSize: [40, 40],
  iconAnchor: [20, 40],
});

/* ===================== HELPERS ===================== */
const lerp = (a, b, t) => a + (b - a) * t;

const bearingBetween = (lat1, lng1, lat2, lng2) => {
  const toRad = (d) => (d * Math.PI) / 180;
  const toDeg = (r) => (r * 180) / Math.PI;

  const φ1 = toRad(lat1);
  const φ2 = toRad(lat2);
  const Δλ = toRad(lng2 - lng1);

  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x =
    Math.cos(φ1) * Math.sin(φ2) -
    Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);

  return (toDeg(Math.atan2(y, x)) + 360) % 360;
};

const haversineMeters = (a, b) => {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;

  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);

  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;

  return 2 * R * Math.asin(Math.sqrt(h));
};

/* ===================== FIT BOUNDS ===================== */
function FitBounds({ points }) {
  const map = useMap();

  useEffect(() => {
    if (!points?.length) return;
    setTimeout(() => {
      map.fitBounds(points, { padding: [60, 60] });
    }, 100);
  }, [points, map]);

  return null;
}

/* ===================== MAIN COMPONENT ===================== */
export default function ClientLocation({ route }) {
  const navigation = useNavigation();
  const { latitude, longitude, clientName, location } = route.params || {};

  /* ---------- CLIENT ---------- */
  const [clientCoords, setClientCoords] = useState(null);

  useEffect(() => {
    if (typeof latitude === "number" && typeof longitude === "number") {
      setClientCoords({ lat: latitude, lng: longitude });
      return;
    }

    if (!location) return;

    fetch(
      `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
        location
      )}`
    )
      .then((r) => r.json())
      .then((d) => {
        if (d[0]) {
          setClientCoords({ lat: +d[0].lat, lng: +d[0].lon });
        }
      });
  }, [latitude, longitude, location]);

  /* ---------- MECHANIC LIVE ---------- */
  const [mechanicPos, setMechanicPos] = useState(null);
  const [bearing, setBearing] = useState(0);

  const prevPosRef = useRef(null);
  const animRef = useRef(null);

  useEffect(() => {
    if (!navigator.geolocation) return;

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const next = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };

        if (!prevPosRef.current) {
          prevPosRef.current = next;
          setMechanicPos(next);
          return;
        }

        const start = prevPosRef.current;
        setBearing(bearingBetween(start.lat, start.lng, next.lat, next.lng));

        const duration = 700;
        let startTime = null;

        const animate = (time) => {
          if (!startTime) startTime = time;
          const t = Math.min((time - startTime) / duration, 1);

          setMechanicPos({
            lat: lerp(start.lat, next.lat, t),
            lng: lerp(start.lng, next.lng, t),
          });

          if (t < 1) {
            animRef.current = requestAnimationFrame(animate);
          } else {
            prevPosRef.current = next;
          }
        };

        cancelAnimationFrame(animRef.current);
        animRef.current = requestAnimationFrame(animate);
      },
      console.error,
      { enableHighAccuracy: true }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
      cancelAnimationFrame(animRef.current);
    };
  }, []);

  /* ---------- ROUTING ---------- */
  const [showRoute, setShowRoute] = useState(false);
  const [routeLine, setRouteLine] = useState([]);
  const [eta, setEta] = useState(null);
  const [distance, setDistance] = useState(null);

  const lastRouteFromRef = useRef(null);

  const fetchRoute = async (from) => {
    if (!clientCoords) return;

    const res = await fetch(
      `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${clientCoords.lng},${clientCoords.lat}?overview=full&geometries=geojson`
    );
    const data = await res.json();

    if (!data.routes?.[0]) return;

    const r = data.routes[0];
    setRouteLine(r.geometry.coordinates.map(([lng, lat]) => [lat, lng]));
    setDistance((r.distance / 1000).toFixed(1));
    setEta(Math.round(r.duration / 60));
    lastRouteFromRef.current = from;
  };

  /* Initial route */
  useEffect(() => {
    if (showRoute && mechanicPos && clientCoords) {
      fetchRoute(mechanicPos);
    }
  }, [showRoute]);

  /* Auto reroute */
  useEffect(() => {
    if (!showRoute || !mechanicPos || !lastRouteFromRef.current) return;

    const moved = haversineMeters(
      lastRouteFromRef.current,
      mechanicPos
    );

    if (moved >= REROUTE_DISTANCE_METERS) {
      fetchRoute(mechanicPos);
    }
  }, [mechanicPos, showRoute]);

  if (!clientCoords) {
    return <div style={styles.loading}>Locating client…</div>;
  }

  return (
    <div style={styles.container}>
      {/* HEADER */}
      <div style={styles.header}>
        <button onClick={navigation.goBack} style={styles.secondaryBtn}>
          Back
        </button>

        <div>
          <div style={styles.title}>{clientName || "Client Location"}</div>
          <div style={styles.subtitle}>{location}</div>
        </div>

        <button
          style={styles.primaryBtn}
          onClick={() => {
            if (!mechanicPos) {
              alert("Waiting for mechanic GPS…");
              return;
            }
            setShowRoute((v) => !v);
          }}
        >
          {showRoute ? "Hide Route" : "Show Route"}
        </button>
      </div>

      {/* INFO CARD */}
      {showRoute && eta && distance && (
        <div style={styles.infoCard}>
          <div style={styles.infoItem}>
            <div style={styles.infoLabel}>ETA</div>
            <div style={styles.infoValue}>{eta} min</div>
          </div>
          <div style={styles.divider} />
          <div style={styles.infoItem}>
            <div style={styles.infoLabel}>Distance</div>
            <div style={styles.infoValue}>{distance} km</div>
          </div>
        </div>
      )}

      {/* MAP */}
      <MapContainer
        center={[clientCoords.lat, clientCoords.lng]}
        zoom={14}
        zoomControl={false}   // ✅ THIS REMOVES + / -
        style={styles.map}
      >

        <TileLayer
          attribution="© OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {mechanicPos && (
          <Marker
            position={[mechanicPos.lat, mechanicPos.lng]}
            icon={mechanicIcon}
            rotationAngle={bearing}
            rotationOrigin="center"
          >
            <Popup>Mechanic (Live)</Popup>
          </Marker>
        )}

        <Marker
          position={[clientCoords.lat, clientCoords.lng]}
          icon={clientIcon}
        >
          <Popup>{clientName || "Client"}</Popup>
        </Marker>

        {showRoute && routeLine.length > 0 && (
          <>
            <Polyline
              positions={routeLine}
              pathOptions={{ color: "#2563EB", weight: 5 }}
            />
            <FitBounds points={routeLine} />
          </>
        )}
      </MapContainer>
    </div>
  );
}

/* ===================== STYLES ===================== */
const styles = {
  container: {
    height: "100vh",
    width: "100%",
    position: "relative",
    backgroundColor: "#F8FAFC",
    fontFamily: "Inter, system-ui, sans-serif",
  },
  map: {
    height: "100%",
    width: "100%",
  },
  header: {
    position: "absolute",
    top: 16,
    left: 16,
    right: 16,
    zIndex: 1000,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: "12px 16px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    boxShadow: "0 10px 25px rgba(0,0,0,0.12)",
  },
  title: {
    fontSize: 16,
    fontWeight: 700,
    color: "#0F172A",
  },
  subtitle: {
    fontSize: 12,
    color: "#475569",
  },
  primaryBtn: {
    backgroundColor: "#2563EB",
    color: "#FFFFFF",
    border: "none",
    borderRadius: 10,
    padding: "8px 16px",
    fontWeight: 600,
    cursor: "pointer",
  },
  secondaryBtn: {
    backgroundColor: "#E5E7EB",
    color: "#111827",
    border: "none",
    borderRadius: 10,
    padding: "8px 14px",
    fontWeight: 600,
    cursor: "pointer",
  },
  infoCard: {
    position: "absolute",
    bottom: 24,
    left: "50%",
    transform: "translateX(-50%)",
    zIndex: 1000,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: "14px 22px",
    display: "flex",
    alignItems: "center",
    gap: 18,
    boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
  },
  infoItem: {
    textAlign: "center",
  },
  infoLabel: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: 500,
  },
  infoValue: {
    fontSize: 20,
    fontWeight: 700,
    color: "#0F172A",
  },
  divider: {
    width: 1,
    height: 36,
    backgroundColor: "#E5E7EB",
  },
  loading: {
    padding: 20,
    fontSize: 14,
    color: "#475569",
  },
};
