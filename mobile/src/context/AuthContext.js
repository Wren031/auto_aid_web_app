
import React, { createContext, useContext, useState } from "react";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";


const AuthContext = createContext();

const BASE_URL = "http://localhost:3000";


// const BASE_URL =
//   Platform.OS === "web"
//     ? "http://localhost:3000"
//     : "http://10.0.2.2:3000";

const USER_LOGIN_URL = `${BASE_URL}/auth/login`;

const MECHANIC_LOGIN_URL = `${BASE_URL}/auth/login/mechanic`;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  // const login = async (email, password) => {
  //   try {
  //     setLoading(true);

  //     const res = await fetch(USER_LOGIN_URL, {
  //       method: "POST",
  //       headers: { "Content-Type": "application/json" },
  //       body: JSON.stringify({ email, password }),
  //     });

  //     const data = await res.json();

  //     if (!res.ok) {
  //       return {
  //         success: false,
  //         message: data.message || "Invalid email or password",
  //       };
  //     }

  //     const avatarPath = data.user.avatar;

  //     const loggedInUser = {
  //       id: data.user.id,
  //       role: data.user.role || "USER",
  //       name: data.user.name || "",
  //       nickname: data.user.nickname || "",
  //       email: data.user.email || "",
  //       address: data.user.address || "",
  //       birthday: data.user.birthday || "",
  //       gender: data.user.gender || "",
  //       image: avatarPath ? `${BASE_URL}${avatarPath}` : null,
  //     };

  //     setUser(loggedInUser);
  //     return { success: true };
  //   } catch (err) {
  //     console.error("USER LOGIN ERROR:", err);
  //     return { success: false, message: "Network error" };
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const login = async (email, password) => {
  try {
    setLoading(true);

    const res = await fetch(USER_LOGIN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      return {
        success: false,
        message: data.message || "Invalid email or password",
      };
    }

    // ✅ STORE TOKEN
    await AsyncStorage.setItem("accessToken", data.accessToken);

    const avatarPath = data.user.avatar;

    const loggedInUser = {
      id: data.user.id,
      role: data.user.role || "USER",
      name: data.user.name || "",
      nickname: data.user.nickname || "",
      email: data.user.email || "",
      address: data.user.address || "",
      birthday: data.user.birthday || "",
      gender: data.user.gender || "",
      image: avatarPath ? `${BASE_URL}${avatarPath}` : null,
    };

    setUser(loggedInUser);
    return { success: true };
  } catch (err) {
    console.error("USER LOGIN ERROR:", err);
    return { success: false, message: "Network error" };
  } finally {
    setLoading(false);
  }
};



  const loginMechanic = async (email, password) => {
    try {
      setLoading(true);

      const res = await fetch(MECHANIC_LOGIN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        return {
          success: false,
          message: data.message || "Invalid email or password",
        };
      }

      const loggedInMechanic = {
        id: data.user.id,
        role: "MECHANIC",
        name: data.user.name,
        email: data.user.email,
        address: data.user.address,
        experience: data.user.experience,
        status: data.user.status,
        specialization: data.user.specialization,
        image: data.user.avatar
          ? `${BASE_URL}/uploads/${data.user.avatar}`
          : null,

      };

      setUser(loggedInMechanic);
      return { success: true };
    } catch (err) {
      console.error("MECHANIC LOGIN ERROR:", err);
      return { success: false, message: "Network error" };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        loginMechanic,
        logout,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

