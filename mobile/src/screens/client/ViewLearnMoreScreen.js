import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Modal,
  FlatList,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from "react-native";
import { useTheme } from "../../context/ThemeContext";
import TopNavigation from "../../navigation/TopNavigation";
import { useState, useMemo, useEffect } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

import { getMechanics } from "../../api/mechanic.api";
import { getSpecializations } from "../../api/specialization.api";
import { getMechanicRatingSummary } from "../api/mechanicRating.api";

const BASE_URL = "http://localhost:3000";

export default function ViewLearnMoreScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation();

  const [visible, setVisible] = useState(false);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");

  const [mechanics, setMechanics] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [mechanicData, specializationData] = await Promise.all([
          getMechanics(),
          getSpecializations(),
        ]);

        // 🔥 Fetch ratings for each mechanic
        const mechanicsWithRatings = await Promise.all(
          mechanicData.map(async (m) => {
            try {
              const rating = await getMechanicRatingSummary(m.id);
              return {
                ...m,
                ratingAverage: rating.average,
                ratingTotal: rating.total,
              };
            } catch {
              return {
                ...m,
                ratingAverage: 0,
                ratingTotal: 0,
              };
            }
          })
        );

        setMechanics(mechanicsWithRatings);

        setSpecializations(
          specializationData.map((s) => ({
            label: s.name,
            value: s.id,
          }))
        );
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const filteredMechanics = useMemo(() => {
    return mechanics.filter((m) => {
      const isAvailable = m.status === "AVAILABLE";
      const matches = selected
        ? m.specialization?.id === selected.value
        : true;
      return isAvailable && matches;
    });
  }, [mechanics, selected]);

  const filteredOptions = useMemo(() => {
    return specializations.filter((s) =>
      s.label.toLowerCase().includes(search.toLowerCase())
    );
  }, [search, specializations]);

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card }]}
      activeOpacity={0.85}
      onPress={() =>
        navigation.navigate("MechanicDetails", { mechanic: item })
      }
    >
      <Image
        source={
          item.image
            ? { uri: `${BASE_URL}/uploads/${item.image}` }
            : require("../../assets/logo.avif")
        }
        style={styles.avatar}
      />

      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.text }]}>
          {item.firstName} {item.lastName}
        </Text>

        <Text style={[styles.spec, { color: colors.subText }]}>
          {item.specialization?.name ?? "General Mechanic"}
        </Text>

      <View style={styles.row}>
        {item.ratingTotal > 0 ? (
          <>
            <Ionicons name="star" size={14} color="#FACC15" />
            <Text style={styles.rating}>
              {item.ratingAverage.toFixed(1)}
            </Text>
            <Text style={{ fontSize: 12, color: "#6b7280" }}>
              ({item.ratingTotal})
            </Text>
          </>
        ) : (
          <Text style={{ fontSize: 12, color: "#9ca3af" }}>
            No ratings yet
          </Text>
        )}

        <View style={styles.dot} />

        <Text
          style={[
            styles.status,
            { color: item.status === "AVAILABLE" ? "#16a34a" : "#dc2626" },
          ]}
        >
          {item.status}
        </Text>
      </View>


        <View style={styles.row}>
          <Ionicons
            name="location-outline"
            size={14}
            color={colors.subText}
          />
          <Text style={[styles.address, { color: colors.subText }]}>
            {item.address ?? "Address not available"}
          </Text>
        </View>
      </View>

      <Ionicons
        name="chevron-forward"
        size={20}
        color={colors.subText}
      />
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <TopNavigation title="Find a Mechanic" />

      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          Nearby Mechanics
        </Text>
        <Text style={[styles.subtitle, { color: colors.subText }]}>
          Fast & reliable service
        </Text>
      </View>

      <Pressable
        style={[styles.filter, { backgroundColor: colors.card }]}
        onPress={() => setVisible(true)}
      >
        <Ionicons name="filter" size={18} color={colors.text} />
        <Text style={[styles.filterText, { color: colors.text }]}>
          {selected ? selected.label : "Filter by specialty"}
        </Text>
      </Pressable>

      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={filteredMechanics}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 16 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={styles.empty}>No mechanics available</Text>
          }
        />
      )}

      {/* FILTER MODAL */}
      <Modal visible={visible} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Select Specialty</Text>

            <TextInput
              placeholder="Search..."
              value={search}
              onChangeText={setSearch}
              style={styles.search}
            />

            <FlatList
              data={filteredOptions}
              keyExtractor={(i) => i.value}
              renderItem={({ item }) => (
                <Pressable
                  style={styles.option}
                  onPress={() => {
                    setSelected(item);
                    setVisible(false);
                    setSearch("");
                  }}
                >
                  <Text style={styles.optionText}>{item.label}</Text>
                </Pressable>
              )}
            />

            <TouchableOpacity
              style={styles.clear}
              onPress={() => {
                setSelected(null);
                setVisible(false);
              }}
            >
              <Text style={styles.clearText}>Clear Filter</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: { flex: 1 },

  header: { padding: 20 },
  title: { fontSize: 24, fontWeight: "800" },
  subtitle: { fontSize: 14, marginTop: 4 },

  filter: {
    marginHorizontal: 16,
    padding: 14,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  filterText: { fontSize: 14, fontWeight: "600" },

  card: {
    flexDirection: "row",
    padding: 14,
    borderRadius: 16,
    alignItems: "center",
    marginBottom: 14,
  },

  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },

  info: { flex: 1, marginLeft: 12 },

  name: { fontSize: 16, fontWeight: "700" },
  spec: { fontSize: 13, marginTop: 2 },

  row: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
    gap: 6,
  },

  rating: { fontSize: 13 },
  status: { fontSize: 13, fontWeight: "600" },
  address: { fontSize: 12 },

  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#9ca3af",
    marginHorizontal: 6,
  },

  loading: { flex: 1, justifyContent: "center" },
  empty: { textAlign: "center", color: "#9ca3af", marginTop: 40 },

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },

  modal: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 16,
    maxHeight: "70%",
  },

  modalTitle: { fontSize: 18, fontWeight: "700", marginBottom: 12 },
  search: {
    backgroundColor: "#f3f4f6",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },

  option: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  optionText: { fontSize: 15 },

  clear: { marginTop: 12, alignItems: "center" },
  clearText: { color: "#dc2626", fontWeight: "600" },
});
