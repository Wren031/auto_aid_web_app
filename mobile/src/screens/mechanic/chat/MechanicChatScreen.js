import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import TopNavigation from "../../../navigation/TopNavigation";
import { useAuth } from "../../../context/AuthContext";
import { getMessages, sendMessage } from "../../api/chat.api";

export default function MechanicChatScreen({ route }) {
  const { conversationId, client } = route.params;
  const { user } = useAuth(); // logged-in mechanic

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  const listRef = useRef(null);

  /* ---------- LOAD MESSAGES ---------- */
  useEffect(() => {
    if (conversationId) {
      loadMessages();
    }
  }, [conversationId]);

  const loadMessages = async () => {
    try {
      const data = await getMessages(conversationId);
      setMessages(data);
    } catch (e) {
      console.error("Load messages error:", e.message);
    }
  };

  /* ---------- SEND MESSAGE ---------- */
  const handleSend = async () => {
    if (!text.trim()) return;

    const payload = {
      conversationId,
      senderId: user.id,
      senderRole: "MECHANIC", // 👈 IMPORTANT
      content: text,
    };

    setText("");
    setSending(true);

    try {
      const msg = await sendMessage(payload);
      setMessages((prev) => [...prev, msg]);

      setTimeout(() => {
        listRef.current?.scrollToEnd({ animated: true });
      }, 100);
    } catch (e) {
      console.error("Send error:", e.message);
    } finally {
      setSending(false);
    }
  };

  /* ---------- RENDER MESSAGE ---------- */
  const renderItem = ({ item }) => {
    const isMine = item.senderId === user.id;

    return (
      <View
        style={[
          styles.bubble,
          isMine ? styles.mine : styles.other,
        ]}
      >
        <Text
          style={[
            styles.message,
            !isMine && { color: "#111" },
          ]}
        >
          {item.content}
        </Text>

        <Text
          style={[
            styles.time,
            !isMine && { color: "#6B7280" },
          ]}
        >
          {new Date(item.createdAt).toLocaleTimeString()}
        </Text>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <TopNavigation title={client?.name ?? "Client Chat"} />

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        onContentSizeChange={() =>
          listRef.current?.scrollToEnd({ animated: true })
        }
      />

      {/* INPUT */}
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Type a message"
          value={text}
          onChangeText={setText}
        />

        <TouchableOpacity
          onPress={handleSend}
          disabled={sending || !text.trim()}
          style={[
            styles.sendBtn,
            (!text.trim() || sending) && { opacity: 0.5 },
          ]}
        >
          <Ionicons name="send" size={20} color="#fff" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

/* ---------- STYLES ---------- */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F3F4F6" },

  list: { padding: 16 },

  bubble: {
    maxWidth: "75%",
    padding: 12,
    borderRadius: 14,
    marginBottom: 10,
  },

  mine: {
    alignSelf: "flex-end",
    backgroundColor: "#16A34A", // green for mechanic
  },

  other: {
    alignSelf: "flex-start",
    backgroundColor: "#E5E7EB",
  },

  message: {
    color: "#fff",
    fontSize: 15,
  },

  time: {
    fontSize: 10,
    color: "#DCFCE7",
    marginTop: 4,
    textAlign: "right",
  },

  inputRow: {
    flexDirection: "row",
    padding: 10,
    backgroundColor: "#fff",
    alignItems: "center",
  },

  input: {
    flex: 1,
    backgroundColor: "#F1F5F9",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },

  sendBtn: {
    marginLeft: 8,
    backgroundColor: "#16A34A",
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: "center",
    alignItems: "center",
  },
});
