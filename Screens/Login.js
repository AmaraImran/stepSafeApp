import { View, Text, TextInput, Dimensions, StyleSheet, TouchableOpacity, Alert, } from "react-native";
import { Formik } from "formik";
import { useState } from "react";
import * as yup from "yup";
import { getDB } from "../Database/db"; // 🔁 Import your DB instance function
import AsyncStorage from "@react-native-async-storage/async-storage";

const Login = ({navigation}) => {
    const [showPassword, setShowPassword] = useState(false);

  const validationSchema = yup.object().shape({
    email: yup.string().email("Invalid email").required("Email is required"),
    password: yup.string().required("Password is required"),
  });

  const handleLogin = async (values) => {
    const db = getDB();
    try {
      const user = await db.getFirstAsync(
        "SELECT * FROM users WHERE email = ? AND password = ?",
        values.email,
        values.password
      );

      if (user) {
       await AsyncStorage.setItem("loggedInUser", JSON.stringify(user)); // Store user data in AsyncStorage
        Alert.alert("✅ Login Successful", `Welcome back, ${user.name}😎`);
        navigation.navigate('homeScreen')
        
        console.log("Logged in user:", user);
        // Navigate or store login token here
      } else {
        Alert.alert(" 🥺 Login Failed", "Incorrect email or password");
      }
    } catch (error) {
      console.log("Login error:", error);
      Alert.alert("Error", "Something went wrong");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.loginText}>Log in</Text>
      <Formik
        initialValues={{ email: "", password: "" }}
        validationSchema={validationSchema}
        onSubmit={handleLogin}
      >
        {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
          <>
            {touched.email && errors.email ? (
              <Text style={[styles.text, { color: "purple" }]}>{errors.email}</Text>
            ) : (
              <Text style={styles.text}>Email Address</Text>
            )}

            <TextInput
              style={styles.textinput}
              placeholder="Enter Email"
              keyboardType="email-address"
              autoCapitalize="none"
              onChangeText={handleChange("email")}
              onBlur={handleBlur("email")}
              value={values.email}
            />

            {touched.password && errors.password ? (
              <Text style={[styles.text, { color: "purple" }]}>{errors.password}</Text>
            ) : (
              <Text style={styles.text}>Password</Text>
            )}
            <TextInput
              style={styles.textinput}
              placeholder="Enter Password"
              secureTextEntry
              onChangeText={handleChange("password")}
              onBlur={handleBlur("password")}
              value={values.password}
            />
    

            <TouchableOpacity style={styles.button} onPress={handleSubmit}>
              <Text style={{ color: "white", fontWeight: "bold" }}>Log in</Text>
            </TouchableOpacity>
              <Text style={styles.footer} onPress={()=>navigation.navigate('signupScreen')}>
                    Don't have an account? <Text style={{   fontWeight: 'bold',
    color: '#2d3e50'}}>sign up</Text>
                  </Text>
          </>
        )}
      </Formik>
    </View>
  );
};

export default Login;

const styles=StyleSheet.create({
  container:{
flex:1,
backgroundColor:'#f7fbfd',
  },
    textinput:{
        height:50,
        borderColor:'gray',
        borderWidth:1,
        color:'black',
        fontSize:14,
        width:Dimensions.get('window').width-60,
        borderRadius:10,
        marginBottom:15,
        alignSelf:'center',


    },
    textinputContainer: {
    borderWidth: 1,
    borderRadius: 5,
    borderColor: '#ccc',
    paddingHorizontal: 10,
    position: 'relative' // Needed for absolute positioning of icon
  },
    text:{
marginHorizontal:'10%'
    },
    button:{
        alignSelf:'center',
        width:Dimensions.get('window').width-60,
        backgroundColor:'#2D3E50',
        
        padding:'5%',
        justifyContent:'center',
        alignItems:'center',
        borderRadius:10,
        marginTop:15,
        marginBottom:15,

    },
    loginText:{
        color:'#4D3E3E',
        // fontWeight:'bold',
        fontFamily:'poppins',
        textAlign:'left',
        marginLeft:'10%',
        fontSize:36,
        // fontWeight:'bold',
        marginBottom:'15%',
        marginTop:'30%',
    },
    footer: {
      textAlign: 'center',
      color: '#666',
    },
    
})