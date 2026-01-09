import React, { useState, useEffect  } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  Linking,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import TopNavigation from "../../../navigation/TopNavigation";
import { useTheme } from "../../../context/ThemeContext";
import { getOrCreateConversation } from "../../api/chat.api";
import { useAuth } from "../../../context/AuthContext";
import {getMechanicRatingSummary} from "../../api/mechanicRating.api"

import { addFavorite,removeFavorite, checkFavorite } from "../../api/favorites.api";
import { BASE_URL } from "../../api/config";



/* ---------- SHADOW ---------- */
const shadow = Platform.select({
  ios: {
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  android: { elevation: 4 },
  web: { boxShadow: "0px 4px 10px rgba(0,0,0,0.08)" },
});

export default function MechanicDetailsScreen({ route, navigation }) {
  const { mechanic } = route.params;
  const { colors } = useTheme();

  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteLoaded, setFavoriteLoaded] = useState(false);



  const [ratingData, setRatingData] = useState({
    average: 0,
    total: 0,
  });

  const { user } = useAuth();



  const openChat = async () => {
    try {
      const conversation = await getOrCreateConversation({
        userId: user.id,
        mechanicId: mechanic.id,
      });

      navigation.navigate("Chat", {
        conversationId: conversation.id,
        mechanic,
      });
    } catch (error) {
      alert(error.message);
    }
  };


useEffect(() => {
  let mounted = true;

  const loadFavoriteStatus = async () => {
    try {
      const res = await checkFavorite(mechanic.id);
      if (mounted) {
        setIsFavorite(res.isFavorite);
      }
    } catch (e) {
      console.error("Favorite check failed:", e.message);
    } finally {
      if (mounted) setFavoriteLoaded(true);
    }
  };

  loadFavoriteStatus();

  return () => {
    mounted = false;
  };
}, [mechanic.id]);







  const renderStars = (avg) => {
    const rounded = Math.round(avg);

    return (
      <View style={{ flexDirection: "row", alignItems: "center", gap: 2 }}>
        {[1, 2, 3, 4, 5].map((i) => (
          <Ionicons
            key={i}
            name={i <= rounded ? "star" : "star-outline"}
            size={16}
            color="#F59E0B"
          />
        ))}
      </View>
    );
  };

  useEffect(() => {
  const loadRating = async () => {
    try {
      const data = await getMechanicRatingSummary(mechanic.id);
      setRatingData(data);
    } catch (e) {
      console.error("Failed to load rating", e.message);
    }
  };

  loadRating();
}, [mechanic.id]);





  const status = mechanic.status?.toLowerCase() ?? "available";
  const statusColor = status === "available" ? "#22C55E" : "#EF4444";

  const toggleFavorite = async () => {
    // ⛔ HARD STOP: do nothing until state is known
    if (!favoriteLoaded) return;

    try {
      if (isFavorite) {
        // REMOVE ONLY
        setIsFavorite(false);
        await removeFavorite(mechanic.id);
      } else {
        // ADD ONLY ONCE
        setIsFavorite(true);
        await addFavorite(mechanic.id);
      }
    } catch (e) {
      console.error(e.message);
      setIsFavorite((prev) => !prev); // rollback UI
    }
  };





  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <TopNavigation title="Mechanic Profile" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* PROFILE */}
        <View style={[styles.profileCard, { backgroundColor: colors.card }]}>
          <Image
            source={
              mechanic.image
                ? { uri: `${BASE_URL}/uploads/${mechanic.image}` }
                : require("../../../assets/gi.png")
            }
            style={styles.avatar}
          />

          <Text style={[styles.name, { color: colors.text }]}>
            {mechanic.firstName} {mechanic.lastName}
          </Text>

          <Text style={[styles.specialization, { color: colors.subText }]}>
            {mechanic.specialization?.name ?? "General Mechanic"}
          </Text>

          <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>
              {mechanic.status ?? "Available"}
            </Text>
          </View>
        </View>

        {/* STATS */}
        <View style={styles.statsRow}>
        <StatBox
          label="Rating"
          value={
            ratingData.total > 0
              ? `${ratingData.average.toFixed(1)} ★`
              : "No ratings"
          }
          colors={colors}
        />

          <StatBox
            label="Experience"
            value={mechanic.experience ?? "2 yrs"}
            colors={colors}
          />
          <StatBox
            label="Complete Jobs"
            value={`${mechanic.rating ?? "5"} `}
            colors={colors}
          />
        </View>

        {/* ABOUT */}
        <InfoCard title="About">
          <Text>
            {mechanic.about ??
              `${mechanic.firstName} is a professional mechanic specializing in ${mechanic.specialization?.name}.`}
          </Text>
        </InfoCard>

        {/* CONTACT INFO */}
        <InfoCard title="Contact Information">
          <InfoRow
            icon="location-outline"
            text={mechanic.address ?? "Address not provided"}
          />

        {mechanic.contactNumber && (
          <TouchableOpacity
            onPress={() => Linking.openURL(`tel:${mechanic.contactNumber}`)}
          >
            <InfoRow
              icon="call-outline"
              text={mechanic.contactNumber}
              highlight
            />
          </TouchableOpacity>
        )}


          {mechanic.email && (
            <TouchableOpacity
              onPress={() => Linking.openURL(`mailto:${mechanic.email}`)}
            >
              <InfoRow icon="mail-outline" text={mechanic.email} highlight />
            </TouchableOpacity>
          )}
        </InfoCard>

        {/* ACTIONS */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() =>
              navigation.navigate("GetAppointment", { mechanic })
            }
            activeOpacity={0.85}
          >
            <Ionicons name="calendar-outline" size={20} color="#fff" />
            <Text style={styles.primaryButtonText}>Book Appointment</Text>
          </TouchableOpacity>

