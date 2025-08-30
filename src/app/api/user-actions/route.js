import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { cookies } from 'next/headers';
import crypto from 'crypto';
import path from 'path';
import fs from 'fs/promises';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

// 加载环境变量，优先尝试加载.env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });
// 如果.env.local不存在，尝试加载.env
if (!process.env.DB_HOST) {
  dotenv.config();
}

// 用户行为数据文件路径
const USER_ACTIONS_FILE = path.join(process.cwd(), 'src', 'data', 'useraction.js');

// 数据库配置 - 改为User数据库
const dbConfig = {
  host: process.env.DB_USER_HOST || process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER_USER || process.env.DB_USER || 'root',
  password: process.env.DB_USER_PASSWORD || process.env.DB_PASSWORD || '',
  database: process.env.DB_USER_NAME || 'User', // 使用环境变量或默认值
  port: parseInt(process.env.DB_USER_PORT || process.env.DB_PORT || '3306', 10),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

// 数据库连接池
let pool;

/**
 * 初始化数据库连接池
 */
async function initDbPool() {
  if (!pool) {
    try {
      pool = mysql.createPool(dbConfig);
      console.log('数据库连接池已初始化');
    } catch (error) {
      console.error('初始化数据库连接池失败:', error);
      // 不抛出错误，让应用继续运行，文件存储方式作为备份
    }
  }
  return pool;
}

/**
 * 确保备份表存在
 */
async function ensureBackupTableExists() {
  try {
    const dbPool = await initDbPool();
    if (!dbPool) return false;
    
    const createTableSQL = `
      CREATE TABLE IF NOT EXISTS user_actions_backup (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id VARCHAR(255),
        action_type VARCHAR(50) NOT NULL,
        action_time DATETIME NOT NULL,
        description TEXT,
        page_url VARCHAR(255),
        component_id VARCHAR(255),
        ip_address VARCHAR(50),
        user_agent TEXT,
        session_id VARCHAR(255),
        additional_data JSON,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `;
    
    await dbPool.execute(createTableSQL);
    return true;
  } catch (error) {
    console.error('确保备份表存在失败:', error);
    return false;
  }
}

/**
 * 将用户行为保存到数据库
 * @param {Object} action 用户行为数据
 * @param {number} actionId 行为ID
 */
async function saveActionToDatabase(action, actionId) {
  try {
    const dbPool = await initDbPool();
    if (!dbPool) return false;
    
    // 确保表存在
    await ensureBackupTableExists();
    
    const insertSQL = `
      INSERT INTO user_actions_backup (
        id, user_id, action_type, action_time, description, 
        page_url, component_id, ip_address, user_agent, 
        session_id, additional_data
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        user_id = VALUES(user_id),
        action_type = VALUES(action_type),
        action_time = VALUES(action_time),
        description = VALUES(description),
        page_url = VALUES(page_url),
        component_id = VALUES(component_id),
        ip_address = VALUES(ip_address),
        user_agent = VALUES(user_agent),
        session_id = VALUES(session_id),
        additional_data = VALUES(additional_data)
    `;
    
    const additionalDataJson = action.additional_data ? JSON.stringify(action.additional_data) : null;
    
    await dbPool.execute(insertSQL, [
      actionId,
      action.user_id,
      action.action_type,
      new Date(action.action_time),
      action.description,
      action.page_url,
      action.component_id,
      action.ip_address,
      action.user_agent,
      action.session_id,
      additionalDataJson
    ]);
    
    console.log(`用户行为(ID: ${actionId})已保存到数据库`);
    return true;
  } catch (error) {
    console.error('保存用户行为到数据库失败:', error);
    return false;
  }
}

/**
 * 读取当前的用户行为数据
 */
async function readUserActions() {
  try {
    // 检查文件是否存在
    try {
      await fs.access(USER_ACTIONS_FILE);
    } catch (error) {
      // 如果文件不存在，创建一个空的数据文件
      await fs.writeFile(
        USER_ACTIONS_FILE,
        '// 用户行为数据存储\nexport const userActions = [];\n\n// 导出默认数据\nexport default userActions;'
      );
      return [];
    }

    // 读取文件内容
    const fileContent = await fs.readFile(USER_ACTIONS_FILE, 'utf-8');
    
    // 提取数组内容
    const match = fileContent.match(/export const userActions = (\[[\s\S]*?\]);/);
    if (match && match[1]) {
      // 使用 JSON.parse 解析数组内容
      // 需要先将 JS 对象格式转换为 JSON 格式
      const jsonStr = match[1]
        .replace(/([{,]\s*)(\w+):/g, '$1"$2":') // 给对象键添加引号
        .replace(/'/g, '"'); // 将单引号替换为双引号
      
      try {
        return JSON.parse(jsonStr);
      } catch (e) {
        console.error('解析用户行为数据失败:', e);
        return [];
      }
    }
    
    return [];
  } catch (error) {
    console.error('读取用户行为数据失败:', error);
    return [];
  }
}

/**
 * 将用户行为数据写入文件
 * @param {Array} actions 用户行为数据数组
 */
async function writeUserActions(actions) {
  try {
    // 格式化数据为漂亮的 JS 代码
    const formattedData = JSON.stringify(actions, null, 2)
      .replace(/"([^"]+)":/g, '$1:') // 移除对象键的引号
      .replace(/"/g, '\''); // 将双引号替换为单引号
    
    // 创建文件内容
    const fileContent = `// 用户行为数据存储
export const userActions = ${formattedData};

// 导出默认数据
export default userActions;`;
    
    // 写入文件
    await fs.writeFile(USER_ACTIONS_FILE, fileContent);
    console.log('用户行为数据已保存到文件');
    return true;
  } catch (error) {
    console.error('写入用户行为数据失败:', error);
    return false;
  }
}

export async function POST(request) {
  console.log('收到用户行为跟踪请求');
  
  try {
    // 尝试获取当前认证用户，但不强制要求
    let userId = null;
    try {
      const authResult = await auth();
      userId = authResult?.userId;
      console.log('当前用户ID:', userId || '未登录');
    } catch (error) {
      console.log('用户未登录或认证失败，继续处理匿名用户行为');
    }
    
    // 解析请求体
    let body;
    try {
      const text = await request.text();
      body = JSON.parse(text);
    } catch (e) {
      console.error('解析请求体失败:', e);
      return NextResponse.json(
        { error: '无效的请求体格式' },
        { status: 400 }
      );
    }
    console.log('请求体:', body);
    
    const { 
      action_type, 
      description, 
      page_url, 
      component_id, 
      additional_data 
    } = body;
    
    // 验证必填字段
    if (!action_type) {
      console.error('缺少必填字段: action_type');
      return NextResponse.json(
        { error: '行为类型是必填字段' },
        { status: 400 }
      );
    }
    
    // 获取请求头信息
    const ip_address = request.headers.get('x-forwarded-for') || 
                       request.headers.get('x-real-ip') || 
                       '未知IP';
    const user_agent = request.headers.get('user-agent') || '未知设备';
    
    console.log('IP地址:', ip_address);
    console.log('用户代理:', user_agent);
    
    // 生成或获取会话ID
    const cookiesList = await cookies();
    const sessionCookie = cookiesList.get('session_id');
    const session_id = sessionCookie?.value || crypto.randomUUID();
    
    console.log('会话ID:', session_id);
    
    // 创建用户行为记录
    const userAction = {
      user_id: userId || null,
      action_type,
      action_time: new Date().toISOString(),
      description: description || null,
      page_url: page_url || null,
      component_id: component_id || null,
      ip_address,
      user_agent,
      session_id,
      additional_data: additional_data || null
    };
    
    // 读取当前的用户行为数据
    const userActions = await readUserActions();
    
    // 添加新的行为记录并生成ID
    const actionId = userActions.length + 1;
    userActions.push({
      ...userAction,
      id: actionId
    });
    
    // 写入更新后的数据到文件
    const success = await writeUserActions(userActions);
    
    if (!success) {
      return NextResponse.json(
        { error: '记录用户行为失败' },
        { status: 500 }
      );
    }
    
    console.log('用户行为已记录到文件');
    
    // 同时保存到数据库
    await saveActionToDatabase(userAction, actionId);
    
    // 设置会话ID cookie
    const response = NextResponse.json({ 
      success: true, 
      action_id: actionId,
      session_id
    });
    
    response.cookies.set('session_id', session_id, { 
      httpOnly: true,
      maxAge: 60 * 60 * 24 * 30, // 30天
      path: '/'
    });
    
    return response;
  } catch (error) {
    console.error('记录用户行为失败:', error);
    
    return NextResponse.json(
      { error: '记录用户行为失败', details: error.message, stack: error.stack },
      { status: 500 }
    );
  }
}

// 添加 GET 方法来获取所有用户行为
export async function GET(request) {
  try {
    // 解析请求参数
    const { searchParams } = new URL(request.url);
    const source = searchParams.get('source') || 'file'; // 'file' 或 'db'
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '50', 10);
    const actionType = searchParams.get('action_type') || '';
    const dateStart = searchParams.get('date_start') || '';
    const dateEnd = searchParams.get('date_end') || '';
    const userId = searchParams.get('user_id') || '';
    const search = searchParams.get('search') || '';
    
    console.log('获取用户行为数据:', { source, page, limit, actionType, dateStart, dateEnd, userId, search });
    
    if (source === 'db') {
      // 从数据库获取数据
      return await getUserActionsFromDatabase(page, limit, actionType, dateStart, dateEnd, userId, search);
    } else {
      // 从文件获取数据
      return await getUserActionsFromFile(page, limit, actionType, dateStart, dateEnd, userId, search);
    }
  } catch (error) {
    console.error('获取用户行为失败:', error);
    return NextResponse.json(
      { error: '获取用户行为失败' },
      { status: 500 }
    );
  }
}

/**
 * 从文件获取用户行为数据
 */
async function getUserActionsFromFile(page, limit, actionType, dateStart, dateEnd, userId, search) {
  let userActions = await readUserActions();
  
  // 应用筛选条件
  if (actionType) {
    userActions = userActions.filter(action => action.action_type === actionType);
  }
  
  if (dateStart) {
    const startDate = new Date(dateStart);
    startDate.setHours(0, 0, 0, 0);
    userActions = userActions.filter(action => new Date(action.action_time) >= startDate);
  }
  
  if (dateEnd) {
    const endDate = new Date(dateEnd);
    endDate.setHours(23, 59, 59, 999);
    userActions = userActions.filter(action => new Date(action.action_time) <= endDate);
  }
  
  if (userId) {
    userActions = userActions.filter(action => action.user_id === userId);
  }
  
  if (search) {
    const searchLower = search.toLowerCase();
    userActions = userActions.filter(action => 
      (action.description && action.description.toLowerCase().includes(searchLower)) ||
      (action.page_url && action.page_url.toLowerCase().includes(searchLower)) ||
      (action.component_id && action.component_id.toLowerCase().includes(searchLower)) ||
      (action.ip_address && action.ip_address.toLowerCase().includes(searchLower))
    );
  }
  
  // 计算总数
  const total = userActions.length;
  
  // 分页
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const paginatedActions = userActions.slice(startIndex, endIndex);
  
  return NextResponse.json({ 
    userActions: paginatedActions,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit)
  });
}

/**
 * 从数据库获取用户行为数据
 */
async function getUserActionsFromDatabase(page, limit, actionType, dateStart, dateEnd, userId, search) {
  try {
    const dbPool = await initDbPool();
    if (!dbPool) {
      return NextResponse.json(
        { error: '数据库连接失败' },
        { status: 500 }
      );
    }
    
    // 构建查询条件
    let whereClause = '1=1';
    const params = [];
    
    if (actionType) {
      whereClause += ' AND action_type = ?';
      params.push(actionType);
    }
    
    if (dateStart) {
      whereClause += ' AND DATE(action_time) >= DATE(?)';
      params.push(dateStart);
    }
    
    if (dateEnd) {
      whereClause += ' AND DATE(action_time) <= DATE(?)';
      params.push(dateEnd);
    }
    
    if (userId) {
      whereClause += ' AND user_id = ?';
      params.push(userId);
    }
    
    if (search) {
      whereClause += ` AND (
        description LIKE ? OR 
        page_url LIKE ? OR 
        component_id LIKE ? OR 
        ip_address LIKE ?
      )`;
      const searchParam = `%${search}%`;
      params.push(searchParam, searchParam, searchParam, searchParam);
    }
    
    // 计算总记录数
    const countSql = `SELECT COUNT(*) as total FROM user_actions_backup WHERE ${whereClause}`;
    const [countResult] = await dbPool.execute(countSql, params);
    const total = countResult[0].total;
    
    // 分页查询
    const offset = (page - 1) * limit;
    const querySql = `
      SELECT * FROM user_actions_backup 
      WHERE ${whereClause}
      ORDER BY id DESC
      LIMIT ? OFFSET ?
    `;
    const [rows] = await dbPool.execute(querySql, [...params, String(limit), String(offset)]);
    
    // 处理JSON数据
    const formattedRows = rows.map(row => {
      try {
        if (row.additional_data && typeof row.additional_data === 'string') {
          row.additional_data = JSON.parse(row.additional_data);
        }
      } catch (e) {
        console.error('解析additional_data失败:', e);
        row.additional_data = {};
      }
      return row;
    });
    
    return NextResponse.json({
      userActions: formattedRows,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('从数据库获取用户行为失败:', error);
    return NextResponse.json(
      { error: '从数据库获取用户行为失败', details: error.message },
      { status: 500 }
    );
  }
} 