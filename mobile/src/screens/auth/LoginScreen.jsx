import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("USER");

  const { login, loginMechanic, loading } = useAuth();

  const [successVisible, setSuccessVisible] = useState(false);
  const [errorVisible, setErrorVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleLogin = async () => {
    if (!email || !password) {
      setErrorMessage("Please enter email and password");
      setErrorVisible(true);
      return;
    }

    let result;
    if (role === "MECHANIC") {
      result = await loginMechanic(email.trim(), password);
    } else {
      result = await login(email.trim(), password);
    }

    if (result.success) {
      setSuccessVisible(true);
    } else {
      setErrorMessage(result.message || "Invalid credentials");
      setErrorVisible(true);
    }
  };

  const handleContinue = () => {
    setSuccessVisible(false);
    navigation.replace("MainTabs");
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.container}
    >
      {/* Top branding / header */}
      <View style={styles.header}>
        <Text style={styles.appName}>Auto-aId</Text>
        <Text style={styles.appTagline}>Smart assistance for your vehicle.</Text>
      </View>

      {/* Card */}
      <View style={styles.card}>
        <Text style={styles.title}>Welcome back 👋</Text>
        <Text style={styles.subtitle}>Log in to continue to your account</Text>

        {/* Role Selector */}
        <View style={styles.roleContainer}>
          <View style={styles.rolePill}>
            <TouchableOpacity
              style={[
                styles.roleOption,
                role === "USER" && styles.roleOptionActive,
              ]}
              onPress={() => setRole("USER")}
            >
              <Ionicons
                name="person-outline"
                size={18}
                color={role === "USER" ? "#0F172A" : "#6B7280"}
              />
              <Text
                style={
                  role === "USER" ? styles.roleTextActive : styles.roleText
                }
              >
                Client
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.roleOption,
                role === "MECHANIC" && styles.roleOptionActive,
              ]}
              onPress={() => setRole("MECHANIC")}
            >
              <Ionicons
                name="construct-outline"
                size={18}
                color={role === "MECHANIC" ? "#0F172A" : "#6B7280"}
              />
              <Text
                style={
                  role === "MECHANIC" ? styles.roleTextActive : styles.roleText
                }
              >
                Mechanic
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Email */}
        <View style={styles.inputWrapper}>
          <Text style={styles.inputLabel}>Email</Text>
          <View style={styles.inputContainer}>
            <Ionicons name="mail-outline" size={20} color="#9CA3AF" />
            <TextInput
              style={styles.input}
              placeholder="you@example.com"
              placeholderTextColor="#9CA3AF"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
          </View>
        </View>

        {/* Password */}
        <View style={styles.inputWrapper}>
          <Text style={styles.inputLabel}>Password</Text>
          <View style={styles.inputContainer}>
            <Ionicons name="lock-closed-outline" size={20} color="#9CA3AF" />
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor="#9CA3AF"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Ionicons
                name={showPassword ? "eye-off-outline" : "eye-outline"}
                size={20}
                color="#9CA3AF"
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Forgot password (optional link) */}
        <View style={styles.forgotRow}>
          <TouchableOpacity activeOpacity={0.7}>
            <Text style={styles.forgotText}>Forgot password?</Text>
          </TouchableOpacity>
        </View>

        {/* Login Button */}
        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleLogin}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading ? (
            <View style={styles.buttonContent}>
              <Ionicons name="refresh" size={18} color="#FFFFFF" />
              <Text style={styles.buttonText}>Signing in...</Text>
            </View>
          ) : (
            <View style={styles.buttonContent}>
              <Text style={styles.buttonText}>Sign in</Text>
              <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
            </View>
          )}
        </TouchableOpacity>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Don’t have an account?</Text>
          <TouchableOpacity onPress={() => navigation.navigate("Register")}>
            <Text style={styles.link}> Sign up</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Error Modal */}
      <Modal visible={errorVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.dialogCard}>
            <View style={[styles.iconCircle, { backgroundColor: "#FEE2E2" }]}>
              <Ionicons name="alert-circle" size={28} color="#DC2626" />
            </View>
            <Text style={[styles.dialogTitle, { color: "#DC2626" }]}>
              Login Failed
            </Text>
            <Text style={styles.dialogMessage}>{errorMessage}</Text>
            <TouchableOpacity
              style={[styles.dialogButton, { backgroundColor: "#DC2626" }]}
              onPress={() => setErrorVisible(false)}
            >
              <Text style={styles.dialogButtonText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Success Modal */}
      <Modal visible={successVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.successCard}>
            {/* Icon */}
            <View style={styles.successIconWrapper}>
              <Ionicons name="checkmark" size={34} color="#16A34A" />
            </View>

            {/* Text */}
            <Text style={styles.successTitle}>Login Successful</Text>
            <Text style={styles.successSubtitle}>
              Welcome back! You’re all set to continue.
            </Text>

            {/* Button */}
            <TouchableOpacity
              style={styles.successButton}
              onPress={handleContinue}
              activeOpacity={0.85}
            >
              <Text style={styles.successButtonText}>Continue</Text>
              <Ionicons name="arrow-forward" size={18} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </KeyboardAvoidingView>
  );
}