<TouchableOpacity
  style={styles.favoriteButton}
  onPress={toggleFavorite}
  disabled={!favoriteLoaded}
>
  <Ionicons
    name={isFavorite ? "heart" : "heart-outline"}
    size={22}
    color={isFavorite ? "#EF4444" : "#111"}
  />
</TouchableOpacity>



      <TouchableOpacity
        style={styles.chatButton}
        onPress={openChat}
      >
        <Ionicons name="chatbubble-outline" size={22} color="#fff" />
      </TouchableOpacity>

        </View>
      </ScrollView>
    </View>
  );
}

/* ---------- REUSABLE COMPONENTS ---------- */

const StatBox = ({ label, value, colors }) => (
  <View style={[styles.statCard, { backgroundColor: colors.card }]}>
    <Text style={[styles.statValue, { color: colors.text }]}>{value}</Text>
    <Text style={[styles.statLabel, { color: colors.subText }]}>{label}</Text>
  </View>
);

const InfoCard = ({ title, children }) => (
  <View style={styles.infoCard}>
    <Text style={styles.infoTitle}>{title}</Text>
    {children}
  </View>
);

const InfoRow = ({ icon, text, highlight }) => (
  <View style={styles.infoRow}>
    <Ionicons
      name={icon}
      size={18}
      color={highlight ? "#4A36FF" : "#666"}
      style={{ marginRight: 8 }}
    />
    <Text style={[styles.infoText, highlight && styles.highlightText]}>
      {text}
    </Text>
  </View>
);

/* ---------- STYLES ---------- */
const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16 },
  profileCard: {
    marginTop: 20,
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
    ...shadow,
  },

  avatar: {
    width: 140,
    height: 140,
    borderRadius: 70,
    marginBottom: 12,
  },
  name: { fontSize: 22, fontWeight: "700" },
  specialization: { fontSize: 14, marginTop: 4 },
  statusBadge: {
    marginTop: 10,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#fff",
    marginRight: 6,
  },
  statusText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
  },
  statCard: {
    width: "31%",
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
    ...shadow,
  },
  statValue: { fontSize: 18, fontWeight: "700" },
  statLabel: { fontSize: 12, marginTop: 4 },
  infoCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 18,
    marginTop: 16,
    ...shadow,
  },
  infoTitle: { fontSize: 15, fontWeight: "700", marginBottom: 10 },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  infoText: { fontSize: 14, color: "#555" },
  highlightText: { color: "#4A36FF", fontWeight: "600" },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 30,
    marginTop: 160,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: "#4A36FF",
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
    marginRight: 10,
  },
  primaryButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },
  favoriteButton: {
    width: 56,
    height: 56,
    backgroundColor: "#fff",
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
    ...shadow,
  },
  chatButton: {
    width: 56,
    height: 56,
    backgroundColor: "#000",
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
});
