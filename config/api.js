// Supabase API Configuration
// Backend: PostgreSQL + PostgREST via Supabase

export const API_CONFIG = {
  BASE_URL: 'https://qirulnyljubfnzduzvvg.supabase.co/rest/v1',
  JWT_TOKEN: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFpcnVsbnlsanViZm56ZHV6dnZnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA1NjA1NzYsImV4cCI6MjA3NjEzNjU3Nn0.0Ub_Hx8TpAos2VJ9zlmrpZ5Qq1HZEpSJfJQk7CzwB-E',
  USERNAME: 's4971514', // Your student ID
};

// API 端点 - PostgREST 格式（不需要 /api 前缀）
export const API_ENDPOINTS = {
  FORM: '/form',
  FIELD: '/field',
  RECORD: '/record',
};