/* ================= MODERN STYLES ================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F172A", // deep slate
    paddingHorizontal: 24,
    paddingVertical: 32,
    justifyContent: "center",
  },

  header: {
    alignItems: "center",
    marginBottom: 16,
  },
  appName: {
    fontSize: 26,
    fontWeight: "800",
    color: "#E5F0FF",
    letterSpacing: 0.5,
  },
  appTagline: {
    marginTop: 4,
    fontSize: 13,
    color: "#94A3B8",
  },

  card: {
    backgroundColor: "rgba(15, 23, 42, 0.95)",
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 22,
    shadowColor: "#000",
    shadowOpacity: 0.35,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 16 },
    elevation: 10,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.3)",
  },

  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#F9FAFB",
    textAlign: "left",
  },
  subtitle: {
    fontSize: 13,
    color: "#9CA3AF",
    marginTop: 4,
    marginBottom: 18,
  },

  /* Role Selector */
  roleContainer: {
    marginBottom: 18,
  },
  rolePill: {
    backgroundColor: "rgba(15, 23, 42, 0.8)",
    borderRadius: 999,
    padding: 4,
    flexDirection: "row",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.6)",
  },
  roleOption: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    borderRadius: 999,
    gap: 6,
  },
  roleOptionActive: {
    backgroundColor: "#FBBF24",
  },
  roleText: {
    fontSize: 13,
    color: "#9CA3AF",
    fontWeight: "500",
  },
  roleTextActive: {
    fontSize: 13,
    color: "#0F172A",
    fontWeight: "700",
  },

  /* Inputs */
  inputWrapper: {
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 12,
    color: "#E5E7EB",
    marginBottom: 6,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(15, 23, 42, 0.8)",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.7)",
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: "#F9FAFB",
    paddingVertical: 0,
  },

  forgotRow: {
    alignItems: "flex-end",
    marginTop: 2,
    marginBottom: 16,
  },
  forgotText: {
    fontSize: 12,
    color: "#93C5FD",
    fontWeight: "500",
  },

  /* Button */
  button: {
    backgroundColor: "#2563EB",
    borderRadius: 16,
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },

  /* Footer */
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 18,
  },
  footerText: {
    fontSize: 13,
    color: "#9CA3AF",
  },
  link: {
    fontSize: 13,
    color: "#93C5FD",
    fontWeight: "700",
  },

  /* Modals */
  modalOverlay: {
  flex: 1,
  backgroundColor: "rgba(2, 6, 23, 0.75)", // deep blur-like overlay
  justifyContent: "center",
  alignItems: "center",
  padding: 24,
},

successCard: {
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
  shadowOpacity: 0.4,
  shadowRadius: 30,
  shadowOffset: { width: 0, height: 20 },
  elevation: 15,
},

successIconWrapper: {
  width: 72,
  height: 72,
  borderRadius: 36,
  backgroundColor: "#DCFCE7",
  alignItems: "center",
  justifyContent: "center",
  marginBottom: 14,
},

successTitle: {
  fontSize: 20,
  fontWeight: "800",
  color: "#F9FAFB",
  marginBottom: 6,
},

successSubtitle: {
  fontSize: 14,
  color: "#94A3B8",
  textAlign: "center",
  marginBottom: 22,
  lineHeight: 20,
},

successButton: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
  backgroundColor: "#2563EB",
  paddingVertical: 14,
  paddingHorizontal: 32,
  borderRadius: 16,
  width: "100%",
},

successButtonText: {
  color: "#FFFFFF",
  fontSize: 15,
  fontWeight: "700",
},

});
