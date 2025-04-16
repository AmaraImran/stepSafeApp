import React, { useEffect, useState } from "react";
import { Text, View, StyleSheet } from "react-native";
import * as location from 'expo-location';
import MapView, { Marker } from "react-native-maps";

const MyLocation = () => {
  const [locationData, setLocationData] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    (async () => {
      let { status } = await location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permission to access location was denied');
        return;
      }

      let loc = await location.getCurrentPositionAsync({});
      setLocationData(loc.coords);

      // Watch position
      location.watchPositionAsync(
        {
          accuracy: location.Accuracy.High,
          timeInterval: 1000,  // Update every second
          distanceInterval: 1, // Update if user moves 1 meter
        },
        (loc) => {
          setLocationData(loc.coords);  // Update location state with new position
        }
      );
    })();
  }, []);

  return (
    <View style={styles.container}>
      {errorMsg ? (
        <Text>{errorMsg}</Text>
      ) : locationData ? (
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: locationData.latitude,
            longitude: locationData.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}
          showsUserLocation={true}
          showsMyLocationButton={true}
        >
          <Marker
            coordinate={{
              latitude: locationData.latitude,
              longitude: locationData.longitude,
            }}
            title="You are here"
            pinColor="blue"
          />
        </MapView>
      ) : (
        <Text>Loading...</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  map: {
    width: '100%',
    height: '100%',
  },
});

export default MyLocation;
