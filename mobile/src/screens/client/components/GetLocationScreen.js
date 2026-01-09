import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
} from "react-native";
import {
  MapContainer,
  TileLayer,
  Marker,
  Circle,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import TopNavigation from "../../../navigation/TopNavigation";

/* =========================================================
   LEAFLET DEFAULT ICON FIX
========================================================= */
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

/* =========================================================
   MAP HELPERS
========================================================= */
const LocationPicker = ({ onSelect }) => {
  useMapEvents({
    click(e) {
      onSelect(e.latlng);
    },
  });
  return null;
};

const RecenterMap = ({ coords }) => {
  const map = useMap();

  useEffect(() => {
    if (coords) {
      map.setView([coords.lat, coords.lng], 15);
    }
  }, [coords, map]);

  return null;
};

/* =========================================================
   MAIN SCREEN
========================================================= */
export default function GetLocationScreen({ navigation, route }) {
  const [coords, setCoords] = useState(null);
  const [accuracy, setAccuracy] = useState(null);
  const [address, setAddress] = useState("");
  const [search, setSearch] = useState("");

  const { onConfirm } = route.params || {};

  /* ---------------- CURRENT LOCATION ---------------- */
  const getCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      Alert.alert("Error", "Geolocation is not supported");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setAccuracy(position.coords.accuracy);
      },
      () => Alert.alert("Error", "Unable to access location"),
      { enableHighAccuracy: true }
    );
  }, []);

  /* ---------------- REVERSE GEOCODING ---------------- */
  const reverseGeocode = async (lat, lng) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
      );
      const data = await response.json();
      setAddress(data?.display_name || "Unknown location");
    } catch {
      setAddress("Unknown location");
    }
  };

  /* ---------------- EFFECTS ---------------- */
  useEffect(() => {
    getCurrentLocation();
  }, [getCurrentLocation]);

  useEffect(() => {
    if (coords) {
      reverseGeocode(coords.lat, coords.lng);
    }
  }, [coords]);

  /* =========================================================
     RENDER
  ========================================================= */
  return (
    <View style={styles.container}>
      <TopNavigation title="Set Up Your Current Location" />

      <Text style={styles.header}>Choose Location</Text>
      <Text style={styles.subHeader}>
        Tap on the map or use your current position
      </Text>

      {/* SEARCH (UI-ready for future enhancement) */}
      <View style={styles.card}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search address or place"
          placeholderTextColor="#9CA3AF"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* MAP */}
      <View style={styles.mapWrapper}>
        <MapContainer
          center={coords ? [coords.lat, coords.lng] : [8, 125]}
          zoom={13}
          style={styles.map}
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

          <LocationPicker
            onSelect={(latlng) => {
              setCoords(latlng);
              setAccuracy(null);
            }}
          />

          <RecenterMap coords={coords} />

          {coords && <Marker position={[coords.lat, coords.lng]} />}

          {coords && accuracy && (
            <Circle
              center={[coords.lat, coords.lng]}
              radius={accuracy}
              pathOptions={{
                color: "#2563EB",
                fillColor: "#3B82F6",
                fillOpacity: 0.15,
              }}
            />
          )}
        </MapContainer>
      </View>

      {/* ADDRESS INFO */}
      {!!address && (
        <View style={styles.infoCard}>
          <Text style={styles.addressText}>{address}</Text>
          {accuracy && (
            <Text style={styles.accuracyText}>
              Accuracy ±{Math.round(accuracy)} meters
            </Text>
          )}
        </View>
      )}

      {/* CONFIRM BUTTON */}
      {coords && address && (
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.primaryButton}
          onPress={() => {
            onConfirm?.({ coords, address });
            navigation.goBack();
          }}
        >
          <Text style={styles.primaryButtonText}>
            Confirm Location
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

/* =========================================================
   STYLES
========================================================= */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#F9FAFB",
  },

  header: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
  },

  subHeader: {
    marginTop: 4,
    marginBottom: 16,
    fontSize: 14,
    color: "#6B7280",
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },

  searchInput: {
    fontSize: 15,
    color: "#111827",
  },

  mapWrapper: {
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 12,
  },

  map: {
    height: 420,
    width: "100%",
  },

  infoCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },

  addressText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1F2937",
  },

  accuracyText: {
    marginTop: 6,
    fontSize: 12,
    color: "#6B7280",
  },

  primaryButton: {
    backgroundColor: "#2563EB",
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    shadowColor: "#2563EB",
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 3,
  },

  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
});
