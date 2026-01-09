import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  StyleSheet,
  TextInput,
  FlatList,
  Text,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import {
  Ionicons,
  MaterialCommunityIcons,
} from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";

import TopNavigation from "../../../navigation/TopNavigation";
import { useTheme } from "../../../context/ThemeContext";
import { getMechanicTransactions } from "../api/transaction_mechanic.api";
import { useAuth } from "../../../context/AuthContext";

const FILTERS = ["All", "Pending", "Accepted", "Completed", "Cancelled"];

const formatScheduleDateTime = (value) => {
  if (!value) return "Not scheduled";

  const date = new Date(value);
  const now = new Date();

  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  const time = date.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });

  return isToday
    ? `Today, ${time}`
    : `${date.toLocaleDateString()} • ${time}`;
};

export default function HistoryScreen({ navigation }) {
  const { colors } = useTheme();
  const { user } = useAuth();

  const mechanicId = user?.id;

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [jobs, setJobs] = useState([]);

  /* ---------- LOAD JOBS ---------- */
  const loadJobs = useCallback(async () => {
    if (!mechanicId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const data = await getMechanicTransactions(mechanicId);

      const formatted = Array.isArray(data)
        ? data.map((item) => ({
            id: item.id,
            clientName: item.user?.name ?? "Client",
            serviceName: item.specialization?.name ?? "Service",
            scheduleDate: item.scheduleDate, // ✅ FIX
            status:
              item.status === "ACCEPTED"
                ? "Accepted"
                : item.status === "COMPLETED"
                ? "Completed"
                : item.status === "CANCELLED"
                ? "Cancelled"
                : "Pending",
          }))
        : [];

      setJobs(formatted);
    } catch (err) {
      console.error("HISTORY ERROR:", err);
      setError("Failed to load job history");
    } finally {
      setLoading(false);
    }
  }, [mechanicId]);

  /* ---------- INITIAL LOAD ---------- */
  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  /* ---------- RELOAD ON FOCUS ---------- */
  useFocusEffect(
    useCallback(() => {
      loadJobs();
    }, [loadJobs])
  );

  /* ---------- FILTER ---------- */
  const filteredJobs = jobs.filter((job) => {
    const matchFilter =
      activeFilter === "All" || job.status === activeFilter;

    const matchSearch = (
      job.clientName +
      job.serviceName +
      job.status
    )
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchFilter && matchSearch;
  });

  /* ---------- CARD ---------- */
  const renderItem = ({ item }) => {
    const statusConfig = {
      Pending: {
        bg: "#FEF3C7",
        text: "#92400E",
        icon: "clock-outline",
      },
      Accepted: {
        bg: "#DCFCE7",
        text: "#166534",
        icon: "check-circle-outline",
      },
      Completed: {
        bg: "#DBEAFE",
        text: "#1E40AF",
        icon: "check-decagram-outline",
      },
      Cancelled: {
        bg: "#FEE2E2",
        text: "#991B1B",
        icon: "close-circle-outline",
      },
    };

    const statusStyle = statusConfig[item.status];

    return (
      <View style={styles.card}>
        {/* HEADER */}
        <View style={styles.topRow}>
          <View style={styles.row}>
            <Ionicons
              name="person-outline"
              size={16}
              color="#6B7280"
            />
            <Text style={styles.client}>
              {item.clientName}
            </Text>
          </View>

          <View style={styles.row}>
            <Ionicons
              name="calendar-outline"
              size={14}
              color="#9CA3AF"
            />
            <Text style={styles.date}>
              {formatScheduleDateTime(item.scheduleDate)}
            </Text>
          </View>
        </View>

        {/* SERVICE */}
        <View style={styles.serviceRow}>
          <MaterialCommunityIcons
            name="tools"
            size={18}
            color="#2563EB"
          />
          <Text style={styles.service}>
            {item.serviceName}
          </Text>
        </View>

        {/* FOOTER */}
        <View style={styles.bottomRow}>
          <View
            style={[
              styles.statusPill,
              { backgroundColor: statusStyle.bg },
            ]}
          >
            <MaterialCommunityIcons
              name={statusStyle.icon}
              size={14}
              color={statusStyle.text}
            />
            <Text
              style={[
                styles.statusText,
                { color: statusStyle.text },
              ]}
            >
              {item.status}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.viewBtn}
            onPress={() =>
              navigation.navigate("RequestDetails", {
                request: item,
              })
            }
          >
            <Ionicons
              name="chevron-forward"
              size={18}
              color="#2563EB"
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  /* ---------- STATES ---------- */
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  if (!user || user.role !== "MECHANIC") {
    return (
      <View style={styles.center}>
        <Text>This screen is for mechanics only</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={{ color: "red" }}>{error}</Text>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <TopNavigation title="Job History" />

      {/* SEARCH */}
      <View style={styles.searchBox}>
        <Ionicons
          name="search"
          size={18}
          color="#9CA3AF"
        />
        <TextInput
          placeholder="Search jobs..."
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* FILTER */}
      <View style={styles.filterRow}>
        {FILTERS.map((filter) => (
          <TouchableOpacity
            key={filter}
            onPress={() => setActiveFilter(filter)}
            style={[
              styles.filterChip,
              activeFilter === filter &&
                styles.filterActive,
            ]}
          >
            <Text
              style={[
                styles.filterText,
                activeFilter === filter &&
                  styles.filterTextActive,
              ]}
            >
              {filter}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* LIST */}
      <FlatList
        data={filteredJobs}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Text style={styles.empty}>
            No jobs assigned to you yet
          </Text>
        }
      />
    </View>
  );
}

/* ---------- STYLES ---------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginTop: 12,
  },

  searchInput: {
    marginLeft: 8,
    flex: 1,
  },

  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginVertical: 14,
  },

  filterChip: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },

  filterActive: {
    backgroundColor: "#2563EB",
    borderColor: "#2563EB",
  },

  filterText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#374151",
  },

  filterTextActive: {
    color: "#FFFFFF",
  },

  card: {
    marginTop: 10,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  client: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111827",
  },

  date: {
    fontSize: 12,
    color: "#6B7280",
  },

  serviceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 10,
  },

  service: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
  },

  bottomRow: {
    marginTop: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 999,
  },

  statusText: {
    fontSize: 12,
    fontWeight: "600",
  },

  viewBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },

  empty: {
    textAlign: "center",
    marginTop: 60,
    color: "#9CA3AF",
  },
});
