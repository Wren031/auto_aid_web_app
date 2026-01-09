import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  StatusBar,
} from "react-native";
import { useAuth } from "../../../context/AuthContext";
import TopNavigation from "../../../navigation/TopNavigation";

const API_URL = "http://localhost:3000";

export default function ChatClientScreen({ navigation }) {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id && user?.role === "MECHANIC") {
      loadChats(user.id);
    }
  }, [user]);

  const loadChats = async (mechanicId) => {
    try {
      const res = await fetch(
        `${API_URL}/conversations/mechanic/${mechanicId}`
      );

      if (!res.ok) throw new Error("Failed to fetch conversations");

      const data = await res.json();
      setConversations(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Chat fetch error:", err);
      setConversations([]);
    } finally {
      setLoading(false);
    }
  };

  const openChat = (conversation) => {
    if (!conversation?.id) return;

    navigation.navigate("Chat", {
      conversationId: conversation.id,
      otherUser: conversation.user || conversation.client,
    });
  };

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  if (!conversations.length) {
    return (
      <View style={styles.loader}>
        <TopNavigation title="All Messages" />
        <Text style={{ color: "#64748B", marginTop: 16 }}>
          No conversations yet
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <TopNavigation title="All Messages" />

      <FlatList
        data={conversations}
        keyExtractor={(item) => item.id?.toString()}
        contentContainerStyle={{ paddingBottom: 16 }}
        renderItem={({ item }) => {
          const messages = item.messages || [];
          const lastMessage = messages.length ? messages[0] : null;
          const chatUser = item.user || item.client;

          return (
            <TouchableOpacity
              style={styles.card}
              activeOpacity={0.85}
              onPress={() => openChat(item)}
            >
              <Image
                source={{
                  uri:
                    chatUser?.profileImage ||
                    `https://ui-avatars.com/api/?name=${chatUser?.name || "User"}`,
                }}
                style={styles.avatar}
              />

              <View style={styles.content}>
                <View style={styles.topRow}>
                  <Text style={styles.name}>
                    {chatUser?.name || "Unknown User"}
                  </Text>

                  {lastMessage?.createdAt && (
                    <Text style={styles.time}>
                      {new Date(lastMessage.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </Text>
                  )}
                </View>

                <Text style={styles.message} numberOfLines={1}>
                  {lastMessage?.content || "No messages yet"}
                </Text>
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
  },

  card: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginTop: 12,
    padding: 14,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    boxShadow: "0px 6px 12px rgba(0,0,0,0.08)", // WEB safe
  },

  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    marginRight: 14,
    backgroundColor: "#E5E7EB",
  },

  content: {
    flex: 1,
  },

  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  name: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
  },

  time: {
    fontSize: 12,
    color: "#64748B",
  },

  message: {
    marginTop: 6,
    fontSize: 14,
    color: "#475569",
  },
});
