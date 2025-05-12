// import React,{useEffect, useState} from 'react';
// import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
// import * as SMS from 'expo-sms';
// import * as Location from 'expo-location';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import * as Linking from 'expo-linking';
// import call from 'react-native-phone-call';
// import { Accelerometer } from 'expo-sensors'; // ✅ For shake detection
// import {fetchContacts} from '../Database/contactdb'
// import { useFocusEffect } from '@react-navigation/native';
// import { useRef } from 'react';

// const SOSScreen = ({ navigation }) => {
//   const [userName, setUserName] = useState('');
//   const [isSending, setIsSending] = useState(false);

//   const[contact,setContacts]=useState([])
//   const contactRef = useRef([]);
//   const loadContacts=async()=>{
//     try {
//     const result=  await fetchContacts()
//     console.log('Contacts:', result)
//     setContacts(result)
//     contactRef.current = result; 
//     } catch (error) {
//       console.error('Error loading contacts:', error);
      
//     }
//   }

// useFocusEffect(
//   React.useCallback(() => {
//     loadContacts();  // Load contacts first
//     const subscription = subscribeToShake(); // Start listening to shake

//     return () => {
//       subscription && subscription.remove(); // Clean up when leaving screen
//     };
//   }, [])
// );

 
  
//   const subscribeToShake = () => {
//     const subscription = Accelerometer.addListener(accelerometerData => {
//       const { x, y, z } = accelerometerData;
//       const totalForce = Math.sqrt(x * x + y * y + z * z);
//       if (totalForce > 2.2) { // Adjust sensitivity if needed
//         console.log('📳 Phone shaken!');
//         sendSOS();
//       }
//     });
  
//     Accelerometer.setUpdateInterval(400); // Update every 400 ms
  
//     return subscription; // Return it so we can remove later
//   };
  
//   const sendSOS = async () => {
//     const storedUser = await AsyncStorage.getItem('loggedInUser');
//     if (storedUser) {
//       const user = JSON.parse(storedUser.name);
//       console.log(user)  // Parse the stored user data
//       setUserName(user); 

//     }
//     if (isSending) {
//       console.log('Already sending SOS... ignore new request.');
//       return; // Prevent multiple sends
//     }
    
//     setIsSending(true); // Start sending
//     try {
//       const { status } = await Location.requestForegroundPermissionsAsync();
//       if (status !== 'granted') {
//         Alert.alert('Permission Denied', 'Location permission is required.');
//         setIsSending(false);
//         return;
//       }
  
//       const location = await Location.getCurrentPositionAsync({});
//       const { latitude, longitude } = location.coords;
//       const message = `🚨 SOS! This is an SOS message from ${userName}!! My location: https://www.google.com/maps?q=${latitude},${longitude}`;
      
//       const phoneNumbers = contactRef.current.map((item) => item.phone); // filter out empty/null numbers
  
//       console.log('Phone Numbers:', phoneNumbers);
  
//       if (phoneNumbers.length === 0) {
//         Alert.alert('No Contacts', 'Please add at least one emergency contact first.');
//         setIsSending(false);
//         return;
//       }
  
//       const isAvailable = await SMS.isAvailableAsync();
//       if (isAvailable) {
//         await SMS.sendSMSAsync(phoneNumbers, message);
//         Alert.alert('SOS Sent', 'Your emergency message was sent successfully.');
//       } else {
//         Alert.alert('SMS Unavailable', 'Your device does not support sending SMS.');
//       }
//     } catch (err) {
//       console.error(err);
//       Alert.alert('Error', 'Something went wrong while sending SOS.');
//     }
//     finally {
//       setIsSending(false); // Always reset sending state
//     }
//   };
  
//   const makeSOSCall = () => {
//     if (contact.length === 0) {
//       Alert.alert('No Contacts', 'Please add an emergency contact first.');
//       return;
//     }
  
//     const args = {
//       number: contact[0].phone,
//       prompt: true,
//     };
//     call(args).catch(console.error);
//   };
  
//   const handleLogout = async () => {
//     await AsyncStorage.removeItem('loggedInUser');
//     navigation.replace('authLoading'); // Go back to initial check screen
//   };

