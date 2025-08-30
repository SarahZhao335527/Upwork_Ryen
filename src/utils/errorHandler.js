/**
 * 通用错误处理工具
 */

// 数据库错误处理
export function handleDatabaseError(error) {
  console.error('Database error:', error);
  
  let errorMessage = 'Database operation failed';
  let statusCode = 500;
  
  if (error.code === 'ENOTFOUND') {
    errorMessage = 'Database server unreachable';
    statusCode = 503;
  } else if (error.code === 'ECONNREFUSED') {
    errorMessage = 'Database connection refused';
    statusCode = 503;
  } else if (error.code === 'ETIMEDOUT') {
    errorMessage = 'Database connection timeout';
    statusCode = 408;
  } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
    errorMessage = 'Database access denied';
    statusCode = 403;
  } else if (error.code === 'ER_NO_SUCH_TABLE') {
    errorMessage = 'Table does not exist';
    statusCode = 404;
  } else if (error.code === 'ER_DUP_ENTRY') {
    errorMessage = 'Duplicate entry';
    statusCode = 409;
  } else if (error.code === 'ER_BAD_FIELD_ERROR') {
    errorMessage = 'Invalid field name';
    statusCode = 400;
  }
  
  return {
    success: false,
    error: errorMessage,
    details: error.message,
    statusCode,
    timestamp: new Date().toISOString()
  };
}

// API错误处理
export function handleApiError(error) {
  console.error('API error:', error);
  
  let errorMessage = 'API operation failed';
  let statusCode = 500;
  
  if (error.message.includes('timeout')) {
    errorMessage = 'Request timeout';
    statusCode = 408;
  } else if (error.message.includes('authentication')) {
    errorMessage = 'Authentication failed';
    statusCode = 401;
  } else if (error.message.includes('authorization')) {
    errorMessage = 'Authorization failed';
    statusCode = 403;
  } else if (error.message.includes('not found')) {
    errorMessage = 'Resource not found';
    statusCode = 404;
  } else if (error.message.includes('validation')) {
    errorMessage = 'Validation error';
    statusCode = 400;
  }
  
  return {
    success: false,
    error: errorMessage,
    details: error.message,
    statusCode,
    timestamp: new Date().toISOString()
  };
}

// 参数验证
export function validateParams(params, requiredFields = []) {
  const errors = [];
  
  requiredFields.forEach(field => {
    if (!params[field] || (typeof params[field] === 'string' && params[field].trim() === '')) {
      errors.push(`Missing required field: ${field}`);
    }
  });
  
  if (errors.length > 0) {
    return {
      success: false,
      error: 'Validation failed',
      details: errors.join(', '),
      statusCode: 400,
      timestamp: new Date().toISOString()
    };
  }
  
  return { success: true };
}

// 超时处理
export function createTimeoutPromise(timeoutMs, errorMessage = 'Operation timeout') {
  return new Promise((_, reject) => 
    setTimeout(() => reject(new Error(errorMessage)), timeoutMs)
  );
}

// 安全的数据库连接关闭
export async function safeCloseConnection(connection) {
  if (connection) {
    try {
      await connection.end();
    } catch (closeError) {
      console.error('Error closing database connection:', closeError);
    }
  }
}

// 创建标准化的API响应
export function createApiResponse(data = null, success = true, error = null, statusCode = 200) {
  const response = {
    success,
    timestamp: new Date().toISOString()
  };
  
  if (success && data !== null) {
    response.data = data;
  }
  
  if (!success && error) {
    response.error = error;
  }
  
  return {
    response,
    statusCode
  };
}

// 日志记录
export function logError(context, error, additionalInfo = {}) {
  const logEntry = {
    timestamp: new Date().toISOString(),
    context,
    error: {
      message: error.message,
      stack: error.stack,
      code: error.code
    },
    ...additionalInfo
  };
  
  console.error('Error log:', JSON.stringify(logEntry, null, 2));
  
  // 在生产环境中，这里可以发送到日志服务
  if (process.env.NODE_ENV === 'production') {
    // 可以集成第三方日志服务，如Sentry, LogRocket等
    // sendToLogService(logEntry);
  }
} 