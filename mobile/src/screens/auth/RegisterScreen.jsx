import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Modal,
  ActivityIndicator,
  Image,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Picker } from "@react-native-picker/picker";
import { Calendar } from "react-native-calendars";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";

const API = "https://psgc.gitlab.io/api";
const BUKIDNON_CODE = "101300000";
const BASE_URL = "http://localhost:3000";

export default function RegisterScreen({ navigation }) {
  const [profileImage, setProfileImage] = useState(null);
  const [name, setName] = useState("");
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");

  const [cities, setCities] = useState([]);
  const [barangays, setBarangays] = useState([]);
  const [city, setCity] = useState(null);
  const [barangay, setBarangay] = useState(null);
  const [purok, setPurok] = useState("");

  const [birthday, setBirthday] = useState("");
  const [gender, setGender] = useState("FEMALE");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const [showCalendar, setShowCalendar] = useState(false);
  const [loading, setLoading] = useState(false);

  const [resultVisible, setResultVisible] = useState(false);
  const [resultStatus, setResultStatus] = useState(null);
  const [resultMessage, setResultMessage] = useState("");

  /* ================= IMAGE PICKER ================= */
  const pickImage = async () => {
    const { status } =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") return;

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.6,
      base64: true,
    });

    if (!result.canceled) {
      setProfileImage(result.assets[0].base64);
    }
  };

  /* ================= LOAD CITIES ================= */
  useEffect(() => {
    setLoading(true);
    fetch(`${API}/provinces/${BUKIDNON_CODE}/cities-municipalities/`)
      .then((res) => res.json())
      .then(setCities)
      .finally(() => setLoading(false));
  }, []);

  /* ================= LOAD BARANGAYS ================= */
  const loadBarangays = async (cityCode) => {
    if (!cityCode) return;
    setLoading(true);
    setBarangays([]);
    setBarangay(null);

    const res = await fetch(
      `${API}/cities-municipalities/${cityCode}/barangays/`
    );
    setBarangays(await res.json());
    setLoading(false);
  };

  /* ================= REGISTER ================= */
  const handleRegister = async () => {
    if (
      !name ||
      !email ||
      !password ||
      !confirm ||
      !birthday ||
      !city ||
      !barangay ||
      !purok
    ) {
      setResultStatus("error");
      setResultMessage("All required fields must be filled");
      setResultVisible(true);
      return;
    }

    if (password !== confirm) {
      setResultStatus("error");
      setResultMessage("Passwords do not match");
      setResultVisible(true);
      return;
    }

    const address = `Purok ${purok}, ${barangay.name}, ${city.name}, Bukidnon`;

    try {
      setLoading(true);
      const res = await fetch(`${BASE_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          nickname,
          email,
          address,
          birthday,
          gender,
          password,
          profileImage,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setResultStatus("error");
        setResultMessage(data.message || "Registration failed");
        setResultVisible(true);
        return;
      }

      setResultStatus("success");
      setResultMessage("Account created successfully!");
      setResultVisible(true);
    } catch {
      setResultStatus("error");
      setResultMessage("Network error. Please try again.");
      setResultVisible(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={["#020617", "#0F172A"]} style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.card}>
            <Text style={styles.title}>Create Account ✨</Text>
            <Text style={styles.subtitle}>Sign up to get started</Text>

            {/* PROFILE IMAGE */}
            <TouchableOpacity style={styles.avatarWrapper} onPress={pickImage}>
              {profileImage ? (
                <Image
                  source={{ uri: `data:image/jpeg;base64,${profileImage}` }}
                  style={styles.avatar}
                />
              ) : (
                <Ionicons name="camera-outline" size={28} color="#64748B" />
              )}
            </TouchableOpacity>

            {renderInput("Full Name", name, setName)}
            {renderInput("Nickname", nickname, setNickname)}
            {renderInput("Email", email, setEmail)}

            {/* CITY */}
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={city?.code}
                onValueChange={(code) => {
                  const selected = cities.find((c) => c.code === code);
                  setCity(selected);
                  loadBarangays(code);
                }}
                style={styles.picker}
              >
                <Picker.Item label="Select City / Municipality" value={null} />
                {cities.map((c) => (
                  <Picker.Item key={c.code} label={c.name} value={c.code} />
                ))}
              </Picker>
            </View>

            {/* BARANGAY */}
            <View style={styles.pickerWrapper}>
              <Picker
                enabled={!!city}
                selectedValue={barangay?.code}
                onValueChange={(code) =>
                  setBarangay(barangays.find((b) => b.code === code))
                }
                style={styles.picker}
              >
                <Picker.Item label="Select Barangay" value={null} />
                {barangays.map((b) => (
                  <Picker.Item key={b.code} label={b.name} value={b.code} />
                ))}
              </Picker>
            </View>

            {renderInput("Purok", purok, setPurok)}

            {/* BIRTHDAY */}
            <TouchableOpacity
              style={styles.input}
              onPress={() => setShowCalendar(true)}
            >
              <Text style={{ color: birthday ? "#E5E7EB" : "#64748B" }}>
                {birthday || "Select Birthday"}
              </Text>
            </TouchableOpacity>

            {/* GENDER */}
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={gender}
                onValueChange={setGender}
                style={styles.picker}
              >
                <Picker.Item label="Female" value="FEMALE" />
                <Picker.Item label="Male" value="MALE" />
                <Picker.Item label="Other" value="OTHER" />
              </Picker>
            </View>

            {renderInput("Password", password, setPassword, true)}
            {renderInput("Confirm Password", confirm, setConfirm, true)}

            {loading && <ActivityIndicator style={{ marginBottom: 12 }} />}

            <TouchableOpacity style={styles.button} onPress={handleRegister}>
              <Text style={styles.buttonText}>Create Account</Text>
            </TouchableOpacity>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account?</Text>
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <Text style={styles.link}> Sign in</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* CALENDAR MODAL */}
      <Modal visible={showCalendar} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.calendarCard}>
            <Calendar
              onDayPress={(day) => {
                setBirthday(day.dateString);
                setShowCalendar(false);
              }}
              maxDate={new Date().toISOString().split("T")[0]}
            />
          </View>
        </View>
      </Modal>

{/* Result Modal */}
<Modal visible={resultVisible} transparent animationType="fade">
  <View style={styles.modalOverlay}>
    <View style={styles.resultModernCard}>
      {/* Icon */}
      <View
        style={[
          styles.resultIconWrapper,
          {
            backgroundColor:
              resultStatus === "success" ? "#DCFCE7" : "#FEE2E2",
          },
        ]}
      >
        <Ionicons
          name={
            resultStatus === "success"
              ? "checkmark"
              : "close"
          }
          size={32}
          color={resultStatus === "success" ? "#16A34A" : "#DC2626"}
        />
      </View>

      {/* Title */}
      <Text
        style={[
          styles.resultModernTitle,
          {
            color:
              resultStatus === "success" ? "#F9FAFB" : "#F9FAFB",
          },
        ]}
      >
        {resultStatus === "success" ? "Success" : "Something went wrong"}
      </Text>

      {/* Message */}
      <Text style={styles.resultModernMessage}>
        {resultMessage}
      </Text>

      {/* Action Button */}
      <TouchableOpacity
        style={[
          styles.resultModernButton,
          {
            backgroundColor:
              resultStatus === "success" ? "#22C55E" : "#EF4444",
          },
        ]}
        onPress={() => {
          setResultVisible(false);
          if (resultStatus === "success") navigation.goBack();
        }}
        activeOpacity={0.85}
      >
        <Text style={styles.resultModernButtonText}>
          {resultStatus === "success" ? "Continue" : "Try Again"}
        </Text>
        <Ionicons
          name="arrow-forward"
          size={18}
          color="#FFF"
        />
      </TouchableOpacity>
    </View>
  </View>
</Modal>

    </LinearGradient>
  );
}

/* ================= HELPERS ================= */
const renderInput = (label, value, onChange, secure = false) => (
  <View style={{ marginBottom: 12 }}>
    <Text style={styles.label}>{label}</Text>
    <TextInput
      value={value}
      onChangeText={onChange}
      secureTextEntry={secure}
      style={styles.input}
      placeholder={label}
      placeholderTextColor="#64748B"
    />
  </View>
);

/* ================= STYLES ================= */
const styles = StyleSheet.create({
  container: { flex: 1 },

  card: {
    backgroundColor: "#020617",
    borderRadius: 24,
    padding: 20,
    margin: 20,
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.3)",
  },

  title: {
    fontSize: 22,
    fontWeight: "800",
    color: "#F9FAFB",
  },
  subtitle: {
    fontSize: 13,
    color: "#94A3B8",
    marginBottom: 16,
  },

  avatarWrapper: {
    alignSelf: "center",
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: "#020617",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.5)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  avatar: { width: "100%", height: "100%" },

  label: {
    fontSize: 12,
    color: "#E5E7EB",
    marginBottom: 4,
  },

  input: {
    backgroundColor: "#020617",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.6)",
    paddingHorizontal: 14,
    height: 48,
    color: "#E5E7EB",
    justifyContent: "center",
    marginBottom: 12,
  },

  /* ✅ WHITE DROPDOWN BACKGROUND (UNCHANGED DESIGN) */
  pickerWrapper: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    marginBottom: 12,
    overflow: "hidden",
  },
  picker: {
    color: "#111827",
    backgroundColor: "#FFFFFF",
  },

  button: {
    backgroundColor: "#2563EB",
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 6,
  },
  buttonText: {
    color: "#FFF",
    fontWeight: "700",
  },

  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 18,
  },
  footerText: {
    color: "#94A3B8",
  },
  link: {
    color: "#93C5FD",
    fontWeight: "700",
  },

/* RESULT MODAL – MODERN */
resultModernCard: {
  width: "100%",
  maxWidth: 340,
  backgroundColor: "#020617",
  borderRadius: 24,
  paddingVertical: 28,
  paddingHorizontal: 24,
  alignItems: "center",
  borderWidth: 1,
  borderColor: "rgba(148,163,184,0.35)",
  shadowColor: "#000",
  shadowOpacity: 0.45,
  shadowRadius: 30,
  shadowOffset: { width: 0, height: 20 },
  elevation: 18,
},

resultIconWrapper: {
  width: 72,
  height: 72,
  borderRadius: 36,
  alignItems: "center",
  justifyContent: "center",
  marginBottom: 14,
},

resultModernTitle: {
  fontSize: 20,
  fontWeight: "800",
  marginBottom: 6,
},

resultModernMessage: {
  fontSize: 14,
  color: "#94A3B8",
  textAlign: "center",
  marginBottom: 22,
  lineHeight: 20,
},

resultModernButton: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
  paddingVertical: 14,
  paddingHorizontal: 32,
  borderRadius: 16,
  width: "100%",
},

resultModernButtonText: {
  color: "#FFFFFF",
  fontSize: 15,
  fontWeight: "700",
},

});
