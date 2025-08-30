import { NextResponse } from 'next/server';
import { userDb } from '@/config/userDatabase';
import { auth } from '@clerk/nextjs';

// GET - 获取用户信息或统计数据
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');
    const userId = searchParams.get('userId');

    switch (action) {
      case 'profile':
        if (!userId) {
          return NextResponse.json({ error: '缺少用户ID' }, { status: 400 });
        }
        const user = await userDb.getUserByClerkId(userId);
        return NextResponse.json({ user });

      case 'activity-stats':
        if (!userId) {
          return NextResponse.json({ error: '缺少用户ID' }, { status: 400 });
        }
        const activityStats = await userDb.getUserActivityStats(userId);
        return NextResponse.json({ stats: activityStats });

      case 'email-stats':
        if (!userId) {
          return NextResponse.json({ error: '缺少用户ID' }, { status: 400 });
        }
        const emailStats = await userDb.getUserEmailStats(userId);
        return NextResponse.json({ stats: emailStats });

      case 'searches':
        if (!userId) {
          return NextResponse.json({ error: '缺少用户ID' }, { status: 400 });
        }
        const searches = await userDb.getUserSearches(userId);
        return NextResponse.json({ searches });

      default:
        return NextResponse.json({ error: '无效的操作' }, { status: 400 });
    }
  } catch (error) {
    console.error('获取用户数据失败:', error);
    return NextResponse.json(
      { error: '服务器错误', details: error.message },
      { status: 500 }
    );
  }
}

// POST - 创建用户或记录活动
export async function POST(request) {
  try {
    const { action, ...data } = await request.json();

    switch (action) {
      case 'create-user':
        const { clerk_id, email, name, phone, avatar_url, preferred_language, registration_source } = data;
        
        
        if (!clerk_id || !email || !name) {
          return NextResponse.json({ error: '缺少必要的用户信息' }, { status: 400 });
        }

        // 检查用户是否已存在
        const existingUser = await userDb.getUserByClerkId(clerk_id);
        if (existingUser) {
          return NextResponse.json({ 
            message: '用户已存在', 
            user: existingUser 
          });
        }

        const result = await userDb.createUser({
          clerk_id,
          email,
          name,
          phone,
          avatar_url,
          preferred_language,
          registration_source
        });

        if (result.success) {
          return NextResponse.json({ 
            message: '用户创建成功', 
            userId: result.userId 
          });
        } else {
          return NextResponse.json({ 
            error: '创建用户失败', 
            details: result.error 
          }, { status: 500 });
        }

      case 'log-activity':
        const activityResult = await userDb.logUserActivity(data);
        
        if (activityResult.success) {
          return NextResponse.json({ message: '活动记录成功' });
        } else {
          return NextResponse.json({ 
            error: '记录活动失败', 
            details: activityResult.error 
          }, { status: 500 });
        }

      case 'save-search':
        const searchResult = await userDb.saveUserSearch(data);
        
        if (searchResult.success) {
          return NextResponse.json({ 
            message: '搜索保存成功', 
            searchId: searchResult.searchId 
          });
        } else {
          return NextResponse.json({ 
            error: '保存搜索失败', 
            details: searchResult.error 
          }, { status: 500 });
        }

      case 'log-email':
        const emailResult = await userDb.logEmailSent(data);
        
        if (emailResult.success) {
          return NextResponse.json({ 
            message: '邮件记录成功', 
            emailLogId: emailResult.emailLogId 
          });
        } else {
          return NextResponse.json({ 
            error: '记录邮件失败', 
            details: emailResult.error 
          }, { status: 500 });
        }

      default:
        return NextResponse.json({ error: '无效的操作' }, { status: 400 });
    }
  } catch (error) {
    console.error('处理用户操作失败:', error);
    return NextResponse.json(
      { error: '服务器错误', details: error.message },
      { status: 500 }
    );
  }
}

// PUT - 更新用户信息
export async function PUT(request) {
  try {
    const { action, userId, ...data } = await request.json();

    if (!userId) {
      return NextResponse.json({ error: '缺少用户ID' }, { status: 400 });
    }

    switch (action) {
      case 'update-last-active':
        await userDb.updateLastActive(userId);
        return NextResponse.json({ message: '更新活跃时间成功' });

      case 'update-search-check':
        const { searchId } = data;
        if (!searchId) {
          return NextResponse.json({ error: '缺少搜索ID' }, { status: 400 });
        }
        
        const result = await userDb.updateSearchCheckTime(searchId);
        if (result.success) {
          return NextResponse.json({ message: '更新检查时间成功' });
        } else {
          return NextResponse.json({ 
            error: '更新失败', 
            details: result.error 
          }, { status: 500 });
        }

      default:
        return NextResponse.json({ error: '无效的操作' }, { status: 400 });
    }
  } catch (error) {
    console.error('更新用户数据失败:', error);
    return NextResponse.json(
      { error: '服务器错误', details: error.message },
      { status: 500 }
    );
  }
}