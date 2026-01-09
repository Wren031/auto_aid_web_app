import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  ScrollView,
  Image,
} from "react-native";

import * as Location from "expo-location";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import TopNavigation from "../../navigation/TopNavigation";
import { Calendar } from "react-native-calendars";

/* ================= CONSTANTS ================= */

const COLORS = {
  bg: "#F2F4F7",
  card: "#FFFFFF",
  primary: "#2563EB",
  primarySoft: "#E8EEFF",
  text: "#0F172A",
  subText: "#64748B",
  border: "#E5E7EB",
};

/* ================= MAP TILE ================= */

const getTileXY = (lat, lon, zoom) => {
  const latRad = (lat * Math.PI) / 180;
  const n = Math.pow(2, zoom);
  const x = Math.floor(((lon + 180) / 360) * n);
  const y = Math.floor(
    ((1 -
      Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) /
      2) *
      n
  );
  return { x, y };
};

export default function GetAppointmentScreen({ navigation, route }) {
  const { mechanic } = route.params || {};

  const mechanicName = mechanic
    ? `${mechanic.firstName} ${mechanic.lastName}`
    : "Unknown Mechanic";

  const specializationName =
    mechanic?.specialization?.name ?? "General Mechanic";

  /* ================= STATE ================= */

  const [description, setDescription] = useState("");
  const [car, setCar] = useState("");
  const [coords, setCoords] = useState(null);
  const [address, setAddress] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [image, setImage] = useState(null);
  const [showCalendar, setShowCalendar] = useState(false);

  const today = new Date().toISOString().split("T")[0];

  const isFormValid =
    description.trim() &&
    selectedDate &&
    car &&
    address.trim() &&
    coords &&
    mechanic;

  /* ================= AUTO LOCATION ================= */

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission denied");
        return;
      }

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const { latitude, longitude } = loc.coords;
      setCoords({ latitude, longitude });

      const geo = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      if (geo.length > 0) {
        const place = geo[0];

        const formattedAddress = [
          place.street,
          place.district || "Poblacion",
          place.city || "Valencia City",
          place.region || "Bukidnon",
        ]
          .filter(Boolean)
          .join(", ");

        setAddress(formattedAddress);
      }
    } catch {
      Alert.alert("Unable to get location");
    }
  };

  /* ================= IMAGE ================= */

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });
    if (!result.canceled) setImage(result.assets[0].uri);
  };

  /* ================= MAP ================= */

  const zoom = 15;
  const mapTile =
    coords &&
    (() => {
      const { x, y } = getTileXY(
        coords.latitude,
        coords.longitude,
        zoom
      );
      return `https://tile.openstreetmap.org/${zoom}/${x}/${y}.png`;
    })();

  return (
    <View style={styles.container}>
      <TopNavigation title="Mechanics Appointment" />

      <ScrollView contentContainerStyle={styles.content}>
        {/* ===== LOCATION ===== */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Location</Text>

          <View style={styles.addressBox}>
            <Ionicons name="location-outline" size={18} color={COLORS.primary} />
            <TextInput
              style={styles.addressInput}
              value={address}
              placeholder="Enter your address"
              onChangeText={setAddress}
              multiline
            />
          </View>

          {coords && (
            <View style={styles.mapPreview}>
              <Image source={{ uri: mapTile }} style={styles.mapImage} />
              <View style={styles.mapPin} />
            </View>
          )}
        </View>

        {/* ===== MECHANIC ===== */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Booking For</Text>
          <Text style={styles.valueText}>{mechanicName}</Text>
          <Text style={styles.subText}>{specializationName}</Text>
        </View>

        {/* ===== DATE ===== */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Schedule</Text>
          <TouchableOpacity
            style={styles.inputBox}
            onPress={() => setShowCalendar(true)}
          >
            <Text style={!selectedDate && styles.placeholder}>
              {selectedDate || "Choose a date"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* ===== DETAILS ===== */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Details</Text>

          <TouchableOpacity
            style={styles.inputBox}
            onPress={() => setCar("Sedan")}
          >
            <Text style={!car && styles.placeholder}>
              {car || "Select car type"}
            </Text>
          </TouchableOpacity>

          <TextInput
            style={styles.textArea}
            placeholder="Describe the issue..."
            multiline
            value={description}
            onChangeText={setDescription}
          />
        </View>

        {/* ===== IMAGE ===== */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Attachment</Text>

          <TouchableOpacity style={styles.mediaCard} onPress={pickImage}>
            <Ionicons name="image-outline" size={22} color={COLORS.primary} />
            <Text style={styles.mediaText}>Add Image</Text>
          </TouchableOpacity>

          {image && (
            <Image source={{ uri: image }} style={styles.previewImage} />
          )}
        </View>
      </ScrollView>

      {/* ===== BUTTON ===== */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          disabled={!isFormValid}
          style={[styles.primaryButton, !isFormValid && styles.disabled]}
          onPress={() =>
            navigation.navigate("AppointmentDetails", {
              mechanicId: mechanic.id,
              mechanicName,
              specializationName,
              selectedDate,
              car,
              description,
              image,
              coords,
              address,
            })
          }
        >
          <Text style={styles.buttonText}>Book Appointment</Text>
        </TouchableOpacity>
      </View>

      {/* ===== CALENDAR ===== */}
      <Modal visible={showCalendar} transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Calendar
              minDate={today}
              onDayPress={(day) => {
                setSelectedDate(day.dateString);
                setShowCalendar(false);
              }}
              markedDates={{ [selectedDate]: { selected: true } }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 16, paddingBottom: 140 },

  card: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
    elevation: 4,
  },

  sectionTitle: { fontSize: 15, fontWeight: "700", marginBottom: 12 },
  valueText: { fontSize: 16, fontWeight: "700" },
  subText: { fontSize: 13, color: COLORS.subText },

  addressBox: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: COLORS.primarySoft,
    padding: 14,
    borderRadius: 14,
    alignItems: "flex-start",
  },

  addressInput: {
    flex: 1,
    fontWeight: "700",
    color: COLORS.primary,
  },

  mapPreview: {
    marginTop: 12,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  mapImage: { width: "100%", height: 160 },

  mapPin: {
    position: "absolute",
    top: "50%",
    left: "50%",
    width: 14,
    height: 14,
    backgroundColor: "red",
    borderRadius: 7,
    transform: [{ translateX: -7 }, { translateY: -7 }],
  },

  inputBox: {
    backgroundColor: "#F8FAFC",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  placeholder: { color: "#94A3B8" },

  textArea: {
    marginTop: 12,
    backgroundColor: "#F8FAFC",
    borderRadius: 16,
    padding: 16,
    height: 120,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  mediaCard: {
    backgroundColor: "#F8FAFC",
    borderRadius: 18,
    paddingVertical: 22,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  mediaText: { marginTop: 8, fontWeight: "700", color: COLORS.primary },

  previewImage: { width: "100%", height: 180, marginTop: 12 },

  buttonContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: COLORS.card,
  },

  primaryButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 18,
    alignItems: "center",
  },

  buttonText: { color: "white", fontWeight: "800", fontSize: 16 },
  disabled: { backgroundColor: "#A5B4FC" },
});
