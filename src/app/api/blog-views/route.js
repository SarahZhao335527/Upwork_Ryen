import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

// 博客点击数据文件路径
const BLOG_VIEWS_FILE = path.join(process.cwd(), 'src/data/blog-views.json');

// 确保数据文件存在
async function ensureBlogViewsFile() {
  try {
    await fs.access(BLOG_VIEWS_FILE);
  } catch {
    // 文件不存在，创建默认数据
    const defaultData = {
      views: {},
      lastUpdated: new Date().toISOString()
    };
    await fs.writeFile(BLOG_VIEWS_FILE, JSON.stringify(defaultData, null, 2));
  }
}

// 读取博客点击数据
async function readBlogViews() {
  await ensureBlogViewsFile();
  const data = await fs.readFile(BLOG_VIEWS_FILE, 'utf-8');
  return JSON.parse(data);
}

// 写入博客点击数据
async function writeBlogViews(data) {
  await fs.writeFile(BLOG_VIEWS_FILE, JSON.stringify(data, null, 2));
}

// 记录博客点击
export async function POST(request) {
  try {
    const { blogId } = await request.json();

    if (!blogId) {
      return NextResponse.json(
        { error: '博客ID是必填字段' },
        { status: 400 }
      );
    }

    // 读取当前点击数据
    const blogViews = await readBlogViews();
    
    // 增加点击次数
    if (!blogViews.views[blogId]) {
      blogViews.views[blogId] = 0;
    }
    blogViews.views[blogId]++;
    blogViews.lastUpdated = new Date().toISOString();

    // 保存更新后的数据
    await writeBlogViews(blogViews);

    console.log(`博客 ${blogId} 点击次数已更新: ${blogViews.views[blogId]}`);

    return NextResponse.json({
      success: true,
      blogId,
      viewCount: blogViews.views[blogId]
    });

  } catch (error) {
    console.error('记录博客点击失败:', error);
    return NextResponse.json(
      { error: '记录博客点击失败', details: error.message },
      { status: 500 }
    );
  }
}

// 获取博客点击数据
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const blogId = searchParams.get('blogId');

    const blogViews = await readBlogViews();

    if (blogId) {
      // 返回特定博客的点击次数
      const viewCount = blogViews.views[blogId] || 0;
      return NextResponse.json({
        blogId,
        viewCount,
        lastUpdated: blogViews.lastUpdated
      });
    } else {
      // 返回所有博客的点击数据
      return NextResponse.json({
        views: blogViews.views,
        lastUpdated: blogViews.lastUpdated
      });
    }

  } catch (error) {
    console.error('获取博客点击数据失败:', error);
    return NextResponse.json(
      { error: '获取博客点击数据失败', details: error.message },
      { status: 500 }
    );
  }
} 