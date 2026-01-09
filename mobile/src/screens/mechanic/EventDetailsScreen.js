import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { useTheme } from "../../context/ThemeContext";
import TopNavigation from "../../navigation/TopNavigation";

/* ================= DATE FORMAT ================= */
const formatDate = (dateString) => {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

export default function EventDetailsScreen({ route }) {
  const { colors } = useTheme();
  const { event } = route.params;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <TopNavigation title="Event Details" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* IMAGE */}
        <Image
          source={{ uri: event.image || "https://via.placeholder.com/500" }}
          style={styles.image}
        />

        {/* CARD */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card || "#fff" },
          ]}
        >
          {/* TITLE */}
          <Text style={[styles.title, { color: colors.text }]}>
            {event.title}
          </Text>

          {/* META INFO */}
          <View style={styles.metaContainer}>
            {/* DATE */}
            <View style={styles.metaChip}>
              <Ionicons
                name="calendar-outline"
                size={14}
                color={colors.primary}
                style={styles.metaIcon}
              />
              <Text style={[styles.metaText, { color: colors.subText }]}>
                {formatDate(event.date)}
              </Text>
            </View>

            {/* LOCATION (AUTO WRAP TO 2 LINES) */}
            <View style={styles.metaChip}>
              <Ionicons
                name="location-outline"
                size={14}
                color={colors.primary}
                style={styles.metaIcon}
              />
              <Text
                style={[styles.metaText, { color: colors.subText }]}
                numberOfLines={2}
                ellipsizeMode="tail"
              >
                {event.location || "No location"}
              </Text>
            </View>

            {/* CREATED AT */}
            {event.createdAt && (
              <View style={styles.metaChip}>
                <Ionicons
                  name="time-outline"
                  size={14}
                  color={colors.primary}
                  style={styles.metaIcon}
                />
                <Text style={[styles.metaText, { color: colors.subText }]}>
                  Created {formatDate(event.createdAt)}
                </Text>
              </View>
            )}
          </View>

          {/* DIVIDER */}
          <View style={styles.divider} />

          {/* DESCRIPTION */}
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            About this event
          </Text>

          <Text style={[styles.description, { color: colors.subText }]}>
            {event.description}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

/* ================= STYLES ================= */
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  image: {
    width: "100%",
    height: 260,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },

  card: {
    marginTop: -24,
    marginHorizontal: 16,
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 5,
  },

  title: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 12,
  },

  metaContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 16,
  },

  metaChip: {
    flexDirection: "row",
    alignItems: "flex-start", // 🔥 important for multiline text
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.05)",
    maxWidth: "100%",
  },

  metaIcon: {
    marginTop: 2,
  },

  metaText: {
    marginLeft: 6,
    fontSize: 13,
    flex: 1,           // 🔥 allows wrapping
    flexWrap: "wrap",  // 🔥 wraps text
  },

  divider: {
    height: 1,
    backgroundColor: "rgba(0,0,0,0.06)",
    marginVertical: 16,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
  },

  description: {
    fontSize: 14,
    lineHeight: 22,
  },
});