//   return (
//     <View style={styles.container}>
//       <Text style={styles.title}>Emergency SOS</Text>

//       <TouchableOpacity style={styles.callButton} onPress={makeSOSCall}>
//         <Text style={styles.callText}>📞 Call Emergency</Text>
//       </TouchableOpacity>
//       <TouchableOpacity style={styles.sosButton} onPress={sendSOS}>
//         <Text style={styles.sosText}>SEND SOS</Text>
//       </TouchableOpacity>


    
//     </View>
//   );
// };

// export default SOSScreen;


// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: 'F5F8FA',
//     paddingTop: 80,
//     paddingHorizontal: 20,

//   },
//   title: {
//     fontSize: 28,
//     color: 'black',
//     marginBottom: 10,
//     textAlign: 'center',
//     fontWeight: 'bold',

//   },
//   sosButton: {
//     position: 'absolute',
//     bottom: 30,
//     right: 30,
//     width: 120,
//     height: 120,
//     borderRadius: 70,
//     backgroundColor: '#e53935',
//     justifyContent: 'center',
//     alignItems: 'center',
//     shadowColor: '#e53935',
//     shadowOpacity: 0.7,
//     shadowRadius: 10,
//     elevation: 12,

//   },
//   sosText: {
//     color: 'white',
//     fontSize: 20,
//     fontWeight: 'bold',

//   },
//   callButton: {
//     backgroundColor: '#3949ab',
//     padding: 15,
//     borderRadius: 10,
//     alignSelf: 'center',
//     marginBottom: 20,

//   },
//   callText: {
//     color: 'white',
//     fontSize: 16,
//     fontWeight: '600',

//   },
// })

// import React, { useEffect, useState, useRef } from 'react';
// import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
// import * as SMS from 'expo-sms';
// import * as Location from 'expo-location';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import * as Linking from 'expo-linking';
// import call from 'react-native-phone-call';
// import { Accelerometer } from 'expo-sensors';
// import { fetchContacts } from '../Database/contactdb';
// import { useFocusEffect } from '@react-navigation/native';

// import * as Notifications from 'expo-notifications';
// import * as Device from 'expo-device';

// const SOSScreen = ({ navigation }) => {
//   const [userName, setUserName] = useState('');
//   const [isSending, setIsSending] = useState(false);
//   const [expoPushToken, setExpoPushToken] = useState('');
//   const [userId, setUserId] = useState('');

//   const [contact, setContacts] = useState([]);
//   const contactRef = useRef([]);

//   const loadContacts = async () => {
//     try {
//       const result = await fetchContacts();
//       setContacts(result);
//       contactRef.current = result;
//     } catch (error) {
//       console.error('Error loading contacts:', error);
//     }
//   };

//   useFocusEffect(
//     React.useCallback(() => {
//       loadContacts();
//       const subscription = subscribeToShake();
//       return () => {
//         subscription && subscription.remove();
//       };
//     }, [])
//   );

//   useEffect(() => {
//     registerForPushNotificationsAsync().then(async (token) => {
//       if (token) {
//         setExpoPushToken(token);
//         const storedUser = await AsyncStorage.getItem('loggedInUser');
//         if (storedUser) {
//           const user = JSON.parse(storedUser);
//           console.log("User",user); // Parse the stored user data
//           setUserId(user.id); // Store user ID
//           setUserName(user.name);

//           // Save token to backend
//           await fetch('http://192.168.43.44:3000/save-token', {
//             method: 'POST',
//             headers: { 'Content-Type': 'application/json' },
//             body: JSON.stringify({ token, userId: user.id }),
//           });
//         }
//       }
//     });
//   }, []);

//   const subscribeToShake = () => {
//     const subscription = Accelerometer.addListener(accelerometerData => {
//       const { x, y, z } = accelerometerData;
//       const totalForce = Math.sqrt(x * x + y * y + z * z);
//       if (totalForce > 2.2) {
//         sendSOS();
//       }
//     });
//     Accelerometer.setUpdateInterval(400);
//     return subscription;
//   };

//   const sendSOS = async () => {
//     if (isSending) return;
//     setIsSending(true);

