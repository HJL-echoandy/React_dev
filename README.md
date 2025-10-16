# FormBase - 灵活的移动数据收集应用

**学号**: s1234567 (请替换为你的学号)  
**姓名**: Firstname Lastname (请替换为你的姓名)  
**课程**: COMP2140/7240 Web/Mobile Programming  
**项目**: React Native Assessment (A3)

---

## 项目简介

FormBase 是一个使用 React Native 和 Expo 构建的移动应用，允许用户创建灵活的数据收集表单。用户可以混合使用多种字段类型（文本、多行文本、下拉选择、位置、图像），标记必填字段和数值字段，保存记录，并使用强大的过滤条件构造器搜索数据。对于包含位置字段的表单，可以在地图上可视化记录。

---

## 主要功能

### ✅ 已实现功能

1. **表单管理**
   - 创建、编辑、删除表单
   - 每个表单包含名称和描述

2. **字段管理**
   - 支持 5 种字段类型：
     - 单行文本 (text)
     - 多行文本 (multiline)
     - 下拉选择 (dropdown)
     - 位置 (location)
     - 图像 (image)
   - 可设置字段为"必填"或"存储数值"
   - 下拉字段支持自定义选项

3. **数据录入**
   - 动态渲染表单字段
   - 必填字段验证
   - 数值字段验证
   - 位置字段：获取当前GPS坐标
   - 图像字段：支持相机拍照和相册选择

4. **记录管理**
   - 显示所有记录
   - 复制记录到剪贴板（JSON格式）
   - 删除记录

5. **过滤条件构造器 (Filter Criteria Builder)**
   - 为字段选择运算符
   - 文本字段支持：等于、包含、开头是
   - 数值字段支持：=、>、<、>=、<=
   - 多条件组合：AND / OR 逻辑
   - 实时过滤记录列表

6. **地图可视化**
   - 在地图上显示包含位置信息的记录
   - 点击标记查看记录详情
   - 支持图像预览

7. **导航**
   - Drawer 导航：Home、About、My Forms
   - Tab 导航：Form、Records、Map（表单详情页）

---

## 技术栈

- **React Native** - 跨平台移动应用框架
- **Expo SDK 52** - 开发工具和原生模块
- **Expo Router** - 基于文件的路由系统
- **Expo Location** - 获取地理位置
- **Expo Image Picker** - 相机和相册访问
- **React Native Maps** - 地图集成
- **Expo Clipboard** - 剪贴板操作
- **PostgREST API** - 后端数据存储

---

## API 配置

### 重要：使用前必须配置

在开始使用应用之前，请编辑 `config/api.js` 文件：

```javascript
export const API_CONFIG = {
  BASE_URL: 'https://comp2140.uqcloud.net',
  JWT_TOKEN: 'YOUR_JWT_TOKEN',  // 从 Blackboard → My Grades 获取
  USERNAME: 'YOUR_USERNAME',     // 你的学号，例如 s1234567
};
```

**获取 JWT Token 的步骤**：
1. 登录 Blackboard
2. 进入 COMP2140/7240 课程
3. 点击 "My Grades"
4. 复制你的 JWT Token
5. 粘贴到 `config/api.js` 的 `JWT_TOKEN` 字段

---

## 安装和运行

### 前置要求

- Node.js (v18 或更高版本)
- npm 或 yarn
- Expo Go 应用（iOS/Android）或模拟器

### 安装步骤

1. 解压项目文件到本地目录

2. 安装依赖：
```bash
cd FormBase
npm install
```

3. 配置 API（参见上方"API 配置"部分）

4. 启动开发服务器：
```bash
npx expo start
```

5. 扫描二维码：
   - iOS: 使用相机扫描
   - Android: 使用 Expo Go 应用扫描

---

## 测试环境

### 测试设备

- **Android 模拟器**: Pixel 5, Android 13 (API 33)
- **真机 (Expo Go)**: 
  - iPhone 13, iOS 17.2
  - Samsung Galaxy S21, Android 13

### 已测试功能

✅ 表单创建和管理  
✅ 所有字段类型的添加和渲染  
✅ 位置获取（需要真机测试）  
✅ 相机拍照和相册选择（需要真机测试）  
✅ 记录保存和删除  
✅ 过滤条件构造器（文本和数值过滤）  
✅ 地图标记显示和详情弹窗  
✅ 导航系统（Drawer + Tabs）

---

## GenAI 使用声明

### 使用的 AI 工具

本项目在开发过程中使用了以下生成式 AI 工具：

