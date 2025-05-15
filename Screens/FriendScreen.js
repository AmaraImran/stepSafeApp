import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, Button, ActivityIndicator, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import * as Notifications from 'expo-notifications';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SERVER_URL = 'http://192.168.43.44:3000';

const FriendScreen = () => {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentDevice, setCurrentDevice] = useState(null);

  // Configure notifications
  useEffect(() => {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });

    const subscription = Notifications.addNotificationReceivedListener(notification => {
      Alert.alert(notification.request.content.title, notification.request.content.body);
    });

    return () => subscription.remove();
  }, []);

  // Register or update device
  const registerDevice = async () => {
    try {
      setLoading(true);
      
      // Get user data
      const userString = await AsyncStorage.getItem('loggedInUser');
      if (!userString) throw new Error('No user logged in');
      
      const user = JSON.parse(userString);
      if (!user?.id || !user?.name) throw new Error('Invalid user data');

      // Get or create device ID
      let deviceId = await AsyncStorage.getItem('deviceId');
      if (!deviceId) {
        deviceId = user.id; // Using user ID as device ID
        await AsyncStorage.setItem('deviceId', deviceId);
      }

      // Get push token
      const token = (await Notifications.getExpoPushTokenAsync()).data;

      // Register/update device
      const response = await axios.post(`${SERVER_URL}/register-device`, {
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
      Alert.alert('Error', error.message);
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

  // Send notification
  const sendNotification = async (targetToken) => {
    try {
      await axios.post(`${SERVER_URL}/send-notification`, {
        targetToken,
        title: `${currentDevice?.name || 'Someone'}`,
        body: 'Sent you a notification!'
      });
    } catch (error) {
      console.error('Send notification error:', error);
      throw error;
    }
  };

  // Initial load
  useEffect(() => {
    registerDevice();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Available Devices</Text>
      {currentDevice && (
        <Text style={styles.subtitle}>Your Device: {currentDevice.name}</Text>
      )}
{/* 
      <Button 
        title="Refresh Devices" 
        onPress={loadDevices} 
        disabled={loading}
      /> */}
<TouchableOpacity disabled={loading} onPress={loadDevices}> 
  <Text style={{textAlign:'center',color:'#2E3C50',fontWeight:'bold'}}> REFRESH DEVICES</Text>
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
           
              <TouchableOpacity  onPress={() => sendNotification(item.token)
                  .then(() => Alert.alert('Success', 'Notification sent!'))
                  .catch(() => Alert.alert('Error', 'Failed to send notification'))
                } style={styles.btn}>
                <Text style={{color:'white',fontFamily:'poppins',textAlign:'center'}}>Send</Text>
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
  btn:{
    padding: 10,
    width:'30%',
    backgroundColor: '#2E3C50',
    borderRadius: 5,
    marginBottom: '2%',
  },
  title: {
    fontSize: 20,
    marginTop:'5%',
    // fontWeight: 'bold',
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