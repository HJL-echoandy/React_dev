# 🧪 API 连接测试指南

## 错误：Network request failed

你看到的错误：`Network request failed` 通常由以下原因导致：

---

## ✅ 排查步骤

### 步骤 1：检查 Supabase 表是否存在

**在浏览器中访问：**
https://supabase.com/dashboard/project/qirulnyljubfnzduzvvg

**左侧菜单 → Table Editor**

**检查是否有以下表：**
- ☐ `form`
- ☐ `field`
- ☐ `record`

**如果没有这些表：**

1. 左侧菜单 → **SQL Editor**
2. 点击 **"New query"**
3. 复制粘贴 `CREATE_TABLES.sql` 中的 SQL
4. 点击 **"Run"** ▶️

---

### 步骤 2：测试 API 是否可访问

**在浏览器中打开以下 URL：**
```
https://qirulnyljubfnzduzvvg.supabase.co/rest/v1/form
```

**预期结果：**

#### 如果表不存在：
```json
{
  "code": "42P01",
  "message": "relation \"public.form\" does not exist"
}
```
→ **需要创建表！**

#### 如果表存在但 API Key 错误：
```json
{
  "code": "PGRST301",
  "message": "JWT invalid"
}
```
→ **需要检查 API Key**

#### 如果一切正常（但没有数据）：
```json
[]
```
→ **API 工作正常！可能是应用连接问题**

---

### 步骤 3：验证 API 配置

**检查 `config/api.js`：**

```javascript
export const API_CONFIG = {
  BASE_URL: 'https://qirulnyljubfnzduzvvg.supabase.co/rest/v1', // ✅ 必须包含 /rest/v1
  JWT_TOKEN: 'eyJhbGci...很长的字符串...', // ✅ 完整的 anon key
  USERNAME: 's4971514', // ✅ 你的学号
};
```

**确认：**
- ✅ BASE_URL 末尾有 `/rest/v1`
- ✅ JWT_TOKEN 是完整的（以 `eyJ` 开头）
- ✅ 没有拼写错误

---

### 步骤 4：检查网络连接

**如果你在使用模拟器：**

#### Android 模拟器：
- ✅ 确保模拟器有网络连接
- ✅ 尝试在模拟器浏览器打开 google.com
- ✅ 可能需要重启模拟器

#### iOS 模拟器：
- ✅ 确保 Mac 有网络连接
- ✅ 尝试在模拟器 Safari 打开网站

#### Expo Go（真机）：
- ✅ 确保手机和电脑在同一 WiFi
- ✅ 确保手机有网络连接
- ✅ 尝试在手机浏览器打开网站

---

## 🚀 快速修复方案

### 方案 A：创建表（最可能）

```sql
-- 在 Supabase SQL Editor 中运行

CREATE TABLE form (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  username TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE field (
  id SERIAL PRIMARY KEY,
  form_id INTEGER NOT NULL REFERENCES form(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  field_type TEXT NOT NULL,
  options JSONB,
  required BOOLEAN DEFAULT FALSE,
  is_num BOOLEAN DEFAULT FALSE,
  order_index INTEGER DEFAULT 1,
  username TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE record (
  id SERIAL PRIMARY KEY,
  form_id INTEGER NOT NULL REFERENCES form(id) ON DELETE CASCADE,
  values JSONB,
  username TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE form DISABLE ROW LEVEL SECURITY;
ALTER TABLE field DISABLE ROW LEVEL SECURITY;
ALTER TABLE record DISABLE ROW LEVEL SECURITY;
```

### 方案 B：重新获取 API Key

如果表已存在但仍然失败：

1. Supabase Dashboard → **Settings** → **API**
2. 复制新的 **anon / public** key
3. 更新 `config/api.js` 中的 `JWT_TOKEN`

### 方案 C：检查 RLS（行级安全）

在 Supabase SQL Editor 中运行：

```sql
-- 检查 RLS 状态
SELECT 
  schemaname, 
  tablename, 
  rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';

-- 如果 rowsecurity = true，临时禁用：
ALTER TABLE form DISABLE ROW LEVEL SECURITY;
ALTER TABLE field DISABLE ROW LEVEL SECURITY;
ALTER TABLE record DISABLE ROW LEVEL SECURITY;
```

---

## 📊 诊断清单

完成以下检查：

- [ ] Supabase 项目可以访问
- [ ] 三张表已创建（form, field, record）
- [ ] BASE_URL 包含 `/rest/v1`
- [ ] JWT_TOKEN 是完整的
- [ ] 在浏览器中可以访问 API URL
- [ ] 模拟器/手机有网络连接
- [ ] RLS 已禁用（用于测试）

---

## 🆘 如果还是不行

### 使用 curl 测试（在终端）：

```bash
curl -X GET \
  "https://qirulnyljubfnzduzvvg.supabase.co/rest/v1/form?username=eq.s4971514" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFpcnVsbnlsanViZm56ZHV6dnZnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA1NjA1NzYsImV4cCI6MjA3NjEzNjU3Nn0.0Ub_Hx8TpAos2VJ9zlmrpZ5Qq1HZEpSJfJQk7CzwB-E" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFpcnVsbnlsanViZm56ZHV6dnZnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA1NjA1NzYsImV4cCI6MjA3NjEzNjU3Nn0.0Ub_Hx8TpAos2VJ9zlmrpZ5Qq1HZEpSJfJQk7CzwB-E"
```

**预期返回：**
- `[]` = 成功！（空数组，因为没有数据）
- 错误信息 = 显示具体问题

---

## ✅ 成功标志

当一切正常时，你会在终端看到：

```
[17:57:45] [API] GET https://qirulnyljubfnzduzvvg.supabase.co/rest/v1/form?username=eq.s4971514&order=id.desc
[17:57:46] [API] ✅ Response: 200 []
```

注意：`✅ Response: 200` 表示成功（即使返回空数组）

