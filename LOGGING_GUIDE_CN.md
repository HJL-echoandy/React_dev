# 📋 日志查看指南

## ✅ 已配置的日志系统

你的应用现在有一个增强的日志系统，可以在**两个地方**查看日志：

### 1️⃣ Expo Go 应用中（手机/模拟器）
- 所有日志会显示在应用的开发者控制台
- 按 `Cmd+D` (iOS) 或摇动手机 (Android) 打开开发菜单
- 选择 "Toggle Element Inspector" 或 "Show Dev Menu"

### 2️⃣ 终端窗口中（开发服务器）
- **所有日志都会自动显示在终端！**
- 包括带颜色的日志级别：
  - 🟢 `INFO` - 绿色
  - 🔵 `DEBUG` - 青色
  - 🟡 `WARN` - 黄色
  - 🔴 `ERROR` - 红色
  - 🟣 `API` - 紫色

---

## 🔍 日志示例

### 应用启动时：
```
[10:30:15.123] [INFO] ============================================================
[10:30:15.124] [INFO] 🚀 FormBase Application Started
[10:30:15.125] [INFO] ============================================================
```

### API 请求时：
```
[10:30:20.456] [API] POST https://qirulnyljubfnzduzvvg.supabase.co/rest/v1/form
[10:30:20.457] [API] Request Body: { name: "Test Form", description: "..." }
[10:30:20.789] [API] ✅ Response: 201 [Array of created records]
```

### 错误时：
```
[10:30:25.123] [ERROR] ❌ API Error: 400 - Bad Request
[10:30:25.124] [ERROR] { message: "Invalid field type" }
```

---

## 🚀 如何使用

### 启动应用查看日志：

```bash
cd FormBase
npx expo start
```

**在终端你会看到：**
```
› Metro waiting on exp://192.168.1.100:8081
› Press a │ open Android
› Press i │ open iOS simulator

[10:30:15.123] [INFO] ============================================================
[10:30:15.124] [INFO] 🚀 FormBase Application Started
[10:30:15.125] [INFO] ============================================================
```

**当你操作应用时（例如创建表单）：**
```
[10:30:20.456] [API] POST https://qirulnyljubfnzduzvvg.supabase.co/rest/v1/form
[10:30:20.457] [API] Request Body: { name: "My Form", description: "Test", username: "s4971514" }
[10:30:20.789] [API] ✅ Response: 201 [{ id: 1, name: "My Form", ... }]
```

---

## 🛠️ 自定义日志

你可以在任何文件中使用 Logger：

```javascript
import Logger from '../utils/logger';

// 不同级别的日志
Logger.info('This is an info message');
Logger.debug('Debugging information', { data: 'value' });
Logger.warn('Warning message');
Logger.error('Error occurred', error);

// API 专用日志（已在 services/api.js 中使用）
Logger.apiRequest('GET', '/form');
Logger.apiResponse(200, data);
Logger.apiError(error);
```

---

## 📊 日志级别说明

| 级别 | 颜色 | 用途 | 示例 |
|------|------|------|------|
| **DEBUG** | 青色 | 调试信息 | 变量值、函数调用 |
| **INFO** | 绿色 | 一般信息 | 应用启动、页面加载 |
| **WARN** | 黄色 | 警告信息 | 非致命错误、弃用提示 |
| **ERROR** | 红色 | 错误信息 | API 失败、异常捕获 |
| **API** | 紫色 | API 请求/响应 | 所有网络请求 |

---

## 🎯 实时查看 API 调用

### 测试流程：

1. **启动应用**
   ```bash
   cd FormBase
   npx expo start
   ```

2. **扫描二维码**（Expo Go）或按 `a` (Android) / `i` (iOS)

3. **观察终端**：
   - 应用启动时会看到启动日志
   - 点击 "My Forms" 会看到 GET 请求
   - 创建表单会看到 POST 请求
   - 所有请求和响应都清晰可见！

4. **示例输出**：
   ```
   [10:35:10.123] [API] GET https://qirulnyljubfnzduzvvg.supabase.co/rest/v1/form?username=eq.s4971514&order=id.desc
   [10:35:10.456] [API] ✅ Response: 200 [{ id: 1, name: "Test Form", ... }]
   ```

---

## 🔧 故障排查

### 问题 1：终端没有显示日志

**检查：**
- Expo 服务器是否正在运行？
- 应用是否已连接到开发服务器？
- 检查 Metro bundler 输出

**解决：**
```bash
# 清除缓存重启
npx expo start --clear
```

### 问题 2：日志太多，难以阅读

**解决：**
- 使用 `Ctrl+C` 停止服务器
- 重新启动获得干净的日志
- 或者在代码中临时注释掉不需要的日志

### 问题 3：日志没有颜色（Windows）

**这是正常的！**
- 旧版 Windows 终端可能不支持 ANSI 颜色
- 但日志内容仍然完整显示
- 推荐使用 Windows Terminal（支持颜色）

---

## 📝 日志最佳实践

### ✅ 推荐：

```javascript
// 记录重要操作
Logger.info('User navigated to Forms screen');

// 记录 API 调用（已自动完成）
Logger.apiRequest('POST', '/form', data);

// 记录错误
Logger.error('Failed to load form', error);
```

### ❌ 避免：

```javascript
// 不要在循环中打印日志
forms.forEach(form => Logger.debug(form)); // ❌

// 不要记录敏感信息
Logger.info('User password:', password); // ❌

// 不要过度记录
Logger.debug('x'); Logger.debug('y'); Logger.debug('z'); // ❌
```

---

## 🎉 开始使用！

现在你的应用已经配置了完整的日志系统。

**启动应用查看效果：**
```bash
cd FormBase
npx expo start
```

**你会在终端看到：**
- ✅ 应用启动日志
- ✅ API 请求和响应
- ✅ 错误信息
- ✅ 所有操作的详细记录

**完全透明的开发体验！** 🚀

