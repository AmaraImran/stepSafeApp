import React, { useState } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  Alert,
  TouchableOpacity,
  Text,
  FlatList,
  Modal,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import * as Contacts from 'expo-contacts';
import { insertContact, updatedContact } from '../Database/contactdb';

export default function AddContacts({ navigation, route }) {
  const editing = route.params?.existing;
  const [name, setName] = useState(editing ? editing.name : '');
  const [phone, setPhone] = useState(editing ? editing.phone : '');
  const [contacts, setContacts] = useState([]);
  const [showPicker, setShowPicker] = useState(false);

  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [search, setSearch] = useState('');

  const requestContactsPermission = async () => {
    const { status } = await Contacts.requestPermissionsAsync();
    return status === 'granted';
  };

  const importContacts = async () => {
    if (importing) return;

    try {
      setImporting(true);
      if (!(await requestContactsPermission())) {
        Alert.alert('Permission Denied', 'Contacts permission is required.');
        return;
      }

      const { data } = await Contacts.getContactsAsync({
        fields: [Contacts.Fields.Name, Contacts.Fields.PhoneNumbers],
        sort: Contacts.SortTypes.FirstName,
      });

      const withNumbers = data.filter((c) => c.phoneNumbers?.length > 0);

      if (withNumbers.length === 0) {
        Alert.alert('No Contacts', 'No contacts with phone numbers found.');
        return;
      }

      setContacts(withNumbers);
      setSearch('');
      setShowPicker(true);
    } catch (error) {
      console.error('Import failed:', error);
      Alert.alert('Error', 'Could not import contacts.');
    } finally {
      setImporting(false);
    }
  };

  // Remove spaces, dashes and brackets; change 0092 to +92
  const normalizePhone = (num = '') =>
    num.replace(/[\s\-()]/g, '').replace(/^0092/, '+92');

  const isValidPakistaniNumber = (num) =>
    /^(03|\+923)\d{9}$/.test(num);

  const handleSave = async () => {
    if (saving) return;

    const cleanName = name.trim();
    const cleanedPhone = normalizePhone(phone);

    if (!cleanName || !cleanedPhone) {
      Alert.alert('Missing Fields', 'Please enter both name and phone number.');
      return;
    }

    if (!isValidPakistaniNumber(cleanedPhone)) {
      Alert.alert('Invalid Phone', 'Enter a valid Pakistani mobile number (03XXXXXXXXX or +923XXXXXXXXX).');
      return;
    }

    try {
      setSaving(true);

      if (editing) {
        await updatedContact(editing.id, cleanName, cleanedPhone);
      } else {
        await insertContact(cleanName, cleanedPhone);
      }

      navigation.goBack();
    } catch (error) {
      console.error('Save failed:', error);
      Alert.alert('Error', 'Could not save the contact. Please try again.');
      setSaving(false);
    }
  };

  const selectNumber = (contact, number) => {
    setName(contact.name || '');
    setPhone(normalizePhone(number));
    setShowPicker(false);
  };

  // Compare numbers as 03..., whether saved as +92, 0092 or 03
  const toLocalDigits = (value = '') =>
    value
      .replace(/[^\d+]/g, '')
      .replace(/^(\+92|0092)/, '0')
      .replace(/\+/g, '');

  const query = search.trim().toLowerCase();
  const isNumberSearch = /^[\d\s+\-()]+$/.test(query);
  const numberQuery = toLocalDigits(query);

  const filteredContacts = !query
    ? contacts
    : contacts.filter(
        (c) =>
          (c.name || '').toLowerCase().includes(query) ||
          (isNumberSearch &&
            numberQuery !== '' &&
            c.phoneNumbers.some((entry) =>
              toLocalDigits(entry.number).includes(numberQuery)
            ))
      );

  const renderPhoneContact = ({ item }) => (
    <View style={styles.contactItem}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>
          {(Array.from((item.name || '').trim())[0] || '?').toUpperCase()}
        </Text>
      </View>

      <View style={styles.contactInfo}>
        <Text style={styles.contactName} numberOfLines={1}>
          {item.name || 'Unnamed'}
        </Text>

        {item.phoneNumbers.map((entry, index) => (
          <TouchableOpacity
            key={index}
            style={styles.numberButton}
            onPress={() => selectNumber(item, entry.number)}
          >
            <Text style={styles.phoneText}>{entry.number}</Text>
            <Icon name="add-circle-outline" size={22} color="#4361EE" />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Icon name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>
          {editing ? 'Edit Contact' : 'Add Contact'}
        </Text>
        <Text style={styles.subtitle}>Someone you trust in an emergency</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.form}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <Text style={styles.label}>Name</Text>
          <View style={styles.inputBox}>
            <Icon name="person-outline" size={22} color="#6B7280" />
            <TextInput
              placeholder="Enter name"
              placeholderTextColor="#9CA3AF"
              value={name}
              onChangeText={setName}
              style={styles.input}
            />
          </View>

          <Text style={styles.label}>Phone Number</Text>
          <View style={styles.inputBox}>
            <Icon name="phone" size={20} color="#6B7280" />
            <TextInput
              placeholder="03XXXXXXXXX or +923XXXXXXXXX"
              placeholderTextColor="#9CA3AF"
              value={phone}
              onChangeText={setPhone}
              style={styles.input}
              keyboardType="phone-pad"
            />
          </View>
        </View>

        <TouchableOpacity
          onPress={importContacts}
          disabled={importing}
          style={[styles.button, styles.importButton]}
        >
          {importing ? (
            <ActivityIndicator color="#4361EE" />
          ) : (
            <>
              <Icon name="contacts" size={20} color="#4361EE" />
              <Text style={styles.importText}>Import from Contacts</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleSave}
          disabled={saving}
          style={[styles.button, styles.saveButton, saving && styles.disabled]}
        >
          <Text style={styles.saveText}>
            {saving ? 'Saving...' : editing ? 'Update Contact' : 'Save Contact'}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Contact picker */}
      <Modal
        visible={showPicker}
        animationType="slide"
        onRequestClose={() => setShowPicker(false)}
      >
        <View style={styles.picker}>
          <View style={styles.pickerHeader}>
            <Text style={styles.pickerTitle}>Select a Contact</Text>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => setShowPicker(false)}
              accessibilityRole="button"
              accessibilityLabel="Close"
            >
              <Icon name="close" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          <View style={styles.searchBox}>
            <Icon name="search" size={22} color="#6B7280" />
            <TextInput
              placeholder="Search name or number"
              placeholderTextColor="#9CA3AF"
              value={search}
              onChangeText={setSearch}
              style={styles.input}
              autoCorrect={false}
            />
            {search !== '' && (
              <TouchableOpacity
                style={styles.iconButton}
                onPress={() => setSearch('')}
                accessibilityRole="button"
                accessibilityLabel="Clear search"
              >
                <Icon name="cancel" size={20} color="#9CA3AF" />
              </TouchableOpacity>
            )}
          </View>

          <FlatList
            data={filteredContacts}
            keyExtractor={(item, index) => item.id ?? String(index)}
            renderItem={renderPhoneContact}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.pickerList}
            ListEmptyComponent={
              <Text style={styles.noContactsText}>No matching contacts</Text>
            }
          />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FB' },
  header: {
    backgroundColor: '#2D3E50',
    paddingTop: 48,
    paddingBottom: 24,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: { fontSize: 26, fontWeight: '700', color: '#fff' },
  subtitle: { fontSize: 14, color: '#CBD5E1', marginTop: 4 },
  form: { padding: 16, paddingBottom: 40 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 6 },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 14,
  },
  input: {
    flex: 1,
    paddingVertical: 13,
    marginLeft: 8,
    fontSize: 16,
    color: '#1F2937',
  },
  button: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 52,
    borderRadius: 14,
    marginBottom: 14,
  },
  importButton: {
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: '#4361EE',
  },
  importText: {
    color: '#4361EE',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  saveButton: { backgroundColor: '#2D3E50' },
  saveText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  disabled: { opacity: 0.6 },
  picker: { flex: 1, backgroundColor: '#F5F7FB' },
  pickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#2D3E50',
    paddingTop: 52,
    paddingBottom: 14,
    paddingLeft: 20,
    paddingRight: 8,
  },
  pickerTitle: { fontSize: 20, fontWeight: '700', color: '#fff' },
  iconButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    margin: 16,
    marginBottom: 8,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  pickerList: { padding: 16, paddingTop: 8, paddingBottom: 40 },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#4361EE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  contactInfo: { flex: 1, marginLeft: 12 },
  contactName: { fontSize: 16, fontWeight: '600', color: '#1F2937' },
  numberButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 44,
  },
  phoneText: { color: '#6B7280', fontSize: 14 },
  noContactsText: { textAlign: 'center', padding: 30, color: '#6B7280' },
});