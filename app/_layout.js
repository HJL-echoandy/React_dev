// 根布局 - Drawer 导航（参考 Panel_navigation 原型）
import { Drawer } from 'expo-router/drawer';
import { MaterialIcons } from '@expo/vector-icons';
import { useEffect } from 'react';
import Logger from '../utils/logger';

export default function RootLayout() {
  // App startup logging
  useEffect(() => {
    Logger.info('='.repeat(60));
    Logger.info('🚀 FormBase Application Started');
    Logger.info('='.repeat(60));
  }, []);
  return (
    <Drawer
      screenOptions={{
        // 抽屉样式（参考原型设计）
        drawerStyle: {
          backgroundColor: '#FFFFFF',
          width: 288, // 对应原型的 w-72
          paddingTop: 32, // 对应原型的 mt-8
        },
        // 激活状态颜色（原型 primary: #4285F4）
        drawerActiveTintColor: '#4285F4',
        drawerInactiveTintColor: '#6B7280', // 对应 text-gray-700
        // 激活状态背景（原型 bg-nav-active-bg-light: #E8F0FE）
        drawerActiveBackgroundColor: '#E8F0FE',
        // 标签样式
        drawerLabelStyle: {
          marginLeft: 16, // 对应原型的 ml-4 (1rem = 16px)
          fontSize: 16,
          fontWeight: '500', // font-medium
          fontFamily: 'System',
        },
        // 导航项样式（圆角）
        drawerItemStyle: {
          borderRadius: 24, // rounded-full 效果
          paddingVertical: 8, // 对应原型的 p-3 (12px) 的垂直部分
          paddingHorizontal: 12, // 对应原型的 p-3 (12px) 的水平部分
          marginVertical: 4, // 对应原型的 mt-2 (8px)
          marginHorizontal: 0,
        },
        // 顶部标题栏样式
        headerStyle: {
          backgroundColor: '#FFFFFF',
          elevation: 2,
          shadowOpacity: 0.1,
        },
        headerTintColor: '#1F2937',
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 20,
        },
        headerTitle: 'FormBase',
      }}
    >
      <Drawer.Screen
        name="index"
        options={{
          drawerLabel: 'Home',
          title: 'FormBase',
          drawerIcon: ({ color, size, focused }) => (
            <MaterialIcons 
              name="home" 
              size={24} 
              color={focused ? '#4285F4' : '#9CA3AF'} 
            />
          ),
        }}
      />
      <Drawer.Screen
        name="about"
        options={{
          drawerLabel: 'About',
          title: 'About',
          drawerIcon: ({ color, size, focused }) => (
            <MaterialIcons 
              name="info" 
              size={24} 
              color={focused ? '#4285F4' : '#9CA3AF'} 
            />
          ),
        }}
      />
      <Drawer.Screen
        name="forms"
        options={{
          drawerLabel: 'My Forms',
          title: 'My Forms',
          drawerIcon: ({ color, size, focused }) => (
            <MaterialIcons 
              name="article" 
              size={24} 
              color={focused ? '#4285F4' : '#9CA3AF'} 
            />
          ),
          // 只显示 forms/index，隐藏所有子路由
          href: {
            pathname: '/forms',
          },
        }}
      />
      {/* 隐藏子路由：表单详情页不应该在导航中显示 */}
      <Drawer.Screen
        name="forms/[id]"
        options={{
          drawerItemStyle: { display: 'none' }, // 完全隐藏
          headerShown: false, // 使用子路由自己的 Tab 导航
        }}
      />
    </Drawer>
  );
}

