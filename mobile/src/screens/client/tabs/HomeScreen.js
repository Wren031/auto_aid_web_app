import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ScrollView,
  TextInput,
  Alert,
  Animated,
    Modal,        // ✅ ADD
  Pressable,    // ✅ ADD
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { useTheme } from "../../../context/ThemeContext";
import { useAuth } from "../../../context/AuthContext";
import { getMechanics } from "../../../api/mechanic.api";
import { getSpecializations } from "../../../api/specialization.api";
import { getMechanicRatingSummary } from "../../api/mechanicRating.api";

const BASE_URL = "http://localhost:3000";

export default function HomeScreen({ navigation }) {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [ratingsMap, setRatingsMap] = useState({});

  const renderStars = (avg) => {
    const rounded = Math.round(avg);

    return (
      <View style={{ flexDirection: "row", alignItems: "center", gap: 2 }}>
        {[1, 2, 3, 4, 5].map((i) => (
          <Ionicons
            key={i}
            name={i <= rounded ? "star" : "star-outline"}
            size={14}
            color="#F59E0B"
          />
        ))}
      </View>
    );
  };


  const [mechanics, setMechanics] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedSpecId, setSelectedSpecId] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [busyModalVisible, setBusyModalVisible] = useState(false);


  useEffect(() => {
  if (mechanics.length === 0) return;

  const loadRatings = async () => {
    const map = {};

    await Promise.all(
      mechanics.map(async (m) => {
        try {
          const data = await getMechanicRatingSummary(m.id);
          map[m.id] = data;
        } catch {
          map[m.id] = { average: 0, total: 0 };
        }
      })
    );

    setRatingsMap(map);
  };

  loadRatings();
}, [mechanics]);



  /* ---------- LOAD DATA ---------- */
  useEffect(() => {
    const loadData = async () => {
      try {
        const [mechanicData, specializationData] = await Promise.all([
          getMechanics(),
          getSpecializations(),
        ]);
        setMechanics(mechanicData);
        setSpecializations(specializationData);
      } catch {
        Alert.alert("Error", "Failed to load data");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  /* ---------- SERVICES (ADD ALL) ---------- */
  const services = useMemo(() => {
    const mapped = specializations.map((s) => ({
      id: s.id,
      title: s.name,
    }));
    return [{ id: "ALL", title: "All" }, ...mapped];
  }, [specializations]);

  /* ---------- ANIMATION MAP ---------- */
  const scaleMap = useRef({}).current;
  services.forEach((s) => {
    if (!scaleMap[s.id]) {
      scaleMap[s.id] = new Animated.Value(1);
    }
  });

  /* ---------- FAVORITE ---------- */
  const toggleFavorite = (id) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    );
  };


const handleMechanicPress = (mechanic) => {
  if (mechanic.status === "BUSY") {
    setBusyModalVisible(true);
    return;
  }

  navigation.navigate("MechanicDetails", {
    mechanic,
  });
};



  /* ---------- SERVICE CLICK ---------- */
  const handleServicePress = (service) => {
    setSelectedSpecId(service.id);

    Animated.sequence([
      Animated.spring(scaleMap[service.id], {
        toValue: 0.95,
        useNativeDriver: true,
      }),
      Animated.spring(scaleMap[service.id], {
        toValue: 1,
        friction: 3,
        useNativeDriver: true,
      }),
    ]).start();

    if (service.id === "ALL") return;

    const matched = mechanics.filter(
      (m) => m.specialization?.id === service.id
    );

    if (matched.length === 0) {
      Alert.alert(
        "No Mechanics Available",
        `No mechanics available for ${service.title}`
      );
      return;
    }

    if (matched.length === 1) {
      navigation.navigate("MechanicDetails", {
        mechanic: matched[0],
      });
    }
  };

  /* ---------- CLEAR FILTER ---------- */
  const clearFilters = () => {
    setSearch("");
    setSelectedSpecId("ALL");
  };

  /* ---------- FILTER ---------- */
  const filteredMechanics = mechanics.filter((m) => {
    const matchesSearch =
      `${m.firstName} ${m.lastName} ${m.specialization?.name}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesSpec =
      selectedSpecId === "ALL"
        ? true
        : m.specialization?.id === selectedSpecId;

    return matchesSearch && matchesSpec;
  });

  /* ---------- LOADING ---------- */
  if (loading) {
    return (
      <View style={styles.loading}>
        <Ionicons name="construct-outline" size={30} />
        <Text style={{ marginTop: 8 }}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>

      <ScrollView showsVerticalScrollIndicator={false}>

      <Modal
      visible={busyModalVisible}
      transparent
      animationType="fade"
    >
      <Pressable
        style={styles.modalOverlay}
        onPress={() => setBusyModalVisible(false)}
      >
        <Pressable style={styles.modalCard} onPress={() => {}}>
          <Ionicons
            name="alert-circle-outline"
            size={42}
            color="#EF4444"
            style={{ marginBottom: 12 }}
          />

          <Text style={styles.modalTitle}>
            Mechanic is Busy
          </Text>

          <Text style={styles.modalText}>
            This mechanic is currently working on another job.
            Please choose another mechanic or try again later.
          </Text>

          <TouchableOpacity
            style={styles.modalButton}
            onPress={() => setBusyModalVisible(false)}
          >
            <Text style={styles.modalButtonText}>OK</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>


      
        {/* HEADER */}
        <View style={[styles.header, { backgroundColor: colors.card }]}>
          <View style={styles.headerLeft}>
            <Image
              source={
                user?.image
                  ? { uri: user.image }
                  : require("../../../assets/gi.png")
              }
              style={styles.avatar}
            />
            <View>
              <Text style={[styles.greeting, { color: colors.subText }]}>
                Good morning,
              </Text>
              <Text style={[styles.username, { color: colors.text }]}>
                {user?.name ?? "User"}
              </Text>
            </View>
          </View>

        </View>

        {/* SEARCH + CLEAR */}
        <View style={styles.searchRow}>
          <View style={[styles.searchBox, { backgroundColor: colors.card }]}>
            <Ionicons name="search" size={20} color={colors.subText} />
            <TextInput
              style={[styles.searchInput, { color: colors.text }]}
              placeholder="Search service or mechanic"
              placeholderTextColor={colors.subText}
              value={search}
              onChangeText={(t) => {
                setSearch(t);
                setSelectedSpecId("ALL");
              }}
            />
          </View>

          <TouchableOpacity onPress={clearFilters} style={styles.clearBtn}>
            <Text style={styles.clearText}>Clear</Text>
          </TouchableOpacity>
        </View>

        {/* 🔴 HERO CARD – EXACTLY PRESERVED */}
        <View style={styles.heroCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroTitle}>
              Need a mechanic right now?
            </Text>
            <Text style={styles.heroSub}>
              Trusted experts near you
            </Text>
            <TouchableOpacity
              style={styles.heroButton}
              onPress={() => navigation.navigate("ViewLearnMore")}
            >
              <Text style={styles.heroButtonText}>Get Started</Text>
            </TouchableOpacity>
          </View>
          <Image
            source={require("../../../assets/cartoon.png")}
            style={styles.heroImage}
          />
        </View>

        {/* SERVICES */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Services
        </Text>



        <FlatList
          data={services}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => {
            const isActive = selectedSpecId === item.id;

            return (
              <Animated.View
                style={{ transform: [{ scale: scaleMap[item.id] }] }}
              >
                <TouchableOpacity
                  onPress={() => handleServicePress(item)}
                  style={[
                    styles.serviceChip,
                    {
                      backgroundColor: isActive
                        ? "#2563EB"
                        : colors.card,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.serviceText,
                      {
                        color: isActive ? "#fff" : colors.text,
                      },
                    ]}
                  >
                    {item.title}
                  </Text>
                </TouchableOpacity>
              </Animated.View>
            );
          }}
        />

        {/* MECHANICS */}
        <Text
          style={[
            styles.sectionTitle,
            { color: colors.text, marginTop: 20 },
          ]}
        >
          Nearby Mechanics
        </Text>

        <FlatList
          data={filteredMechanics}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          scrollEnabled={false}
          columnWrapperStyle={{ justifyContent: "space-between" }}
          renderItem={({ item }) => {
            const isFavorite = favorites.includes(item.id);
            const isAvailable = item.status === "AVAILABLE";

            return (
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => handleMechanicPress(item)}
                style={[
                  styles.mechanicCard,
                  { backgroundColor: colors.card },
                ]}
              >
                <View
                  style={[
                    styles.statusBadge,
                    {
                      backgroundColor: isAvailable
                        ? "#22C55E"
                        : "#EF4444",
                    },
                  ]}
                >
                  <Text style={styles.statusText}>
                    {isAvailable ? "AVAILABLE" : "BUSY"}
                  </Text>
                </View>

                <Image
                  source={
                    item.image
                      ? { uri: `${BASE_URL}/uploads/${item.image}` }
                      : require("../../../assets/gi.png")
                  }
                  style={styles.mechanicImage}
                />

                <TouchableOpacity
                  style={styles.favoriteIcon}
                  onPress={() => toggleFavorite(item.id)}
                >
                </TouchableOpacity>

                <Text
                  style={[styles.mechanicName, { color: colors.text }]}
                  numberOfLines={1}
                >
                  {item.firstName} {item.lastName}
                </Text>

                <Text style={styles.spec} numberOfLines={1}>
                  {item.specialization?.name}
                </Text>
                {ratingsMap[item.id]?.total > 0 ? (
                <View style={styles.ratingRow}>
                  {renderStars(ratingsMap[item.id].average)}
                  <Text style={styles.ratingText}>
                    {ratingsMap[item.id].average.toFixed(1)} ({ratingsMap[item.id].total})
                  </Text>
                </View>
              ) : (
                <Text style={styles.noRating}>No ratings yet</Text>
              )}

              </TouchableOpacity>
            );
          }}
        />
      </ScrollView>
    </View>
  );
}

/* ================= STYLES ================= */
const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  loading: { flex: 1, justifyContent: "center", alignItems: "center" },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 16,
    borderRadius: 16,
    marginBottom: 20,
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatar: { width: 46, height: 46, borderRadius: 23 },
  greeting: { fontSize: 12 },
  username: { fontSize: 16, fontWeight: "700" },

  searchRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 56,
  },
  searchInput: { flex: 1, marginLeft: 10 },

  clearBtn: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: "#EF4444",
  },
  clearText: { color: "#fff", fontWeight: "700" },

  heroCard: {
    marginTop: 20,
    flexDirection: "row",
    backgroundColor: "#0f172a",
    borderRadius: 20,
    padding: 16,
    marginBottom: 10,
  },
  heroTitle: { fontSize: 18, fontWeight: "700", color: "white" },
  heroSub: { fontSize: 13, color: "#cbd5f5", marginVertical: 6 },
  heroButton: {
    marginTop: 20,
    backgroundColor: "#2563EB",
    paddingVertical: 10,
    borderRadius: 12,
    width: 140,
    alignItems: "center",
  },
  heroButtonText: { color: "white", fontWeight: "700" },
  heroImage: { width: 120, height: 120, resizeMode: "contain" },

  sectionTitle: { fontSize: 18, fontWeight: "700", marginVertical: 14 },

  serviceChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
  },
  serviceText: { fontSize: 13, fontWeight: "600" },

  mechanicCard: {
    width: "48%",
    padding: 12,
    borderRadius: 16,
    marginBottom: 14,
  },
  mechanicImage: {
    width: "100%",
    height: 110,
    borderRadius: 14,
    marginBottom: 8,
  },
  mechanicName: { fontSize: 14, fontWeight: "700" },
  spec: { fontSize: 12, color: "#64748B" },

  favoriteIcon: {
    position: "absolute",
    top: 130,
    right: 10,
  },

  statusBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    zIndex: 10,
  },
  statusText: {
    color: "white",
    fontSize: 10,
    fontWeight: "700",
  },
  modalOverlay: {
  flex: 1,
  backgroundColor: "rgba(0,0,0,0.45)",
  justifyContent: "center",
  alignItems: "center",
  padding: 24,
},

modalCard: {
  width: "100%",
  maxWidth: 360,
  backgroundColor: "#fff",
  borderRadius: 18,
  padding: 24,
  alignItems: "center",
},

modalTitle: {
  fontSize: 18,
  fontWeight: "700",
  marginBottom: 8,
  textAlign: "center",
},

modalText: {
  fontSize: 14,
  color: "#6B7280",
  textAlign: "center",
  marginBottom: 20,
},

modalButton: {
  backgroundColor: "#EF4444",
  paddingVertical: 12,
  paddingHorizontal: 28,
  borderRadius: 12,
},

modalButtonText: {
  color: "#fff",
  fontWeight: "700",
},

ratingRow: {
  flexDirection: "row",
  alignItems: "center",
  gap: 6,
  marginTop: 4,
},

ratingText: {
  fontSize: 12,
  color: "#374151",
  fontWeight: "600",
},

noRating: {
  fontSize: 11,
  color: "#9CA3AF",
  marginTop: 4,
},


});
