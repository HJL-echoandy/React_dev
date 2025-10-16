// Records 屏幕 - 显示和过滤记录
import { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, Alert, Modal, ScrollView, TextInput } from 'react-native';
import { useLocalSearchParams, useFocusEffect } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Picker } from '@react-native-picker/picker';
import * as Clipboard from 'expo-clipboard';
import { getFields, getRecords, deleteRecord } from '../../../services/api';

const TEXT_OPERATORS = [
  { value: 'eq', label: '等于' },
  { value: 'ilike', label: '包含' },
  { value: 'like', label: '开头是' },
];

const NUM_OPERATORS = [
  { value: 'eq', label: '= 等于' },
  { value: 'gt', label: '> 大于' },
  { value: 'lt', label: '< 小于' },
  { value: 'gte', label: '>= 大于等于' },
  { value: 'lte', label: '<= 小于等于' },
];

export default function RecordsScreen() {
  const { id } = useLocalSearchParams();
  const [fields, setFields] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // 过滤器状态
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [criteria, setCriteria] = useState([]);
  const [logicOperator, setLogicOperator] = useState('AND');
  
  // 新建过滤条件
  const [newField, setNewField] = useState('');
  const [newOperator, setNewOperator] = useState('eq');
  const [newValue, setNewValue] = useState('');

  // 加载字段和记录
  const loadData = async (filterString = '') => {
    console.log('[Records] 正在加载数据...', { formId: id, filter: filterString });
    try {
      setLoading(true);
      const fieldsData = await getFields(id);
      setFields(fieldsData || []);
      
      const recordsData = await getRecords(id, filterString);
      setRecords(recordsData || []);
      console.log(`[Records] 加载了 ${recordsData?.length || 0} 条记录`);
    } catch (error) {
      console.error('[Records] 加载失败:', error);
      Alert.alert('错误', '无法加载记录列表');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [id])
  );

  // 添加过滤条件
  const handleAddCriteria = () => {
    if (!newField || !newValue) {
      Alert.alert('提示', '请选择字段并输入值');
      return;
    }

    const field = fields.find(f => f.name === newField);
    setCriteria(prev => [...prev, {
      field: newField,
      operator: newOperator,
      value: newValue,
      isNum: field?.is_num || false,
    }]);

    setNewField('');
    setNewOperator('eq');
    setNewValue('');
  };

  // 移除过滤条件
  const handleRemoveCriteria = (index) => {
    setCriteria(prev => prev.filter((_, i) => i !== index));
  };

  // 应用过滤
  const handleApplyFilter = () => {
    console.log('[Records] 正在应用过滤...', criteria);
    
    if (criteria.length === 0) {
      loadData();
      setFilterModalVisible(false);
      return;
    }

    // 构建 PostgREST 查询字符串
    const filterParts = criteria.map(c => {
      const fieldPath = `values->>${c.field}`;
      
      if (c.isNum) {
        // 数值比较
        return `values->${c.field}=${c.operator}.${c.value}`;
      } else {
        // 文本比较
        if (c.operator === 'ilike') {
          return `${fieldPath}=${c.operator}.*${c.value}*`;
        } else if (c.operator === 'like') {
          return `${fieldPath}=${c.operator}.${c.value}*`;
        } else {
          return `${fieldPath}=${c.operator}.${c.value}`;
        }
      }
    });

    const filterString = logicOperator === 'AND' 
      ? filterParts.join('&')
      : filterParts.map(p => `or=(${p})`).join('&');

    console.log('[Records] 过滤字符串:', filterString);
    loadData(filterString);
    setFilterModalVisible(false);
  };

  // 清除过滤
  const handleClearFilter = () => {
    setCriteria([]);
    loadData();
    setFilterModalVisible(false);
  };

  // 删除记录
  const handleDeleteRecord = (record) => {
    Alert.alert(
      '确认删除',
      '确定要删除这条记录吗？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '删除',
          style: 'destructive',
          onPress: async () => {
            console.log('[Records] 正在删除记录:', record.id);
            try {
              await deleteRecord(record.id);
              Alert.alert('成功', '记录已删除');
              loadData();
            } catch (error) {
              console.error('[Records] 删除失败:', error);
              Alert.alert('错误', '删除失败，请重试');
            }
          },
        },
      ]
    );
  };

  // 复制记录到剪贴板
  const handleCopyRecord = async (record) => {
    try {
      const jsonString = JSON.stringify(record.values, null, 2);
      await Clipboard.setStringAsync(jsonString);
      Alert.alert('成功', '记录已复制到剪贴板');
    } catch (error) {
      console.error('[Records] 复制失败:', error);
      Alert.alert('错误', '复制失败，请重试');
    }
  };

  // 渲染记录卡片
  const renderRecordItem = ({ item }) => (
    <View style={styles.recordCard}>
      <View style={styles.recordContent}>
        {fields.map((field) => {
          const value = item.values[field.name];
          let displayValue = value || '无数据';
          
          // 处理位置数据显示
          if (field.field_type === 'location' && value) {
            try {
              const coords = typeof value === 'string' ? JSON.parse(value) : value;
              displayValue = `纬度: ${coords.lat?.toFixed(6)}, 经度: ${coords.lng?.toFixed(6)}`;
            } catch (e) {
              displayValue = value;
            }
          }
          
          return (
            <Text key={field.id} style={styles.recordField}>
              <Text style={styles.fieldName}>{field.name}: </Text>
              <Text style={styles.fieldValue}>{displayValue}</Text>
            </Text>
          );
        })}
      </View>
      
      <View style={styles.recordActions}>
        <Pressable
          style={[styles.actionButton, styles.copyButton]}
          onPress={() => handleCopyRecord(item)}
        >
          <MaterialIcons name="content-copy" size={16} color="#007AFF" />
          <Text style={styles.copyButtonText}>复制</Text>
        </Pressable>
        <Pressable
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => handleDeleteRecord(item)}
        >
          <MaterialIcons name="delete" size={16} color="#fff" />
          <Text style={styles.deleteButtonText}>删除</Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.pageTitle}>记录列表</Text>
        
        <View style={styles.header}>
          <Text style={styles.recordCount}>
            {records.length} 条记录
            {criteria.length > 0 && ` (已过滤)`}
          </Text>
          <Pressable
            style={styles.filterButton}
            onPress={() => setFilterModalVisible(true)}
          >
            <MaterialIcons 
              name={criteria.length > 0 ? "filter-list" : "filter-list-off"} 
              size={20} 
              color="#007AFF" 
            />
            <Text style={styles.filterButtonText}>
              {criteria.length > 0 ? `过滤 (${criteria.length})` : '添加过滤'}
            </Text>
          </Pressable>
        </View>

        {loading ? (
          <View style={styles.centerContainer}>
            <Text style={styles.loadingText}>加载中...</Text>
          </View>
        ) : records.length === 0 ? (
          <View style={styles.centerContainer}>
            <MaterialIcons name="inbox" size={64} color="#D1D5DB" />
            <Text style={styles.emptyText}>
              {criteria.length > 0 ? '没有符合条件的记录' : '还没有记录'}
            </Text>
            <Text style={styles.emptySubText}>
              {criteria.length > 0 ? '尝试调整过滤条件' : '前往"表单"页面添加记录'}
            </Text>
          </View>
        ) : (
          <FlatList
            data={records}
            renderItem={renderRecordItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.listContainer}
          />
        )}
      </View>

      {/* 过滤条件构造器模态框 */}
      <Modal
        visible={filterModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>过滤条件构造器</Text>
            
            <ScrollView style={styles.modalScroll}>
              {/* 现有条件列表 */}
              {criteria.length > 0 && (
                <>
                  <Text style={styles.sectionLabel}>当前条件</Text>
                  {criteria.map((criterion, index) => (
                    <View key={index} style={styles.criterionItem}>
                      <View style={styles.criterionContent}>
                        <Text style={styles.criterionText}>
                          {criterion.field} {criterion.operator} "{criterion.value}"
                        </Text>
                      </View>
                      <Pressable onPress={() => handleRemoveCriteria(index)}>
                        <MaterialIcons name="close" size={20} color="#EF4444" />
                      </Pressable>
                    </View>
                  ))}
                  
                  {criteria.length > 1 && (
                    <View style={styles.logicRow}>
                      <Text style={styles.logicLabel}>条件关系:</Text>
                      <View style={styles.logicButtons}>
                        <Pressable
                          style={[
                            styles.logicButton,
                            logicOperator === 'AND' && styles.logicButtonActive
                          ]}
                          onPress={() => setLogicOperator('AND')}
                        >
                          <Text style={[
                            styles.logicButtonText,
                            logicOperator === 'AND' && styles.logicButtonTextActive
                          ]}>AND (与)</Text>
                        </Pressable>
                        <Pressable
                          style={[
                            styles.logicButton,
                            logicOperator === 'OR' && styles.logicButtonActive
                          ]}
                          onPress={() => setLogicOperator('OR')}
                        >
                          <Text style={[
                            styles.logicButtonText,
                            logicOperator === 'OR' && styles.logicButtonTextActive
                          ]}>OR (或)</Text>
                        </Pressable>
                      </View>
                    </View>
                  )}
                </>
              )}

              {/* 添加新条件 */}
              <Text style={styles.sectionLabel}>添加新条件</Text>
              
              <Text style={styles.label}>选择字段</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={newField}
                  onValueChange={setNewField}
                  style={styles.picker}
                >
                  <Picker.Item label="请选择字段..." value="" />
                  {fields.map((field) => (
                    <Picker.Item key={field.id} label={field.name} value={field.name} />
                  ))}
                </Picker>
              </View>

              {newField && (
                <>
                  <Text style={styles.label}>运算符</Text>
                  <View style={styles.pickerContainer}>
                    <Picker
                      selectedValue={newOperator}
                      onValueChange={setNewOperator}
                      style={styles.picker}
                    >
                      {(fields.find(f => f.name === newField)?.is_num 
                        ? NUM_OPERATORS 
                        : TEXT_OPERATORS
                      ).map((op) => (
                        <Picker.Item key={op.value} label={op.label} value={op.value} />
                      ))}
                    </Picker>
                  </View>

                  <Text style={styles.label}>值</Text>
                  <TextInput
                    style={styles.input}
                    value={newValue}
                    onChangeText={setNewValue}
                    placeholder="输入比较值"
                    placeholderTextColor="#9CA3AF"
                    keyboardType={fields.find(f => f.name === newField)?.is_num ? 'numeric' : 'default'}
                  />

                  <Pressable
                    style={styles.addCriteriaButton}
                    onPress={handleAddCriteria}
                  >
                    <MaterialIcons name="add" size={20} color="#fff" />
                    <Text style={styles.addCriteriaButtonText}>添加条件</Text>
                  </Pressable>
                </>
              )}
            </ScrollView>

            <View style={styles.modalButtons}>
              <Pressable
                style={[styles.modalButton, styles.clearButton]}
                onPress={handleClearFilter}
              >
                <Text style={styles.clearButtonText}>清除</Text>
              </Pressable>
              <Pressable
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setFilterModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>取消</Text>
              </Pressable>
              <Pressable
                style={[styles.modalButton, styles.applyButton]}
                onPress={handleApplyFilter}
              >
                <Text style={styles.applyButtonText}>应用</Text>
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
    backgroundColor: '#F9FAFB',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  pageTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  recordCount: {
    fontSize: 14,
    color: '#6B7280',
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#007AFF',
    borderRadius: 20,
    backgroundColor: '#fff',
  },
  filterButtonText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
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
    paddingBottom: 16,
  },
  recordCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  recordContent: {
    marginBottom: 12,
  },
  recordField: {
    marginBottom: 6,
    fontSize: 14,
  },
  fieldName: {
    fontWeight: '600',
    color: '#1F2937',
  },
  fieldValue: {
    color: '#4B5563',
  },
  recordActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 20,
    gap: 4,
  },
  copyButton: {
    backgroundColor: '#DBEAFE',
  },
  copyButtonText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: '#EF4444',
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  // 模态框样式
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    maxHeight: '90%',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
    textAlign: 'center',
  },
  modalScroll: {
    maxHeight: 400,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 12,
    marginBottom: 8,
  },
  criterionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  criterionContent: {
    flex: 1,
  },
  criterionText: {
    fontSize: 14,
    color: '#374151',
  },
  logicRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E5E7EB',
  },
  logicLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginRight: 12,
  },
  logicButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  logicButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#fff',
  },
  logicButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  logicButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  logicButtonTextActive: {
    color: '#fff',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
    marginTop: 12,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    backgroundColor: '#F9FAFB',
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#1F2937',
    backgroundColor: '#F9FAFB',
  },
  addCriteriaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  addCriteriaButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 6,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  clearButton: {
    backgroundColor: '#F3F4F6',
  },
  clearButtonText: {
    color: '#6B7280',
    fontSize: 14,
    fontWeight: '600',
  },
  cancelButton: {
    backgroundColor: '#E5E7EB',
  },
  cancelButtonText: {
    color: '#4B5563',
    fontSize: 14,
    fontWeight: '600',
  },
  applyButton: {
    backgroundColor: '#007AFF',
  },
  applyButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});

