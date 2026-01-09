import React from "react";
import BottomTabs from "./BottomTabs";
import MechanicsTabs from "./MechanicsTabs";
import { useAuth } from "../context/AuthContext";

export default function RoleTabs() {
  const { user } = useAuth();
  if (!user) return null;
  return user.role === "MECHANIC" ? <MechanicsTabs /> : <BottomTabs />;
}