//     try {
//       const { status } = await Location.requestForegroundPermissionsAsync();
//       if (status !== 'granted') {
//         Alert.alert('Permission Denied', 'Location permission is required.');
//         setIsSending(false);
//         return;
//       }

//       const location = await Location.getCurrentPositionAsync({});
//       const { latitude, longitude } = location.coords;
//       const message = `🚨 SOS from ${userName}! Location: https://www.google.com/maps?q=${latitude},${longitude}`;

//       const phoneNumbers = contactRef.current.map((item) => item.phone);

//       if (phoneNumbers.length === 0) {
//         Alert.alert('No Contacts', 'Please add at least one emergency contact.');
//         setIsSending(false);
//         return;
//       }

//       // Send SMS
//       const isAvailable = await SMS.isAvailableAsync();
//       if (isAvailable) {
//         await SMS.sendSMSAsync(phoneNumbers, message);
//       }

//       // ✅ Send Push Notification via your backend
//       await fetch('http://192.168.43.44:3000/send-notification', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           userId, // current user ID (backend will find recipient)
//           message,
//         }),
//       });

//       Alert.alert('SOS Sent', 'SOS sent via SMS and push notification!');
//     } catch (err) {
//       console.error(err);
//       Alert.alert('Error', 'Something went wrong while sending SOS.');
//     } finally {
//       setIsSending(false);
//     }
//   };

//   const makeSOSCall = () => {
//     if (contact.length === 0) {
//       Alert.alert('No Contacts', 'Please add an emergency contact first.');
//       return;
//     }

//     const args = {
//       number: contact[0].phone,
//       prompt: true,
//     };
//     call(args).catch(console.error);
//   };

//   const handleLogout = async () => {
//     await AsyncStorage.removeItem('loggedInUser');
//     navigation.replace('authLoading');
//   };

//   return (
//     <View style={styles.container}>
//       <Text style={styles.title}>Emergency SOS</Text>

//       <TouchableOpacity style={styles.callButton} onPress={makeSOSCall}>
//         <Text style={styles.callText}>📞 Call Emergency</Text>
//       </TouchableOpacity>

//       <TouchableOpacity style={styles.sosButton} onPress={sendSOS}>
//         <Text style={styles.sosText}>SEND SOS</Text>
//       </TouchableOpacity>
//     </View>
//   );
// };

// export default SOSScreen;

// // Register for push notifications
// async function registerForPushNotificationsAsync() {
//   if (!Device.isDevice) return;

//   const { status: existingStatus } = await Notifications.getPermissionsAsync();
//   let finalStatus = existingStatus;

//   if (existingStatus !== 'granted') {
//     const { status } = await Notifications.requestPermissionsAsync();
//     finalStatus = status;
//   }

//   if (finalStatus !== 'granted') return;

//   const token = (await Notifications.getExpoPushTokenAsync()).data;
//   return token;
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: 'F5F8FA',
//     paddingTop: 80,
//     paddingHorizontal: 20,
//   },
//   title: {
//     fontSize: 28,
//     color: 'black',
//     marginBottom: 10,
//     textAlign: 'center',
//     fontWeight: 'bold',
//   },
//   sosButton: {
//     position: 'absolute',
//     bottom: 30,
//     right: 30,
//     width: 120,
//     height: 120,
//     borderRadius: 70,
//     backgroundColor: '#e53935',
//     justifyContent: 'center',
//     alignItems: 'center',
//     shadowColor: '#e53935',
//     shadowOpacity: 0.7,
//     shadowRadius: 10,
//     elevation: 12,
//   },
//   sosText: {
//     color: 'white',
//     fontSize: 20,
//     fontWeight: 'bold',
//   },
//   callButton: {
//     backgroundColor: '#3949ab',
//     padding: 15,
//     borderRadius: 10,
//     alignSelf: 'center',
//     marginBottom: 20,
//   },
//   callText: {
//     color: 'white',
//     fontSize: 16,
//     fontWeight: '600',
//   },
// });

// import React, { useEffect, useState, useRef } from 'react';
// import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
// import * as SMS from 'expo-sms';
// import * as Location from 'expo-location';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import call from 'react-native-phone-call';
// import { Accelerometer } from 'expo-sensors';
// import { fetchContacts } from '../Database/contactdb';
// import { useFocusEffect } from '@react-navigation/native';

