import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Modal,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { getOrCreateConversation } from "../api/chat.api";
import TopNavigation from "../../navigation/TopNavigation";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import {
  getMechanicTransactions,
  acceptTransaction,
  declineTransaction,
  completeTransaction,
} from "./api/transaction_mechanic.api";

/* ===================== STATUS CONFIG ===================== */
const STATUS_CONFIG = {
  PENDING: {
    label: "Pending",
    color: "#F59E0B",
    bg: "#FFFBEB",
    icon: "time",
  },
  ACCEPTED: {
    label: "Accepted",
    color: "#2563EB",
    bg: "#EFF6FF",
    icon: "checkmark-circle",
  },
  COMPLETED: {
    label: "Completed",
    color: "#10B981",
    bg: "#ECFDF5",
    icon: "checkmark-done-circle",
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
  if (!date) return "Not set";
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const isToday = (date) => {
  if (!date) return false;
  const d = new Date(date);
  const today = new Date();
  return (
    d.getFullYear() === today.getFullYear() &&
    d.getMonth() === today.getMonth() &&
    d.getDate() === today.getDate()
  );
};

/* ===================== SCREEN ===================== */
export default function RequestDetailsScreen({ route, navigation }) {
  const { colors } = useTheme();
  const { user } = useAuth();
  const { request } = route.params ?? {};

  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [actionType, setActionType] = useState(null);

    const openChat = async () => {
      try {
        const conversation = await getOrCreateConversation({
          userId: details.user.id,       // client
          mechanicId: user.id,            // logged-in mechanic
        });

        navigation.navigate("MechanicChat", {
          conversationId: conversation.id,
          client: {
            name: details.user?.name,
          },
        });
      } catch (e) {
        console.error("Chat error:", e.message);
        alert("Unable to start chat");
      }
    };

  useEffect(() => {
    if (!user?.id || !request?.id) return;

    const load = async () => {
      try {
        const list = await getMechanicTransactions(user.id);
        const found = list.find((t) => t.id === request.id);
        setDetails(found ?? request);
      } catch {
        setDetails(request);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [user?.id, request?.id]);

  const openModal = (type) => {
    setActionType(type);
    setIsModalVisible(true);
  };

  const closeModal = () => {
    if (processing) return;
    setIsModalVisible(false);
    setActionType(null);
  };

  

  const handleAccept = async () => {
    try {
      setProcessing(true);
      await acceptTransaction(details.id);

      setDetails((prev) => ({ ...prev, status: "ACCEPTED" }));
      closeModal();

      navigation.replace("ClientLocation", {
        latitude: details.lat,
        longitude: details.lng,
        clientName: details.user?.name,
        location: details.location,
      });
      
    } catch (e) {
      console.error(e);
    } finally {
      setProcessing(false);
    }
  };

  const handleDecline = async () => {
    try {
      setProcessing(true);
      await declineTransaction(details.id);

      setDetails((prev) => ({ ...prev, status: "CANCELLED" }));
      closeModal();
      setTimeout(() => navigation.goBack(), 400);
    } catch (e) {
      console.error(e);
    } finally {
      setProcessing(false);
    }
  };

  const handleComplete = async () => {
    try {
      console.log("Completing job:", details.id);
      setProcessing(true);

      const res = await completeTransaction(details.id);
      console.log("Complete response:", res);

      setDetails((prev) => ({ ...prev, status: "COMPLETED" }));
      closeModal();
    } catch (e) {
      console.error("Complete job failed:", e);
    } finally {
      setProcessing(false);
    }
  };


  if (loading || !details) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" />
        <Text style={{ marginTop: 8 }}>Loading details…</Text>
      </View>
    );
  }

  const status = STATUS_CONFIG[details.status] ?? STATUS_CONFIG.PENDING;
  const isPending = details.status === "PENDING";
  const isAccepted = details.status === "ACCEPTED";

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <TopNavigation title="History Details" />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* OVERVIEW */}
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <Text style={[styles.title, { color: colors.text }]}>Job Overview</Text>

          <View style={styles.center}>
            <View style={[styles.statusChip, { backgroundColor: status.bg }]}>
              <Ionicons name={status.icon} size={18} color={status.color} />
              <Text style={[styles.statusText, { color: status.color }]}>
                {status.label}
              </Text>
            </View>

            <Text style={[styles.muted, { color: colors.subText }]}>
              Requested on {formatFullDate(details.createdAt)}
            </Text>
          </View>
        </View>

        {/* CLIENT & SERVICE */}
        <SectionCard
          title="Client & Service"
          colors={colors}
          items={[
            { icon: "person-outline", label: "Client", value: details.user?.name ?? "Client" },
            { icon: "briefcase-outline", label: "Service", value: details.specialization?.name ?? "Service" },
            { icon: "calendar-outline", label: "Scheduled Date", value: formatScheduleDate(details.scheduleDate) },
          ]}
        />

        {/* VEHICLE & LOCATION */}
        <SectionCard
          title="Vehicle & Location"
          colors={colors}
          items={[
            { icon: "car-outline", label: "Vehicle", value: details.car ?? "N/A" },
            { icon: "location-outline", label: "Location", value: details.location ?? "Not available" },
          ]}
        />

        {/* ADDITIONAL DETAILS */}
        <SectionCard
          title="Additional Details"
          colors={colors}
          items={[
            {
              icon: "document-text-outline",
              label: "Description",
              value: details.description ?? "No description provided",
            },
          ]}
        />
      </ScrollView>

      {/* ACTION BAR */}
      {isPending && (
        <View style={styles.actionBar}>
          <TouchableOpacity style={styles.declineBtn} onPress={() => openModal("decline")}>
            <Text style={styles.declineText}>Decline</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.acceptBtn}
            onPress={() => {
              if (!isToday(details.scheduleDate)) {
                openModal("invalidDate");
                return;
              }
              openModal("accept");
            }}
          >
            <Text style={styles.acceptText}>Accept Job</Text>
          </TouchableOpacity>
        </View>
      )}

    {isAccepted && (
      <View style={styles.actionBar}>
        <TouchableOpacity
          style={styles.chatBtn}
          onPress={openChat}
        >
          <Ionicons name="chatbubble-outline" size={18} color="#2563EB" />
          <Text style={styles.chatText}>Chat</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.acceptBtn}
          onPress={() => openModal("complete")}
        >
          <Text style={styles.acceptText}>Complete Job</Text>
        </TouchableOpacity>
      </View>
    )}



      {/* MODAL */}
      <Modal visible={isModalVisible} transparent animationType="fade">
        <Pressable style={styles.dialogOverlay} onPress={closeModal}>
          <Pressable style={styles.dialog} onPress={() => {}}>
            <Ionicons
              name="alert-circle-outline"
              size={36}
              color="#F59E0B"
              style={{ marginBottom: 12 }}
            />

            <Text style={styles.dialogTitle}>
              {actionType === "accept" && "Accept Job"}
              {actionType === "decline" && "Decline Job"}
              {actionType === "complete" && "Complete Job"}
              {actionType === "invalidDate" && "Invalid Schedule"}
            </Text>

            <Text style={styles.dialogText}>
              {actionType === "accept" && "Are you sure you want to accept this job?"}
              {actionType === "decline" && "Are you sure you want to decline this job?"}
              {actionType === "complete" && "Are you sure you want to complete this job?"}
              {actionType === "invalidDate" &&
                "This job cannot be accepted because the scheduled date is not today."}
            </Text>

            <View style={styles.dialogActions}>
              <TouchableOpacity style={styles.dialogCancel} onPress={closeModal}>
                <Text style={styles.dialogCancelText}>Cancel</Text>
              </TouchableOpacity>

              {actionType !== "invalidDate" && (
                <TouchableOpacity
                  style={styles.dialogConfirm}
                  onPress={
                    actionType === "accept"
                      ? handleAccept
                      : actionType === "decline"
                      ? handleDecline
                      : handleComplete
                  }
                >
                  {processing ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.dialogConfirmText}>Confirm</Text>
                  )}
                </TouchableOpacity>
              )}
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

