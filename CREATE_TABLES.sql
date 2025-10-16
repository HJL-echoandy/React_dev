-- FormBase Database Schema
-- Run this SQL in Supabase SQL Editor

-- 创建 form 表
CREATE TABLE IF NOT EXISTS form (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  username TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 创建 field 表
CREATE TABLE IF NOT EXISTS field (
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
CREATE TABLE IF NOT EXISTS record (
  id SERIAL PRIMARY KEY,
  form_id INTEGER NOT NULL REFERENCES form(id) ON DELETE CASCADE,
  values JSONB,
  username TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 临时禁用行级安全（测试用）
ALTER TABLE form DISABLE ROW LEVEL SECURITY;
ALTER TABLE field DISABLE ROW LEVEL SECURITY;
ALTER TABLE record DISABLE ROW LEVEL SECURITY;

-- 验证：查看所有表
SELECT 
  table_name,
  (SELECT COUNT(*) FROM information_schema.columns WHERE columns.table_name = tables.table_name) as column_count
FROM information_schema.tables
WHERE table_schema = 'public'
AND table_type = 'BASE TABLE'
ORDER BY table_name;