// import * as Notifications from 'expo-notifications';
// import * as Device from 'expo-device';

// const SOSScreen = ({ navigation }) => {
//   const [userName, setUserName] = useState('');
//   const [isSending, setIsSending] = useState(false);
//   const [expoPushToken, setExpoPushToken] = useState('');
//   const [userId, setUserId] = useState('');
//   const [contact, setContacts] = useState([]);
//   const contactRef = useRef([]);

//   // Load emergency contacts
//   const loadContacts = async () => {
//     try {
//       const result = await fetchContacts();
//       setContacts(result);
//       contactRef.current = result;
//     } catch (error) {
//       console.error('Error loading contacts:', error);
//     }
//   };

//   // Load contacts and subscribe to shake detection
//   useFocusEffect(
//     React.useCallback(() => {
//       loadContacts();
//       const subscription = subscribeToShake();
//       return () => {
//         subscription && subscription.remove();
//       };
//     }, [])
//   );

//   // Register for push notifications + store token to backend
//   useEffect(() => {
//     const setup = async () => {
//       try {
//         const token = await registerForPushNotificationsAsync();
//         if (token) {
//           setExpoPushToken(token);

//           const storedUser = await AsyncStorage.getItem('loggedInUser');
//           if (storedUser) {
//             const user = JSON.parse(storedUser);
//             console.log('Logged-in user:', user);
//             setUserName(user.name);
//             setUserId(user.id);

//             // Save token to backend
//             await fetch('http://192.168.43.44:3000/save-token', {
//               method: 'POST',
//               headers: { 'Content-Type': 'application/json' },
//               body: JSON.stringify({
//                 expoPushToken: token,
//                 userId: user.id,
//               }),
//             });
//           } else {
//             console.warn('No logged-in user found');
//           }
//         }
//       } catch (err) {
//         console.error('Push token registration failed:', err);
//       }
//     };

//     setup();
//   }, []);

//   // Shake detection using accelerometer
//   const subscribeToShake = () => {
//     const subscription = Accelerometer.addListener(({ x, y, z }) => {
//       const totalForce = Math.sqrt(x * x + y * y + z * z);
//       if (totalForce > 2.2) {
//         sendSOS();
//       }
//     });
//     Accelerometer.setUpdateInterval(400);
//     return subscription;
//   };

//   // Send SOS (SMS + Push Notification)
//   const sendSOS = async () => {
//     if (isSending) return;
//     setIsSending(true);

//     try {
//       const { status } = await Location.requestForegroundPermissionsAsync();
//       if (status !== 'granted') {
//         Alert.alert('Permission Denied', 'Location permission is required.');
//         setIsSending(false);
//         return;
//       }

//       const location = await Location.getCurrentPositionAsync({});
//       const { latitude, longitude } = location.coords;
//       const message = `🚨 SOS from ${userName}! Location: https://www.google.com/maps?q=${latitude},${longitude}`;

//       const phoneNumbers = contactRef.current.map((item) => item.phone);
//       if (phoneNumbers.length === 0) {
//         Alert.alert('No Contacts', 'Please add at least one emergency contact.');
//         setIsSending(false);
//         return;
//       }

//       // Send SMS
//       const isAvailable = await SMS.isAvailableAsync();
//       if (isAvailable) {
//         await SMS.sendSMSAsync(phoneNumbers, message);
//       }

//       // Send Push Notification to backend
//       await fetch('http://192.168.43.44:3000/send-notification', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           userId,
//           title: '🚨 SOS Alert',
//           message,
//         }),
//       });

//       Alert.alert('SOS Sent', 'SOS sent via SMS and push notification!');
//     } catch (err) {
//       console.error(err);
//       Alert.alert('Error', 'Something went wrong while sending SOS.');
//     } finally {
//       setIsSending(false);
//     }
//   };

//   // Make emergency phone call
//   const makeSOSCall = () => {
//     if (contact.length === 0) {
//       Alert.alert('No Contacts', 'Please add an emergency contact first.');
//       return;
//     }

//     const args = {
//       number: contact[0].phone,
//       prompt: true,
//     };
//     call(args).catch(console.error);
//   };

