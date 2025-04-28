
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useFocusEffect } from '@react-navigation/native';
import {
  insertContact,
  fetchContacts,
  DeleteContacts,
  updatedContact,
} from '../Database/contactdb'; // adjust path as needed

export default function Contacts({ navigation }) {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true); // For controlling the loading state

  // Load contacts on mount
  const loadContacts = async () => {
    try {
      setLoading(true); // Start loading when fetching
      const result = await fetchContacts();
      setContacts(result); // Set the contacts after fetching
    } catch (err) {
      console.error('❌ Failed to load contacts:', err);
    } finally {
      setLoading(false); // Stop loading once fetching is complete
    }
  };

  useEffect(() => {
    loadContacts(); // Load contacts when the component mounts
  }, []);
  // useFocusEffect(
  //   React.useCallback(() => {
  //     loadContacts(); // Load contacts whenever screen is focused
  //   }, [])
  // );
  
  const handleAddContact = async (newContact) => {
    try {
      await insertContact(newContact.name, newContact.phone);
      loadContacts(); // Reload contacts after adding
    } catch (err) {
      console.error('❌ Failed to insert contact:', err);
    }
  };

  const handleUpdateContact = async (updated, index) => {
    try {
      const existing = contacts[index];
      await updatedContact(existing.id, updated.name, updated.phone);
      loadContacts(); // Reload contacts after update
    } catch (err) {
      console.error('❌ Failed to update contact:', err);
    }
  };

  const handleDeleteContact = async (index) => {
    try {
      const contact = contacts[index];
      await DeleteContacts(contact.id);
      loadContacts(); // Reload contacts after deletion
    } catch (err) {
      console.error('❌ Failed to delete contact:', err);
    }
  };

  const handleLongPress = (item, index) => {
    Alert.alert(
      'Contact Options',
      `What would you like to do with "${item.name}"?`,
      [
        {
          text: 'Edit',
          onPress: () =>
            navigation.navigate('addContacts', {
              existing: item,
              onAdd: (updated) => handleUpdateContact(updated, index),
            }),
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => handleDeleteContact(index),
        },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {loading ? (
        <Text style={styles.emptyText}>Loading contacts...</Text>
      ) : (
        <FlatList
          data={contacts}
          keyExtractor={(item) => item.id.toString()}
          ListEmptyComponent={<Text style={styles.emptyText}>No contacts yet.</Text>}
          renderItem={({ item, index }) => (
            <TouchableOpacity onLongPress={() => handleLongPress(item, index)}>
              <View style={styles.contactItem}>
                <Image
                  source={{
                    uri: item.photo || 'https://www.w3schools.com/howto/img_avatar.png',
                  }}
                  style={styles.avatar}
                />
                <Text style={styles.contactName}>{item.name}</Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
      <TouchableOpacity
        style={styles.fab}
        onPress={() =>
          navigation.navigate('addContacts', {
            onAdd: handleAddContact,
          })
        }
      >
        <Icon name="person-add" size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop:'10%',
    flex: 1, padding: 16 },

  emptyText: { textAlign: 'center', marginTop: 50, fontSize: 16 },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor:'#E8E8E8',
    borderRadius: 10,
    padding:'2%',
    marginBottom: '1%',
  },
  contactName: { fontSize: 18, marginLeft: 10 },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#eee',
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    backgroundColor: '#007bff',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
});
