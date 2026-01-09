import React, { useState } from "react";
import {
  View,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  Modal,
} from "react-native";
import { useTheme } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import Ionicons from "react-native-vector-icons/Ionicons";

import { changePassword } from "../../api/auth.api";
import TopNavigation from "../../../navigation/TopNavigation";
import { useAuth } from "../../../context/AuthContext";

export default function PasswordSecurityScreen() {
  const { colors, dark: isDark } = useTheme();
  const { t } = useTranslation();
  const { user } = useAuth();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);

  const [dialogVisible, setDialogVisible] = useState(false);
  const [dialogType, setDialogType] = useState("success"); // success | error
  const [dialogMessage, setDialogMessage] = useState("");

  const openDialog = (type, message) => {
    setDialogType(type);
    setDialogMessage(message);
    setDialogVisible(true);
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      openDialog("error", "All fields are required");
      return;
    }

    if (newPassword.length < 8) {
      openDialog("error", "Password must be at least 8 characters");
      return;
    }

    if (newPassword !== confirmPassword) {
      openDialog("error", "Passwords do not match");
      return;
    }

    try {
      setLoading(true);

      await changePassword({
        currentPassword,
        newPassword,
      });

      openDialog("success", "Password updated successfully");

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      openDialog("error", error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <TopNavigation title={t("Password Security")} />

      {/* PROFILE HEADER */}
      <View style={styles.profileHeader}>
        <View
          style={[
            styles.avatar,
            { backgroundColor: isDark ? "#2A2A2A" : "#E0E0E0" },
          ]}
        >
          {user?.image && (
            <Image
              source={{ uri: user.image }}
              style={{ width: "100%", height: "100%", borderRadius: 120 }}
            />
          )}
        </View>

        <View style={{ marginStart: 10 }}>
          <Text style={[styles.name, { color: isDark ? "#FFF" : "#111" }]}>
            {user?.name}
          </Text>
          <Text style={[styles.email, { color: isDark ? "#AAA" : "#777" }]}>
            {user?.email}
          </Text>
        </View>
      </View>

      {/* FORM */}
      <View style={styles.form}>
        {/* CURRENT PASSWORD */}
        <Text style={[styles.label, { color: colors.text }]}>
          Current Password
        </Text>
        <View
          style={[
            styles.passwordContainer,
            { backgroundColor: isDark ? "#1F1F1F" : "#FFF" },
          ]}
        >
          <TextInput
            style={[styles.input, { color: colors.text }]}
            secureTextEntry
            placeholder="Enter current password"
            placeholderTextColor={isDark ? "#888" : "#999"}
            value={currentPassword}
            onChangeText={setCurrentPassword}
          />
        </View>

        {/* NEW PASSWORD */}
        <Text style={[styles.label, { color: colors.text }]}>
          New Password
        </Text>
        <View
          style={[
            styles.passwordContainer,
            { backgroundColor: isDark ? "#1F1F1F" : "#FFF" },
          ]}
        >
          <TextInput
            style={[styles.input, { color: colors.text }]}
            secureTextEntry={!showNew}
            placeholder="Enter new password"
            placeholderTextColor={isDark ? "#888" : "#999"}
            value={newPassword}
            onChangeText={setNewPassword}
          />
          <TouchableOpacity onPress={() => setShowNew(!showNew)}>
            <Ionicons
              name={showNew ? "eye-off" : "eye"}
              size={22}
              color={isDark ? "#AAA" : "#555"}
            />
          </TouchableOpacity>
        </View>

        {/* CONFIRM PASSWORD */}
        <Text style={[styles.label, { color: colors.text }]}>
          Confirm Password
        </Text>
        <View
          style={[
            styles.passwordContainer,
            { backgroundColor: isDark ? "#1F1F1F" : "#FFF" },
          ]}
        >
          <TextInput
            style={[styles.input, { color: colors.text }]}
            secureTextEntry={!showConfirm}
            placeholder="Confirm new password"
            placeholderTextColor={isDark ? "#888" : "#999"}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />
          <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)}>
            <Ionicons
              name={showConfirm ? "eye-off" : "eye"}
              size={22}
              color={isDark ? "#AAA" : "#555"}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* SAVE BUTTON */}
      <View style={styles.containerSaveBtn}>
        <TouchableOpacity
          style={[styles.saveButton, { opacity: loading ? 0.7 : 1 }]}
          onPress={handleChangePassword}
          disabled={loading}
        >
          <Text style={styles.saveText}>
            {loading ? "Saving..." : t("Save")}
          </Text>
        </TouchableOpacity>
      </View>

      {/* DIALOG */}
      <Modal transparent animationType="fade" visible={dialogVisible}>
        <View style={styles.modalOverlay}>
          <View style={styles.dialogBox}>
            <Ionicons
              name={
                dialogType === "success"
                  ? "checkmark-circle"
                  : "close-circle"
              }
              size={60}
              color={dialogType === "success" ? "#2ecc71" : "#e74c3c"}
              style={{ marginBottom: 15 }}
            />

            <Text style={styles.dialogTitle}>
              {dialogType === "success" ? "Success" : "Error"}
            </Text>

            <Text style={styles.dialogMessage}>{dialogMessage}</Text>

            <TouchableOpacity
              style={styles.dialogButton}
              onPress={() => setDialogVisible(false)}
            >
              <Text style={styles.dialogButtonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

/* ---------- STYLES ---------- */
const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },

  containerSaveBtn: { justifyContent: "flex-end", flex: 1 },

  saveButton: {
    backgroundColor: "#1a2be7ff",
    paddingVertical: 14,
    borderRadius: 5,
    alignItems: "center",
    position: "absolute",
    bottom: 30,
    left: 50,
    right: 50,
    elevation: 4,
  },

  saveText: { color: "#FFFFFF", fontSize: 16, fontWeight: "600" },

  profileHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 25,
  },

  avatar: {
    width: 120,
    height: 120,
    borderRadius: 120,
    borderWidth: 1,
    borderColor: "#010b4eff",
    overflow: "hidden",
  },

  name: { fontSize: 16, fontWeight: "600" },
  email: { fontSize: 13, marginTop: 4 },

  form: { marginTop: 30, gap: 8 },

  label: { fontSize: 14, fontWeight: "500" },

  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 8,
    paddingHorizontal: 14,
    height: 50,
  },

  input: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 0,
  },

  /* DIALOG */
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },

  dialogBox: {
    width: "80%",
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
  },

  dialogTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
  },

  dialogMessage: {
    fontSize: 14,
    color: "#555",
    textAlign: "center",
    marginBottom: 20,
  },

  dialogButton: {
    backgroundColor: "#1a2be7ff",
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 6,
  },

  dialogButtonText: {
    color: "#FFF",
    fontSize: 15,
    fontWeight: "600",
  },
});