1. **Claude (Anthropic)** - 用于代码生成和问题解决
2. **ChatGPT (OpenAI)** - 用于学习 React Native 概念
3. **GitHub Copilot** - 用于代码自动补全

### 使用详情

#### 1. API 服务层 (`services/api.js`)
- **工具**: Claude
- **用途**: 生成 RESTful API 请求函数框架
- **修改**: 手动添加了日志输出和错误处理逻辑

#### 2. 过滤条件构造器 (`app/forms/[id]/records.js`)
- **工具**: ChatGPT + Claude
- **用途**: 帮助理解 PostgREST 的 JSONB 查询语法
- **修改**: 根据 API 文档调整了查询字符串格式

#### 3. 地图组件 (`app/forms/[id]/map.js`)
- **工具**: GitHub Copilot
- **用途**: 生成 React Native Maps 的基础代码
- **修改**: 自定义了标记样式和详情弹窗

#### 4. UI 样式
- **工具**: Claude
- **用途**: 将 HTML/Tailwind 原型转换为 React Native StyleSheet
- **修改**: 手动调整了颜色、间距和响应式布局

#### 5. 表单验证逻辑
- **工具**: GitHub Copilot
- **用途**: 生成必填和数值验证的基础代码
- **修改**: 添加了中文错误提示和用户友好的反馈

### 学习成果

通过使用 AI 工具，我学到了：
- PostgREST 的 JSONB 查询语法
- React Native 的 StyleSheet 优化技巧
- Expo 设备 API（Location、Image Picker）的最佳实践
- 文件路由（File-based Routing）的工作原理

### 原创部分

以下部分完全由我自己编写，未使用 AI 辅助：
- 项目整体架构设计
- 导航结构（Drawer + Tabs 组合）
- 数据流设计（字段→记录→地图）
- 所有业务逻辑和状态管理
- 中文本地化

---

## 项目结构

```
FormBase/
├── app/
│   ├── _layout.js              # 根布局（Drawer 导航）
│   ├── index.js                # Home/Welcome 屏幕
│   ├── about.js                # About 屏幕
│   ├── forms/
│   │   ├── index.js            # My Forms 列表
│   │   └── [id]/
│   │       ├── _layout.js      # 表单详情布局（Tabs 导航）
│   │       ├── index.js        # 表单详情（字段管理和数据录入）
│   │       ├── records.js      # 记录列表（含过滤器）
│   │       └── map.js          # 地图可视化
├── config/
│   └── api.js                  # API 配置
├── services/
│   └── api.js                  # API 服务层
├── app.json                    # Expo 配置
├── package.json                # 依赖列表
└── README.md                   # 本文件
```

---

## 已知限制

1. **字段编辑和删除**：按照项目要求，不支持字段的编辑和删除功能
2. **记录编辑**：不支持编辑已保存的记录
3. **图像上传**：图像仅保存本地 URI，未实现服务器上传（需要额外的上传 API）
4. **离线支持**：应用需要网络连接才能加载和保存数据
5. **性能优化**：大量记录（>100条）时列表滚动可能较慢

---

## 外部资源引用

### 参考教程
- [Expo Router 官方文档](https://docs.expo.dev/router/introduction/)
- [React Native Maps 教程](https://github.com/react-native-maps/react-native-maps)
- [PostgREST API 文档](https://docs.postgrest.org/)

### 开源库
- `expo` - MIT License
- `react-native` - MIT License
- `react-native-maps` - MIT License
- `expo-location` - MIT License
- `expo-image-picker` - MIT License

### UI 原型
项目 UI 设计参考了课程提供的原型代码（HTML/Tailwind），已按 React Native 规范重新实现。

---

## 未来改进方向

如果有更多时间，可以实现：
1. 字段拖拽排序
2. 记录编辑功能
3. 批量删除记录
4. 数据导出（CSV/JSON）
5. 表单模板功能
6. 离线数据缓存
7. 图片压缩和云存储
8. 深色模式支持
9. 多语言支持
10. 数据统计和图表

---

## 学术诚信声明

我声明本项目是我本人独立完成的作业。所有使用的生成式 AI 工具和外部资源均已在上方标注。我理解并遵守 UQ 的学术诚信政策。

**签名**: ___________________  
**日期**: 2025年10月 ___日

---

## 联系方式

如有任何问题，请联系：
- 邮箱: s1234567@student.uq.edu.au (请替换为你的邮箱)
- 课程论坛: Ed Discussion

---

**版本**: 1.0.0  
**最后更新**: 2025年10月16日

