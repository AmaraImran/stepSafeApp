import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useFocusEffect } from '@react-navigation/native';
import {
  fetchContacts,
  DeleteContacts,
} from '../Database/contactdb'; // adjust path as needed

const AVATAR_COLORS = ['#4361EE', '#7B2CBF', '#0F766E', '#C2410C', '#BE185D'];

const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0] || '')
    .join('')
    .toUpperCase() || '?';

const getAvatarColor = (id) =>
  AVATAR_COLORS[Math.abs(Number(id) || 0) % AVATAR_COLORS.length];

export default function Contacts({ navigation }) {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadContacts = async () => {
    try {
      const result = await fetchContacts();
      setContacts(result);
    } catch (err) {
      console.error('❌ Failed to load contacts:', err);
      Alert.alert('Error', 'Could not load contacts.');
    } finally {
      setLoading(false);
    }
  };

  // Reload every time the screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      loadContacts();
    }, [])
  );

  const handleDeleteContact = async (id) => {
    try {
      await DeleteContacts(id);
      await loadContacts();
    } catch (err) {
      console.error('❌ Failed to delete contact:', err);
      Alert.alert('Error', 'Could not delete the contact.');
    }
  };

  const editContact = (item) =>
    navigation.navigate('addContacts', { existing: item });

  const confirmDelete = (item) =>
    Alert.alert('Delete Contact', `Remove "${item.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => handleDeleteContact(item.id),
      },
    ]);

  const renderContact = ({ item }) => (
    <View style={styles.card}>
      {item.photo ? (
        <Image source={{ uri: item.photo }} style={styles.avatar} />
      ) : (
        <View
          style={[styles.avatar, { backgroundColor: getAvatarColor(item.id) }]}
        >
          <Text style={styles.initials}>{getInitials(item.name)}</Text>
        </View>
      )}

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.phone} numberOfLines={1}>
          {item.phone}
        </Text>
      </View>

      <TouchableOpacity
        style={[styles.actionButton, styles.editButton]}
        onPress={() => editContact(item)}
        accessibilityRole="button"
        accessibilityLabel={`Edit ${item.name}`}
      >
        <Icon name="edit" size={20} color="#4361EE" />
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.actionButton, styles.deleteButton]}
        onPress={() => confirmDelete(item)}
        accessibilityRole="button"
        accessibilityLabel={`Delete ${item.name}`}
      >
        <Icon name="delete-outline" size={22} color="#D32F2F" />
      </TouchableOpacity>
    </View>
  );

  const emptyState = (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}>
        <Icon name="group-add" size={44} color="#4361EE" />
      </View>
      <Text style={styles.emptyTitle}>No contacts yet</Text>
      <Text style={styles.emptyText}>
        Add someone you trust to reach in an emergency.
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Emergency Contacts</Text>
        <Text style={styles.subtitle}>
          {loading
            ? 'Loading...'
            : `${contacts.length} saved ${contacts.length === 1 ? 'contact' : 'contacts'}`}
        </Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#4361EE" style={styles.loader} />
      ) : (
        <FlatList
          data={contacts}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderContact}
          ListEmptyComponent={emptyState}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('addContacts')}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel="Add contact"
      >
        <Icon name="person-add" size={22} color="#fff" />
        <Text style={styles.fabText}>Add Contact</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FB',
  },
  header: {
    backgroundColor: '#2D3E50',
    paddingTop: 56,
    paddingBottom: 24,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#fff',
  },
  subtitle: {
    fontSize: 14,
    color: '#CBD5E1',
    marginTop: 4,
  },
  loader: {
    marginTop: 60,
  },
  list: {
    flexGrow: 1,
    padding: 16,
    paddingBottom: 110, // keeps the last card above the button
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  initials: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  info: {
    flex: 1,
    marginHorizontal: 12,
  },
  name: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1F2937',
  },
  phone: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 3,
  },
  actionButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editButton: {
    backgroundColor: '#EEF2FF',
    marginRight: 8,
  },
  deleteButton: {
    backgroundColor: '#FDECEC',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  emptyIcon: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#EEF2FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 8,
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4361EE',
    paddingVertical: 16,
    paddingHorizontal: 22,
    borderRadius: 30,
    elevation: 6,
  },
  fabText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
    marginLeft: 8,
  },
});