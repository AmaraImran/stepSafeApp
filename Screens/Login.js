import { View,Text,TextInput, Dimensions,StyleSheet, TouchableOpacity } from "react-native";
import { Formik } from "formik";
import * as yup from "yup";
const Login = () => {
    const validationSchema=yup.object().shape({
        email:yup.string().email("invalid email").required('email is required'),
        password:yup.string().required('password is Required')
    }
    
    )
    return(
        <View style={{flex:1, width:Dimensions.get('window').width, backgroundColor:'white',backgroundColor:'#F6F9FB'}}>
            <Text style={styles.loginText}>Log in</Text>
<Formik initialValues={{email:'',password:''}} validationSchema={validationSchema} onSubmit={(values)=>console.log(values)}>
{({handleChange, handleBlur, handleSubmit, values, errors,touched})=>(<>
    {touched.email && errors.email ? <Text style={[styles.text, { color: 'purple' }]}>{errors.email}</Text> : <Text style={styles.text}>Email Address</Text>}

<TextInput style={styles.textinput} placeholder="Enter Email" onChangeText={handleChange('email')} onBlur={handleBlur('email')}
        value={values.email}/>
        
        
        {touched.password && errors.password ? <Text style={[styles.text, { color: 'purple' }]}>{errors.password}</Text> : <Text style={styles.text}>Email Address</Text>}
        <TextInput style={styles.textinput} placeholder="Enter Password" onChangeText={handleChange('password')} onBlur={handleBlur('password')} value={values.password}/>
     

<TouchableOpacity style={styles.button} onPress={handleSubmit}>
   <Text style={{color:'white',fontWeight:'bold'}}>Log in</Text> 
</TouchableOpacity>
</>)}
</Formik>
        </View>
    )
}
export default Login;
const styles=StyleSheet.create({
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
        marginTop:15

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
    }
})