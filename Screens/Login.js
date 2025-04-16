import { View,Text,TextInput, Dimensions } from "react-native";
import { Formik } from "formik";
import * as yup from "yup";
const Login = () => {
    const validationSchema=yup.object().shape({
        email:yup.string().email("invalid email").required('email is required'),
        password:yup.string().required('password is Required')
    }
    
    )
    return(
        <View style={{height:Dimensions.get('window').height, width:Dimensions.get('window').width, backgroundColor:'white', justifyContent:'center', alignItems:'center'}}>
<Formik initialValues={{email:'',password:''}} validationSchema={validationSchema} onSubmit={(values)=>console.log(values)}>
{({handleChange, handleBlur, handleSubmit, values, errors,touched})=>(<>
<TextInput placeholder="Enter Email" onChangeText={handleChange('email')} onBlur={handleBlur('email')}
        value={values.email}/>
        {touched.email&& errors.email?<Text style={{color:'red'}}>{errors.email}</Text>:null}
        <TextInput placeholder="Enter Password" onChangeText={handleChange('password')} onBlur={handleBlur('password')} value={values.password}/>
        {touched.password&& errors.password?<Text style={{color:'red'}}>{errors.password}</Text>:null}
</>)}
</Formik>
        </View>
    )
}
export default Login;
const Style=StyleSheet.create({
    textinput:{
height:50,
borderWidth:1,
borderColor:'black',
    }
})