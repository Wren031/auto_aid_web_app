import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import { BASE_URL } from "./config";

// const BASE_URL =
//   Platform.OS === "web"
//     ? "c"
//     : "http://10.0.2.2:3000";

const getAuthHeaders = async () => {
  const token = await AsyncStorage.getItem("accessToken");

  if (!token) {
    throw new Error("User not authenticated");
  }

  return {
    Authorization: `Bearer ${token}`,
  };
};

export async function checkFavorite(mechanicId) {
  const res = await fetch(
    `${BASE_URL}/favorites/${mechanicId}/check`,
    {
      headers: await getAuthHeaders(),
    }
  );

  if (!res.ok) {
    throw new Error("Failed to check favorite");
  }

  return res.json(); // { isFavorite: boolean }
}

export async function getMyFavorites() {
  const res = await fetch(`${BASE_URL}/favorites`, {
    headers: await getAuthHeaders(),
  });

  if (!res.ok) {
    throw new Error("Failed to load favorites");
  }

  return res.json();
}

export async function addFavorite(mechanicId) {
  const res = await fetch(`${BASE_URL}/favorites/${mechanicId}`, {
    method: "POST",
    headers: await getAuthHeaders(),
  });

  if (res.status === 409) {
    return { alreadyFavorite: true };
  }

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.message || "Failed to add favorite");
  }

  return res.json();
}

export async function removeFavorite(mechanicId) {
  const res = await fetch(`${BASE_URL}/favorites/${mechanicId}`, {
    method: "DELETE",
    headers: await getAuthHeaders(),
  });

  if (!res.ok) {
    throw new Error("Failed to remove favorite");
  }

  return res.json();
}