//   // Logout and return to auth screen
//   const handleLogout = async () => {
//     await AsyncStorage.removeItem('loggedInUser');
//     navigation.replace('authLoading');
//   };

//   return (
//     <View style={styles.container}>
//       <Text style={styles.title}>Emergency SOS</Text>

//       <TouchableOpacity style={styles.callButton} onPress={makeSOSCall}>
//         <Text style={styles.callText}>📞 Call Emergency</Text>
//       </TouchableOpacity>

//       <TouchableOpacity style={styles.sosButton} onPress={sendSOS}>
//         <Text style={styles.sosText}>SEND SOS</Text>
//       </TouchableOpacity>
//     </View>
//   );
// };

// export default SOSScreen;

// // Register device for push notifications
// async function registerForPushNotificationsAsync() {
//   if (!Device.isDevice) return;

//   const { status: existingStatus } = await Notifications.getPermissionsAsync();
//   let finalStatus = existingStatus;

//   if (existingStatus !== 'granted') {
//     const { status } = await Notifications.requestPermissionsAsync();
//     finalStatus = status;
//   }

//   if (finalStatus !== 'granted') {
//     Alert.alert('Permission Denied', 'Notification permissions are required.');
//     return null;
//   }

//   const token = (await Notifications.getExpoPushTokenAsync()).data;
//   return token;
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#F5F8FA',
//     paddingTop: 80,
//     paddingHorizontal: 20,
//   },
//   title: {
//     fontSize: 28,
//     color: 'black',
//     marginBottom: 10,
//     textAlign: 'center',
//     fontWeight: 'bold',
//   },
//   sosButton: {
//     position: 'absolute',
//     bottom: 30,
//     right: 30,
//     width: 120,
//     height: 120,
//     borderRadius: 70,
//     backgroundColor: '#e53935',
//     justifyContent: 'center',
//     alignItems: 'center',
//     shadowColor: '#e53935',
//     shadowOpacity: 0.7,
//     shadowRadius: 10,
//     elevation: 12,
//   },
//   sosText: {
//     color: 'white',
//     fontSize: 20,
//     fontWeight: 'bold',
//   },
//   callButton: {
//     backgroundColor: '#3949ab',
//     padding: 15,
//     borderRadius: 10,
//     alignSelf: 'center',
//     marginBottom: 20,
//   },
//   callText: {
//     color: 'white',
//     fontSize: 16,
//     fontWeight: '600',
//   },
// });
import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import * as SMS from 'expo-sms';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import call from 'react-native-phone-call';
import { Accelerometer } from 'expo-sensors';
import { fetchContacts } from '../Database/contactdb';
import { useFocusEffect } from '@react-navigation/native';

