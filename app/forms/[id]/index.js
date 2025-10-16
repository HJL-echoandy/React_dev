// 表单详情页 - 管理字段和添加记录
import { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Alert, TextInput, Modal, Switch, Image } from 'react-native';
import { useLocalSearchParams, useFocusEffect } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import { Picker } from '@react-native-picker/picker';
import { getFields, createField, createRecord } from '../../../services/api';
import { API_CONFIG } from '../../../config/api';

const FIELD_TYPES = [
  { value: 'text', label: '单行文本' },
  { value: 'multiline', label: '多行文本' },
  { value: 'dropdown', label: '下拉选择' },
  { value: 'location', label: '位置' },
  { value: 'image', label: '图像' },
];

export default function FormDetailScreen() {
  const { id } = useLocalSearchParams();
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // 添加字段相关状态
  const [addFieldModalVisible, setAddFieldModalVisible] = useState(false);
  const [fieldName, setFieldName] = useState('');
  const [fieldType, setFieldType] = useState('text');
  const [fieldRequired, setFieldRequired] = useState(false);
  const [fieldIsNum, setFieldIsNum] = useState(false);
  const [dropdownOptions, setDropdownOptions] = useState('');
  
  // 添加记录相关状态
  const [recordData, setRecordData] = useState({});
  const [locationData, setLocationData] = useState({});
  const [imageData, setImageData] = useState({});

  // 加载字段列表
  const loadFields = async () => {
    console.log('[FormDetail] 正在加载字段列表...', id);
    try {
      setLoading(true);
      const data = await getFields(id);
      setFields(data || []);
      console.log(`[FormDetail] 加载了 ${data?.length || 0} 个字段`);
      
      // 初始化记录数据
      const initialData = {};
      data?.forEach(field => {
        initialData[field.name] = '';
      });
      setRecordData(initialData);
    } catch (error) {
      console.error('[FormDetail] 加载失败:', error);
      Alert.alert('错误', '无法加载字段列表');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadFields();
    }, [id])
  );

  // 添加字段
  const handleAddField = async () => {
    if (!fieldName.trim()) {
      Alert.alert('提示', '请输入字段名称');
      return;
    }

    if (fieldType === 'dropdown' && !dropdownOptions.trim()) {
      Alert.alert('提示', '下拉选择需要提供选项（用逗号分隔）');
      return;
    }

    console.log('[FormDetail] 正在添加字段...');
    try {
      const fieldData = {
        form_id: parseInt(id),
        name: fieldName.trim(),
        field_type: fieldType,
        required: fieldRequired,
        is_num: fieldIsNum,
        order_index: fields.length + 1,
        options: fieldType === 'dropdown' 
          ? { choices: dropdownOptions.split(',').map(o => o.trim()) }
          : null,
      };

      await createField(fieldData);
      Alert.alert('成功', '字段已添加');
      setAddFieldModalVisible(false);
      resetFieldForm();
      loadFields();
    } catch (error) {
      console.error('[FormDetail] 添加字段失败:', error);
      Alert.alert('错误', '添加字段失败，请重试');
    }
  };

  const resetFieldForm = () => {
    setFieldName('');
    setFieldType('text');
    setFieldRequired(false);
    setFieldIsNum(false);
    setDropdownOptions('');
  };

  // 获取位置
  const handleGetLocation = async (fieldName) => {
    console.log('[FormDetail] 正在获取位置...');
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('权限被拒绝', '需要位置权限才能获取当前位置');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const coords = {
        lat: location.coords.latitude,
        lng: location.coords.longitude,
      };
      
      setLocationData(prev => ({ ...prev, [fieldName]: coords }));
      setRecordData(prev => ({ ...prev, [fieldName]: JSON.stringify(coords) }));
      Alert.alert('成功', `位置已获取\n纬度: ${coords.lat.toFixed(6)}\n经度: ${coords.lng.toFixed(6)}`);
    } catch (error) {
      console.error('[FormDetail] 获取位置失败:', error);
      Alert.alert('错误', '获取位置失败，请重试');
    }
  };

  // 选择图像
  const handlePickImage = async (fieldName, useCamera = false) => {
    console.log('[FormDetail] 正在选择图像...', useCamera ? '相机' : '相册');
    try {
      let result;
      
      if (useCamera) {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('权限被拒绝', '需要相机权限');
          return;
        }
        result = await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 0.8,
        });
      } else {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('权限被拒绝', '需要相册权限');
          return;
        }
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 0.8,
        });
      }

      if (!result.canceled && result.assets[0]) {
        const uri = result.assets[0].uri;
        setImageData(prev => ({ ...prev, [fieldName]: uri }));
        setRecordData(prev => ({ ...prev, [fieldName]: uri }));
      }
    } catch (error) {
      console.error('[FormDetail] 选择图像失败:', error);
      Alert.alert('错误', '选择图像失败，请重试');
    }
  };

  // 提交记录
  const handleSubmitRecord = async () => {
    console.log('[FormDetail] 正在提交记录...');
    
    // 验证必填字段
    for (const field of fields) {
      if (field.required && !recordData[field.name]) {
        Alert.alert('验证失败', `"${field.name}" 是必填字段`);
        return;
      }
      
      // 验证数值字段
      if (field.is_num && recordData[field.name]) {
        if (isNaN(recordData[field.name])) {
          Alert.alert('验证失败', `"${field.name}" 必须是数值`);
          return;
        }
      }
    }

    try {
      const record = {
        form_id: parseInt(id),
        values: recordData,
      };

      await createRecord(record);
      Alert.alert('成功', '记录已保存');
      
      // 清空表单
      const initialData = {};
      fields.forEach(field => {
        initialData[field.name] = '';
      });
      setRecordData(initialData);
      setLocationData({});
      setImageData({});
    } catch (error) {
      console.error('[FormDetail] 提交记录失败:', error);
      Alert.alert('错误', '提交记录失败，请重试');
    }
  };

  // 渲染字段输入控件
  const renderFieldInput = (field) => {
    const value = recordData[field.name] || '';
    
    switch (field.field_type) {
      case 'text':
        return (
          <TextInput
            style={styles.input}
            value={value}
            onChangeText={(text) => setRecordData(prev => ({ ...prev, [field.name]: text }))}
            placeholder={`输入${field.name}`}
            placeholderTextColor="#9CA3AF"
            keyboardType={field.is_num ? 'numeric' : 'default'}
          />
        );
      
      case 'multiline':
        return (
          <TextInput
            style={[styles.input, styles.textArea]}
            value={value}
            onChangeText={(text) => setRecordData(prev => ({ ...prev, [field.name]: text }))}
            placeholder={`输入${field.name}`}
            placeholderTextColor="#9CA3AF"
            multiline
            numberOfLines={4}
          />
        );
      
      case 'dropdown':
        return (
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={value}
              onValueChange={(itemValue) => setRecordData(prev => ({ ...prev, [field.name]: itemValue }))}
              style={styles.picker}
            >
              <Picker.Item label="请选择..." value="" />
              {field.options?.choices?.map((choice, idx) => (
                <Picker.Item key={idx} label={choice} value={choice} />
              ))}
            </Picker>
          </View>
        );
      
      case 'location':
        const coords = locationData[field.name];
        return (
          <View>
            <Pressable
              style={styles.locationButton}
              onPress={() => handleGetLocation(field.name)}
            >
              <MaterialIcons name="location-on" size={24} color="#007AFF" />
              <Text style={styles.locationButtonText}>获取当前位置</Text>
            </Pressable>
            {coords && (
              <Text style={styles.coordsText}>
                纬度: {coords.lat.toFixed(6)}, 经度: {coords.lng.toFixed(6)}
              </Text>
            )}
          </View>
        );
      
      case 'image':
        const imageUri = imageData[field.name];
        return (
          <View>
            <View style={styles.imageButtonRow}>
              <Pressable
                style={[styles.imageButton, styles.cameraButton]}
                onPress={() => handlePickImage(field.name, true)}
              >
                <MaterialIcons name="camera-alt" size={20} color="#fff" />
                <Text style={styles.imageButtonText}>拍照</Text>
              </Pressable>
              <Pressable
                style={[styles.imageButton, styles.galleryButton]}
                onPress={() => handlePickImage(field.name, false)}
              >
                <MaterialIcons name="photo-library" size={20} color="#fff" />
                <Text style={styles.imageButtonText}>相册</Text>
              </Pressable>
            </View>
            {imageUri && (
              <Image source={{ uri: imageUri }} style={styles.previewImage} />
            )}
          </View>
        );
      
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <Text style={styles.pageTitle}>表单详情</Text>

        {/* 管理字段区域 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>管理字段</Text>
          <Pressable
            style={styles.addFieldButton}
            onPress={() => setAddFieldModalVisible(true)}
          >
            <MaterialIcons name="add" size={20} color="#007AFF" />
            <Text style={styles.addFieldButtonText}>添加字段</Text>
          </Pressable>
          
          {fields.length > 0 && (
            <View style={styles.fieldsList}>
              <Text style={styles.fieldsCount}>{fields.length} 个字段</Text>
              {fields.map((field, index) => (
                <View key={field.id} style={styles.fieldItem}>
                  <MaterialIcons 
                    name={
                      field.field_type === 'text' ? 'text-fields' :
                      field.field_type === 'multiline' ? 'notes' :
                      field.field_type === 'dropdown' ? 'arrow-drop-down-circle' :
                      field.field_type === 'location' ? 'location-on' :
                      'image'
                    } 
                    size={20} 
                    color="#6B7280" 
                  />
                  <Text style={styles.fieldItemText}>
                    {field.name} ({FIELD_TYPES.find(t => t.value === field.field_type)?.label})
                    {field.required && <Text style={styles.requiredBadge}> *</Text>}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* 添加记录表单 */}
        {fields.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>添加记录</Text>
            {fields.map((field) => (
              <View key={field.id} style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>
                  {field.name}
                  {field.required && <Text style={styles.required}> *</Text>}
                  {field.is_num && <Text style={styles.numBadge}> (数值)</Text>}
                </Text>
                {renderFieldInput(field)}
              </View>
            ))}
            
            <Pressable
              style={styles.submitButton}
              onPress={handleSubmitRecord}
            >
              <MaterialIcons name="add-box" size={24} color="#fff" />
              <Text style={styles.submitButtonText}>保存记录</Text>
            </Pressable>
          </View>
        )}

        {fields.length === 0 && !loading && (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="inbox" size={64} color="#D1D5DB" />
            <Text style={styles.emptyText}>还没有字段</Text>
            <Text style={styles.emptySubText}>点击"添加字段"开始创建表单</Text>
          </View>
        )}
      </ScrollView>

      {/* 添加字段模态框 */}
      <Modal
        visible={addFieldModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setAddFieldModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>添加字段</Text>
            
            <ScrollView>
              <Text style={styles.label}>字段名称 *</Text>
              <TextInput
                style={styles.input}
                value={fieldName}
                onChangeText={setFieldName}
                placeholder="输入字段名称"
                placeholderTextColor="#9CA3AF"
              />

              <Text style={styles.label}>字段类型</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={fieldType}
                  onValueChange={setFieldType}
                  style={styles.picker}
                >
                  {FIELD_TYPES.map((type) => (
                    <Picker.Item key={type.value} label={type.label} value={type.value} />
                  ))}
                </Picker>
              </View>

              {fieldType === 'dropdown' && (
                <>
                  <Text style={styles.label}>选项（用逗号分隔）</Text>
                  <TextInput
                    style={styles.input}
                    value={dropdownOptions}
                    onChangeText={setDropdownOptions}
                    placeholder="例如: 选项1, 选项2, 选项3"
                    placeholderTextColor="#9CA3AF"
                  />
                </>
              )}

              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>必填</Text>
                <Switch
                  value={fieldRequired}
                  onValueChange={setFieldRequired}
                  trackColor={{ false: '#D1D5DB', true: '#93C5FD' }}
                  thumbColor={fieldRequired ? '#007AFF' : '#F3F4F6'}
                />
              </View>

              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>存储数值</Text>
                <Switch
                  value={fieldIsNum}
                  onValueChange={setFieldIsNum}
                  trackColor={{ false: '#D1D5DB', true: '#93C5FD' }}
                  thumbColor={fieldIsNum ? '#007AFF' : '#F3F4F6'}
                />
              </View>
            </ScrollView>

            <View style={styles.modalButtons}>
              <Pressable
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setAddFieldModalVisible(false);
                  resetFieldForm();
                }}
              >
                <Text style={styles.cancelButtonText}>取消</Text>
              </Pressable>
              <Pressable
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleAddField}
              >
                <Text style={styles.saveButtonText}>保存字段</Text>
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
    backgroundColor: '#F3F4F6',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  pageTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 20,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  addFieldButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#007AFF',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  addFieldButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  fieldsList: {
    marginTop: 16,
  },
  fieldsCount: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  fieldItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 6,
    marginBottom: 6,
  },
  fieldItemText: {
    fontSize: 14,
    color: '#374151',
    marginLeft: 8,
    flex: 1,
  },
  requiredBadge: {
    color: '#EF4444',
    fontWeight: 'bold',
  },
  fieldGroup: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  required: {
    color: '#EF4444',
  },
  numBadge: {
    color: '#6B7280',
    fontSize: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#1F2937',
    backgroundColor: '#F3F4F6',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#007AFF',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  locationButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  coordsText: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 8,
  },
  imageButtonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  imageButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 6,
  },
  cameraButton: {
    backgroundColor: '#007AFF',
  },
  galleryButton: {
    backgroundColor: '#10B981',
  },
  imageButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  previewImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginTop: 12,
    resizeMode: 'cover',
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    borderRadius: 8,
    marginTop: 8,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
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
    maxHeight: '80%',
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
    marginTop: 12,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    marginTop: 12,
  },
  switchLabel: {
    fontSize: 16,
    color: '#1F2937',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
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

