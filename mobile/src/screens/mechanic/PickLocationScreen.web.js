import React, { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import MapView, { Marker } from "react-native-maps";
import * as Location from "expo-location";
import { Ionicons } from "@expo/vector-icons";

export default function PickLocationScreen({ navigation }) {
  const mapRef = useRef(null);
  const [coords, setCoords] = useState(null);

  useEffect(() => {
    locateMe();
  }, []);

  // 🔥 LOCATE ME BUTTON
  const locateMe = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") return;

    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.BestForNavigation,
    });

    const { latitude, longitude } = location.coords;

    setCoords({ latitude, longitude });

    mapRef.current?.animateToRegion({
      latitude,
      longitude,
      latitudeDelta: 0.005,
      longitudeDelta: 0.005,
    });
  };

  // ✅ CONFIRM LOCATION
  const confirmLocation = async () => {
    const result = await Location.reverseGeocodeAsync(coords);

    let address = "Unknown location";
    if (result.length > 0) {
      const place = result[0];
      address = [
        place.name,
        place.street,
        place.city || place.municipality,
        place.region || place.state,
        place.country,
      ]
        .filter(Boolean)
        .join(", ");
    }

    navigation.navigate("GetAppointment", {
      pickedLocation: {
        latitude: coords.latitude,
        longitude: coords.longitude,
        address,
      },
    });
  };

  if (!coords) return null;

  return (
    <View style={{ flex: 1 }}>
      <MapView
        ref={mapRef}
        style={{ flex: 1 }}
        mapType="none"
        initialRegion={{
          latitude: coords.latitude,
          longitude: coords.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        onPress={(e) => setCoords(e.nativeEvent.coordinate)}
      >
        <Marker coordinate={coords} draggable />
      </MapView>

      {/* LOCATE ME */}
      <TouchableOpacity style={styles.locateBtn} onPress={locateMe}>
        <Ionicons name="locate" size={22} color="#fff" />
      </TouchableOpacity>

      {/* CONFIRM */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.confirmBtn} onPress={confirmLocation}>
          <Text style={styles.confirmText}>Confirm Location</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  locateBtn: {
    position: "absolute",
    right: 20,
    bottom: 120,
    backgroundColor: "#2563EB",
    padding: 14,
    borderRadius: 30,
  },
  footer: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
  },
  confirmBtn: {
    backgroundColor: "#2563EB",
    padding: 16,
    borderRadius: 18,
    alignItems: "center",
  },
  confirmText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 16,
  },
});