const SOSScreen = ({ navigation }) => {
  const [userName, setUserName] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [contact, setContacts] = useState([]);
  const contactRef = useRef([]);

  // Load emergency contacts
  const loadContacts = async () => {
    try {
      const result = await fetchContacts();
      console.log('Loaded contacts:', result); // Debug log
      setContacts(result);
      contactRef.current = result;
    } catch (error) {
      console.error('Error loading contacts:', error);
      Alert.alert('Error', 'Failed to load emergency contacts');
    }
  };

  // Load contacts and setup shake detection when screen focuses
  useFocusEffect(
    React.useCallback(() => {
      let subscription;
      
      const setup = async () => {
        await loadContacts();
        
        // Get user info
        const storedUser = await AsyncStorage.getItem('loggedInUser');
        if (storedUser) {
          const user = JSON.parse(storedUser);
          setUserName(user.name);
        }
        
        // Setup shake detection
        subscription = Accelerometer.addListener(accelerometerData => {
          const { x, y, z } = accelerometerData;
          const totalForce = Math.sqrt(x * x + y * y + z * z);
          if (totalForce > 2.2) {
            console.log('Shake detected!');
            sendSOS();
          }
        });
        Accelerometer.setUpdateInterval(400);
      };

      setup();

      return () => {
        if (subscription) {
          subscription.remove();
        }
      };
    }, [])
  );

  // Send SOS message to all emergency contacts
  const sendSOS = async () => {
    if (isSending) {
      console.log('Already sending SOS... ignoring new request');
      return;
    }

    setIsSending(true);
    
    try {
      // 1. Verify we have contacts
      const phoneNumbers = contactRef.current
        .map(item => item.phone)
        .filter(phone => phone && phone.trim() !== '');
      
      console.log('Attempting to send to:', phoneNumbers);
      
      if (phoneNumbers.length === 0) {
        Alert.alert('No Contacts', 'Please add emergency contacts first');
        setIsSending(false);
        return;
      }

      // 2. Get location permissions
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location access is required for SOS');
        setIsSending(false);
        return;
      }

      // 3. Get current location
      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;
      console.log('Current location:', latitude, longitude);

      const message = `🚨 SOS Alert from ${userName || 'me'}! My location: https://www.google.com/maps?q=${latitude},${longitude}`;

      // 4. Verify SMS is available
      const isAvailable = await SMS.isAvailableAsync();
      if (!isAvailable) {
        Alert.alert('SMS Unavailable', 'Cannot send SMS on this device');
        setIsSending(false);
        return;
      }

      // 5. Send SMS
      const { result } = await SMS.sendSMSAsync(phoneNumbers, message);
      console.log('SMS send result:', result);

      if (result === 'sent') {
        Alert.alert('Success', 'SOS message sent to all emergency contacts');
      } else {
        Alert.alert('Partial Success', 'SOS message may not have reached all contacts');
      }

    } catch (error) {
      console.error('SOS Error:', error);
      Alert.alert('Error', 'Failed to send SOS message. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  // Make emergency call to first contact
  const makeSOSCall = () => {
    if (contact.length === 0) {
      Alert.alert('No Contacts', 'Please add an emergency contact first.');
      return;
    }

    const args = {
      number: contact[0].phone,
      prompt: true,
    };
    call(args).catch(error => {
      console.error('Call failed:', error);
      Alert.alert('Call Failed', 'Could not place emergency call');
    });
  };

  
  // const testLocation = async () => {
  //   try {
  //     const { status } = await Location.requestForegroundPermissionsAsync();
  //     if (status !== 'granted') {
  //       Alert.alert('Permission Denied', 'Location permission required');
  //       return;
  //     }

  //     const location = await Location.getCurrentPositionAsync({});
  //     Alert.alert(
  //       'Location Test', 
  //       `Lat: ${location.coords.latitude}\nLng: ${location.coords.longitude}`
  //     );
  //   } catch (error) {
  //     console.error('Location error:', error);
  //     Alert.alert('Error', 'Failed to get location');
  //   }
  // };

 
  // const testSMS = async () => {
  //   try {
  //     const isAvailable = await SMS.isAvailableAsync();
  //     Alert.alert('SMS Test', isAvailable ? 'SMS available' : 'SMS not available');
  //   } catch (error) {
  //     console.error('SMS test error:', error);
  //   }
  // };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Emergency SOS</Text>

      <TouchableOpacity style={styles.callButton} onPress={makeSOSCall}>
        <Text style={styles.callText}>📞 Call Emergency</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.sosButton} 
        onPress={sendSOS}
        disabled={isSending}
      >
        <Text style={styles.sosText}>
          {isSending ? 'SENDING...' : 'SEND SOS'}
        </Text>
      </TouchableOpacity>

      
      {/* <View style={styles.debugContainer}>
        <TouchableOpacity style={styles.debugButton} onPress={testLocation}>
          <Text style={styles.debugText}>Test Location</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.debugButton} onPress={testSMS}>
          <Text style={styles.debugText}>Test SMS</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.debugButton} 
          onPress={() => console.log('Contacts:', contactRef.current)}
        >
          <Text style={styles.debugText}>Log Contacts</Text>
        </TouchableOpacity>
      </View> */}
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
    marginBottom: 40,
    width: '80%',
  },
  callText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  debugContainer: {
    position: 'absolute',
    bottom: 160,
    left: 20,
    right: 20,
  },
  debugButton: {
    backgroundColor: '#666',
    padding: 10,
    borderRadius: 5,
    marginVertical: 5,
  },
  debugText: {
    color: 'white',
    textAlign: 'center',
  },
});

export default SOSScreen;