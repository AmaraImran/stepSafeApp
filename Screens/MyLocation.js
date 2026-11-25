import React, { useEffect, useRef, useState } from "react";
import {
  Text,
  View,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Share,
  Alert,
} from "react-native";
import * as Location from "expo-location";
import { WebView } from "react-native-webview";

const MyLocation = () => {
  const [locationData, setLocationData] = useState(null);
  const [startCoords, setStartCoords] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  const webViewRef = useRef(null);
  const subscriptionRef = useRef(null);
  const [address, setAddress] = useState(null);
  const lastLookupRef = useRef(null);

  useEffect(() => {
    let mounted = true;

    const startTracking = async () => {
      try {
        const { status } =
          await Location.requestForegroundPermissionsAsync();

        if (status !== "granted") {
          if (mounted) {
            setErrorMsg("Permission to access location was denied");
          }
          return;
        }

        const currentLocation =
          await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.High,
          });

        if (mounted) {
          setStartCoords(currentLocation.coords);
          setLocationData(currentLocation.coords);
        } else {
          return;
        }

        const subscription =
          await Location.watchPositionAsync(
            {
              accuracy: Location.Accuracy.High,
              timeInterval: 2000,
              distanceInterval: 5,
            },
            (newLocation) => {
              if (mounted) {
                setLocationData(newLocation.coords);
              }
            }
          );

        // The screen may have closed while the watcher was starting
        if (!mounted) {
          subscription.remove();
          return;
        }
        subscriptionRef.current = subscription;
      } catch (error) {
        if (mounted) {
          setErrorMsg("Unable to get your location. Please try again.");
        }
      }
    };

    startTracking();

    return () => {
      mounted = false;
      subscriptionRef.current?.remove();
    };
  }, []);

  // Update marker when GPS location changes
  useEffect(() => {
    if (locationData && mapLoaded) {
      const { latitude, longitude } = locationData;

      webViewRef.current?.injectJavaScript(`
        updateUserLocation(${latitude}, ${longitude}, ${locationData.accuracy ?? 0});
        true;
      `);
    }
  }, [locationData, mapLoaded]);

  // Look up the address again only after moving about 100 m,
  // and at most once every 15 seconds
  useEffect(() => {
    if (!locationData) return;

    const { latitude, longitude } = locationData;
    const last = lastLookupRef.current;

    if (last) {
      const moved =
        Math.abs(latitude - last.latitude) > 0.001 ||
        Math.abs(longitude - last.longitude) > 0.001;
      if (!moved || Date.now() - last.time < 15000) return;
    }

    const lookup = { latitude, longitude, time: Date.now() };
    lastLookupRef.current = lookup;
    setAddress(null); // do not show the old address for a new place

    Location.reverseGeocodeAsync({ latitude, longitude })
      .then(([place]) => {
        if (lastLookupRef.current !== lookup) return;

        const parts = [
          place?.name,
          place?.street,
          place?.district,
          place?.city,
        ].filter(Boolean);

        setAddress([...new Set(parts)].join(", ") || "Address not found");
      })
      .catch(() => {
        if (lastLookupRef.current === lookup) {
          setAddress("Address not available");
        }
      });
  }, [locationData]);

  const shareLocation = async () => {
    const { latitude, longitude } = locationData;
    const link = `https://www.google.com/maps?q=${latitude},${longitude}`;

    try {
      await Share.share({
        message: `This is my location at ${new Date().toLocaleTimeString()}: ${link}`,
      });
    } catch (error) {
      Alert.alert("Error", "Could not share your location.");
    }
  };

  const recenterMap = () => {
    webViewRef.current?.injectJavaScript(`
      recenter();
      true;
    `);
  };

  // Built from the first location only, so the map does not reload
  const mapHTML = startCoords
    ? `
      <!DOCTYPE html>
      <html>
      <head>
        <meta name="viewport"
          content="width=device-width, initial-scale=1.0, maximum-scale=1.0">

        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
        />

        <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>

        <style>
          html, body, #map {
            height: 100%;
            width: 100%;
            margin: 0;
            padding: 0;
          }
        </style>
      </head>

      <body>
        <div id="map"></div>

        <script>
          const initialLat = ${startCoords.latitude};
          const initialLon = ${startCoords.longitude};

          const map = L.map('map').setView(
            [initialLat, initialLon], 16
          );

          L.tileLayer(
            'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
            {
              maxZoom: 19,
              attribution: '&copy; OpenStreetMap contributors'
            }
          ).addTo(map);

          const userMarker = L.marker([
            initialLat,
            initialLon
          ]).addTo(map);

          userMarker.bindPopup("You are here");

          // Shaded circle shows how uncertain the position is
          const accuracyCircle = L.circle([initialLat, initialLon], {
            radius: ${startCoords.accuracy ?? 0},
            color: '#4361EE',
            weight: 1,
            fillOpacity: 0.12
          }).addTo(map);

          // Follow the user until they drag the map
          let follow = true;
          map.on('dragstart', () => { follow = false; });

          function updateUserLocation(lat, lon, accuracy) {
            userMarker.setLatLng([lat, lon]);
            accuracyCircle.setLatLng([lat, lon]);
            accuracyCircle.setRadius(accuracy);
            if (follow) map.panTo([lat, lon]);
          }

          function recenter() {
            follow = true;
            map.panTo(userMarker.getLatLng());
          }
        </script>
      </body>
      </html>
    `
    : "";

  if (errorMsg) {
    return (
      <View style={styles.center}>
        <Text>{errorMsg}</Text>
      </View>
    );
  }

  if (!startCoords) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Getting your location...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <WebView
        ref={webViewRef}
        originWhitelist={["*"]}
        source={{ html: mapHTML }}
        javaScriptEnabled
        domStorageEnabled
        onLoadEnd={() => setMapLoaded(true)}
        style={styles.map}
      />

      {/* Below the map, so the map credit stays visible */}
      <View style={styles.panel}>
        <Text style={styles.label}>YOU ARE NEAR</Text>
        <Text style={styles.address}>{address || "Finding address..."}</Text>
        {locationData.accuracy != null && (
          <Text style={styles.accuracy}>
            Accuracy: about {Math.round(locationData.accuracy)} m
          </Text>
        )}

        <TouchableOpacity style={styles.shareButton} onPress={shareLocation}>
          <Text style={styles.shareText}>Share My Location</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.recenterButton} onPress={recenterMap}>
          <Text style={styles.recenterText}>Recenter Map</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  panel: {
    backgroundColor: "#fff",
    padding: 16,
    paddingBottom: 24,
    elevation: 8,
  },
  label: { fontSize: 12, fontWeight: "700", color: "#6B7280" },
  address: { fontSize: 17, fontWeight: "600", color: "#1F2937", marginTop: 4 },
  accuracy: { fontSize: 13, color: "#6B7280", marginTop: 4 },
  shareButton: {
    backgroundColor: "#2D3E50",
    padding: 15,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 14,
  },
  shareText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  recenterButton: {
    backgroundColor: "#EEF2FF",
    padding: 13,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 10,
  },
  recenterText: { color: "#4361EE", fontSize: 15, fontWeight: "600" },
});

export default MyLocation;