import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
  Platform,
  SafeAreaView,
  Modal,
  Pressable,
  TextInput,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import TopNavigation from "../../navigation/TopNavigation";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { submitMechanicRating } from "../api/mechanicRating.api";
import {
  getUserTransactions,
  cancelTransaction,
} from "../api/transaction.api";

const STATUS_CONFIG = {
  PENDING: {
    label: "Pending",
    color: "#F59E0B",
    bg: "#FFFBEB",
    icon: "time",
  },
  ACCEPTED: {
    label: "Accepted",
    color: "#3B82F6",
    bg: "#EFF6FF",
    icon: "checkmark-done",
  },
  COMPLETED: {
    label: "Completed",
    color: "#10B981",
    bg: "#ECFDF5",
    icon: "checkmark-circle",
  },
  CANCELLED: {
    label: "Cancelled",
    color: "#EF4444",
    bg: "#FEF2F2",
    icon: "close-circle",
  },
};

/* ===================== HELPERS ===================== */
const formatFullDate = (date) =>
  new Date(date).toLocaleString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

const formatScheduleDate = (date) => {
  if (!date) return "Not scheduled";
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

/* ===================== SCREEN ===================== */
export default function HistoryDetails({ route, navigation }) {
  const { colors } = useTheme();
  const { user } = useAuth();
  const { item } = route.params ?? {};

  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [showDialog, setShowDialog] = useState(false);


  const openRatingModal = () => {
    if (hasRated) {
      alert("You already rated this mechanic.");
      return;
    }
    setShowRatingModal(true);
  };


  /* ⭐ Rating state */
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submittingRating, setSubmittingRating] = useState(false);

  /* ---------- FETCH DETAILS ---------- */
  useEffect(() => {
    if (!user?.id || !item?.id) return;

    const load = async () => {
      try {
        const list = await getUserTransactions(user.id);
        const found = list.find((t) => t.id === item.id);
        setDetails(found ?? null);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [user?.id, item?.id]);
  

  const confirmCancel = async () => {
    try {
      setCancelling(true);
      await cancelTransaction(details.id);
      setShowDialog(false);
      navigation.goBack();
    } catch (error) {
      console.error(error);
      setShowDialog(false);
    } finally {
      setCancelling(false);
    }
  };

  const submitRating = async () => {
    if (!rating || !details?.mechanic) return;

    try {
      setSubmittingRating(true);

      await submitMechanicRating({
        userId: user.id,
        mechanicId: details.mechanic.id,
        transactionId: details.id,
        rating,
        comment,
      });

      setShowRatingModal(false);
      setRating(0);
      setComment("");

    } catch (e) {
      console.error("Rating error:", e.message);
      alert(e.message);
    } finally {
      setSubmittingRating(false);
    }
  };


  if (loading || !details) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" />
        <Text>Loading details...</Text>
      </View>
    );
  }

  const status =
    STATUS_CONFIG[details.status] ?? {
      label: "Unknown",
      color: "#6B7280",
      bg: "#F3F4F6",
      icon: "help-circle",
    };

  const isPending = details.status === "PENDING";
  const isCompleted = details.status === "COMPLETED";
  const hasRated = Boolean(details.rating);


  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <TopNavigation title="History Details" />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* ===================== OVERVIEW ===================== */}
        <View style={[styles.sectionCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Request Overview
          </Text>

          <View style={styles.overviewContent}>
            <View style={[styles.statusChip, { backgroundColor: status.bg }]}>
              <Ionicons name={status.icon} size={18} color={status.color} />
              <Text style={[styles.statusText, { color: status.color }]}>
                {status.label}
              </Text>
            </View>

            <Text style={[styles.date, { color: colors.subText }]}>
              Requested on {formatFullDate(details.createdAt)}
            </Text>
          </View>
        </View>

        {/* ===================== SERVICE INFORMATION ===================== */}
        <SectionCard
          title="Service Information"
          colors={colors}
          items={[
            {
              icon: "construct-outline",
              label: "Mechanic",
              value: details.mechanic
                ? `${details.mechanic.firstName} ${details.mechanic.lastName}`
                : "Unassigned",
            },
            {
              icon: "briefcase-outline",
              label: "Service Type",
              value: details.specialization?.name ?? "Service",
            },
            {
              icon: "calendar-outline",
              label: "Scheduled Date",
              value: formatScheduleDate(details.scheduleDate),
            },
          ]}
        />

        {/* ===================== VEHICLE & LOCATION ===================== */}
        <SectionCard
          title="Vehicle & Location"
          colors={colors}
          items={[
            {
              icon: "car-outline",
              label: "Vehicle",
              value: details.car ?? "N/A",
            },
            {
              icon: "location-outline",
              label: "Location",
              value: details.location ?? "Not available",
            },
          ]}
        />

        {/* ===================== ADDITIONAL DETAILS ===================== */}
        <SectionCard
          title="Additional Details"
          colors={colors}
          items={[
            {
              icon: "document-text-outline",
              label: "Description",
              value: details.description ?? "No description provided",
              multiline: true,
            },
          ]}
        />
      </ScrollView>

      {/* ===================== ACTION BAR ===================== */}
      {isPending && (
        <View style={styles.actionBar}>
          <TouchableOpacity style={styles.cancelButton} onPress={() => setShowDialog(true)}>
            <Ionicons name="close-circle-outline" size={20} color="#EF4444" />
            <Text style={styles.cancelText}>Cancel Request</Text>
          </TouchableOpacity>
        </View>
      )}

      {isCompleted && details.mechanic && (
        <View style={styles.actionBar}>
          <TouchableOpacity
            style={[
              styles.rateButton,
              hasRated && { opacity: 0.5 },
            ]}
            disabled={hasRated}
            onPress={openRatingModal}
          >
            <Ionicons
              name={hasRated ? "checkmark-circle-outline" : "star-outline"}
              size={20}
              color="#F59E0B"
            />
            <Text style={styles.rateText}>
              {hasRated ? "Already Rated" : "Rate this Mechanic"}
            </Text>
          </TouchableOpacity>
        </View>
      )}



      {/* ===================== RATING MODAL ===================== */}
      <Modal visible={showRatingModal} transparent animationType="fade">
        <Pressable style={styles.dialogOverlay} onPress={() => setShowRatingModal(false)}>
          <View style={styles.ratingCard}>
            <Text style={styles.dialogTitle}>Rate Mechanic</Text>

            <View style={styles.starRow}>
              {[1, 2, 3, 4, 5].map((s) => (
                <TouchableOpacity key={s} onPress={() => setRating(s)}>
                  <Ionicons
                    name={rating >= s ? "star" : "star-outline"}
                    size={32}
                    color="#F59E0B"
                  />
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              placeholder="Leave a comment (optional)"
              value={comment}
              onChangeText={setComment}
              style={styles.commentInput}
              multiline
            />

            <TouchableOpacity
              style={[styles.submitButton, !rating && { opacity: 0.5 }]}
              disabled={!rating || submittingRating}
              onPress={submitRating}
            >
              {submittingRating ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.submitText}>Submit Rating</Text>
              )}
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>

      {/* ===================== CANCEL CONFIRM MODAL ===================== */}
<Modal visible={showDialog} transparent animationType="fade">
  <Pressable
    style={styles.dialogOverlay}
    onPress={() => setShowDialog(false)}
  >
    <View style={styles.dialogBox}>
      <Text style={styles.dialogTitle}>Cancel Request</Text>
      <Text style={styles.dialogMessage}>
        Are you sure you want to cancel this request?
      </Text>

      <View style={styles.dialogActions}>
        <TouchableOpacity
          style={styles.dialogCancelBtn}
          onPress={() => setShowDialog(false)}
          disabled={cancelling}
        >
          <Text style={styles.dialogCancelText}>No</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.dialogConfirmBtn}
          onPress={confirmCancel}
          disabled={cancelling}
        >
          {cancelling ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.dialogConfirmText}>Yes, Cancel</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  </Pressable>
</Modal>

    </SafeAreaView>
  );
}


const SectionCard = ({ title, items, colors }) => (
  <View style={[styles.sectionCard, { backgroundColor: colors.card }]}>
    <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>

    {items.map((item, index) => (
      <View key={index} style={styles.itemRow}>
        <Ionicons name={item.icon} size={20} color={colors.primary} style={styles.itemIcon} />
        <View style={styles.itemContent}>
          <Text style={[styles.itemLabel, { color: colors.subText }]}>
            {item.label}
          </Text>
          <Text style={[styles.itemValue, { color: colors.text }]}>
            {item.value}
          </Text>
        </View>
      </View>
    ))}
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 160 },
  loader: { flex: 1, justifyContent: "center", alignItems: "center" },

  sectionCard: {
    borderRadius: 14,
    padding: 18,
    marginBottom: 20,
    elevation: 3,
  },

  sectionTitle: { fontSize: 16, fontWeight: "700", marginBottom: 12 },

  overviewContent: { alignItems: "center", gap: 6 },

  statusChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
  },

  statusText: { fontSize: 14, fontWeight: "600" },
  date: { fontSize: 13, opacity: 0.6 },

  itemRow: {
    flexDirection: "row",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.05)",
  },

  itemIcon: { marginRight: 14 },
  itemContent: { flex: 1 },

  itemLabel: { fontSize: 11, opacity: 0.6 },
  itemValue: { fontSize: 15, fontWeight: "500" },

  actionBar: {
    position: "absolute",
    bottom: 16,
    left: 16,
    right: 16,
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 16,
    elevation: 8,
  },

  cancelButton: {
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "rgba(239,68,68,0.12)",
  },

  cancelText: { color: "#EF4444", fontWeight: "600" },

  rateButton: {
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "rgba(245,158,11,0.15)",
  },

  rateText: { color: "#F59E0B", fontWeight: "600" },

  dialogOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    padding: 24,
  },

  ratingCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
  },

  dialogTitle: { fontSize: 18, fontWeight: "700", marginBottom: 16 },

  starRow: { flexDirection: "row", gap: 8, marginBottom: 16 },

  commentInput: {
    width: "100%",
    minHeight: 80,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    padding: 10,
    marginBottom: 16,
    textAlignVertical: "top",
  },

  submitButton: {
    backgroundColor: "#F59E0B",
    paddingVertical: 12,
    borderRadius: 10,
    width: "100%",
    alignItems: "center",
  },

  submitText: { color: "#fff", fontWeight: "700" },

  dialogBox: {
  backgroundColor: "#fff",
  borderRadius: 16,
  padding: 20,
},

dialogMessage: {
  color: "#555",
  marginBottom: 20,
  fontSize: 14,
},

dialogActions: {
  flexDirection: "row",
  justifyContent: "flex-end",
  gap: 12,
},

dialogCancelBtn: {
  paddingVertical: 10,
  paddingHorizontal: 14,
},

dialogCancelText: {
  color: "#555",
  fontWeight: "600",
},

dialogConfirmBtn: {
  backgroundColor: "#EF4444",
  paddingVertical: 10,
  paddingHorizontal: 14,
  borderRadius: 8,
},

dialogConfirmText: {
  color: "#fff",
  fontWeight: "700",
},

});
