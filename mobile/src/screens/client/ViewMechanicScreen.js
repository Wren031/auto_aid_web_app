import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  TextInput,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import TopNavigation from "../../navigation/TopNavigation";
import { useTheme } from "../../context/ThemeContext";

const mechanics = [
  {
    id: "1",
    name: "John Doe",
    specialization: "General Automotive Mechanic",
    address: "Purok 3, Valencia City, Bukidnon",
    rate: "₱250",
    rating: "4.5",
    image: require("../../assets/logo.avif"),
    phone: "+639123456789",
  },
  {
    id: "2",
    name: "John Doe",
    specialization: "General Automotive Mechanic",
    address: "Purok 3, Valencia City, Bukidnon",
    rate: "₱250",
    rating: "4.8",
    image: require("../../assets/logo.avif"),
    phone: "+639123456789",
  },
];

export default function ViewMechanicScreen({ navigation }) {
  const { colors } = useTheme();
  const [search, setSearch] = useState("");
  const [favorites, setFavorites] = useState([]);

  const toggleFavorite = (id) => {
    setFavorites((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id]
    );
  };

  const filteredMechanics = mechanics.filter((m) => {
    const q = search.toLowerCase();
    return (
      m.name.toLowerCase().includes(q) ||
      m.specialization.toLowerCase().includes(q)
    );
  });

  const renderItem = ({ item }) => {
    const isFavorite = favorites.includes(item.id);

    return (
      <TouchableOpacity
        style={[styles.card, { backgroundColor: colors.card }]}
        onPress={() =>
          navigation.navigate("MechanicDetails", { mechanic: item })
        }
        activeOpacity={0.9}
      >
        {/* IMAGE */}
        <View style={styles.imageWrapper}>
          <Image source={item.image} style={styles.image} />

          <TouchableOpacity
            style={styles.favoriteIcon}
            onPress={() => toggleFavorite(item.id)}
          >
            <Ionicons
              name={isFavorite ? "heart" : "heart-outline"}
              size={18}
              color={isFavorite ? "#EF4444" : "#fff"}
            />
          </TouchableOpacity>

          <View style={styles.ratingBadge}>
            <Ionicons name="star" size={12} color="#FACC15" />
            <Text style={styles.ratingText}>{item.rating}</Text>
          </View>
        </View>

        {/* CONTENT */}
        <View style={styles.cardContent}>
          <Text style={[styles.name, { color: colors.text }]}>
            {item.name}
          </Text>

          <Text style={[styles.spec, { color: colors.subText }]}>
            {item.specialization}
          </Text>

          <View style={styles.metaRow}>
            <Ionicons
              name="location-outline"
              size={12}
              color={colors.subText}
            />
            <Text style={[styles.meta, { color: colors.subText }]}>
              {item.address}
            </Text>
          </View>

          <View style={styles.metaRow}>
            <Ionicons
              name="cash-outline"
              size={12}
              color={colors.subText}
            />
            <Text style={[styles.meta, { color: colors.subText }]}>
              {item.rate}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <TopNavigation title="Mechanics" />

      {/* SEARCH */}
      <View style={[styles.searchBox, { backgroundColor: colors.card }]}>
        <Ionicons name="search" size={20} color={colors.subText} />
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder="Search mechanic or specialty"
          placeholderTextColor={colors.subText}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch("")}>
            <Ionicons
              name="close-circle"
              size={18}
              color={colors.subText}
            />
          </TouchableOpacity>
        )}
      </View>

      {/* GRID */}
      <FlatList
        data={filteredMechanics}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        numColumns={2}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
        ListEmptyComponent={
          <Text style={[styles.emptyText, { color: colors.subText }]}>
            No mechanics found
          </Text>
        }
      />
    </View>
  );
}

/* ================= STYLES ================= */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },

  /* SEARCH */
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 56,
    marginTop: 16,
    marginBottom: 16,
  },

  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
  },

  /* GRID */
  row: {
    justifyContent: "space-between",
  },

  card: {
    width: "48%",
    borderRadius: 18,
    marginBottom: 16,
    overflow: "hidden",
    elevation: 4,
  },

  imageWrapper: {
    position: "relative",
  },

  image: {
    width: "100%",
    height: 130,
    resizeMode: "cover",
  },

  favoriteIcon: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "rgba(0,0,0,0.45)",
    borderRadius: 20,
    padding: 6,
  },

  ratingBadge: {
    position: "absolute",
    bottom: 10,
    left: 10,
    backgroundColor: "#111827",
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 3,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },

  ratingText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700",
  },

  cardContent: {
    padding: 12,
  },

  name: {
    fontSize: 15,
    fontWeight: "700",
  },

  spec: {
    fontSize: 12,
    marginTop: 2,
    marginBottom: 6,
  },

  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
    gap: 4,
  },

  meta: {
    fontSize: 11,
  },

  emptyText: {
    textAlign: "center",
    marginTop: 40,
    fontSize: 14,
  },
});
