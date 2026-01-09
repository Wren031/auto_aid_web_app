import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  TextInput,
  Animated,
  Pressable,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Swipeable } from "react-native-gesture-handler";

import TopNavigation from "../../../navigation/TopNavigation";
import { useTheme } from "../../../context/ThemeContext";
import { getMyFavorites, removeFavorite } from "../../api/favorites.api";
// import { getMechanicRatingSummary } from "../../api/ratings.api";
import { getMechanicRatingSummary } from "../../api/mechanicRating.api";

/* ================= BASE URL ================= */
import { useFocusEffect } from "@react-navigation/native";

const BASE_URL =
  Platform.OS === "web"
    ? "http://localhost:3000"
    : "http://10.0.2.2:3000";

export default function FavoriteScreen({ navigation }) {
  const { colors } = useTheme();

  const [search, setSearch] = useState("");
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showDialog, setShowDialog] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [snackbar, setSnackbar] = useState(null);

  const [fadeAnim] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(0.9));

  /* ================= LOAD FAVORITES + RATINGS ================= */

  useEffect(() => {
    loadFavorites();
  }, []);


  const loadFavorites = React.useCallback(async () => {
  try {
    setLoading(true);

    const data = await getMyFavorites();

    const formatted = await Promise.all(
      data.map(async (f) => {
        const m = f.mechanic;

        let rating = "0.0";
        let ratingCount = 0;

        try {
          const summary = await getMechanicRatingSummary(m.id);

          rating = Number(
            summary.average ??
              summary.avg ??
              summary.rating ??
              0
          ).toFixed(1);

          ratingCount =
            summary.count ??
              summary.total ??
              summary.totalRatings ??
              0;
        } catch (e) {}

        return {
          id: String(m.id),
          image: m.image
            ? { uri: `${BASE_URL}/uploads/${m.image}` }
            : require("../../../assets/gi.png"),
          name: `${m.firstName} ${m.lastName}`,
          specialization: m.specialization?.name ?? "General Mechanic",
          workingTime: m.workingTime ?? "Not specified",
          address: m.address,
          rating,
          ratingCount,
        };
      })
    );

    setFavorites(formatted);
  } catch (err) {
    console.error("Load favorites error:", err.message);
  } finally {
    setLoading(false);
  }
}, []);


