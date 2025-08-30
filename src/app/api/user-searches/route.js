import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { userDbPool as pool } from '@/config/userDatabase';

// 使用 User 库连接池（已在 src/config/userDatabase.js 配置）

// 获取用户的所有保存搜索
export async function GET(request) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const [searches] = await pool.query(
      'SELECT * FROM user_searches WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );

    return NextResponse.json({ success: true, searches });
  } catch (error) {
    console.error('Error fetching user searches:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// 保存新的搜索
export async function POST(request) {
  try {
    const { userId } = await auth();
    console.log('POST /api/user-searches - userId:', userId);
    
    if (!userId) {
      console.log('No userId found, returning 401');
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { name, searchData } = await request.json();
    console.log('Request data:', { name, searchData });

    if (!name || !searchData) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
    }

    // 检查表结构并修复
    try {
      // 首先检查表是否存在以及表结构
      const [tables] = await pool.execute("SHOW TABLES LIKE 'user_searches'");
      
      if (tables.length === 0) {
        // 表不存在，创建新表
        await pool.execute(`
          CREATE TABLE user_searches (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id VARCHAR(255) NOT NULL COMMENT 'Clerk用户ID',
            name VARCHAR(255) NOT NULL COMMENT '用户自定义的搜索名称',
            search_data JSON NOT NULL COMMENT '搜索数据（包含地图区域坐标和筛选条件）',
            email_alerts ENUM('off', 'daily', 'every_other_day') DEFAULT 'off' COMMENT '邮件提醒设置',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
            
            INDEX idx_user_id (user_id),
            INDEX idx_created_at (created_at)
          ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户保存的搜索区域表'
        `);
        console.log('Table user_searches created successfully');
      } else {
        // 表存在，检查列结构
        const [columns] = await pool.execute("DESCRIBE user_searches");
        const columnNames = columns.map(col => col.Field);
        console.log('Existing columns:', columnNames);
        
        // 检查是否存在唯一约束，如果存在则删除
        try {
          const [indexes] = await pool.execute("SHOW INDEX FROM user_searches WHERE Key_name = 'unique_user_search_name'");
          if (indexes.length > 0) {
            await pool.execute("ALTER TABLE user_searches DROP INDEX unique_user_search_name");
            console.log('Removed unique constraint unique_user_search_name');
          }
        } catch (indexError) {
          console.log('No unique constraint to remove or error removing:', indexError.message);
        }
        
        // 检查必要的列是否存在，如果不存在则添加
        if (!columnNames.includes('name')) {
          await pool.execute("ALTER TABLE user_searches ADD COLUMN name VARCHAR(255) NOT NULL COMMENT '用户自定义的搜索名称' AFTER user_id");
          console.log('Added name column');
        }
        if (!columnNames.includes('search_data')) {
          await pool.execute("ALTER TABLE user_searches ADD COLUMN search_data JSON NOT NULL COMMENT '搜索数据（包含地图区域坐标和筛选条件）' AFTER name");
          console.log('Added search_data column');
        }
        if (!columnNames.includes('email_alerts')) {
          await pool.execute("ALTER TABLE user_searches ADD COLUMN email_alerts ENUM('off', 'daily', 'every_other_day') DEFAULT 'off' COMMENT '邮件提醒设置' AFTER search_data");
          console.log('Added email_alerts column');
        }
      }
    } catch (tableError) {
      console.error('Error checking/creating table:', tableError);
    }

    // 检查用户是否已达到最大搜索数量限制（5个）
    const [existingSearches] = await pool.query(
      'SELECT COUNT(*) as count FROM user_searches WHERE user_id = ?',
      [userId]
    );

    if (existingSearches[0].count >= 5) {
      return NextResponse.json({ 
        success: false, 
        error: 'MAX_SEARCHES_REACHED',
        message: 'Maximum 5 searches allowed per user'
      }, { status: 400 });
    }

    // 检查是否已存在相同名称的搜索
    const [duplicateCheck] = await pool.query(
      'SELECT COUNT(*) as count FROM user_searches WHERE user_id = ? AND name = ?',
      [userId, name]
    );

    if (duplicateCheck[0].count > 0) {
      return NextResponse.json({ 
        success: false, 
        error: 'DUPLICATE_NAME',
        message: 'A search with this name already exists'
      }, { status: 400 });
    }

    // 保存搜索
    const [result] = await pool.query(
      'INSERT INTO user_searches (user_id, name, search_data, email_alerts, created_at) VALUES (?, ?, ?, ?, NOW())',
      [userId, name, JSON.stringify(searchData), 'off']
    );

    return NextResponse.json({ 
      success: true, 
      searchId: result.insertId,
      message: 'Search saved successfully'
    });

  } catch (error) {
    console.error('Error saving user search:', error);
    
    // 处理重复键错误
    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ 
        success: false, 
        error: 'DUPLICATE_NAME',
        message: 'A search with this name already exists'
      }, { status: 400 });
    }
    
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// 删除搜索
export async function DELETE(request) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const searchId = searchParams.get('id');

    if (!searchId) {
      return NextResponse.json({ success: false, error: 'Search ID required' }, { status: 400 });
    }

    // 确保只能删除自己的搜索
    const [result] = await pool.query(
      'DELETE FROM user_searches WHERE id = ? AND user_id = ?',
      [searchId, userId]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json({ success: false, error: 'Search not found or unauthorized' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Search deleted successfully' });

  } catch (error) {
    console.error('Error deleting user search:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// 更新搜索（主要用于邮件提醒设置）
export async function PUT(request) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { searchId, emailAlerts } = await request.json();

    if (!searchId || !emailAlerts) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
    }

    // 验证邮件提醒值
    const validAlerts = ['off', 'daily', 'every_other_day'];
    if (!validAlerts.includes(emailAlerts)) {
      return NextResponse.json({ success: false, error: 'Invalid email alerts value' }, { status: 400 });
    }

    // 确保只能更新自己的搜索
    const [result] = await pool.query(
      'UPDATE user_searches SET email_alerts = ? WHERE id = ? AND user_id = ?',
      [emailAlerts, searchId, userId]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json({ success: false, error: 'Search not found or unauthorized' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Search updated successfully' });

  } catch (error) {
    console.error('Error updating user search:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}