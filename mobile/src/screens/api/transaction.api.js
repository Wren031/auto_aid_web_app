const API_URL = "http://localhost:3000";

export async function createTransaction(payload) {
  const response = await fetch(`${API_URL}/transactions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to create transaction");
  }

  return response.json();
}


export async function getUserTransactions(userId) {
  const res = await fetch(`${API_URL}/transactions/user/${userId}`);
  if (!res.ok) throw new Error("Failed to fetch history");
  return res.json();
}


export async function cancelTransaction(transactionId) {
  const url = `${API_URL}/transactions/${transactionId}/cancel`;
  console.log("CANCEL URL:", url);

  const res = await fetch(url, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
  });

  const data = await res.json().catch(() => null);
  console.log("CANCEL RESPONSE:", res.status, data);

  if (!res.ok) {
    throw new Error(data?.message || "Failed to cancel transaction");
  }

  return data;
}


