// API 服务层 - 处理所有 RESTful API 请求
import { API_CONFIG, API_ENDPOINTS } from '../config/api';
import Logger from '../utils/logger';

/**
 * 通用 API 请求函数
 * @param {string} endpoint - API 端点
 * @param {string} method - HTTP 方法
 * @param {object} body - 请求体
 * @param {object} queryParams - 查询参数
 * @returns {Promise} API 响应
 */
const apiRequest = async (endpoint, method = 'GET', body = null, queryParams = {}) => {
  // 构建查询字符串
  const queryString = Object.keys(queryParams).length > 0
    ? '?' + Object.entries(queryParams)
        .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
        .join('&')
    : '';

  const url = `${API_CONFIG.BASE_URL}${endpoint}${queryString}`;
  
  // Log request
  Logger.apiRequest(method, url, body);
  
  const headers = {
    'apikey': API_CONFIG.JWT_TOKEN,
    'Authorization': `Bearer ${API_CONFIG.JWT_TOKEN}`,
    'Content-Type': 'application/json',
    'Prefer': 'return=representation',
  };

  const options = {
    method,
    headers,
  };

  if (body && (method === 'POST' || method === 'PATCH')) {
    options.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(url, options);
    
    if (!response.ok) {
      const errorText = await response.text();
      Logger.error(`API Error ${response.status}`, errorText);
      throw new Error(`API Error: ${response.status} - ${errorText}`);
    }

    // DELETE 请求可能没有响应体
    if (method === 'DELETE' || response.status === 204) {
      Logger.apiResponse(response.status, 'Success (No content)');
      return null;
    }

    const data = await response.json();
    Logger.apiResponse(response.status, data);
    return data;
  } catch (error) {
    Logger.apiError(error);
    throw error;
  }
};

// ==================== FORM API ====================

/**
 * 获取所有表单
 */
export const getForms = async () => {
  return apiRequest(API_ENDPOINTS.FORM, 'GET', null, {
    username: `eq.${API_CONFIG.USERNAME}`,
    order: 'id.desc'
  });
};

/**
 * 创建表单
 * @param {object} formData - { name, description }
 */
export const createForm = async (formData) => {
  return apiRequest(API_ENDPOINTS.FORM, 'POST', {
    ...formData,
    username: API_CONFIG.USERNAME,
  });
};

/**
 * 更新表单
 * @param {number} formId
 * @param {object} formData - { name, description }
 */
export const updateForm = async (formId, formData) => {
  return apiRequest(API_ENDPOINTS.FORM, 'PATCH', formData, {
    id: `eq.${formId}`,
  });
};

/**
 * 删除表单
 * @param {number} formId
 */
export const deleteForm = async (formId) => {
  return apiRequest(API_ENDPOINTS.FORM, 'DELETE', null, {
    id: `eq.${formId}`,
  });
};

// ==================== FIELD API ====================

/**
 * 获取表单的所有字段
 * @param {number} formId
 */
export const getFields = async (formId) => {
  return apiRequest(API_ENDPOINTS.FIELD, 'GET', null, {
    form_id: `eq.${formId}`,
    order: 'order_index.asc'
  });
};

/**
 * 创建字段
 * @param {object} fieldData - { form_id, name, field_type, options, required, is_num, order_index }
 */
export const createField = async (fieldData) => {
  return apiRequest(API_ENDPOINTS.FIELD, 'POST', {
    ...fieldData,
    username: API_CONFIG.USERNAME,
  });
};

/**
 * 删除字段
 * @param {number} fieldId
 */
export const deleteField = async (fieldId) => {
  return apiRequest(API_ENDPOINTS.FIELD, 'DELETE', null, {
    id: `eq.${fieldId}`,
  });
};

// ==================== RECORD API ====================

/**
 * 获取表单的所有记录
 * @param {number} formId
 * @param {string} filter - PostgREST 过滤查询字符串
 */
export const getRecords = async (formId, filter = '') => {
  const params = {
    form_id: `eq.${formId}`,
    order: 'id.desc'
  };
  
  // 如果有过滤条件，直接作为查询参数
  const queryString = filter 
    ? `?form_id=eq.${formId}&order=id.desc&${filter}`
    : '';
  
  if (filter) {
    // 使用自定义查询字符串
    const url = `${API_CONFIG.BASE_URL}${API_ENDPOINTS.RECORD}${queryString}`;
    Logger.apiRequest('GET', url);
    
    const headers = {
      'apikey': API_CONFIG.JWT_TOKEN,
      'Authorization': `Bearer ${API_CONFIG.JWT_TOKEN}`,
      'Content-Type': 'application/json',
    };
    
    const response = await fetch(url, { headers });
    if (!response.ok) {
      const errorText = await response.text();
      Logger.error(`API Error ${response.status}`, errorText);
      throw new Error(`API Error: ${response.status}`);
    }
    const data = await response.json();
    Logger.apiResponse(response.status, data);
    return data;
  }
  
  return apiRequest(API_ENDPOINTS.RECORD, 'GET', null, params);
};

/**
 * 创建记录
 * @param {object} recordData - { form_id, values }
 */
export const createRecord = async (recordData) => {
  return apiRequest(API_ENDPOINTS.RECORD, 'POST', {
    ...recordData,
    username: API_CONFIG.USERNAME,
  });
};

/**
 * 删除记录
 * @param {number} recordId
 */
export const deleteRecord = async (recordId) => {
  return apiRequest(API_ENDPOINTS.RECORD, 'DELETE', null, {
    id: `eq.${recordId}`,
  });
};

