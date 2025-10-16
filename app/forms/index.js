// My Forms Screen - Strictly following MyFormsScreen prototype
import { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, Alert, TextInput, Modal } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getForms, createForm, updateForm, deleteForm } from '../../services/api';

export default function FormsScreen() {
  const router = useRouter();
  const [forms, setForms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingForm, setEditingForm] = useState(null);
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');

  // Load forms list
  const loadForms = async () => {
    console.log('[Forms] Loading forms...');
    try {
      setLoading(true);
      const data = await getForms();
      setForms(data || []);
      console.log(`[Forms] Loaded ${data?.length || 0} forms`);
    } catch (error) {
      console.error('[Forms] Load failed:', error);
      Alert.alert('Error', 'Unable to load forms. Check network and API config.');
    } finally {
      setLoading(false);
    }
  };

  // Refresh list when screen is focused
  useFocusEffect(
    useCallback(() => {
      loadForms();
    }, [])
  );

  // Open create/edit modal
  const openModal = (form = null) => {
    if (form) {
      setEditingForm(form);
      setFormName(form.name);
      setFormDescription(form.description || '');
    } else {
      setEditingForm(null);
      setFormName('');
      setFormDescription('');
    }
    setModalVisible(true);
  };

  // Save form
  const handleSaveForm = async () => {
    if (!formName.trim()) {
      Alert.alert('Required', 'Please enter form name');
      return;
    }

    console.log('[Forms] Saving form...', { editingForm });
    try {
      const formData = {
        name: formName.trim(),
        description: formDescription.trim(),
      };

      if (editingForm) {
        await updateForm(editingForm.id, formData);
        Alert.alert('Success', 'Form updated');
      } else {
        await createForm(formData);
        Alert.alert('Success', 'Form created');
      }

      setModalVisible(false);
      loadForms();
    } catch (error) {
      console.error('[Forms] Save failed:', error);
      Alert.alert('Error', 'Failed to save form');
    }
  };

  // Delete form
  const handleDeleteForm = (form) => {
    Alert.alert(
      'Confirm Delete',
      `Delete "${form.name}"? This will also delete all fields and records.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            console.log('[Forms] Deleting form:', form.id);
            try {
              await deleteForm(form.id);
              Alert.alert('Success', 'Form deleted');
              loadForms();
            } catch (error) {
              console.error('[Forms] Delete failed:', error);
              Alert.alert('Error', 'Failed to delete form');
            }
          },
        },
      ]
    );
  };

  // View form
  const handleViewForm = (form) => {
    console.log('[Forms] Opening form:', form.id);
    router.push(`/forms/${form.id}`);
  };

  // Render form card (matching prototype design)
  const renderFormItem = ({ item }) => (
    <View style={styles.formCard}>
      <Text style={styles.formTitle}>{item.name}</Text>
      <Text style={styles.formDescription}>{item.description || 'No description'}</Text>
      
      <View style={styles.buttonRow}>
        <Pressable
          style={[styles.actionButton, styles.viewButton]}
          onPress={() => handleViewForm(item)}
        >
          <MaterialIcons name="visibility" size={16} color="#fff" />
          <Text style={styles.buttonText}>View</Text>
        </Pressable>
        <Pressable
          style={[styles.actionButton, styles.editButton]}
          onPress={() => openModal(item)}
        >
          <MaterialIcons name="edit" size={16} color="#4B5563" />
          <Text style={[styles.buttonText, styles.editButtonText]}>Edit</Text>
        </Pressable>
        <Pressable
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => handleDeleteForm(item)}
        >
          <MaterialIcons name="delete" size={16} color="#fff" />
          <Text style={styles.buttonText}>Delete</Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Add Form Button (matching prototype) */}
        <Pressable
          style={({ pressed }) => [
            styles.addButton,
            pressed && styles.addButtonPressed
          ]}
          onPress={() => openModal()}
        >
          <MaterialIcons name="add" size={20} color="#fff" />
          <Text style={styles.addButtonText}>Add Form</Text>
        </Pressable>

        {loading ? (
          <View style={styles.centerContainer}>
            <Text style={styles.loadingText}>Loading...</Text>
          </View>
        ) : forms.length === 0 ? (
          <View style={styles.centerContainer}>
            <MaterialIcons name="inbox" size={64} color="#D1D5DB" />
            <Text style={styles.emptyText}>No forms yet</Text>
            <Text style={styles.emptySubText}>Tap the button above to create your first form</Text>
          </View>
        ) : (
          <FlatList
            data={forms}
            renderItem={renderFormItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.listContainer}
          />
        )}
      </View>

      {/* Create/Edit Form Modal */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editingForm ? 'Edit Form' : 'Create New Form'}
            </Text>

            <Text style={styles.label}>Form Name *</Text>
            <TextInput
              style={styles.input}
              value={formName}
              onChangeText={setFormName}
              placeholder="Enter form name"
              placeholderTextColor="#9CA3AF"
            />

            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formDescription}
              onChangeText={setFormDescription}
              placeholder="Enter form description (optional)"
              placeholderTextColor="#9CA3AF"
              multiline
              numberOfLines={4}
            />

            <View style={styles.modalButtons}>
              <Pressable
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleSaveForm}
              >
                <Text style={styles.saveButtonText}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F0F7', // background-light (from prototype)
  },
  content: {
    flex: 1,
    padding: 16, // p-4
  },
  // Add Form Button (matching prototype)
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007AFF', // primary color from prototype
    paddingVertical: 12, // py-3
    paddingHorizontal: 16, // px-4
    borderRadius: 12, // rounded-lg
    marginBottom: 24, // mb-6
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  addButtonPressed: {
    backgroundColor: '#0051D5',
    transform: [{ scale: 0.98 }],
  },
  addButtonText: {
    color: '#fff',
    fontSize: 18, // text-lg
    fontWeight: 'bold',
    marginLeft: 8, // mr-2
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 16,
  },
  emptySubText: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 8,
    textAlign: 'center',
  },
  listContainer: {
    paddingBottom: 16, // space-y-4
  },
  // Form Card (matching prototype)
  formCard: {
    backgroundColor: '#FFFFFF', // card-light
    borderRadius: 16, // rounded-xl
    padding: 20, // p-5
    marginBottom: 16, // space-y-4
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  formTitle: {
    fontSize: 20, // text-xl
    fontWeight: 'bold',
    color: '#000000', // text-light-primary
    marginBottom: 4, // mt-1
  },
  formDescription: {
    fontSize: 14,
    color: '#6C757D', // text-light-secondary
    marginBottom: 16, // mb-4
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 8, // space-x-2
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8, // py-2
    paddingHorizontal: 16, // px-4
    borderRadius: 24, // rounded-full
    gap: 4,
  },
  viewButton: {
    backgroundColor: '#007AFF', // primary
  },
  editButton: {
    backgroundColor: '#E5E7EB', // bg-gray-200
  },
  deleteButton: {
    backgroundColor: '#EF4444', // bg-red-500
  },
  buttonText: {
    fontSize: 14, // text-sm
    fontWeight: '500', // font-medium
    color: '#fff',
    marginLeft: 4, // mr-1
  },
  editButtonText: {
    color: '#4B5563', // text-gray-800
  },
  // 模态框样式
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: '90%',
    maxWidth: 500,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 20,
    textAlign: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#1F2937',
    marginBottom: 16,
    backgroundColor: '#F9FAFB',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#E5E7EB',
  },
  cancelButtonText: {
    color: '#4B5563',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#007AFF',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

