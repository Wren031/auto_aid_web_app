import React, {
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Image,
  ActivityIndicator,
} from "react-native";
import {
  Ionicons,
  MaterialCommunityIcons,
} from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";

import { MECHANIC_STATUS } from "../../constant/mechanicStatus";
import { useAuth } from "../../../context/AuthContext";

import {
  getMechanicTransactions,
  updateMechanicStatus,
} from "../api/transaction_mechanic.api";
import { getEvents } from "../api/eventsApi";

/* ================= DATE FORMAT (FROM HISTORY) ================= */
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

/* ================= STATUS MAP (FROM HISTORY) ================= */
const STATUS_MAP = {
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

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const mechanicId = user?.id;

  /* ================= EVENTS ================= */
  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);

  /* ================= TODAY REQUESTS ================= */
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  /* ================= ANALYTICS ================= */
  const [stats, setStats] = useState({
    today: 0,
    completed: 0,
    pending: 0,
    cancelled: 0,
  });

  /* ================= EVENT CAROUSEL ================= */
  const flatListRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  /* ================= ONLINE STATUS ================= */
  const [isOnline, setIsOnline] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    if (user?.status) {
      setIsOnline(user.status === MECHANIC_STATUS.AVAILABLE);
    }
  }, [user]);

  const toggleStatus = async () => {
    const nextStatus = isOnline
      ? MECHANIC_STATUS.UNAVAILABLE
      : MECHANIC_STATUS.AVAILABLE;

    setUpdatingStatus(true);
    try {
      await updateMechanicStatus(mechanicId, nextStatus);
      setIsOnline((prev) => !prev);
    } catch (err) {
      console.error("STATUS UPDATE FAILED:", err);
    } finally {
      setUpdatingStatus(false);
    }
  };

  /* ================= LOAD EVENTS ================= */
  const loadEvents = async () => {
    try {
      const data = await getEvents();
      setEvents(data.slice(0, 4));
    } catch (err) {
      console.error(err);
    } finally {
      setEventsLoading(false);
    }
  };

  /* ================= LOAD HOME DATA ================= */
  const loadHomeData = useCallback(async () => {
    if (!mechanicId) return;

    try {
      setLoading(true);
      const data = await getMechanicTransactions(mechanicId);
      const todayStr = new Date().toDateString();

      let today = 0;
      let completed = 0;
      let pending = 0;
      let cancelled = 0;

      const formatted = Array.isArray(data)
        ? data
            .map((item) => {
              const dateObj = item.scheduleDate
                ? new Date(item.scheduleDate)
                : null;

              const isToday =
                dateObj &&
                dateObj.toDateString() === todayStr;

              if (isToday && item.status !== "CANCELLED") today++;
              if (item.status === "COMPLETED") completed++;
              if (
                item.status === "PENDING" ||
                item.status === "ACCEPTED"
              )
                pending++;
              if (item.status === "CANCELLED") cancelled++;

              return {
                id: item.id,
                client: item.user?.name ?? "Client",
                service:
                  item.specialization?.name ?? "Service",
                scheduleDate: item.scheduleDate,
                status:
                  item.status === "ACCEPTED"
                    ? "Accepted"
                    : item.status === "COMPLETED"
                    ? "Completed"
                    : item.status === "CANCELLED"
                    ? "Cancelled"
                    : "Pending",
                isToday,
              };
            })
            .filter(
              (r) =>
                r.isToday &&
                (r.status === "Pending" ||
                  r.status === "Accepted")
            )
            .slice(0, 5)
        : [];

      setRequests(formatted);
      setStats({ today, completed, pending, cancelled });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [mechanicId]);

  useEffect(() => {
    loadEvents();
    loadHomeData();
  }, [loadHomeData]);

  useFocusEffect(
    useCallback(() => {
      loadHomeData();
    }, [loadHomeData])
  );

  /* ================= AUTO SCROLL EVENTS ================= */
  useEffect(() => {
    if (!events.length) return;

    const interval = setInterval(() => {
      const next =
        currentIndex === events.length - 1
          ? 0
          : currentIndex + 1;

      flatListRef.current?.scrollToIndex({
        index: next,
        animated: true,
      });
      setCurrentIndex(next);
    }, 5000);

    return () => clearInterval(interval);
  }, [currentIndex, events]);

  const onViewRef = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  });

  const viewConfigRef = useRef({
    viewAreaCoveragePercentThreshold: 50,
  });

  /* ================= RENDER EVENT ================= */
  const renderEvent = ({ item }) => (
    <TouchableOpacity
      style={styles.eventCard}
      activeOpacity={0.9}
      onPress={() =>
        navigation.navigate("EventDetails", { event: item })
      }
    >
      <View style={styles.eventLeft}>
        <Text style={styles.eventTitle} numberOfLines={3}>
          {item.title || item.name}
        </Text>

        <Text style={styles.eventDate}>
          {new Date(item.date).toLocaleDateString()}
        </Text>

        <View style={styles.eventBtn}>
          <Text style={styles.eventBtnText}>View Event</Text>
        </View>
      </View>

      <Image
        source={{
          uri: item.image || "https://via.placeholder.com/150",
        }}
        style={styles.eventImage}
        resizeMode="contain"
      />
    </TouchableOpacity>
  );

  /* ================= RENDER TODAY REQUEST ================= */
  const renderRequest = ({ item }) => {
    const status = STATUS_MAP[item.status];

    return (
      <View style={styles.card}>
        <View style={styles.topRow}>
          <View style={styles.row}>
            <Ionicons
              name="person-outline"
              size={16}
              color="#6B7280"
            />
            <Text style={styles.client}>{item.client}</Text>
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

        <View style={styles.serviceRow}>
          <MaterialCommunityIcons
            name="tools"
            size={18}
            color="#2563EB"
          />
          <Text style={styles.service}>{item.service}</Text>
        </View>

        <View style={styles.bottomRow}>
          <View
            style={[
              styles.statusPill,
              { backgroundColor: status.bg },
            ]}
          >
            <MaterialCommunityIcons
              name={status.icon}
              size={14}
              color={status.text}
            />
            <Text
              style={[
                styles.statusText,
                { color: status.text },
              ]}
            >
              {item.status}
            </Text>
          </View>

          <TouchableOpacity
            onPress={() =>
              navigation.navigate("RequestDetails", {
                request: item,
              })
            }
          >
            <Ionicons
              name="chevron-forward"
              size={20}
              color="#2563EB"
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  /* ================= UI ================= */
  return (
    <ScrollView style={styles.container}>
      {/* HEADER (RESTORED) */}
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.greeting}>Good day,</Text>
          <Text style={styles.subText}>
            {user?.name || "Mechanic"}
          </Text>
        </View>

        {user?.image ? (
          <Image
            source={{ uri: user.image }}
            style={styles.avatar}
          />
        ) : (
          <View style={styles.avatarFallback}>
            <Ionicons
              name="person"
              size={26}
              color="#2563EB"
            />
          </View>
        )}
      </View>

      {/* EVENTS */}
      <Text style={styles.sectionTitle}>Upcoming Events</Text>

      {eventsLoading ? (
        <ActivityIndicator />
      ) : (
        <>
          <FlatList
            ref={flatListRef}
            data={events}
            horizontal
            pagingEnabled
            renderItem={renderEvent}
            keyExtractor={(item) => item.id?.toString()}
            showsHorizontalScrollIndicator={false}
            ItemSeparatorComponent={() => (
              <View style={{ width: 12 }} />
            )}
            onViewableItemsChanged={onViewRef.current}
            viewabilityConfig={viewConfigRef.current}
          />

          <View style={styles.dotsContainer}>
            {events.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.dot,
                  currentIndex === index &&
                    styles.activeDot,
                ]}
              />
            ))}
          </View>
        </>
      )}

      {/* ANALYTICS */}
      <Text style={styles.sectionTitle}>Analytics</Text>

      <View style={styles.statsGrid}>
        <StatCard label="Today" value={stats.today} />
        <StatCard
          label="Completed"
          value={stats.completed}
          color="#16A34A"
        />
        <StatCard
          label="Pending"
          value={stats.pending}
          color="#D97706"
        />
        <StatCard
          label="Cancelled"
          value={stats.cancelled}
          color="#DC2626"
        />
      </View>

      {/* TODAY REQUESTS */}
      <Text style={styles.sectionTitle}>
        Today’s Client Requests
      </Text>

      {loading ? (
        <ActivityIndicator />
      ) : (
        <FlatList
          data={requests}
          renderItem={renderRequest}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          ListEmptyComponent={
            <Text style={styles.empty}>
              No requests for today
            </Text>
          }
        />
      )}
    </ScrollView>
  );
}

