import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";

import HomeScreen from "../screens/client/tabs/HomeScreen";
import FavoriteScreen from "../screens/client/tabs/FavoriteScreen";
import HistoryScreen from "../screens/client/tabs/HistoryScreen";
import ProfileScreen from "../screens/client/tabs/ProfileScreen";
import EventsScreen from "../screens/client/tabs/EventsScreen";

const Tab = createBottomTabNavigator();

export default function BottomTabs() {
  const { theme, colors } = useTheme();
  const isDark = theme === "dark";

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,

        tabBarIcon: ({ color, size, focused }) => {
          let iconName;

          switch (route.name) {
            case "Home":
              iconName = focused ? "home" : "home-outline";
              break;
            case "Favorite":
              iconName = focused ? "heart" : "heart-outline";
              break;
            case "History":
              iconName = focused ? "time" : "time-outline";
              break;
            case "Events": 
              iconName = focused ? "calendar" : "calendar-outline";
              break;
            case "Profile":
              iconName = focused ? "person" : "person-outline";
              break;
            default:
              iconName = "ellipse-outline";
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },

        /* ===== THEME COLORS ===== */
        tabBarActiveTintColor: isDark ? "#60A5FA" : "#2563eb",
        tabBarInactiveTintColor: colors.subText,

        tabBarStyle: {
          height: 70,
          paddingBottom: 8,
          paddingTop: 8,
          borderTopWidth: 0,
          backgroundColor: colors.card,

          shadowColor: "#000",
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: isDark ? 0.4 : 0.1,
          shadowRadius: 8,
          elevation: 10,
        },

        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "600",
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Favorite" component={FavoriteScreen} />
      <Tab.Screen name="History" component={HistoryScreen} />
      <Tab.Screen name="Events" component={EventsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
