import API from "./api";

const BASE_URL = "http://localhost:3000";

export async function getSpecializations() {
  const res = await fetch(`${BASE_URL}/specializations`);

  if (!res.ok) {
    throw new Error("Failed to fetch specializations");
  }

  return res.json();
}