/* ================= COMPONENTS ================= */
const StatCard = ({ label, value, color }) => (
  <View style={styles.statCard}>
    <Text style={[styles.statNumber, color && { color }]}>
      {value}
    </Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

/* ================= STYLES ================= */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },

  /* HEADER */
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },

  greeting: {
    fontSize: 22,
    fontWeight: "700",
    color: "#0F172A",
  },

  subText: {
    fontSize: 15,
    color: "#64748B",
    marginTop: 0,
    fontWeight: "400"
  },

  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },

  avatarFallback: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#E0E7FF",
    alignItems: "center",
    justifyContent: "center",
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginVertical: 12,
  },

  dotsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginVertical: 10,
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#D1D5DB",
    marginHorizontal: 4,
  },

  activeDot: {
    backgroundColor: "#2563EB",
    width: 18,
  },

  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  statCard: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingVertical: 20,
    marginBottom: 12,
    alignItems: "center",
    elevation: 3,
  },

  statNumber: {
    fontSize: 22,
    fontWeight: "800",
    color: "#2563EB",
  },

  statLabel: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 6,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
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

  empty: {
    textAlign: "center",
    marginTop: 20,
    color: "#9CA3AF",
  },

  /* EVENT CARD */
  eventCard: {
    flexDirection: "row",
    backgroundColor: "#D6D6D6",
    borderRadius: 26,
    padding: 20,
    width: 320,
    height: 170,
    alignItems: "center",
  },

  eventLeft: {
    flex: 1,
    justifyContent: "space-between",
  },

  eventTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },

  eventDate: {
    fontSize: 13,
    color: "#374151",
  },

  eventBtn: {
    marginTop: 20,
    backgroundColor: "#4F46E5",
    paddingVertical: 10,
    paddingHorizontal: 22,
    borderRadius: 12,
    alignSelf: "flex-start",
  },

  eventBtnText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
  },

  eventImage: {
    width: 120,
    height: 140,
    marginLeft: 10,
  },
});
