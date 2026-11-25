import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { WebView } from 'react-native-webview';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';

const GEOAPIFY_KEY = process.env.EXPO_PUBLIC_GEOAPIFY_KEY; // Debugging line to check if the key is loaded correctly
const CACHE_KEY = 'safeSpotsCache';
const SEARCH_RADIUS = 2000; // metres
const REQUEST_TIMEOUT = 40000; // milliseconds

// Fetch nearby police stations and hospitals from Geoapify
const queryPlaces = async (lat, lng) => {
  if (!GEOAPIFY_KEY) throw new Error('Geoapify API key is missing');

  const url =
    'https://api.geoapify.com/v2/places' +
    '?categories=service.police,healthcare.hospital' +
    `&filter=circle:${lng},${lat},${SEARCH_RADIUS}` + // longitude first
    `&bias=proximity:${lng},${lat}` +
    '&limit=20' +
    `&apiKey=${GEOAPIFY_KEY}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);
  const startedAt = Date.now();

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    if (!Array.isArray(data.features)) {
      throw new Error('Invalid API response');
    }

    // Convert to the shape the rest of the screen uses
    return data.features.map(({ properties }) => ({
      lat: properties.lat,
      lon: properties.lon,
      tags: {
        name: properties.name,
        amenity: properties.categories?.includes('service.police')
          ? 'police'
          : 'hospital',
      },
    }));
  } finally {
    clearTimeout(timer);
    console.log(`Places request took ${Date.now() - startedAt} ms`);
  }
};

// Straight-line distance in km
const getDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;

  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

// Walking time at 5 km/h
const estimateWalkingTime = (distanceKm) =>
  Math.round((distanceKm / 5) * 60);

const getSpotName = (spot) =>
  spot.tags?.name ||
  (spot.tags?.amenity === 'police' ? 'Police Station' : 'Hospital');

const callNumber = async (number) => {
  try {
    await Linking.openURL(`tel:${number}`);
  } catch (err) {
    console.warn('Call Error:', err.message);
  }
};

const EmergencyButtons = () => (
  <View style={styles.callRow}>
    <TouchableOpacity
      style={styles.callButton}
      onPress={() => callNumber('15')}
    >
      <Text style={styles.callButtonText}>Call 15 (Police)</Text>
    </TouchableOpacity>

    <TouchableOpacity
      style={styles.callButton}
      onPress={() => callNumber('1122')}
    >
      <Text style={styles.callButtonText}>Call 1122 (Rescue)</Text>
    </TouchableOpacity>
  </View>
);

const SafeSpotsScreen = () => {
  const [userLocation, setUserLocation] = useState(null);
  const [safeSpots, setSafeSpots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // The list is sorted, so the first item is the nearest
  const nearestSpot = safeSpots[0] ?? null;

  const fetchSafeSpots = async (lat, lng) => {
    if (lat == null || lng == null) {
      setError('User location is not available.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const showSpots = (elements) => {
      const spots = elements
        .map((spot) => {
          const spotLat = spot.lat ?? spot.center?.lat;
          const spotLon = spot.lon ?? spot.center?.lon;
          if (spotLat == null || spotLon == null) return null;

          const distance = getDistance(lat, lng, spotLat, spotLon);

          return {
            ...spot,
            lat: spotLat,
            lon: spotLon,
            distance,
            walkingTime: estimateWalkingTime(distance),
          };
        })
        .filter(Boolean)
        .sort((a, b) => a.distance - b.distance);

      setSafeSpots(spots);
    };

    let hasCache = false;

    // 1. Show saved results if they were saved within 1 km of here
    try {
      const cache = JSON.parse(await AsyncStorage.getItem(CACHE_KEY));

      if (cache && getDistance(lat, lng, cache.lat, cache.lng) < 1) {
        showSpots(cache.elements);
        hasCache = cache.elements.length > 0;
      }
    } catch (err) {
      console.warn('Cache read failed:', err.message);
    }

    // 2. Fetch fresh results
    try {
      const elements = await queryPlaces(lat, lng);
      showSpots(elements);

      AsyncStorage.setItem(
        CACHE_KEY,
        JSON.stringify({ lat, lng, elements })
      ).catch((err) => console.warn('Cache save failed:', err.message));
    } catch (err) {
      console.warn('Places request failed:', err.message);

      if (hasCache) {
        setError('Showing saved results. Could not refresh.');
      } else {
        setSafeSpots([]);
        setError('Unable to fetch nearby locations. Please retry.');
      }
    } finally {
      setLoading(false);
    }
  };

  const getUserLocation = async () => {
    try {
      setLoading(true);
      setError(null);

      const { status } =
        await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        throw new Error('Location permission denied.');
      }

      const { coords } = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      setUserLocation(coords);
      await fetchSafeSpots(coords.latitude, coords.longitude);
    } catch (err) {
      console.warn('Location Error:', err.message);
      setError(err.message || 'Failed to get your location.');
      setLoading(false);
    }
  };

  useEffect(() => {
    getUserLocation();
  }, []);

  const openDirections = async (lat, lng) => {
    if (!userLocation) return;

    const url =
      'https://www.google.com/maps/dir/?api=1' +
      `&origin=${userLocation.latitude},${userLocation.longitude}` +
      `&destination=${lat},${lng}` +
      '&travelmode=walking';

    try {
      await Linking.openURL(url);
    } catch (err) {
      console.warn('Navigation Error:', err.message);
    }
  };

  // Leaflet map page
  const mapHTML = useMemo(() => {
    if (!userLocation) return '';

    const spotsForMap = safeSpots.map((spot) => ({
      lat: spot.lat,
      lon: spot.lon,
      name: getSpotName(spot),
      category: spot.tags?.amenity,
    }));

    // Escape "<" so a place name cannot break out of the script tag
    const spotsJSON = JSON.stringify(spotsForMap).replace(/</g, '\\u003c');

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta name="viewport"
          content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
        <link rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
        <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
        <style>
          html, body, #map {
            height: 100%;
            width: 100%;
            margin: 0;
            padding: 0;
          }
          .user-marker {
            background: #4285F4;
            border: 3px solid white;
            border-radius: 50%;
            width: 18px;
            height: 18px;
            box-shadow: 0 1px 6px #555;
          }
          .spot-marker {
            background: white;
            border: 2px solid #ddd;
            border-radius: 50%;
            width: 36px;
            height: 36px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 21px;
            box-shadow: 0 2px 6px #777;
          }
          .popup-button {
            margin-top: 8px;
            padding: 7px 12px;
            border: none;
            border-radius: 5px;
            background: #2D3E50;
            color: white;
            font-weight: bold;
          }
        </style>
      </head>
      <body>
        <div id="map"></div>
        <script>
          const userLat = ${userLocation.latitude};
          const userLon = ${userLocation.longitude};
          const spots = ${spotsJSON};

          const map = L.map('map').setView([userLat, userLon], 15);

          L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: 'Powered by <a href="https://www.geoapify.com/">Geoapify</a> | &copy; OpenStreetMap contributors'
          }).addTo(map);

          const userIcon = L.divIcon({
            className: '',
            html: '<div class="user-marker"></div>',
            iconSize: [24, 24],
            iconAnchor: [12, 12]
          });

          L.marker([userLat, userLon], { icon: userIcon })
            .addTo(map)
            .bindPopup('Your Location');

          spots.forEach((spot) => {
            const emoji = spot.category === 'police' ? '👮' : '🏥';

            const icon = L.divIcon({
              className: '',
              html: '<div class="spot-marker">' + emoji + '</div>',
              iconSize: [40, 40],
              iconAnchor: [20, 20]
            });

            const marker = L.marker([spot.lat, spot.lon], { icon })
              .addTo(map);

            const popup = document.createElement('div');

            const title = document.createElement('strong');
            title.textContent = spot.name;

            const button = document.createElement('button');
            button.textContent = 'Navigate';
            button.className = 'popup-button';
            button.addEventListener('click', () => {
              window.ReactNativeWebView.postMessage(
                JSON.stringify({
                  type: 'navigate',
                  lat: spot.lat,
                  lon: spot.lon
                })
              );
            });

            popup.appendChild(title);
            popup.appendChild(document.createElement('br'));
            popup.appendChild(button);
            marker.bindPopup(popup);
          });
        </script>
      </body>
      </html>
    `;
  }, [userLocation, safeSpots]);

  // Finding location
  if (loading && !userLocation) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4285F4" />
        <Text style={styles.loadingText}>Finding your location...</Text>
        <View style={styles.fullWidth}>
          <EmergencyButtons />
        </View>
      </View>
    );
  }

  // Location unavailable
  if (!userLocation) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.error}>{error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={getUserLocation}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
        <View style={styles.fullWidth}>
          <EmergencyButtons />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <WebView
        originWhitelist={['*']}
        source={{ html: mapHTML }}
        javaScriptEnabled
        domStorageEnabled
        style={styles.map}
        onMessage={(event) => {
          try {
            const message = JSON.parse(event.nativeEvent.data);
            if (message.type === 'navigate') {
              openDirections(message.lat, message.lon);
            }
          } catch (err) {
            console.warn('Map message error:', err.message);
          }
        }}
      />

      {loading && (
        <View style={styles.topCard}>
          <ActivityIndicator color="#4285F4" />
          <Text style={styles.statusText}>
            Finding nearby emergency locations...
          </Text>
        </View>
      )}

      {!loading && error && (
        <View style={styles.topCard}>
          <Text style={styles.error}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() =>
              fetchSafeSpots(
                userLocation.latitude,
                userLocation.longitude
              )
            }
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {!loading && !error && safeSpots.length === 0 && (
        <View style={styles.topCard}>
          <Text style={styles.statusText}>
            No nearby emergency locations found.
          </Text>
        </View>
      )}

      {/* Bottom panel: nearest spot and emergency calls */}
      <View style={styles.bottomPanel}>
        <Text
          style={styles.attribution}
          onPress={() => Linking.openURL('https://www.geoapify.com/')}
        >
          Powered by Geoapify
        </Text>
        {nearestSpot && (
          <View style={styles.nearestSpotCard}>
            <Text style={styles.cardTitle}>
              NEAREST EMERGENCY LOCATION
            </Text>
            <Text style={styles.spotName}>{getSpotName(nearestSpot)}</Text>
            <Text style={styles.spotDistance}>
              {nearestSpot.distance.toFixed(2)} km in a straight line
              {' '}(about {nearestSpot.walkingTime} mins walk or more)
            </Text>
            <TouchableOpacity
              style={styles.navigateButton}
              onPress={() =>
                openDirections(nearestSpot.lat, nearestSpot.lon)
              }
            >
              <Text style={styles.navigateButtonText}>Navigate</Text>
            </TouchableOpacity>
          </View>
        )}
        <EmergencyButtons />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  fullWidth: {
    alignSelf: 'stretch',
    marginTop: 24,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
  },
  topCard: {
    position: 'absolute',
    top: 45,
    left: 15,
    right: 15,
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    elevation: 5,
    alignItems: 'center',
  },
  statusText: {
    fontSize: 14,
    marginTop: 8,
    color: '#333',
    textAlign: 'center',
  },
  error: {
    color: 'red',
    fontSize: 14,
    marginBottom: 10,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#4285F4',
    padding: 10,
    borderRadius: 5,
    alignSelf: 'center',
  },
  retryButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  bottomPanel: {
    position: 'absolute',
    bottom: 20,
    left: 14,
    right: 14,
    zIndex: 10,
  },
  attribution: {
    alignSelf: 'flex-end',
    backgroundColor: 'white',
    color: '#333',
    fontSize: 11,
    padding: 4,
    marginBottom: 6,
  },
  nearestSpotCard: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    elevation: 5,
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 5,
  },
  spotName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  spotDistance: {
    fontSize: 14,
    color: '#4285F4',
    marginBottom: 10,
  },
  navigateButton: {
    backgroundColor: '#2D3E50',
    padding: 10,
    borderRadius: 5,
    alignItems: 'center',
  },
  navigateButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  callRow: {
    flexDirection: 'row',
    gap: 10,
  },
  callButton: {
    flex: 1,
    backgroundColor: '#C62828',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    elevation: 5,
  },
  callButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default SafeSpotsScreen;