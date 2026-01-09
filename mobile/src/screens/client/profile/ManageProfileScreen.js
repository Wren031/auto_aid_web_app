import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import TopNavigation from "../../../navigation/TopNavigation";
import { useAuth } from "../../../context/AuthContext";

export default function ManageProfileScreen() {
  const { user } = useAuth();

  const [form, setForm] = useState(null);

  /* ✅ FORMAT DATE → January 31, 2002 */
  const formatDate = (dateString) => {
    if (!dateString) return "Not set";

    const date = new Date(dateString);

    return date.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  useEffect(() => {
    if (!user) return;

    setForm({
      name: user.name || "",
      nickname: user.nickname || "",
      email: user.email || "",
      address: user.address || "",
      dob: user.birthday || "",
      gender: user.gender || "",
    });
  }, [user]);

  if (!form) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#1a2be7ff" />
      </View>
    );
  }

  const onChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <View style={styles.container}>
      <TopNavigation title="Manage Profile" />

      {/* PROFILE HEADER */}
      <View style={styles.profileHeader}>
        <View style={styles.avatar}>
          {user?.image ? (
            <Image
              source={{ uri: user.image }}
              style={{ width: "100%", height: "100%", borderRadius: 60 }}
            />
          ) : (
            <Ionicons name="person" size={50} color="#BDBDBD" />
          )}
        </View>

        <View style={styles.profileInfo}>
          <Text style={styles.name}>{form.name}</Text>
          <Text style={styles.email}>{form.email}</Text>
        </View>
      </View>

      {/* FORM */}
      <View style={styles.form}>
        <Input label="Name" value={form.name} onChange={(v) => onChange("name", v)} />
        <Input label="Nick Name" value={form.nickname} onChange={(v) => onChange("nickname", v)} />
        <Input label="Email" value={form.email} onChange={(v) => onChange("email", v)} />
        <Input label="Address" value={form.address} onChange={(v) => onChange("address", v)} />

        {/* DATE OF BIRTH */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Date of Birth</Text>
          <View style={styles.inputRow}>
            <Text style={styles.inputText}>
              {formatDate(form.dob)}
            </Text>
            <Ionicons name="calendar-outline" size={18} color="#9CA3AF" />
          </View>
        </View>

        <Input label="Gender" value={form.gender} onChange={(v) => onChange("gender", v)} />
      </View>

      {/* SAVE BUTTON */}
      <View style={styles.containerSaveBtn}>
        <TouchableOpacity style={styles.saveButton}>
          <Text style={styles.saveText}>Save</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

/* INPUT */
const Input = ({ label, value, onChange }) => (
  <View style={styles.inputGroup}>
    <Text style={styles.label}>{label}</Text>
    <TextInput
      value={value}
      placeholder={`Enter ${label}`}
      onChangeText={onChange}
      style={styles.input}
    />
  </View>
);

/* STYLES */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F5F5", padding: 20 },
  loader: { flex: 1, justifyContent: "center", alignItems: "center" },
  profileHeader: { flexDirection: "row", alignItems: "center", marginVertical: 25 },
  profileInfo: { marginLeft: 16 },
  name: { fontSize: 16, fontWeight: "600" },
  email: { fontSize: 13, color: "#6B7280" },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#E5E5E5",
    justifyContent: "center",
    alignItems: "center",
  },
  form: { gap: 14 },
  inputGroup: { gap: 6 },
  label: { fontSize: 13, color: "#6B7280" },
  input: { backgroundColor: "#FFF", height: 50, borderRadius: 10, paddingHorizontal: 14 },
  inputRow: {
    backgroundColor: "#FFF",
    height: 50,
    borderRadius: 10,
    paddingHorizontal: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  inputText: { fontSize: 14 },
  containerSaveBtn: { flex: 1, justifyContent: "flex-end" },
  saveButton: {
    backgroundColor: "#1a2be7ff",
    paddingVertical: 14,
    borderRadius: 5,
    alignItems: "center",
    position: "absolute",
    bottom: 30,
    left: 50,
    right: 50,
  },
  saveText: { color: "#FFF", fontWeight: "600" },
});
