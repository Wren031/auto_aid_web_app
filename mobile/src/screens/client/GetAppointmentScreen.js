import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  ScrollView,
  ActivityIndicator,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Calendar } from "react-native-calendars";

import TopNavigation from "../../navigation/TopNavigation";
import { createTransaction } from "../api/transaction.api";
import { useAuth } from "../../context/AuthContext";

/* ================= CONSTANTS ================= */

const CAR_TYPES = [
  "Sedan",
  "SUV",
  "Pickup Truck",
  "Van",
  "Hatchback",
  "Motorcycle",
  "Other",
];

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
  return {
    x: Math.floor(((lon + 180) / 360) * n),
    y: Math.floor(
      ((1 -
        Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) /
        2) *
        n
    ),
  };
};

export default function GetAppointmentScreen({ navigation, route }) {
  /* ================= PARAMS ================= */

  const { mechanic } = route.params || {};
  const { user } = useAuth();

  /* ================= STATE ================= */

  const [description, setDescription] = useState("");
  const [car, setCar] = useState("");
  const [customCar, setCustomCar] = useState("");
  const [coords, setCoords] = useState(null);
  const [realLocation, setRealLocation] = useState("");
  const [selectedDate, setSelectedDate] = useState("");

  const [showCalendar, setShowCalendar] = useState(false);
  const [showCarSheet, setShowCarSheet] = useState(false);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const today = new Date().toISOString().split("T")[0];

  /* ================= MECHANIC INFO ================= */

  const mechanicName = mechanic
    ? `${mechanic.firstName} ${mechanic.lastName}`
    : "Unknown Mechanic";

  const specializationName =
    mechanic?.specialization?.name ?? "General Mechanic";

  /* ================= RECEIVE LOCATION ================= */


    useEffect(() => {
      console.log("Location params:", route.params?.selectedLocation);

      if (route.params?.selectedLocation) {
        const { coords, address } = route.params.selectedLocation;

        setCoords({
          latitude: coords.lat,
          longitude: coords.lng,
        });
        setRealLocation(address);
      }
    }, [route.params?.selectedLocation]);


  const isFormValid =
    description.trim() &&
    selectedDate &&
    car &&
    coords &&
    mechanic;

  const selectCar = (item) => {
    if (item === "Other") {
      setCar("");
    } else {
      setCar(item);
      setCustomCar("");
      setShowCarSheet(false);
    }
  };

  const confirmCustomCar = () => {
    if (!customCar.trim()) return;
    setCar(customCar.trim());
    setShowCarSheet(false);
  };

  /* ================= SUBMIT ================= */

  const submitTransaction = async () => {
    try {
      setSubmitting(true);

      await createTransaction({
        userId: user.id,
        mechanicId: mechanic.id,
        specializationId: mechanic.specialization.id,
        location: realLocation,
        lat: coords.latitude,
        lng: coords.longitude,
        description,
        car,
        scheduleDate: selectedDate,
      });

      navigation.replace("BookingSuccess", {
        date: selectedDate,
        mechanicName,
      });
    } catch (err) {
      console.error("Submit error:", err);
    } finally {
      setSubmitting(false);
    }
  };

  /* ================= MAP PREVIEW ================= */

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

  /* ================= RENDER ================= */

  return (
    <View style={styles.container}>
      <TopNavigation title="Mechanics Appointment" />

      <ScrollView contentContainerStyle={styles.content}>
        {/* BOOKING FOR */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Booking For</Text>
          <Text style={styles.valueText}>{mechanicName}</Text>
          <Text style={styles.subText}>{specializationName}</Text>
        </View>

        {/* LOCATION */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Location</Text>

          <TouchableOpacity
            style={styles.locationButton}
            onPress={() =>
              navigation.navigate("GetLocation", {
                onConfirm: (location) => {
                  setCoords({
                    latitude: location.coords.lat,
                    longitude: location.coords.lng,
                  });
                  setRealLocation(location.address);
                },
              })
            }
          >


            <Ionicons
              name="location-outline"
              size={18}
              color={COLORS.primary}
            />
            <Text style={styles.locationButtonText}>
              Choose Location on Map
            </Text>
          </TouchableOpacity>

          {realLocation !== "" && (
            <Text style={styles.infoText}>📍 {realLocation}</Text>
          )}

          {coords && (
            <>
              <Text style={styles.infoText}>
                Lat: {coords.latitude.toFixed(6)} | Lng:{" "}
                {coords.longitude.toFixed(6)}
              </Text>

              <View style={styles.mapPreview}>
                <Image source={{ uri: mapTile }} style={styles.mapImage} />
              </View>
            </>
          )}
        </View>

        {/* SCHEDULE */}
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

        {/* DETAILS */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Details</Text>

          <TouchableOpacity
            style={styles.inputBox}
            onPress={() => setShowCarSheet(true)}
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
      </ScrollView>

      {/* CALENDAR */}
      <Modal visible={showCalendar} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Calendar
              minDate={today}
              onDayPress={(day) => {
                setSelectedDate(day.dateString);
                setShowCalendar(false);
              }}
              markedDates={{
                [selectedDate]: {
                  selected: true,
                  selectedColor: COLORS.primary,
                },
              }}
            />
          </View>
        </View>
      </Modal>

      {/* CAR SHEET */}
      <Modal visible={showCarSheet} transparent animationType="slide">
        <View style={styles.sheetOverlay}>
          <View style={styles.sheet}>
            <Text style={styles.sectionTitle}>Select Car Type</Text>

            {CAR_TYPES.map((item) => (
              <TouchableOpacity
                key={item}
                style={styles.sheetItem}
                onPress={() => selectCar(item)}
              >
                <Text>{item}</Text>
              </TouchableOpacity>
            ))}

            {car === "" && (
              <TextInput
                style={styles.textArea}
                placeholder="Enter custom car type"
                value={customCar}
                onChangeText={setCustomCar}
              />
            )}

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={confirmCustomCar}
            >
              <Text style={styles.buttonText}>Confirm</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* SUBMIT CONFIRM */}
      <Modal visible={showSubmitDialog} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.dialogBox}>
            <Text style={styles.dialogTitle}>Confirm Appointment</Text>
            <Text style={styles.dialogText}>
              Submit this appointment request?
            </Text>

            <View style={styles.dialogActions}>
              <TouchableOpacity
                onPress={() => setShowSubmitDialog(false)}
              >
                <Text style={styles.dialogCancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.dialogConfirm}
                onPress={submitTransaction}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.dialogConfirmText}>Submit</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* CTA */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          disabled={!isFormValid || submitting}
          style={[
            styles.primaryButton,
            (!isFormValid || submitting) && styles.disabled,
          ]}
          onPress={() => setShowSubmitDialog(true)}
        >
          <Text style={styles.buttonText}>Book Appointment</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 16, paddingBottom: 140 },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: { fontWeight: "700", marginBottom: 8 },
  valueText: { fontSize: 16, fontWeight: "700" },
  subText: { fontSize: 13, color: COLORS.subText },

  locationButton: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: COLORS.primarySoft,
    padding: 14,
    borderRadius: 12,
  },
  locationButtonText: { color: COLORS.primary, fontWeight: "700" },
  infoText: { marginTop: 8, fontSize: 13 },

  mapPreview: {
    marginTop: 12,
    borderRadius: 12,
    overflow: "hidden",
  },
  mapImage: { width: "100%", height: 160 },

  inputBox: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  placeholder: { color: "#94A3B8" },

  textArea: {
    marginTop: 12,
    padding: 14,
    height: 100,
    borderWidth: 1,
    borderRadius: 12,
    borderColor: COLORS.border,
  },

  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
    padding: 16,
  },
  modalCard: { backgroundColor: "#fff", borderRadius: 16, padding: 16 },

  sheetOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  sheet: {
    backgroundColor: "#fff",
    padding: 20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  sheetItem: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
  },

  buttonContainer: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    padding: 16,
    backgroundColor: COLORS.card,
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "800" },
  disabled: { backgroundColor: "#A5B4FC" },

  dialogBox: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
  },
  dialogTitle: { fontWeight: "700", fontSize: 16, marginBottom: 8 },
  dialogText: { color: "#555", marginBottom: 20 },
  dialogActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
  },
  dialogCancelText: { color: "#666", fontWeight: "600" },
  dialogConfirm: {
    backgroundColor: COLORS.primary,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  dialogConfirmText: { color: "#fff", fontWeight: "700" },
});
