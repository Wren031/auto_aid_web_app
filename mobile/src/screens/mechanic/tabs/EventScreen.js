import React, { useEffect, useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  Alert,
  TouchableOpacity,
  TextInput,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import TopNavigation from "../../../navigation/TopNavigation";
import { useTheme } from "../../../context/ThemeContext";
import { getEvents } from "../api/eventsApi";

/* ================= DATE FORMAT ================= */
const formatDate = (dateString) => {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
};

export default function EventsScreen({ navigation }) {
  const { colors } = useTheme();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  /* SEARCH STATE */
  const [searchQuery, setSearchQuery] = useState("");

  const loadEvents = async () => {
    try {
      const data = await getEvents();
      setEvents(
        data.map((e) => ({
          ...e,
          title: e.title || e.name || "Untitled Event",
          description: e.description || "No description provided.",
        }))
      );
    } catch (err) {
      Alert.alert("Error", "Failed to load events");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  /* ================= SEARCH FILTER ================= */
  const filteredEvents = useMemo(() => {
    if (!searchQuery) return events;

    const q = searchQuery.toLowerCase();
    return events.filter(
      (event) =>
        event.title.toLowerCase().includes(q) ||
        event.description.toLowerCase().includes(q) ||
        (event.location || "").toLowerCase().includes(q)
    );
  }, [events, searchQuery]);

  /* ================= GRID CARD ================= */
  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card }]}
      activeOpacity={0.85}
      onPress={() => navigation.navigate("EventDetails", { event: item })}
    >
      <Image
        source={{ uri: item.image || "https://via.placeholder.com/300" }}
        style={styles.image}
      />

      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
          {item.title}
        </Text>

        <View style={styles.metaRow}>
          <Ionicons name="time-outline" size={13} color={colors.subText} />
          <Text style={[styles.metaText, { color: colors.subText }]}>
            {formatDate(item.date)}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <TopNavigation title="Events" />

      {/* ================= SEARCH ================= */}
      <View style={[styles.searchBox, { backgroundColor: colors.card }]}>
        <Ionicons name="search-outline" size={18} color={colors.subText} />
        <TextInput
          placeholder="Search events..."
          placeholderTextColor={colors.subText}
          value={searchQuery}
          onChangeText={setSearchQuery}
          style={[styles.searchInput, { color: colors.text }]}
        />
      </View>

      {/* ================= GRID LIST ================= */}
      {loading ? (
        <Text style={[styles.loadingText, { color: colors.subText }]}>
          Loading events...
        </Text>
      ) : (
        <FlatList
          data={filteredEvents}
          keyExtractor={(item) => item.id?.toString()}
          renderItem={renderItem}
          numColumns={2}
          columnWrapperStyle={{ justifyContent: "space-between" }}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
          ListEmptyComponent={
            <Text style={[styles.emptyText, { color: colors.subText }]}>
              No matching events found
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
    paddingHorizontal: 16,
  },

  loadingText: {
    textAlign: "center",
    marginTop: 30,
  },

  /* SEARCH */
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    height: 44,
    borderRadius: 10,
    marginVertical: 10,
  },

  searchInput: {
    marginLeft: 8,
    flex: 1,
    fontSize: 14,
  },

  /* CARD */
  card: {
    width: "48%",
    borderRadius: 14,
    marginBottom: 16,
    overflow: "hidden",
    elevation: 4,
  },

  image: {
    width: "100%",
    height: 120,
  },

  content: {
    padding: 10,
  },

  title: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 6,
  },

  metaRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  metaText: {
    fontSize: 12,
    marginLeft: 4,
  },

  emptyText: {
    textAlign: "center",
    marginTop: 40,
  },
});
