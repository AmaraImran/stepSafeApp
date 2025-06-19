import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  Alert,
  TouchableOpacity,
  Linking,
} from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Location from 'expo-location';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SERVER_URL = 'http://192.168.166.114:3000';

const FriendScreen = () => {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentDevice, setCurrentDevice] = useState(null);

  // Notification handler
  useEffect(() => {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });

    const subscription = Notifications.addNotificationReceivedListener(notification => {
      const { title, body, data } = notification.request.content;

      if (data?.latitude && data?.longitude) {
        Alert.alert(
          title,
          `${body}\n\nOpen location in Maps?`,
          [
            {
              text: 'Cancel',
              style: 'cancel',
            },
            {
              text: 'Open Maps',
              onPress: () => {
                const url = `https://www.google.com/maps?q=${data.latitude},${data.longitude}`;
                Linking.openURL(url);
              },
            },
          ]
        );
      } else {
        Alert.alert(title, body);
      }
    });

    return () => subscription.remove();
  }, []);

  // Register device
  const registerDevice = async () => {
    try {
      setLoading(true);

      const userString = await AsyncStorage.getItem('loggedInUser');
      if (!userString) throw new Error('No user logged in');

      const user = JSON.parse(userString);
      if (!user?.id || !user?.name) throw new Error('Invalid user data');

      let deviceId = await AsyncStorage.getItem('deviceId');
      if (!deviceId) {
        deviceId = String(user.id);
        await AsyncStorage.setItem('deviceId', deviceId);
      }

      const token = (await Notifications.getExpoPushTokenAsync()).data;

      await axios.post(`${SERVER_URL}/register-device`, {
        deviceId,
        name: user.name,
        token
      });

      setCurrentDevice({
        id: deviceId,
        name: user.name,
        token
      });

      loadDevices();
    } catch (error) {
      console.error('Registration error:', error);
      Alert.alert('Error', error.message || 'Failed to register device');
    } finally {
      setLoading(false);
    }
  };

  // Load other devices
  const loadDevices = async () => {
    try {
      const response = await axios.get(`${SERVER_URL}/devices?exclude=${currentDevice?.id || ''}`);
      setDevices(response.data);
    } catch (error) {
      console.error('Load devices error:', error);
      Alert.alert('Error', 'Failed to load devices');
    }
  };

  // Send push notification with current location
  const sendNotification = async (targetToken) => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission denied', 'Location permission is required.');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;

      await axios.post(`${SERVER_URL}/send-notification`, {
        targetToken,
        title: `${currentDevice?.name || 'Someone'} - SOS`,
        body: 'Emergency! Tap to view location.',
        data: {
          latitude,
          longitude
        }
      });
    } catch (error) {
      console.error('Send notification error:', error);
      throw error;
    }
  };

  useEffect(() => {
    registerDevice();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Available Devices</Text>
      {currentDevice && (
        <Text style={styles.subtitle}>Your Device: {currentDevice.name}</Text>
      )}

      <TouchableOpacity disabled={loading} onPress={loadDevices}>
        <Text style={styles.refreshText}>REFRESH DEVICES</Text>
      </TouchableOpacity>

      {loading ? (
        <ActivityIndicator size="large" />
      ) : (
        <FlatList
          data={devices}
          keyExtractor={item => item.deviceId}
          renderItem={({ item }) => (
            <View style={styles.deviceItem}>
              <Text style={styles.deviceName}>{item.name}</Text>

              <TouchableOpacity
                onPress={() =>
                  sendNotification(item.token)
                    .then(() => Alert.alert('Success', 'Notification sent!'))
                    .catch(() => Alert.alert('Error', 'Failed to send notification'))
                }
                style={styles.btn}
              >
                <Text style={styles.btnText}>Send</Text>
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No other devices available</Text>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  btn: {
    padding: 10,
    width: '30%',
    backgroundColor: '#2E3C50',
    borderRadius: 5,
    marginBottom: '2%',
  },
  btnText: {
    color: 'white',
    fontFamily: 'poppins',
    textAlign: 'center'
  },
  title: {
    fontSize: 20,
    marginTop: '5%',
    fontFamily: 'poppins',
    color: '#333',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    fontFamily: 'poppins',
    marginBottom: 10,
    textAlign: 'center'
  },
  refreshText: {
    textAlign: 'center',
    color: '#2E3C50',
    fontWeight: 'bold',
    marginBottom: 10
  },
  deviceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  deviceName: {
    fontSize: 16,
    fontFamily: 'poppins',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 20,
    color: '#999',
  },
});

export default FriendScreen;
