import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function BookingSuccessScreen({ navigation, route }) {
  const { date, mechanicName } = route.params || {};

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.iconWrapper}>
          <Ionicons name="checkmark" size={56} color="#22C55E" />
        </View>

        <Text style={styles.title}>Booking Confirmed</Text>

        <Text style={styles.subtitle}>
          Your service appointment has been successfully scheduled.
        </Text>

        <View style={styles.divider} />

        {date && (
          <Text style={styles.info}>
            <Text style={styles.label}>Date:</Text> {date}
          </Text>
        )}

        {mechanicName && (
          <Text style={styles.info}>
            <Text style={styles.label}>Mechanic:</Text> {mechanicName}
          </Text>
        )}

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation.replace("MainTabs")}
          activeOpacity={0.85}
        >
          <Text style={styles.primaryText}>Back to Home</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  card: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 28,
    alignItems: "center",

    // iOS shadow
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },

    // Android elevation
    elevation: 6,
  },

  iconWrapper: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },

  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 6,
  },

  subtitle: {
    fontSize: 15,
    color: "#64748B",
    textAlign: "center",
    marginBottom: 20,
    lineHeight: 22,
  },

  divider: {
    width: "100%",
    height: 1,
    backgroundColor: "#E2E8F0",
    marginBottom: 16,
  },

  info: {
    fontSize: 15,
    color: "#334155",
    marginBottom: 6,
  },

  label: {
    fontWeight: "600",
    color: "#0F172A",
  },

  primaryButton: {
    marginTop: 24,
    width: "100%",
    backgroundColor: "#2563EB",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  primaryText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },

  secondaryButton: {
    marginTop: 14,
  },

  secondaryText: {
    fontSize: 15,
    fontWeight: "500",
    color: "#2563EB",
  },
});
