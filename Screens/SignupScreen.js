import React, { useEffect, useState } from 'react';
import { getDB } from '../Database/db'; // Make sure you use this method to get the opened DB instance
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import CountryPicker from 'react-native-country-picker-modal';
import { parsePhoneNumberFromString } from 'libphonenumber-js';
import db from '../Database/db';
import { initDB } from '../Database/db';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SignupScreen = ({navigation}) => {
 
  const [name, setName] = useState('');
  const [countryCode, setCountryCode] = useState('FR');
  const [callingCode, setCallingCode] = useState('33');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [withCountryNameButton, setWithCountryNameButton] = useState(false);

  const validateEmail = (email) => {
    const re = /\S+@\S+\.\S+/;
    return re.test(email);
  };

const handleSignUp = async () => {
  if (!name || !email || !phone || !password) {
    alert('Please fill all fields');
    return;
  }

  try {
    const db = getDB();
    const res=await db.runAsync(
      'INSERT INTO users (name, phone, email, password) VALUES (?, ?, ?, ?)',
      name,
      phone,
      email,
      password
    );
    console.log('✅ User saved',res[0]);
    await AsyncStorage.setItem("user",res[0])
    alert('Signup successful!');

    setName('');
    setPhone('');
    setPassword('');
    setEmail('');
  } catch (error) {
    console.log('❌ Error saving user:', error);
    alert('Signup failed. Email or phone might already exist.');
  }
};

  const isFormValid = () => {
    const phoneNumber = parsePhoneNumberFromString(`+${callingCode}${phone}`);
    return (
      name.trim().length > 0 &&
      validateEmail(email) &&
      password.length >= 6 &&
      phoneNumber && phoneNumber.isValid()
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Sign up</Text>

      <Text style={styles.label}>Full Name</Text>
      <TextInput
        style={styles.input}
        placeholder="example@gmail.com"
        value={name}
        onChangeText={setName}
      />

      <View style={styles.phoneSection}>
        <CountryPicker
          countryCode={countryCode}
          withFilter
          withFlag
          withCallingCode
          withEmoji
          onSelect={(country) => {
            setCountryCode(country.cca2);
            setCallingCode(country.callingCode[0]);
          }}
        />
        <Text style={styles.callingCode}>+{callingCode}</Text>
        <TextInput
          style={[styles.input, { flex: 1, borderLeftWidth: 0 }]}
          placeholder="0 00 00 00 00"
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
        />
      </View>

      <Text style={styles.label}>Email</Text>
      <TextInput
        style={styles.input}
        placeholder="example@gmail.com"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
      />

      <Text style={styles.label}>Create password</Text>
      <View style={styles.passwordContainer}>
        <TextInput
          style={[styles.input, { flex: 1, borderRightWidth: 0 }]}
          placeholder="Enter password"
          secureTextEntry={!showPassword}
          value={password}
          onChangeText={setPassword}
        />
        <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
          <Text>{showPassword ? '🙈' : '👁'}</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[styles.button, { backgroundColor: isFormValid() ? '#2d3e50' : '#ccc' }]}
        disabled={!isFormValid()}
        onPress={handleSignUp}
      >
        <Text style={styles.buttonText} >Sign up</Text>
      </TouchableOpacity>

      <Text style={styles.footer} onPress={()=>navigation.navigate('loginScreen')}>
        Already have an account? <Text style={styles.loginText}>Log in</Text>
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 24,
    flex: 1,
    backgroundColor: '#f7fbfd',
    justifyContent: "center",
  },
  heading: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 24,
    color: '#3e3131',
  },
  label: {
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  phoneSection: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginBottom: 12,
    backgroundColor: '#fff',
    paddingLeft: 8,
  },
  callingCode: {
    marginHorizontal: 8,
    fontSize: 16,
    color: '#555',
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
    marginBottom: 20,
  },
  eyeButton: {
    paddingHorizontal: 12,
  },
  button: {
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 24,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  footer: {
    textAlign: 'center',
    color: '#666',
  },
  loginText: {
    fontWeight: 'bold',
    color: '#2d3e50',
  },
});

export default SignupScreen;