import React, { useEffect, useRef } from "react";
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  Animated,
  Linking,
} from "react-native";
import { useTheme } from "@react-navigation/native";
import TopNavigation from "../../../navigation/TopNavigation";

export default function AboutUsScreen() {
  const { colors, dark: isDark } = useTheme();

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <TopNavigation title="About Us" />

      <ScrollView showsVerticalScrollIndicator={false}>
        <Animated.View style={{ opacity: fadeAnim }}>
          {/* Logo */}
          <Image
            source={require("../../../assets/gi.png")}
            style={styles.logo}
            resizeMode="contain"
          />

          {/* App Name */}
          <Text style={[styles.appName, { color: colors.text }]}>
            AutoAid
          </Text>

          {/* Version */}
          <Text style={styles.version}>Version 1.0.0</Text>

          {/* Description */}
          <Text style={[styles.description, { color: isDark ? "#CCC" : "#555" }]}>
            AutoAid is a mobile application designed to provide fast, reliable,
            and accessible roadside assistance whenever you need it.
          </Text>

          {/* Mission */}
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Our Mission
          </Text>
          <Text style={[styles.description, { color: isDark ? "#CCC" : "#555" }]}>
            Our mission is to help drivers feel safe and confident on the road by
            delivering quick assistance and trusted services.
          </Text>

          {/* Vision */}
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Our Vision
          </Text>
          <Text style={[styles.description, { color: isDark ? "#CCC" : "#555" }]}>
            To become the leading roadside assistance platform that connects
            people with help anytime, anywhere.
          </Text>

          {/* Contact */}
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Contact Us
          </Text>

          <TouchableOpacity
            onPress={() => Linking.openURL("mailto:support@autoaid.com")}
          >
            <Text style={styles.link}>support@autoaid.com</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => Linking.openURL("https://autoaid.com")}
          >
            <Text style={styles.link}>www.autoaid.com</Text>
          </TouchableOpacity>

          {/* Legal */}
          <View style={styles.legalContainer}>
            <TouchableOpacity
              onPress={() => Linking.openURL("https://autoaid.com/terms")}
            >
              <Text style={styles.legalLink}>Terms & Conditions</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => Linking.openURL("https://autoaid.com/privacy")}
            >
              <Text style={styles.legalLink}>Privacy Policy</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },

  logo: {
    width: 120,
    height: 120,
    alignSelf: "center",
    marginBottom: 10,
  },

  appName: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
  },

  version: {
    textAlign: "center",
    color: "#888",
    marginBottom: 20,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginTop: 25,
    marginBottom: 8,
  },

  description: {
    fontSize: 14,
    lineHeight: 22,
  },

  link: {
    color: "#1a2be7",
    fontSize: 14,
    marginTop: 6,
  },

  legalContainer: {
    marginTop: 30,
    borderTopWidth: 1,
    borderTopColor: "#DDD",
    paddingTop: 15,
  },

  legalLink: {
    fontSize: 13,
    color: "#777",
    marginBottom: 8,
  },
});
