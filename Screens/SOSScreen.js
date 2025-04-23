import React,{useEffect, useState} from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import * as SMS from 'expo-sms';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Linking from 'expo-linking';
import call from 'react-native-phone-call';
import { Accelerometer } from 'expo-sensors'; // ✅ For shake detection
import {fetchContacts} from '../Database/contactdb'

const SOSScreen = ({ navigation }) => {
  const[contact,setContacts]=useState([])
  const loadContacts=async()=>{
    try {
    const result=  await fetchContacts()
    console.log('Contacts:', result)
    setContacts(result)
    } catch (error) {
      console.error('Error loading contacts:', error);
      
    }
  }
  useEffect(()=>{
loadContacts()
  },[])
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
      const phoneNumbers = contact.map(item => item.phone);
      const isAvailable = await SMS.isAvailableAsync();
      if (isAvailable) {
        await SMS.sendSMSAsync(phoneNumbers, message);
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
      number: contact[0].phone,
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

      <TouchableOpacity style={styles.callButton} onPress={makeSOSCall}>
        <Text style={styles.callText}>📞 Call Emergency</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.sosButton} onPress={sendSOS}>
        <Text style={styles.sosText}>SEND SOS</Text>
      </TouchableOpacity>


      {/* <TouchableOpacity style={styles.callButton} onPress={handleLogout}>
        <Text style={styles.callText}>Log out</Text>
      </TouchableOpacity> */}
    </View>
  );
};

export default SOSScreen;


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'F5F8FA',
    paddingTop: 80,
    paddingHorizontal: 20,

  },
  title: {
    fontSize: 28,
    color: 'black',
    marginBottom: 10,
    textAlign: 'center',
    fontWeight: 'bold',

  },
  sosButton: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    width: 120,
    height: 120,
    borderRadius: 70,
    backgroundColor: '#e53935',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#e53935',
    shadowOpacity: 0.7,
    shadowRadius: 10,
    elevation: 12,

  },
  sosText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',

  },
  callButton: {
    backgroundColor: '#3949ab',
    padding: 15,
    borderRadius: 10,
    alignSelf: 'center',
    marginBottom: 20,

  },
  callText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',

  },
});
