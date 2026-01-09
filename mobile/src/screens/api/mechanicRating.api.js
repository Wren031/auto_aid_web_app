const BASE_URL = "http://localhost:3000";

export async function createMechanicRating(payload) {
  const res = await fetch(`${BASE_URL}/ratings`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || "Failed to submit rating");
  }

  return res.json();
}

export async function getMechanicRatingSummary(mechanicId) {
  const res = await fetch(
    `${BASE_URL}/ratings/mechanic/${mechanicId}`
  );

  if (!res.ok) {
    throw new Error("Failed to fetch mechanic ratings");
  }

  return res.json();
}