useFocusEffect(
  React.useCallback(() => {
    loadFavorites();
  }, [loadFavorites])
);



  // const loadFavorites = async () => {
  //   try {
  //     setLoading(true);

  //     const data = await getMyFavorites();

  //     const formatted = await Promise.all(
  //       data.map(async (f) => {
  //         const m = f.mechanic;

  //         let rating = "0.0";
  //         let ratingCount = 0;

  //         try {
  //           const summary = await getMechanicRatingSummary(m.id);

  //           rating = Number(
  //             summary.average ??
  //               summary.avg ??
  //               summary.rating ??
  //               0
  //           ).toFixed(1);

  //           ratingCount =
  //             summary.count ??
  //             summary.total ??
  //             summary.totalRatings ??
  //             0;
  //         } catch (e) {
  //           // rating API failed → keep defaults
  //         }

  //         return {
  //           id: String(m.id),
  //           image: m.image
  //             ? { uri: `${BASE_URL}/uploads/${m.image}` }
  //             : require("../../../assets/gi.png"),
  //           name: `${m.firstName} ${m.lastName}`,
  //           specialization: m.specialization?.name ?? "General Mechanic",
  //           workingTime: m.workingTime ?? "Not specified",
  //           address: m.address,
  //           rating,
  //           ratingCount,
  //         };
  //       })
  //     );

  //     setFavorites(formatted);
  //   } catch (err) {
  //     console.error("Load favorites error:", err.message);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  /* ================= DELETE ================= */

  const openDeleteDialog = (id) => {
    setSelectedId(id);
    setShowDialog(true);

    fadeAnim.setValue(0);
    scaleAnim.setValue(0.9);

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const closeDialog = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setShowDialog(false);
      setSelectedId(null);
    });
  };

  const confirmDelete = async () => {
    try {
      await removeFavorite(selectedId);
      const removed = favorites.find((f) => f.id === selectedId);
      setFavorites((prev) => prev.filter((f) => f.id !== selectedId));
      setSnackbar(removed);
    } catch (err) {
      console.error("Delete error:", err.message);
    } finally {
      closeDialog();
      setTimeout(() => setSnackbar(null), 4000);
    }
  };

  const undoDelete = () => {
    if (!snackbar) return;
    setFavorites((prev) => [snackbar, ...prev]);
    setSnackbar(null);
  };

  /* ================= SEARCH ================= */

  const filteredFavorites = favorites.filter((m) => {
    const q = search.toLowerCase();
    return (
      m.name.toLowerCase().includes(q) ||
      m.specialization.toLowerCase().includes(q)
    );
  });

  const renderRightActions = (id) => (
    <TouchableOpacity
      style={styles.deleteAction}
      onPress={() => openDeleteDialog(id)}
    >
      <Ionicons name="trash-outline" size={22} color="#fff" />
      <Text style={styles.deleteLabel}>Delete</Text>
    </TouchableOpacity>
  );

  /* ================= LOADING ================= */

  if (loading) {
    return (
      <View
        style={[
          styles.container,
          {
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: colors.background,
          },
        ]}
      >
        <Text style={{ color: colors.subText }}>
          Loading favorites...
        </Text>
      </View>
    );
  }

  /* ================= UI ================= */

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <TopNavigation title="Favorites" />

      {/* SEARCH */}
      <View style={[styles.searchBox, { backgroundColor: colors.card }]}>
        <Ionicons name="search" size={20} color={colors.subText} />
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder="Search favorite mechanic"
          placeholderTextColor={colors.subText}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* LIST */}
      <FlatList
        data={filteredFavorites}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
        renderItem={({ item }) => (
          <Swipeable
            renderRightActions={() => renderRightActions(item.id)}
          >
            <TouchableOpacity
              style={[styles.card, { backgroundColor: colors.card }]}
              activeOpacity={0.9}
              onPress={() =>
                navigation.navigate("MechanicDetails", {
                  mechanic: {
                    id: item.id,
                    firstName: item.name.split(" ")[0],
                    lastName: item.name.split(" ").slice(1).join(" "),
                    image: item.image?.uri
                      ? item.image.uri.split("/uploads/")[1]
                      : null,
                    specialization: { name: item.specialization },
                    address: item.address,
                    status: "available",
                    experience: item.experience ?? "2 yrs",
                    rating: item.rating,
                  }
                })
              }

            >
              <Image source={item.image} style={styles.avatar} />

              <View style={styles.info}>
                <Text style={[styles.name, { color: colors.text }]}>
                  {item.name}
                </Text>
                <Text
                  style={[
                    styles.specialty,
                    { color: colors.subText },
                  ]}
                >
                  {item.specialization}
                </Text>
                <View style={styles.metaRow}>
                  <Ionicons
                    name="time-outline"
                    size={14}
                    color={colors.subText}
                  />
                  <Text style={[styles.meta, { color: colors.subText }]}>
                    {item.workingTime}
                  </Text>
                </View>
              </View>

              {/* ⭐ RATING */}
              <View style={styles.rating}>
                <Ionicons name="star" size={14} color="#FACC15" />
                <Text style={styles.ratingText}>
                  {item.rating}
                </Text>
                <Text style={styles.ratingCount}>
                  ({item.ratingCount})
                </Text>
              </View>
            </TouchableOpacity>
          </Swipeable>
        )}
      />

      {/* SNACKBAR */}
      {snackbar && (
        <View style={[styles.snackbar, { backgroundColor: colors.card }]}>
          <Text style={[styles.snackbarText, { color: colors.text }]}>
            Removed {snackbar.name}
          </Text>
          <TouchableOpacity onPress={undoDelete}>
            <Text style={styles.undo}>UNDO</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* DELETE DIALOG */}
      {showDialog && (
        <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={closeDialog}
          />
          <Animated.View
            style={[
              styles.dialog,
              {
                backgroundColor: colors.card,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            <Ionicons name="warning-outline" size={42} color="#EF4444" />
            <Text style={[styles.dialogTitle, { color: colors.text }]}>
              Remove Favorite
            </Text>
            <Text style={[styles.dialogText, { color: colors.subText }]}>
              Are you sure you want to remove this mechanic?
            </Text>

            <View style={styles.dialogActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={closeDialog}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={confirmDelete}
              >
                <Text style={styles.deleteBtnText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </Animated.View>
      )}
    </View>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 56,
    marginTop: 16,
    marginBottom: 12,
  },
  searchInput: { flex: 1, marginLeft: 8 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 18,
    padding: 14,
    marginTop: 12,
  },
  avatar: { width: 72, height: 72, borderRadius: 16, marginRight: 12 },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: "700" },
  specialty: { fontSize: 13, marginTop: 2 },
  metaRow: { flexDirection: "row", alignItems: "center", marginTop: 6 },
  meta: { fontSize: 12, marginLeft: 4 },
  rating: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#111827",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  ratingText: {
    color: "#fff",
    fontSize: 12,
    marginLeft: 4,
    fontWeight: "700",
  },
  ratingCount: {
    color: "#9CA3AF",
    fontSize: 11,
    marginLeft: 4,
  },
  deleteAction: {
    backgroundColor: "#EF4444",
    justifyContent: "center",
    alignItems: "center",
    width: 90,
    borderRadius: 16,
    marginTop: 12,
  },
  deleteLabel: { color: "#fff", fontSize: 12, marginTop: 4 },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  dialog: {
    width: "85%",
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
  },
  dialogTitle: { fontSize: 18, fontWeight: "800", marginTop: 8 },
  dialogText: { fontSize: 14, textAlign: "center", marginVertical: 14 },
  dialogActions: { flexDirection: "row", width: "100%", marginTop: 10 },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "#e5e7eb",
    alignItems: "center",
    marginRight: 10,
  },
  cancelText: { fontWeight: "700" },
  deleteBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "#EF4444",
    alignItems: "center",
  },
  deleteBtnText: { color: "#fff", fontWeight: "700" },
  snackbar: {
    position: "absolute",
    bottom: 24,
    left: 20,
    right: 20,
    borderRadius: 16,
    padding: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  snackbarText: { fontSize: 13, flex: 1 },
  undo: { color: "#60A5FA", fontWeight: "800" },
});
