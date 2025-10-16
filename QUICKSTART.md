# FormBase 快速启动指南

## 🚀 5 分钟快速上手

### 第 1 步：配置 API

**重要！** 在运行项目前，必须先配置 API：

1. 打开文件：`config/api.js`
2. 替换以下两个值：

```javascript
export const API_CONFIG = {
  BASE_URL: 'https://comp2140.uqcloud.net',
  JWT_TOKEN: '在这里粘贴你的 JWT Token',  // 从 Blackboard 获取
  USERNAME: '在这里填写你的学号',         // 例如：s1234567
};
```

**如何获取 JWT Token？**
- 登录 Blackboard → 进入课程 → My Grades → 复制 JWT Token

---

### 第 2 步：安装依赖

打开终端（PowerShell），运行：

```bash
cd FormBase
npm install
```

等待安装完成（大约 2-3 分钟）

---

### 第 3 步：启动项目

```bash
npx expo start
```

你会看到一个二维码和菜单选项：

```
› Metro waiting on exp://192.168.x.x:8081
› Scan the QR code above with Expo Go (Android) or the Camera app (iOS)

› Press a │ open Android
› Press i │ open iOS simulator
› Press w │ open web

› Press r │ reload app
› Press m │ toggle menu
```

---

### 第 4 步：在设备上运行

#### 选项 A：真机测试（推荐）

1. **下载 Expo Go 应用**
   - iOS: App Store 搜索 "Expo Go"
   - Android: Google Play 搜索 "Expo Go"

2. **扫描二维码**
   - iOS: 使用相机应用扫描
   - Android: 打开 Expo Go，点击 "Scan QR Code"

3. **等待加载**
   - 首次加载可能需要 30 秒左右

#### 选项 B：模拟器测试

**Android 模拟器**：
```bash
# 确保 Android Studio 已安装并启动了模拟器
按键盘 a 键
```

**iOS 模拟器**（仅 Mac）：
```bash
# 确保 Xcode 已安装
按键盘 i 键
```

---

### 第 5 步：开始使用

1. **创建第一个表单**
   - 点击侧边栏菜单 → "My Forms"
   - 点击 "添加表单"
   - 输入名称和描述

2. **添加字段**
   - 进入表单详情
   - 点击 "添加字段"
   - 选择字段类型（文本、下拉、位置、图像等）

3. **添加记录**
   - 在表单页填写数据
   - 点击 "保存记录"

4. **查看记录**
   - 切换到 "Records" 标签
   - 点击 "添加过滤" 尝试过滤功能

5. **查看地图**（如果添加了位置字段）
   - 切换到 "Map" 标签
   - 查看位置标记

---

## ⚠️ 常见问题

### 问题 1：二维码扫描后无法加载

**解决方案**：
- 确保手机和电脑在同一 WiFi 网络
- 关闭电脑防火墙或允许 Node.js 通过防火墙
- 尝试使用隧道模式：
  ```bash
  npx expo start --tunnel
  ```

### 问题 2：API 请求失败

**检查清单**：
- ✅ 已配置 `config/api.js` 中的 JWT_TOKEN 和 USERNAME
- ✅ JWT Token 没有过期
- ✅ 学号格式正确（例如：s1234567）
- ✅ 有网络连接

### 问题 3：位置或相机功能不工作

**原因**：模拟器可能不支持某些设备功能

**解决方案**：
- 使用真机测试
- 在真机上首次使用时，允许位置和相机权限

### 问题 4：npm install 失败

**解决方案**：
```bash
# 清理缓存并重试
npm cache clean --force
rm -rf node_modules
npm install
```

### 问题 5：修改代码后没有自动刷新

**解决方案**：
- 按 `r` 键手动刷新
- 或者在终端按 `Shift + R` 完全重新加载

---

## 📱 测试建议

### 必测功能清单

- [ ] 创建表单
- [ ] 编辑表单
- [ ] 删除表单
- [ ] 添加不同类型的字段
- [ ] 提交记录（所有字段类型）
- [ ] 查看记录列表
- [ ] 使用过滤器（文本和数值）
- [ ] 复制记录
- [ ] 删除记录
- [ ] 查看地图（需要位置字段）
- [ ] 拍照上传（需要真机）
- [ ] 获取位置（需要真机）

---

## 🎨 UI 参考

项目已参考提供的原型设计：
- 颜色主题：蓝色 (#007AFF / #2563EB)
- 圆角卡片设计
- Material Icons 图标
- 底部 Tab 导航
- Drawer 侧边菜单

---

## 🔧 开发技巧

### 查看日志

终端会实时显示 console.log 输出：
```
[Forms] 正在加载表单列表...
[Forms] 加载了 3 个表单
[API] 正在请求: GET /form?username=eq.s1234567
```

### 快捷键

- `r` - 重新加载应用
- `m` - 切换开发者菜单
- `d` - 打开开发者工具
- `Ctrl + C` - 停止服务器

### 清理缓存

如果遇到奇怪的问题，尝试：
```bash
npx expo start --clear
```

---

## 📦 提交前检查

在打包提交前，确保：

1. ✅ 已删除 `node_modules` 文件夹
2. ✅ README.md 中已填写你的学号和姓名
3. ✅ GenAI 使用声明已完善
4. ✅ 所有功能已测试
5. ✅ 代码中没有调试用的 console.log（或已注释）
6. ✅ API 配置文件中的 Token 已替换为占位符

### 打包命令

```bash
# 在 FormBase 的上级目录
zip -r s1234567_Firstname_Lastname_ReactNative.zip FormBase -x "FormBase/node_modules/*" "FormBase/.expo/*"
```

或者在 Windows PowerShell：
```powershell
Compress-Archive -Path FormBase -DestinationPath s1234567_Firstname_Lastname_ReactNative.zip -Exclude node_modules,.expo
```

---

## 🆘 需要帮助？

- 📚 查看完整文档：`README.md`
- 💬 在 Ed Discussion 提问
- 📧 发邮件至 COMP2140@eecs.uq.edu.au

---

**祝你开发顺利！🎉**

