import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Linking } from 'react-native';
import * as SMS from 'expo-sms';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Accelerometer } from 'expo-sensors';
import { useFocusEffect } from '@react-navigation/native';
import { fetchContacts } from '../Database/contactdb';

const SHAKE_THRESHOLD = 2.2; // test on a real phone
const SHAKE_COOLDOWN = 5000; // ms to ignore shakes after an SOS attempt
const LOCATION_TIMEOUT = 10000; // ms

const cleanPhone = (phone = '') => phone.replace(/[^\d+]/g, '');

const withTimeout = (promise, ms) => {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('Location timed out')), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
};

const mapsLink = ({ latitude, longitude }) =>
  `https://www.google.com/maps?q=${latitude},${longitude}`;

// Always returns text, so a location problem never blocks the SOS
const getLocationText = async () => {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return 'Location unavailable.';

    try {
      const { coords } = await withTimeout(
        Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        }),
        LOCATION_TIMEOUT
      );
      return `My location: ${mapsLink(coords)}`;
    } catch (error) {
      console.warn('Current location failed:', error.message);

      const last = await Location.getLastKnownPositionAsync({
        maxAge: 10 * 60 * 1000,
      });
      if (!last) return 'Location unavailable.';

      const time = new Date(last.timestamp).toLocaleTimeString();
      return `My last known location (${time}): ${mapsLink(last.coords)}`;
    }
  } catch (error) {
    console.warn('Location failed:', error.message);
    return 'Location unavailable.';
  }
};

// A problem with stored user data must not block the SOS
const getUserName = async () => {
  try {
    const stored = await AsyncStorage.getItem('loggedInUser');
    return (stored && JSON.parse(stored)?.name) || 'me';
  } catch (error) {
    console.warn('Could not read user:', error.message);
    return 'me';
  }
};

const callNumber = async (number) => {
  try {
    await Linking.openURL(`tel:${number}`);
  } catch (error) {
    console.error('Call failed:', error);
    Alert.alert('Call Failed', `Please dial ${number} manually.`);
  }
};

const SOSScreen = () => {
  const [isSending, setIsSending] = useState(false);
  const [contacts, setContacts] = useState([]);
  const contactsRef = useRef([]);
  const sendingRef = useRef(false);
  const lastAttemptRef = useRef(0);
  const sendSOSRef = useRef(null);

  const loadContacts = async () => {
    try {
      const result = await fetchContacts();
      contactsRef.current = result;
      setContacts(result);
      return result;
    } catch (error) {
      console.error('Error loading contacts:', error);
      Alert.alert('Error', 'Failed to load emergency contacts.');
      return null;
    }
  };

  const sendSOS = async () => {
    if (sendingRef.current) return;
    sendingRef.current = true;
    setIsSending(true);

    try {
      let list = contactsRef.current;
      if (list.length === 0) {
        list = await loadContacts();
        if (!list) return;
      }

      const phoneNumbers = list
        .map((item) => cleanPhone(item.phone))
        .filter(Boolean);

      if (phoneNumbers.length === 0) {
        Alert.alert('No Contacts', 'Please add an emergency contact first.');
        return;
      }

      if (!(await SMS.isAvailableAsync())) {
        Alert.alert('SMS Unavailable', 'Cannot send SMS on this device.');
        return;
      }

      const [name, locationText] = await Promise.all([
        getUserName(),
        getLocationText(),
      ]);

      const { result } = await SMS.sendSMSAsync(
        phoneNumbers,
        `SOS Alert from ${name}! ${locationText}`
      );

      if (result === 'cancelled') {
        Alert.alert('SOS Not Sent', 'The message was cancelled.');
      } else {
        Alert.alert(
          'Check Your Messages',
          'Check your SMS app to confirm the SOS was sent. If it is still a draft, press Send.'
        );
      }
    } catch (error) {
      console.error('SOS Error:', error);
      Alert.alert('Error', 'Could not prepare the SOS. Call for help instead.');
    } finally {
      sendingRef.current = false;
      lastAttemptRef.current = Date.now();
      setIsSending(false);
    }
  };

  // The shake listener always calls the latest sendSOS
  sendSOSRef.current = sendSOS;

  useFocusEffect(
    React.useCallback(() => {
      let cancelled = false;
      let subscription;

      const setup = async () => {
        await loadContacts();
        if (cancelled) return;

        Accelerometer.setUpdateInterval(400);
        subscription = Accelerometer.addListener(({ x, y, z }) => {
          const force = Math.sqrt(x * x + y * y + z * z);
          const ready = Date.now() - lastAttemptRef.current > SHAKE_COOLDOWN;

          if (force > SHAKE_THRESHOLD && ready) {
            sendSOSRef.current();
          }
        });
      };

      setup().catch((error) => console.warn('Shake setup failed:', error));

      return () => {
        cancelled = true;
        subscription?.remove();
      };
    }, [])
  );

  const callPrimaryContact = () => {
    const number = cleanPhone(contacts[0]?.phone);
    if (!number) {
      Alert.alert('No Contacts', 'Please add an emergency contact first.');
      return;
    }
    callNumber(number);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Emergency SOS</Text>

      <TouchableOpacity style={styles.callButton} onPress={callPrimaryContact}>
        <Text style={styles.callText}>📞 Call Primary Contact</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.callButton, styles.emergencyButton]}
        onPress={() => callNumber('15')}
      >
        <Text style={styles.callText}>Call 15 (Police)</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.callButton, styles.emergencyButton]}
        onPress={() => callNumber('1122')}
      >
        <Text style={styles.callText}>Call 1122 (Rescue)</Text>
      </TouchableOpacity>

      <Text style={styles.hint}>
        Shake works while this screen is open. You may need to press Send in your SMS app.
      </Text>

      <TouchableOpacity
        style={styles.sosButton}
        onPress={sendSOS}
        disabled={isSending}
      >
        <Text style={styles.sosText}>
          {isSending ? 'PREPARING...' : 'SEND SOS'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F8FA',
    paddingTop: 80,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    color: 'black',
    marginBottom: 30,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  callButton: {
    backgroundColor: '#3949ab',
    padding: 15,
    borderRadius: 10,
    alignSelf: 'center',
    marginBottom: 15,
    width: '80%',
  },
  emergencyButton: {
    backgroundColor: '#C62828',
  },
  callText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  hint: {
    color: '#555',
    textAlign: 'center',
    marginTop: 10,
  },
  sosButton: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: '#e53935',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 12,
  },
  sosText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default SOSScreen;