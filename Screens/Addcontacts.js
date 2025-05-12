
import React, { useState } from 'react';
import { View, TextInput, StyleSheet, Alert, TouchableOpacity, Text, FlatList } from 'react-native';
import * as Contacts from 'expo-contacts';

export default function AddContacts({ navigation, route }) {
  const editing = route.params?.existing;
  const [name, setName] = useState(editing ? editing.name : '');
  const [phone, setPhone] = useState(editing ? editing.phone : '');
  const [contacts, setContacts] = useState([]);
  const [showPicker, setShowPicker] = useState(false);

  const requestContactsPermission = async () => {
    const { status } = await Contacts.requestPermissionsAsync();
    return status === 'granted';
  };

  const fetchContacts = async () => {
    const hasPermission = await requestContactsPermission();
    if (!hasPermission) {
      Alert.alert("Permission Denied", "Contacts permission is required");
      return;
    }

    const { data } = await Contacts.getContactsAsync({
      fields: [Contacts.Fields.Name, Contacts.Fields.PhoneNumbers],
      sort: Contacts.SortTypes.FirstName,
    });

    if (data.length > 0) {
      setContacts(data.filter(c => c.phoneNumbers && c.phoneNumbers.length > 0));
      setShowPicker(true);
    } else {
      Alert.alert("No Contacts", "No contacts with phone numbers found");
    }
  };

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
      Alert.alert('Invalid Phone', 'Enter a valid Pakistani number (03XXXXXXXXX or +923XXXXXXXXX).');
      return;
    }

    const newContact = { name, phone };
    route.params.onAdd(newContact);
    navigation.goBack();
  };

  const selectContact = (contact) => {
    if (contact.phoneNumbers?.length > 0) {
      setName(contact.name);
      setPhone(contact.phoneNumbers[0].number);
    }
    setShowPicker(false);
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
        placeholder="Phone (03XXXXXXXXX or +923XXXXXXXXX)"
        value={phone}
        onChangeText={setPhone}
        style={styles.input}
        keyboardType="phone-pad"
      />

      <TouchableOpacity 
        onPress={fetchContacts} 
        style={[styles.button, { backgroundColor: '#4CAF50' }]}
      >
        <Text style={styles.btntext}>Import from Contacts</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        onPress={handleSave} 
        style={[styles.button, { backgroundColor: '#2D3E50' }]}
      >
        <Text style={styles.btntext}>
          {editing ? "Update Contact" : "Save Contact"}
        </Text>
      </TouchableOpacity>

      {/* Contact Picker Modal */}
      {showPicker && (
        <View style={styles.modal}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select a Contact</Text>
            
            <FlatList
              data={contacts}
              keyExtractor={(item) => item.id}
              style={styles.contactList}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.contactItem}
                  onPress={() => selectContact(item)}
                >
                  <Text style={styles.contactName}>{item.name}</Text>
                  {item.phoneNumbers?.map((phone, index) => (
                    <Text key={index} style={styles.phoneText}>
                      {phone.number}
                    </Text>
                  ))}
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <Text style={styles.noContactsText}>No contacts found</Text>
              }
            />

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowPicker(false)}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    padding: 16,
    marginTop: '15%'
  },
  input: {
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    marginBottom: 20,
    padding: 10,
    fontSize: 16,
  },
  button: {
    padding: 15,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  btntext: {
    fontSize: 16,
    color: 'white'
  },
  modal: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    width: '90%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  contactList: {
    flexGrow: 0, // Prevents the list from expanding
    maxHeight: '70%', // Limits the height of the list
  },
  contactItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  contactName: {
    fontSize: 16,
    fontWeight: '500',
  },
  phoneText: {
    color: '#666',
    fontSize: 14,
    marginTop: 4,
  },
  noContactsText: {
    textAlign: 'center',
    padding: 20,
    color: '#999',
  },
  cancelButton: {
    marginTop: 15,
    padding: 12,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  cancelText: {
    color: 'red',
    fontWeight: '500',
  }
});