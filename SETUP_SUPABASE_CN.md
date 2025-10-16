# FormBase - 使用 Supabase 设置 API 后端

## 🎯 为什么选择 Supabase？

- ✅ 免费 PostgreSQL 数据库
- ✅ 自动生成的 PostgREST API
- ✅ 无需部署，立即可用
- ✅ 提供 JWT 认证
- ✅ 有免费额度（足够课程使用）

---

## 📝 步骤 1：创建 Supabase 账号

1. 访问：https://supabase.com
2. 点击 **"Start your project"**
3. 使用 GitHub 账号登录（或注册新账号）

---

## 📝 步骤 2：创建新项目

1. 点击 **"New Project"**
2. 填写信息：
   - **Name**: `formbase`
   - **Database Password**: 设置一个密码（记住它！）
   - **Region**: 选择 **Sydney** (最近的服务器)
   - **Pricing Plan**: 选择 **Free** ($0/month)
3. 点击 **"Create new project"**
4. 等待 2-3 分钟（数据库初始化）

---

## 📝 步骤 3：创建数据库表

### 3.1 打开 SQL Editor

1. 左侧菜单点击 **"SQL Editor"**
2. 点击 **"New query"**

### 3.2 运行以下 SQL 创建表：

```sql
-- 创建 form 表
CREATE TABLE form (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  username TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 创建 field 表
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

-- 创建 record 表
CREATE TABLE record (
  id SERIAL PRIMARY KEY,
  form_id INTEGER NOT NULL REFERENCES form(id) ON DELETE CASCADE,
  values JSONB,
  username TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 启用行级安全（RLS）- 让每个用户只能访问自己的数据
ALTER TABLE form ENABLE ROW LEVEL SECURITY;
ALTER TABLE field ENABLE ROW LEVEL SECURITY;
ALTER TABLE record ENABLE ROW LEVEL SECURITY;

-- 创建策略：允许用户访问自己的数据
CREATE POLICY "Users can CRUD own forms"
  ON form FOR ALL
  USING (username = current_setting('request.jwt.claims', true)::json->>'username');

CREATE POLICY "Users can CRUD own fields"
  ON field FOR ALL
  USING (username = current_setting('request.jwt.claims', true)::json->>'username');

CREATE POLICY "Users can CRUD own records"
  ON record FOR ALL
  USING (username = current_setting('request.jwt.claims', true)::json->>'username');
```

3. 点击 **"Run"** 执行 SQL

---

## 📝 步骤 4：获取 API 配置信息

### 4.1 获取 API URL

1. 左侧菜单点击 **"Settings"** (齿轮图标)
2. 点击 **"API"**
3. 复制 **"Project URL"**
   - 格式：`https://xxxxx.supabase.co`

### 4.2 获取 API Key

在同一页面：
- 复制 **"anon" / "public"** key
- 这是你的 API Key（类似 JWT Token）

---

## 📝 步骤 5：更新 React Native 配置

打开 `FormBase/config/api.js`，替换为：

```javascript
// Supabase API Configuration
export const API_CONFIG = {
  BASE_URL: 'https://你的项目ID.supabase.co/rest/v1',  // ← 粘贴你的 Project URL + /rest/v1
  JWT_TOKEN: '你的anon_key',  // ← 粘贴你的 anon/public key
  USERNAME: 's4971514',
};

export const API_ENDPOINTS = {
  FORM: '/form',
  FIELD: '/field',
  RECORD: '/record',
};
```

**示例：**
```javascript
export const API_CONFIG = {
  BASE_URL: 'https://abcdefgh.supabase.co/rest/v1',
  JWT_TOKEN: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoIiwicm9sZSI6ImFub24iLCJpYXQiOjE2NDY0MDc2MDAsImV4cCI6MTk2MTk4MzYwMH0.xxxxx',
  USERNAME: 's4971514',
};
```

---

## 📝 步骤 6：测试 API

保存配置后，应用会自动刷新。你应该能够：
- ✅ 创建表单
- ✅ 添加字段
- ✅ 保存记录
- ✅ 查看数据

---

## 🔧 如果遇到问题：

### 问题 1：403 Forbidden

**原因**：RLS 策略配置问题

**解决**：临时禁用 RLS 测试：
```sql
ALTER TABLE form DISABLE ROW LEVEL SECURITY;
ALTER TABLE field DISABLE ROW LEVEL SECURITY;
ALTER TABLE record DISABLE ROW LEVEL SECURITY;
```

### 问题 2：401 Unauthorized

**原因**：API Key 错误

**解决**：重新复制 anon key，确保完整

---

## ✅ 完成后

你将拥有：
- ✅ 完全工作的 PostgREST API
- ✅ PostgreSQL 数据库
- ✅ 自动备份（Supabase 提供）
- ✅ 免费使用（500MB 数据库 + 2GB 传输/月）

---

## 🎓 提交项目时

在 README.md 中说明：
```
## API Backend

This project uses Supabase (PostgreSQL + PostgREST) for the backend API.

- Database: PostgreSQL on Supabase
- API: Auto-generated PostgREST API
- Authentication: JWT tokens
- Tables: form, field, record

Note: API credentials are in config/api.js (replace with your own)
```

---

**完成这些步骤后，你的 FormBase 应用就完全可以运行了！** 🎉

