import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Swipeable } from "react-native-gesture-handler";
import TopNavigation from "../../../navigation/TopNavigation";
import { useTheme } from "../../../context/ThemeContext";

import { getEvents } from "../../mechanic/api/eventsApi";

const formatDate = (dateString) => {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

export default function EventsScreen({ navigation }) {
  const { colors } = useTheme();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const data = await getEvents();

      const normalized = data.map((e) => ({
        id: e.id?.toString(),
        title: e.title || e.name || "Untitled Event",
        location: e.location || "No location",
        eventTime: e.date
          ? formatDate(e.date)
          : "Date not specified",
        createdAt: e.createdAt
          ? `Created ${formatDate(e.createdAt)}`
          : "",
        image: e.image || null,
      }));

      setEvents(normalized);
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Failed to load events");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  /* ================= DELETE (CLIENT-SIDE ONLY) ================= */
  const handleDelete = (id) => {
    Alert.alert(
      "Delete Event",
      "Are you sure you want to delete this event?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () =>
            setEvents((prev) => prev.filter((e) => e.id !== id)),
        },
      ]
    );
  };

  /* ================= SWIPE ACTION ================= */
  const renderRightActions = (item) => (
    <TouchableOpacity
      style={styles.deleteButton}
      onPress={() => handleDelete(item.id)}
    >
      <Ionicons name="trash-outline" size={22} color="#fff" />
      <Text style={styles.deleteText}>Delete</Text>
    </TouchableOpacity>
  );

  /* ================= ITEM ================= */
  const renderItem = ({ item }) => (
    <Swipeable renderRightActions={() => renderRightActions(item)}>
      <View style={[styles.card, { backgroundColor: colors.card }]}>
        {/* IMAGE */}
        <Image
          source={{
            uri: item.image || "https://via.placeholder.com/400",
          }}
          style={styles.image}
        />

        {/* CONTENT */}
        <View style={styles.content}>
          <Text style={[styles.title, { color: colors.text }]}>
            {item.title}
          </Text>

          <View style={styles.metaRow}>
            <Ionicons
              name="location-outline"
              size={14}
              color={colors.subText}
            />
            <Text style={[styles.metaText, { color: colors.subText }]}>
              {item.location}
            </Text>
          </View>

          <View style={styles.metaRow}>
            <Ionicons
              name="time-outline"
              size={14}
              color={colors.subText}
            />
            <Text style={[styles.metaText, { color: colors.subText }]}>
              {item.eventTime}
            </Text>
          </View>

          {item.createdAt !== "" && (
            <Text style={[styles.createdAt, { color: colors.subText }]}>
              {item.createdAt}
            </Text>
          )}
        </View>
      </View>
    </Swipeable>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <TopNavigation title="Events" />

      {loading ? (
        <Text style={[styles.loadingText, { color: colors.subText }]}>
          Loading events...
        </Text>
      ) : (
        <FlatList
          data={events}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 24 }}
          ListEmptyComponent={
            <Text style={[styles.emptyText, { color: colors.subText }]}>
              No events available
            </Text>
          }
        />
      )}
    </View>
  );
}

/* ================= STYLES ================= */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },

  loadingText: {
    textAlign: "center",
    marginTop: 30,
  },

  card: {
    borderRadius: 18,
    marginBottom: 16,
    overflow: "hidden",
    elevation: 4,
  },

  image: {
    width: "100%",
    height: 160,
    resizeMode: "cover",
  },

  content: {
    padding: 14,
  },

  title: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 8,
  },

  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
    gap: 6,
  },

  metaText: {
    fontSize: 13,
  },

  createdAt: {
    fontSize: 11,
    marginTop: 8,
  },

  emptyText: {
    textAlign: "center",
    marginTop: 40,
    fontSize: 14,
  },

  /* DELETE */
  deleteButton: {
    backgroundColor: "#EF4444",
    justifyContent: "center",
    alignItems: "center",
    width: 90,
    marginBottom: 16,
    borderRadius: 18,
  },

  deleteText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
    marginTop: 4,
  },
});
