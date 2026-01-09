import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Modal, Pressable } from "react-native";

import { Ionicons, Feather } from "@expo/vector-icons";
import TopNavigation from "../../../navigation/TopNavigation";
import { useTheme } from "../../../context/ThemeContext";
import { useTranslation } from "react-i18next";
import { LANGUAGES } from "../../../constants/languages";
export default function ProfileScreen({ navigation }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const { t, i18n } = useTranslation();


  const [language, setLanguage] = useState("English");

  const [languageModalVisible, setLanguageModalVisible] = useState(false);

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

      {/* Profile Header */}
      <View style={styles.profileHeader}>
        <View
          style={[
            styles.avatar,
            { backgroundColor: isDark ? "#2A2A2A" : "#E0E0E0" },
          ]}
        />
        <View style={{ marginStart: 10 }}>
          <Text style={[styles.name, { color: isDark ? "#FFF" : "#111" }]}>
            Wren Montero Javier
          </Text>
          <Text style={[styles.email, { color: isDark ? "#AAA" : "#777" }]}>
            javierreniel@gmail.com
          </Text>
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
      
    <Modal
      transparent
      animationType="slide"
      visible={languageModalVisible}
      onRequestClose={() => setLanguageModalVisible(false)}
    >
      {/* Overlay */}
      <Pressable
        style={styles.sheetOverlay}
        onPress={() => setLanguageModalVisible(false)}
      />

      {/* Bottom Sheet */}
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

        {LANGUAGES?.map(({ label, value }) => (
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

    <MenuItem
      isDark={isDark}
      icon="language-outline"
      label={t("language")}
      rightText={
        LANGUAGES.find(l => l.value === i18n.language)?.label || "English"
      }
      onPress={() => setLanguageModalVisible(true)}
    />


 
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
             onPress={() => navigation.navigate("Login")}
          />
        </View>

    </View>
  );
}

const MenuItem = ({ icon, label, rightText, isDark, onPress }) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[
        styles.menuItem,
        { backgroundColor: isDark ? "#1A1A1A" : "#FFF" },
      ]}
    >
      <View style={styles.menuLeft}>
        <Ionicons
          name={icon}
          size={20}
          color={isDark ? "#FFF" : "#333"}
        />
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
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },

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
  },

  name: {
    fontSize: 16,
    fontWeight: "600",
  },

  email: {
    fontSize: 13,
    marginTop: 4,
  },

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

  menuLeft: {
    flexDirection: "row",
    alignItems: "center",
  },

  menuLabel: {
    fontSize: 14,
    marginLeft: 12,
  },

  menuRight: {
    flexDirection: "row",
    alignItems: "center",
  },

  rightText: {
    fontSize: 13,
    marginRight: 6,
  },


  logoutText: {
    color: "#ff0000ff",
    fontWeight: "600",
    fontSize: 15,
  },

  logoutContainer: {
    marginTop: 50,
  },
  sheetOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
  },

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

  sheetTitle: {
    fontSize: 17,
    fontWeight: "600",
    marginBottom: 15,
  },

  sheetItem: {
    paddingVertical: 14,
  },


});
