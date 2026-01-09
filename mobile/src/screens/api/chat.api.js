const BASE_URL = "http://localhost:3000";

export const getMessages = async (conversationId) => {
  const res = await fetch(`${BASE_URL}/messages/${conversationId}`);
  if (!res.ok) throw new Error("Failed to load messages");
  return res.json();
};

export const sendMessage = async ({
  conversationId,
  senderId,
  senderRole,
  content,
}) => {
  const res = await fetch(`${BASE_URL}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      conversationId,
      senderId,
      senderRole,
      content,
    }),
  });

  if (!res.ok) throw new Error("Failed to send message");
  return res.json();
};

export const getOrCreateConversation = async ({ userId, mechanicId }) => {
  const response = await fetch(`${BASE_URL}/conversations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, mechanicId }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to create conversation");
  }

  return response.json();
};
