
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, Linking, ScrollView } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import axios from 'axios';

const SafeSpotsScreen = () => {
  const [userLocation, setUserLocation] = useState(null);
  const [safeSpots, setSafeSpots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [nearestSpot, setNearestSpot] = useState(null);

  // 1. Get user location
  useEffect(() => {
    (async () => {
      try {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setError('Location permission denied!');
          setLoading(false);
          return;
        }

        let location = await Location.getCurrentPositionAsync({});
        setUserLocation(location.coords);
        fetchSafeSpots(location.coords.latitude, location.coords.longitude);
      } catch (err) {
        setError('Failed to fetch location.');
        setLoading(false);
      }
    })();
  }, []);

  // 2. Calculate straight-line distance (in km)
  const getDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // 3. Estimate walking time (5 km/h speed)
  const estimateWalkingTime = (distanceKm) => {
    const walkingSpeed = 5; // km/h
    const timeHours = distanceKm / walkingSpeed;
    const timeMinutes = Math.round(timeHours * 60);
    return timeMinutes;
  };

  // 4. Fetch safe spots (Overpass API)
  const fetchSafeSpots = async (lat, lng) => {
    try {
      const radius = 4000; // 2km radius
      const query = `
        [out:json];
        (
          node["amenity"="police"](around:${radius},${lat},${lng});
          node["amenity"="hospital"](around:${radius},${lat},${lng});
        );
        out;
      `.replace(/\s+/g, ' ').trim();

      const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;
      const response = await axios.get(url);

      // Calculate distances and sort by nearest
      const spotsWithDistance = response.data.elements.map(spot => ({
        ...spot,
        distance: getDistance(lat, lng, spot.lat, spot.lon),
      })).sort((a, b) => a.distance - b.distance);

      setSafeSpots(spotsWithDistance);

      // Set nearest spot if available
      if (spotsWithDistance.length > 0) {
        const nearest = spotsWithDistance[0];
        setNearestSpot({
          ...nearest,
          walkingTime: estimateWalkingTime(nearest.distance),
        });
      }
    } catch (err) {
      setError('Failed to fetch safe spots. Retrying...');
      console.error("API Error:", err.message);
      setTimeout(() => fetchSafeSpots(lat, lng), 2000);
    } finally {
      setLoading(false);
    }
  };

  // 5. Open directions in Google Maps
  const openDirections = (lat, lng) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    Linking.openURL(url).catch(err => console.error("Failed to open maps:", err));
  };

  // 6. Render
  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text>Finding nearby safe spots...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>{error}</Text>
        <TouchableOpacity 
          style={styles.retryButton} 
          onPress={() => fetchSafeSpots(userLocation?.latitude, userLocation?.longitude)}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Nearest Spot Card */}
      {nearestSpot && (
        <View style={styles.nearestSpotCard}>
          <Text style={styles.cardTitle}>NEAREST SAFE SPOT</Text>
          <Text style={styles.spotName}>{nearestSpot.tags?.name || "Emergency Location"}</Text>
          <Text style={styles.spotDistance}>
            {nearestSpot.distance.toFixed(1)} km away (
            {nearestSpot.walkingTime} mins walk)
          </Text>
          <TouchableOpacity 
            style={styles.navigateButton}
            onPress={() => openDirections(nearestSpot.lat, nearestSpot.lon)}
          >
            <Text style={styles.navigateButtonText}>Navigate</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Map */}
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: userLocation?.latitude || 0,
          longitude: userLocation?.longitude || 0,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }}
      >
        {/* User Location */}
        {userLocation && (
          <Marker
            coordinate={{
              latitude: userLocation.latitude,
              longitude: userLocation.longitude,
            }}
            title="Your Location"
            pinColor="blue"
          />
        )}

        {/* Safe Spots */}
        {safeSpots.map((spot, index) => (
          <Marker
            key={index}
            coordinate={{
              latitude: spot.lat,
              longitude: spot.lon,
            }}
            title={spot.tags?.name || "Safe Spot"}
          >
            <TouchableOpacity onPress={() => openDirections(spot.lat, spot.lon)}>
              <View style={styles.marker}>
                <Text style={styles.markerText}>🚨</Text>
              </View>
            </TouchableOpacity>
          </Marker>
        ))}
      </MapView>
    </View>
  );
};

// Styles
const styles = StyleSheet.create({
   container: {
    flex: 1,
    position: 'relative', // Needed for absolute positioning
  },
 map: {
    ...StyleSheet.absoluteFillObject, // Makes map fill entire screen
  },
  error: {
    color: 'red',
    fontSize: 16,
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
   nearestSpotCard: {
    position: 'absolute',
    bottom: 20, // Distance from bottom
    left: 14,
    right: 14,
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
    zIndex: 10, // Ensures card stays above map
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
  marker: {
    backgroundColor: 'rgba(255, 0, 0, 0.7)',
    padding: 5,
    borderRadius: 20,
  },
  markerText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default SafeSpotsScreen;