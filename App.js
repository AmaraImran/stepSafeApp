import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { createStackNavigator } from '@react-navigation/stack';
import { NavigationContainer } from '@react-navigation/native';
import { StyleSheet, Text, View } from 'react-native';
import WelcomeScreen from './Screens/WelcomeScreen';
import HomeScreen from './Screens/HomeScreen';
import MyLocation from './Screens/MyLocation';
import Login from './Screens/Login';
import SignupScreen from './Screens/SignupScreen';
import { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { initDB } from './Database/db';
import AuthLoadingScreen from './Screens/AuthloadingScreen';
import AddContacts from './Screens/Addcontacts';


const Stack = createStackNavigator();

export default function App() {
  const [fonts] = useFonts({
    poppins: require('./Fonts/Poppins-Bold.ttf'),
    kumarOne: require('./Fonts/KumarOne-Regular.ttf'),
  });

  useEffect(() => {
    initDB();
    console.log("db initialized")
  }, []); // Only call initDB once when app starts

  if (!fonts) return null; // Prevent rendering before fonts are loaded

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="authLoading">
        <Stack.Screen name='authLoading'component={AuthLoadingScreen}/>
        <Stack.Screen name="welcomeScreen" component={WelcomeScreen} />
        <Stack.Screen name="homeScreen" component={HomeScreen} />
        <Stack.Screen name="locationScreen" component={MyLocation} />
        <Stack.Screen name="loginScreen" component={Login} />
        <Stack.Screen name="signupScreen" component={SignupScreen} />
        <Stack.Screen name="addContacts" component={AddContacts} />
   
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
