// Map 屏幕 - 在地图上显示位置记录
import { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, Alert, Modal, ScrollView, Image, Pressable } from 'react-native';
import { useLocalSearchParams, useFocusEffect } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker } from 'react-native-maps';
import { getFields, getRecords } from '../../../services/api';

export default function MapScreen() {
  const { id } = useLocalSearchParams();
  const [fields, setFields] = useState([]);
  const [records, setRecords] = useState([]);
  const [locationField, setLocationField] = useState(null);
  const [markers, setMarkers] = useState([]);
  const [selectedMarker, setSelectedMarker] = useState(null);
  const [region, setRegion] = useState({
    latitude: -27.4975,
    longitude: 153.0137,
    latitudeDelta: 0.1,
    longitudeDelta: 0.1,
  });

  // 加载数据
  const loadData = async () => {
    console.log('[Map] 正在加载数据...');
    try {
      const fieldsData = await getFields(id);
      setFields(fieldsData || []);
      
      // 查找位置字段
      const locField = fieldsData?.find(f => f.field_type === 'location');
      setLocationField(locField);
      
      if (!locField) {
        console.log('[Map] 未找到位置字段');
        return;
      }

      const recordsData = await getRecords(id);
      setRecords(recordsData || []);
      
      // 生成地图标记
      const markersData = [];
      let sumLat = 0;
      let sumLng = 0;
      let count = 0;

      recordsData?.forEach((record) => {
        const locationValue = record.values[locField.name];
        if (locationValue) {
          try {
            const coords = typeof locationValue === 'string' 
              ? JSON.parse(locationValue) 
              : locationValue;
            
            if (coords && coords.lat && coords.lng) {
              markersData.push({
                id: record.id,
                coordinate: {
                  latitude: coords.lat,
                  longitude: coords.lng,
                },
                record: record,
              });
              
              sumLat += coords.lat;
              sumLng += coords.lng;
              count++;
            }
          } catch (e) {
            console.error('[Map] 解析位置数据失败:', e);
          }
        }
      });

      setMarkers(markersData);
      
      // 如果有标记，将地图中心移动到平均位置
      if (count > 0) {
        setRegion({
          latitude: sumLat / count,
          longitude: sumLng / count,
          latitudeDelta: 0.1,
          longitudeDelta: 0.1,
        });
      }

      console.log(`[Map] 生成了 ${markersData.length} 个标记`);
    } catch (error) {
      console.error('[Map] 加载失败:', error);
      Alert.alert('错误', '无法加载地图数据');
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [id])
  );

  // 如果没有位置字段
  if (!locationField && fields.length > 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContainer}>
          <MaterialIcons name="location-off" size={64} color="#D1D5DB" />
          <Text style={styles.emptyText}>此表单没有位置字段</Text>
          <Text style={styles.emptySubText}>
            请在表单中添加"位置"类型的字段以使用地图功能
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.pageTitle}>地图 - 位置记录</Text>
        
        <View style={styles.mapContainer}>
          <MapView
            style={styles.map}
            region={region}
            onRegionChangeComplete={setRegion}
          >
            {markers.map((marker) => (
              <Marker
                key={marker.id}
                coordinate={marker.coordinate}
                onPress={() => setSelectedMarker(marker)}
              >
                <View style={styles.customMarker}>
                  <MaterialIcons name="place" size={40} color="#EF4444" />
                </View>
              </Marker>
            ))}
          </MapView>

          {markers.length === 0 && (
            <View style={styles.noMarkersOverlay}>
              <MaterialIcons name="location-searching" size={48} color="#9CA3AF" />
              <Text style={styles.noMarkersText}>还没有位置记录</Text>
            </View>
          )}
        </View>

        <View style={styles.infoBar}>
          <MaterialIcons name="info" size={20} color="#6B7280" />
          <Text style={styles.infoText}>
            {markers.length} 个位置标记
          </Text>
        </View>
      </View>

      {/* 标记详情模态框 */}
      <Modal
        visible={selectedMarker !== null}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setSelectedMarker(null)}
      >
        <Pressable 
          style={styles.modalOverlay}
          onPress={() => setSelectedMarker(null)}
        >
          <Pressable 
            style={styles.modalContent}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>记录详情</Text>
              <Pressable onPress={() => setSelectedMarker(null)}>
                <MaterialIcons name="close" size={24} color="#6B7280" />
              </Pressable>
            </View>

            <ScrollView style={styles.modalScroll}>
              {selectedMarker && fields.map((field) => {
                const value = selectedMarker.record.values[field.name];
                let displayValue = value || '无数据';
                
                // 处理位置数据
                if (field.field_type === 'location' && value) {
                  try {
                    const coords = typeof value === 'string' ? JSON.parse(value) : value;
                    displayValue = `纬度: ${coords.lat?.toFixed(6)}\n经度: ${coords.lng?.toFixed(6)}`;
                  } catch (e) {
                    displayValue = value;
                  }
                }

                // 处理图像数据
                if (field.field_type === 'image' && value) {
                  return (
                    <View key={field.id} style={styles.fieldGroup}>
                      <Text style={styles.fieldLabel}>{field.name}:</Text>
                      <Image 
                        source={{ uri: value }} 
                        style={styles.recordImage}
                        resizeMode="cover"
                      />
                    </View>
                  );
                }
                
                return (
                  <View key={field.id} style={styles.fieldGroup}>
                    <Text style={styles.fieldLabel}>{field.name}:</Text>
                    <Text style={styles.fieldValue}>{displayValue}</Text>
                  </View>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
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
  },
  pageTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    textAlign: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  map: {
    width: '100%',
    height: '100%',
  },
  customMarker: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  noMarkersOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(249, 250, 251, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  noMarkersText: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 12,
  },
  infoBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    gap: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#6B7280',
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 16,
    textAlign: 'center',
  },
  emptySubText: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 20,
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
    maxHeight: '70%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  modalScroll: {
    padding: 20,
  },
  fieldGroup: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 4,
  },
  fieldValue: {
    fontSize: 16,
    color: '#1F2937',
    lineHeight: 24,
  },
  recordImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginTop: 8,
    backgroundColor: '#F3F4F6',
  },
});

