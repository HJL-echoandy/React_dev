// Testing different API configurations
// Try these one by one to find the correct setup

// Current config (may not work)
export const CONFIG_CURRENT = {
  BASE_URL: 'https://comp2140.uqcloud.net',
  ENDPOINTS: {
    FORM: '/form',
    FIELD: '/field',
    RECORD: '/record',
  }
};

// Option 1: PostgREST subdomain
export const CONFIG_POSTGREST = {
  BASE_URL: 'https://postgrest.comp2140.uqcloud.net',
  ENDPOINTS: {
    FORM: '/form',
    FIELD: '/field',
    RECORD: '/record',
  }
};

// Option 2: With /rest prefix
export const CONFIG_REST_PREFIX = {
  BASE_URL: 'https://comp2140.uqcloud.net/rest',
  ENDPOINTS: {
    FORM: '/form',
    FIELD: '/field',
    RECORD: '/record',
  }
};

// Option 3: With /rpc prefix (PostgREST functions)
export const CONFIG_RPC = {
  BASE_URL: 'https://comp2140.uqcloud.net',
  ENDPOINTS: {
    FORM: '/rpc/form',
    FIELD: '/rpc/field',
    RECORD: '/rpc/record',
  }
};

// ⚠️ Ask your instructor which one is correct!

