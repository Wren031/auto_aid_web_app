

const BASE_URL = "http://localhost:3000";

export const getMechanicTransactions = async (mechanicId) => {
  const res = await fetch(
    `${BASE_URL}/transactions/mechanic/${mechanicId}`
  );

  if (!res.ok) {
    throw new Error("Failed to fetch mechanic transactions");
  }

  return await res.json();
};

export const acceptTransaction = async (transactionId) => {
  const res = await fetch(
    `${BASE_URL}/transactions/${transactionId}/accept`,
    {
      method: "PATCH",
    }
  );

  if (!res.ok) {
    throw new Error("Failed to accept transaction");
  }

  return await res.json();
};

export const declineTransaction = async (transactionId) => {
  const res = await fetch(
    `${BASE_URL}/transactions/${transactionId}/decline`,
    {
      method: "PATCH",
    }
  );

  if (!res.ok) {
    throw new Error("Failed to decline transaction");
  }

  return await res.json();
};

export const completeTransaction = async (transactionId) => {
  const res = await fetch(
    `http://localhost:3000/transactions/${transactionId}/complete`,
    { method: "PATCH" }
  );

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "Failed to complete transaction");
  }

  return res.json();
};



export const updateMechanicStatus = async (mechanicId, status) => {
  console.log("SENDING STATUS:", status, typeof status); // 👈 DEBUG

  const res = await fetch(
    `http://localhost:3000/mechanics/${mechanicId}/status`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        status: String(status), // ✅ FORCE STRING
      }),
    }
  );

  if (!res.ok) {
    const error = await res.json();
    throw error;
  }

  return res.json();
};