/* ===================== SECTION CARD ===================== */
const SectionCard = ({ title, items, colors }) => (
  <View style={[styles.card, { backgroundColor: colors.card }]}>
    <Text style={[styles.title, { color: colors.text }]}>{title}</Text>

    {items.map((item, i) => (
      <View key={i} style={styles.row}>
        <Ionicons name={item.icon} size={20} color={colors.primary} />
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>{item.label}</Text>
          <Text style={styles.value}>{item.value}</Text>
        </View>
      </View>
    ))}
  </View>
);

/* ===================== STYLES ===================== */
const styles = StyleSheet.create({
  container: { flex: 1 },
  loader: { flex: 1, justifyContent: "center", alignItems: "center" },
  scrollContent: { padding: 16, paddingBottom: 140 },

  card: {
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    elevation: 4,
  },

  title: { fontSize: 16, fontWeight: "700", marginBottom: 12 },
  muted: { fontSize: 13, marginTop: 6 },
  center: { alignItems: "center", gap: 8 },

  statusChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
  },

  statusText: { fontWeight: "600" },

  row: { flexDirection: "row", gap: 12, marginBottom: 14 },
  label: { fontSize: 12, opacity: 0.6 },
  value: { fontSize: 15, fontWeight: "600" },

  actionBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    flexDirection: "row",
    gap: 12,
    backgroundColor: "#fff",
    elevation: 12,
  },

  declineBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#EF4444",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  declineText: { color: "#EF4444", fontWeight: "700" },

  acceptBtn: {
    flex: 1,
    backgroundColor: "#10B981",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  acceptText: { color: "#fff", fontWeight: "700" },

  dialogOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    padding: 24,
  },
  dialog: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 24,
  },

  dialogTitle: { fontSize: 18, fontWeight: "700", marginBottom: 8 },
  dialogText: { fontSize: 14, opacity: 0.7, marginBottom: 20 },

  dialogActions: { flexDirection: "row", gap: 12 },
  dialogCancel: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
  },
  dialogCancelText: { fontWeight: "600" },

  dialogConfirm: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#10B981",
    alignItems: "center",
  },
  dialogConfirmText: { color: "#fff", fontWeight: "700" },
  chatBtn: {
  flex: 1,
  borderWidth: 1,
  borderColor: "#2563EB",
  paddingVertical: 14,
  borderRadius: 12,
  alignItems: "center",
  flexDirection: "row",
  justifyContent: "center",
  gap: 6,
},

chatText: {
  color: "#2563EB",
  fontWeight: "700",
},

});
