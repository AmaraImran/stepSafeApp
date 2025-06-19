import React from "react";
import { Text,View } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import  Icon  from "react-native-vector-icons/FontAwesome";
import Testing from "./Testing";
import MyLocation from "./MyLocation";

import SOSScreen from "./SOSScreen";
import Contacts from "./EmergencyContacts";


import SafeSpotsScreen from "./SafeSpots";
import FriendScreen from "./FriendScreen";
const Tab=createBottomTabNavigator()
const HomeScreen=()=>{
    return(
       <Tab.Navigator screenOptions={{
        headerShown: false,
        
        tabBarStyle:{

           justifyContent:'center',
            alignItems:'center',
            // position:'absolute',
            height:70,
            backgroundColor:'#2E3C50',
            elevation:5,
        // padding:5 
           }
    ,
    tabBarLabelStyle:{
        // marginTop:5,
color:'white',
fontSize:12,
fontWeight:'bold'
    },
    tabBarActiveTintColor:'gray',
    tabBarInactiveTintColor:'white',
   tabBarIconStyle:{
    marginTop:5,
    marginBottom:5   
    // backgroundColor:'red'
   }
    
   }}>
    
    <Tab.Screen name="Home" component={SOSScreen} options={{
         tabBarIcon: ({ color }) => (
            <View style={{ marginTop: '20%' }}>
              <Icon name="home" size={25} color={color} />
            </View>
          ),
    }}/>
      <Tab.Screen name="safe Spots" component={SafeSpotsScreen} options={{
         tabBarIcon: ({ color }) => (
            <View style={{ marginTop: '20%' }}>
              <Icon name="map-marker" size={25} color={color} />
            </View>
          ),
    }}/>
    <Tab.Screen name="contacts" component={Contacts} options={{
       tabBarIcon: ({ color }) => (
        <View style={{ marginTop: '30%' }}>
          <Icon name="users" size={25} color={color} />
        </View>
      ),
    }}/>
  
    <Tab.Screen name="offline Maps" component={MyLocation} options={{
         tabBarIcon: ({ color }) => (
            <View style={{ marginTop: '20%' }}>
              <Icon name="map" size={25} color={color} />
            </View>
          ),
    }}/>
       <Tab.Screen name="friendlist" component={FriendScreen} options={{
         tabBarIcon: ({ color }) => (
            <View style={{ marginTop: '20%' }}>
              <Icon name="user-plus" size={25} color={color} />
            </View>
          ),
    }}/>
    <Tab.Screen name="Profile" component={Testing} options={{

tabBarIcon: ({ color }) => (
    <View style={{ marginTop: '5%' }}>
      <Icon name="user-circle" size={25} color={color} />
    </View>
  ),
    }}/>
    

       </Tab.Navigator>
    )
}
export default HomeScreen;