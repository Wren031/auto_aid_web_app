import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  SectionList,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import TopNavigation from "../../../navigation/TopNavigation";
import { useTheme } from "../../../context/ThemeContext";
import { useAuth } from "../../../context/AuthContext";
import { getUserTransactions } from "../../api/transaction.api";
import { useFocusEffect } from "@react-navigation/native";
const formatDateTime = (date) => {
  if (!date) return "Unknown date";
  const d = new Date(date);
  const today = new Date();

  const time = d.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });

  if (d.toDateString() === today.toDateString()) {
    return `Today · ${time}`;
  }

  return `${d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  })} · ${time}`;
};

const STATUS_FILTERS = [
  "All",
  "Pending",
  "Accepted",
  "Completed",
  "Cancelled",
];

const STATUS_COLORS = {
  Pending: "#F59E0B",
  Accepted: "#3B82F6",  
  Completed: "#10B981",
  Cancelled: "#EF4444",
  Default: "#6B7280",
};

/* ---------------- NORMALIZER ---------------- */
const normalizeStatus = (status = "Pending") => {
  if (!status) return "Pending";
  return status.toLowerCase().replace(/^\w/, (c) => c.toUpperCase());
};

export default function HistoryScreen({ navigation }) {
  const { colors } = useTheme();
  const { user } = useAuth();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);



  /* ---------------- FETCH HISTORY ---------------- */
  // useEffect(() => {
  //   if (!user?.id) return;

  //   const fetchHistory = async () => {
  //     try {
  //       setLoading(true);
  //       const res = await getUserTransactions(user.id);

  //       setHistory(
  //         res.map((t) => ({
  //           ...t,
  //           ui: {
  //             mechanic: t?.mechanic
  //               ? `${t.mechanic.firstName} ${t.mechanic.lastName}`
  //               : "Unassigned Mechanic",
  //             service: t?.specialization?.name ?? "Service",
  //             date: formatDateTime(t?.createdAt),
  //             status: normalizeStatus(t?.status),
  //           },
  //         }))
  //       );
  //     } catch (e) {
  //       console.error("❌ Fetch history error:", e);
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   fetchHistory();
  // }, [user?.id]);

  const fetchHistory = React.useCallback(async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      const res = await getUserTransactions(user.id);

      setHistory(
        res.map((t) => ({
          ...t,
          ui: {
            mechanic: t?.mechanic
              ? `${t.mechanic.firstName} ${t.mechanic.lastName}`
              : "Unassigned Mechanic",
            service: t?.specialization?.name ?? "Service",
            date: formatDateTime(t?.createdAt),
            status: normalizeStatus(t?.status),
          },
        }))
      );
    } catch (e) {
      console.error("❌ Fetch history error:", e);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);


    useFocusEffect(
      React.useCallback(() => {
        fetchHistory();
      }, [])
    );

  /* ---------------- FILTER ---------------- */
  const sections = useMemo(() => {
    let filtered = [...history];

    if (statusFilter !== "All") {
      filtered = filtered.filter(
        (item) => item.ui.status === statusFilter
      );
    }

    if (search.trim().length > 0) {
      const query = search.toLowerCase();
      filtered = filtered.filter((item) =>
        `${item.ui.mechanic} ${item.ui.service}`
          .toLowerCase()
          .includes(query)
      );
    }

    return [{ title: "History", data: filtered }];
  }, [history, search, statusFilter]);

  /* ---------------- ITEM ---------------- */
  const renderItem = ({ item }) => {
    const statusColor =
      STATUS_COLORS[item.ui.status] ?? STATUS_COLORS.Default;

    return (
      <TouchableOpacity
        activeOpacity={0.75}
        style={[styles.card, { backgroundColor: colors.card }]}
        onPress={() =>
          navigation.navigate("HistoryDetails", { item })
        }
      >
        {/* LEFT */}
        <View style={styles.left}>
          <View
            style={[
              styles.avatar,
              { backgroundColor: statusColor },
            ]}
          >
            <Ionicons
              name="construct-outline"
              size={18}
              color="#FFF"
            />
          </View>

          <View style={styles.info}>
            <Text style={[styles.mechanic, { color: colors.text }]}>
              {item.ui.mechanic}
            </Text>
            <Text style={[styles.service, { color: colors.subText }]}>
              {item.ui.service}
            </Text>
            <Text style={[styles.date, { color: colors.subText }]}>
              {item.ui.date}
            </Text>
          </View>
        </View>

        {/* RIGHT */}
        <View style={styles.right}>
          <View
            style={[
              styles.statusPill,
              { backgroundColor: statusColor },
            ]}
          >
            <Text style={styles.statusText}>
              {item.ui.status}
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={18}
            color={colors.subText}
            style={{ marginTop: 8 }}
          />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <TopNavigation title="History" />

      {/* SEARCH */}
      <View style={[styles.searchBox, { backgroundColor: colors.card }]}>
        <Ionicons name="search" size={18} color={colors.subText} />
        <TextInput
          style={[styles.input, { color: colors.text }]}
          placeholder="Search mechanic or service"
          placeholderTextColor={colors.subText}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* FILTERS */}
      <View style={styles.filterRow}>
        {STATUS_FILTERS.map((status) => (
          <TouchableOpacity
            key={status}
            style={[
              styles.filterBtn,
              statusFilter === status && styles.filterBtnActive,
            ]}
            onPress={() => setStatusFilter(status)}
          >
            <Text
              style={[
                styles.filterText,
                statusFilter === status &&
                  styles.filterTextActive,
              ]}
            >
              {status}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#2563EB"
          style={{ marginTop: 40 }}
        />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 24 }}
          ListEmptyComponent={
            <Text style={[styles.empty, { color: colors.subText }]}>
              No history found
            </Text>
          }
        />
      )}
    </View>
  );
}

/* ---------------- STYLES ---------------- */
const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16 },

  searchBox: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    height: 50,
    borderRadius: 14,
    paddingHorizontal: 14,
  },

  input: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    fontWeight: "500",
  },

  filterRow: {
    flexDirection: "row",
    marginVertical: 14,
  },

  filterBtn: {
    flex: 1,
    paddingVertical: 8,
    marginHorizontal: 4,
    borderRadius: 999,
    backgroundColor: "#E5E7EB",
  },

  filterBtnActive: {
    backgroundColor: "#2563EB",
  },

  filterText: {
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
    color: "#374151",
  },

  filterTextActive: {
    color: "#FFF",
  },

  card: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    borderRadius: 16,
    marginBottom: 10,
  },

  left: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
  },

  info: {
    marginLeft: 12,
    flex: 1,
  },

  mechanic: {
    fontSize: 15,
    fontWeight: "700",
  },

  service: {
    fontSize: 13,
    marginTop: 2,
  },

  date: {
    fontSize: 12,
    marginTop: 4,
  },

  right: {
    alignItems: "flex-end",
  },

  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },

  statusText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#FFF",
  },

  empty: {
    textAlign: "center",
    marginTop: 48,
  },
});
