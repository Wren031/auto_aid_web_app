import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Pressable,
  Image,
  ActivityIndicator,
} from "react-native";

import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";


import { Ionicons, Feather } from "@expo/vector-icons";
import TopNavigation from "../../../navigation/TopNavigation";
import { useTheme } from "../../../context/ThemeContext";
import { useTranslation } from "react-i18next";
import { LANGUAGES } from "../../../constants/languages";
import { useAuth } from "../../../context/AuthContext";

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const { t, i18n } = useTranslation();
  const [form, setForm] = useState(null);
  const [logoutVisible, setLogoutVisible] = useState(false);

  const [languageModalVisible, setLanguageModalVisible] = useState(false);


  const handleLogout = async () => {
    try {
      const token = await AsyncStorage.getItem("accessToken");

      if (token) {
        await axios.post(
          "http://localhost:3000/auth/logout",
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
      }
    } catch (err) {
      console.warn("Logout API failed, continuing logout");
    } finally {
      logout();

      navigation.reset({
        index: 0,
        routes: [{ name: "Login" }],
      });
    }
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

  const selectLanguage = async (lang) => {
    await i18n.changeLanguage(lang);
    setLanguageModalVisible(false);
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: isDark ? "#0F0F0F" : "#ecececff" },
      ]}
    >
      <TopNavigation title={t("profile")} />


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

        <View style={{ marginStart: 10 }}>
          <Text style={styles.name}>{form.name}</Text>
          <Text style={styles.email}>{form.email}</Text>
        </View>
      </View>

      {/* Account */}
      <Text style={[styles.sectionTitle, { color: isDark ? "#AAA" : "#777" }]}>
        Account
      </Text>

      <MenuItem
        isDark={isDark}
        icon="person-outline"
        label="Manage Profile"
        onPress={() => navigation.navigate("ManageProfile")}
      />

      <MenuItem
        isDark={isDark}
        icon="lock-closed-outline"
        label="Password & Security"
        onPress={() => navigation.navigate("ManagePassword")}
      />

      {/* Language */}
      <MenuItem
        isDark={isDark}
        icon="language-outline"
        label={t("language")}
        rightText={
          LANGUAGES.find((l) => l.value === i18n.language)?.label || "English"
        }
        onPress={() => setLanguageModalVisible(true)}
      />

      {/* Language Modal */}
      <Modal
        transparent
        animationType="slide"
        visible={languageModalVisible}
        onRequestClose={() => setLanguageModalVisible(false)}
      >
        <Pressable
          style={styles.sheetOverlay}
          onPress={() => setLanguageModalVisible(false)}
        />

        <View
          style={[
            styles.bottomSheet,
            { backgroundColor: isDark ? "#1A1A1A" : "#FFF" },
          ]}
        >
          <View style={styles.sheetHandle} />

          <Text
            style={[
              styles.sheetTitle,
              { color: isDark ? "#FFF" : "#111" },
            ]}
          >
            Select Language
          </Text>

          {LANGUAGES.map(({ label, value }) => (
            <Pressable
              key={value}
              onPress={() => selectLanguage(value)}
              style={styles.sheetItem}
            >
              <Text
                style={{
                  fontSize: 16,
                  color: isDark ? "#FFF" : "#222",
                  fontWeight: i18n.language === value ? "600" : "400",
                }}
              >
                {label}
              </Text>
            </Pressable>
          ))}
        </View>
      </Modal>

      {/* Preference */}
      <Text style={[styles.sectionTitle, { color: isDark ? "#AAA" : "#777" }]}>
        Preference
      </Text>

      <MenuItem
        isDark={isDark}
        icon="information-circle-outline"
        label={t("aboutUs")}
        onPress={() => navigation.navigate("AboutUs")}
      />

      {/* Theme Toggle */}
      <TouchableOpacity
        style={[
          styles.menuItem,
          { backgroundColor: isDark ? "#1A1A1A" : "#FFF" },
        ]}
        onPress={toggleTheme}
      >
        <View style={styles.menuLeft}>
          <Feather
            name={isDark ? "moon" : "sun"}
            size={20}
            color={isDark ? "#FFF" : "#333"}
          />
          <Text style={[styles.menuLabel, { color: isDark ? "#FFF" : "#222" }]}>
            Theme
          </Text>
        </View>

        <View style={styles.menuRight}>
          <Text style={[styles.rightText, { color: isDark ? "#AAA" : "#777" }]}>
            {isDark ? "Dark" : "Light"}
          </Text>
          <Ionicons name="chevron-forward" size={18} color="#999" />
        </View>
      </TouchableOpacity>

      {/* Support */}
      <Text style={[styles.sectionTitle, { color: isDark ? "#AAA" : "#777" }]}>
        Support
      </Text>

      <MenuItem
        isDark={isDark}
        icon="help-circle-outline"
        label="Help Center"
      />
      



      <View style={styles.logoutContainer}>
        <MenuItem
          isDark={isDark}
          icon="log-out-outline"
          label="Log-out"
          onPress={() => setLogoutVisible(true)}
        />
      </View>

    <Modal
      visible={logoutVisible}
      transparent
      animationType="fade"
      onRequestClose={() => setLogoutVisible(false)}
    >
      <Pressable
        style={styles.modalOverlay}
        onPress={() => setLogoutVisible(false)}
      />

      <View
        style={[
          styles.logoutDialog,
          { backgroundColor: isDark ? "#1A1A1A" : "#FFF" },
        ]}
      >
        <Text
          style={[
            styles.logoutTitle,
            { color: isDark ? "#FFF" : "#111" },
          ]}
        >
          Log out
        </Text>

        <Text
          style={[
            styles.logoutMessage,
            { color: isDark ? "#AAA" : "#555" },
          ]}
        >
          Are you sure you want to log out?
        </Text>

        <View style={styles.logoutActions}>
          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={() => setLogoutVisible(false)}
          >
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.confirmBtn}
            onPress={() => {
              setLogoutVisible(false);
              handleLogout();
            }}

          >
            <Text style={styles.confirmText}>Log out</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>

    </View>
  );
}

