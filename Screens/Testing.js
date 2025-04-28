import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';

// Logout function
const handleLogout = async (navigation) => {
  try {
    // Remove user data from AsyncStorage
    await AsyncStorage.removeItem('loggedInUser');
    // After removing, navigate to the authLoading screen
    navigation.replace('authLoading');
  } catch (error) {
    console.error('Error during logout', error);
  }
};

const Testing = () => {
  const navigation = useNavigation();  // Access navigation

  return (
    <View style={styles.container}>
      <Text style={styles.text}>Testing</Text>

      {/* Logout Button */}
      <TouchableOpacity 
        style={styles.logoutButton} 
        onPress={() => handleLogout(navigation)}
      >
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
};

export default Testing;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f2f2f2',
  },
  text: {
    fontSize: 24,
    marginBottom: 20,
  },
  logoutButton: {
    backgroundColor: '#e53935',
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 5,
  },
  logoutText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
