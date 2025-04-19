import React,{useEffect} from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import * as SMS from 'expo-sms';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Linking from 'expo-linking';
import call from 'react-native-phone-call';
import { Accelerometer } from 'expo-sensors'; // ✅ For shake detection


const emergencyContacts = ['03115736778', '03334530883', '03019300876'];

const SOSScreen = ({ navigation }) => {
  useEffect(() => {
    let subscription;

    const subscribe = () => {
      subscription = Accelerometer.addListener(accelerometerData => {
        const { x, y, z } = accelerometerData;
        const totalForce = Math.sqrt(x * x + y * y + z * z);
        if (totalForce > 2.2) { // 👈 Adjust sensitivity as needed
          console.log('📳 Phone shaken!');
          sendSOS();
        }
      });

      Accelerometer.setUpdateInterval(400); // ms
    };

    subscribe();

    return () => {
      subscription && subscription.remove();
    };
  }, []);
  const sendSOS = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required.');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;
      const message = `🚨 SOS! This is SOS message from The Great Amara! My location: https://www.google.com/maps?q=${latitude},${longitude}`;

      const isAvailable = await SMS.isAvailableAsync();
      if (isAvailable) {
        await SMS.sendSMSAsync(emergencyContacts, message);
        Alert.alert('SOS Sent', 'Your emergency message was sent successfully.');
      } else {
        Alert.alert('SMS Unavailable', 'Your device does not support sending SMS.');
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Something went wrong while sending SOS.');
    }
  };

  const makeSOSCall = () => {
    const args = {
      number: '03019300876',
      prompt: true,
    };
    call(args).catch(console.error);
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('loggedInUser');
    navigation.replace('authLoading'); // Go back to initial check screen
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Emergency SOS</Text>

      <TouchableOpacity style={styles.sosButton} onPress={sendSOS}>
        <Text style={styles.sosText}>SEND SOS</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.callButton} onPress={makeSOSCall}>
        <Text style={styles.callText}>📞 Call Emergency</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.callButton} onPress={handleLogout}>
        <Text style={styles.callText}>Log out</Text>
      </TouchableOpacity>
    </View>
  );
};

export default SOSScreen;


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121e2c',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    color: 'white',
    marginBottom: 40,
  },
  sosButton: {
    backgroundColor: '#e53935',
    padding: 25,
    borderRadius: 100,
    marginBottom: 20,
    shadowColor: '#e53935',
    shadowOpacity: 0.6,
    shadowRadius: 10,
    elevation: 10,
  },
  sosText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  callButton: {
    padding: 15,
    backgroundColor: '#3949ab',
    borderRadius: 10,
  },
  callText: {
    color: 'white',
    fontSize: 16,
  },
});