/* ================= MENU ITEM ================= */

const MenuItem = ({ icon, label, rightText, isDark, onPress }) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.7}
    style={[
      styles.menuItem,
      { backgroundColor: isDark ? "#1A1A1A" : "#FFF" },
    ]}
  >
    <View style={styles.menuLeft}>
      <Ionicons name={icon} size={20} color={isDark ? "#FFF" : "#333"} />
      <Text style={[styles.menuLabel, { color: isDark ? "#FFF" : "#222" }]}>
        {label}
      </Text>
    </View>

    <View style={styles.menuRight}>
      {rightText && (
        <Text style={[styles.rightText, { color: isDark ? "#AAA" : "#777" }]}>
          {rightText}
        </Text>
      )}
      <Ionicons name="chevron-forward" size={18} color="#999" />
    </View>
  </TouchableOpacity>
);

/* ================= STYLES (UNCHANGED) ================= */

const styles = StyleSheet.create({

  container: { flex: 1, padding: 20 },

  loader: { flex: 1, justifyContent: "center", alignItems: "center" },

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
    justifyContent: "center",
    alignItems: "center",
  },

  name: { fontSize: 16, fontWeight: "600" },
  email: { fontSize: 13, marginTop: 4 },

  sectionTitle: {
    fontSize: 13,
    fontWeight: "600",
    marginTop: 20,
    marginBottom: 10,
  },

  menuItem: {
    borderRadius: 12,
    padding: 15,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },

  menuLeft: { flexDirection: "row", alignItems: "center" },
  menuLabel: { fontSize: 14, marginLeft: 12 },

  menuRight: { flexDirection: "row", alignItems: "center" },
  rightText: { fontSize: 13, marginRight: 6 },

  logoutContainer: { marginTop: 50 },

  sheetOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)" },

  bottomSheet: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingBottom: 30,
    paddingTop: 10,
  },

  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#999",
    alignSelf: "center",
    marginBottom: 12,
  },

  sheetTitle: { fontSize: 17, fontWeight: "600", marginBottom: 15 },

  sheetItem: { paddingVertical: 14 },

    modalOverlay: {
  flex: 1,
  backgroundColor: "rgba(0,0,0,0.4)",
  justifyContent: "center",
  alignItems: "center",
},

logoutDialog: {
  width: "100%",
  borderRadius: 14,
  padding: 20,
},

logoutTitle: {
  fontSize: 18,
  fontWeight: "700",
  marginBottom: 8,
},

logoutMessage: {
  fontSize: 14,
  marginBottom: 20,
},

logoutActions: {
  flexDirection: "row",
  justifyContent: "flex-end",
},

cancelBtn: {
  paddingVertical: 10,
  paddingHorizontal: 16,
  marginRight: 10,
},

cancelText: {
  fontSize: 14,
  color: "#6B7280",
  fontWeight: "600",
},

confirmBtn: {
  paddingVertical: 10,
  paddingHorizontal: 16,
  backgroundColor: "#DC2626",
  borderRadius: 8,
},

confirmText: {
  fontSize: 14,
  color: "#FFF",
  fontWeight: "700",
},

});
