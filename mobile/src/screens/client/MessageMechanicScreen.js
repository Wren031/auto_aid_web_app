import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  FlatList,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import TopNavigation from "../../navigation/TopNavigation";
import { useTheme } from "../../context/ThemeContext";

export default function MessageMechanicScreen({ route }) {
  const { mechanic } = route.params;
  const { colors } = useTheme();

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    {
      id: "1",
      text: `Hello! I'm ${mechanic.name}. How can I help you today?`,
      sender: "mechanic",
    },
  ]);

  const handleSend = () => {
    if (!message.trim()) return;

    const userMessage = {
      id: Date.now().toString(),
      text: message,
      sender: "user",
    };

    setMessages((prev) => [...prev, userMessage]);
    setMessage("");

    setTimeout(() => {
      const mechanicReply = {
        id: (Date.now() + 1).toString(),
        text:
          mechanic.reply ||
          "Thanks for your message. I will get back to you shortly.",
        sender: "mechanic",
      };

      setMessages((prev) => [...prev, mechanicReply]);
    }, 1000);
  };

  const renderItem = ({ item }) => {
    const isUser = item.sender === "user";

    return (
      <View
        style={[
          styles.bubble,
          isUser ? styles.userBubble : styles.mechanicBubble,
        ]}
      >
        <Text
          style={[
            styles.bubbleText,
            { color: isUser ? "#fff" : "#000" },
          ]}
        >
          {item.text}
        </Text>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <TopNavigation title={`Message ${mechanic.name}`} />

      <KeyboardAvoidingView
        style={styles.chatContainer}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* Chat Messages */}
        <FlatList
          data={messages}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messages}
        />

        {/* Input */}
        <View style={[styles.inputContainer, { backgroundColor: colors.card }]}>
          <TextInput
            style={[styles.input, { color: colors.text }]}
            placeholder="Type your message..."
            placeholderTextColor={colors.subText}
            value={message}
            onChangeText={setMessage}
          />

          <TouchableOpacity onPress={handleSend} style={styles.sendButton}>
            <Ionicons name="send" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  chatContainer: {
    flex: 1,
  },

  messages: {
    padding: 16,
  },

  bubble: {
    maxWidth: "75%",
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
  },

  userBubble: {
    backgroundColor: "#4A36FF",
    alignSelf: "flex-end",
    borderBottomRightRadius: 2,
  },

  mechanicBubble: {
    backgroundColor: "#E5E7EB",
    alignSelf: "flex-start",
    borderBottomLeftRadius: 2,
  },

  bubbleText: {
    fontSize: 14,
    lineHeight: 18,
  },

  inputContainer: {
    flexDirection: "row",
    padding: 10,
    alignItems: "center",
  },

  input: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    fontSize: 14,
  },

  sendButton: {
    backgroundColor: "#4A36FF",
    marginLeft: 10,
    padding: 12,
    borderRadius: 8,
  },
});
