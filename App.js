import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { createStackNavigator } from '@react-navigation/stack';
import { NavigationContainer } from '@react-navigation/native';
import { StyleSheet, Text, View } from 'react-native';
import WelcomeScreen from './Screens/WelcomeScreen';
import HomeScreen from './Screens/HomeScreen';
import MyLocation from './Screens/MyLocation';
import Login from './Screens/Login';
const Stack=createStackNavigator()
export default function App() {
  const [fonts]=useFonts({
    poppins:require('./Fonts/Poppins-Bold.ttf')
  })
  if(!fonts){return null}
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{headerShown:false}}>
        <Stack.Screen name='welcomeScreen' component={WelcomeScreen}/>
        <Stack.Screen name="homeScreen" component={HomeScreen}/>
        <Stack.Screen name='locationScreen' component={MyLocation}/>
        <Stack.Screen name="loginScreen" component={Login}/>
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
