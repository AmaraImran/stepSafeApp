import React from 'react';
import { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';

const WelcomeScreen = ({ navigation }) => {
  useEffect(() => {
    const checkLoginStatus = async () => {
      const user = await AsyncStorage.getItem('loggedInUser');
      if (user) {
        navigation.replace('homeScreen');  // 🏠 Replace login with Home screen
      }
    };
    checkLoginStatus();
  }, []);
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.logoContainer}>
        <Text style={styles.logoText}>Safe{'\n'}Walk</Text>
      </View>
      <Text style={styles.title}>Explore the app</Text>
      <Text style={styles.subtitle}>
        Now your safety is in one place and{'\n'}always under control with Safe Walk.
      </Text>

      <TouchableOpacity 
        style={styles.signInButton}
        onPress={() => navigation.navigate('loginScreen')}
      >
        <Text style={styles.signInText}>Sign In</Text>
      </TouchableOpacity>
      

      <TouchableOpacity 
        style={styles.createAccountButton}
        onPress={() => navigation.navigate('signupScreen')}
      >
        <Text style={styles.createAccountText}>Create account</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default WelcomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F9FB',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  logoContainer: {
    marginBottom: 40,
  },
  logoText: {
    fontSize: 42,
    fontWeight: '700',
    textAlign: 'center',
    fontFamily: 'serif',
    color: '#000',
    lineHeight: 48,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#3F2C2C',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 40,
  },
  signInButton: {
    backgroundColor: '#2E3C50',
    paddingVertical: 14,
    paddingHorizontal: 60,
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
    marginBottom: 16,
  },
  signInText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  createAccountButton: {
    borderWidth: 1,
    borderColor: '#2E3C50',
    paddingVertical: 14,
    paddingHorizontal: 60,
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
  },
  createAccountText: {
    color: '#2E3C50',
    fontSize: 16,
    fontWeight: '600',
  },
});