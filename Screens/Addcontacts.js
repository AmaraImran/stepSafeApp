import React, { useState } from 'react';
import { View, TextInput, Button, StyleSheet, Alert ,TouchableOpacity,Text} from 'react-native';


export default function AddContacts({ navigation, route }) {
  const editing = route.params?.existing;
  const [name, setName] = useState(editing ? editing.name : '');
  const [phone, setPhone] = useState(editing ? editing.phone : '');

  const isValidPakistaniNumber = (num) => {
    const cleaned = num.replace(/\s+/g, '');
    return /^03\d{9}$/.test(cleaned) || /^\+923\d{9}$/.test(cleaned);
  };

  const handleSave = () => {
    if (!name || !phone) {
      Alert.alert('Missing Fields', 'Please enter both name and phone number.');
      return;
    }

    if (!isValidPakistaniNumber(phone)) {
      Alert.alert('Invalid Phone', 'Enter a valid Pakistani number.');
      return;
    }

    const newContact = { name, phone };
    route.params.onAdd(newContact);
    navigation.goBack();
  };

  return (
    <View style={styles.container}>

      <TextInput
        placeholder="Name"
        value={name}
        onChangeText={setName}
        style={styles.input}
      />
      <TextInput
        placeholder="Phone"
        value={phone}
        onChangeText={setPhone}
        style={styles.input}
        keyboardType="phone-pad"

      />
      <TouchableOpacity onPress={handleSave} style={{backgroundColor:'#2D3E50',padding:15,borderRadius:10,justifyContent:'center',alignItems:'center'}}>
{editing? <Text style={styles.btntext}> Update Contact</Text>: <Text style={styles.btntext}>Save Contact</Text>}
      </TouchableOpacity>
      {/* <Button title={editing ? "Update Contact" : "Save Contact"} onPress={handleSave} /> */}
 
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16,
    marginTop:'15%'
  //  justifyContent:'center',
  //  alignItems:'center',
   },
  input: {
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    marginBottom: 20,
    padding: 10,
    fontSize: 16,
  },
  btntext:{
    fontSize:16,
    color:'white'
  }
});