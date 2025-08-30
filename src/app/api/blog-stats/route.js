import { NextResponse } from 'next/server';
import { blogDataTwo } from '@/data/blogs';
import fs from 'fs/promises';
import path from 'path';

// 博客点击数据文件路径
const BLOG_VIEWS_FILE = path.join(process.cwd(), 'src/data/blog-views.json');

// 读取博客点击数据
async function readBlogViews() {
  try {
    const data = await fs.readFile(BLOG_VIEWS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    // 文件不存在，返回默认数据
    return {
      views: {},
      lastUpdated: new Date().toISOString()
    };
  }
}

// 获取博客统计数据
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type'); // 'popular' 或 'all'

    // 读取点击数据
    const blogViews = await readBlogViews();

    // 为博客数据添加点击次数
    const blogsWithViews = blogDataTwo.map(blog => ({
      ...blog,
      viewCount: blogViews.views[blog.id] || 0
    }));

    // 复合排序：优先按点击数，点击数相同则按发表时间
    const sortedBlogs = blogsWithViews.sort((a, b) => {
      // 首先按点击数排序（降序）
      if (a.viewCount !== b.viewCount) {
        return b.viewCount - a.viewCount;
      }
      // 点击数相同时，按发表时间排序（降序）
      const dateA = new Date(`${a.date.month} ${a.date.day}, ${a.date.year}`);
      const dateB = new Date(`${b.date.month} ${b.date.day}, ${b.date.year}`);
      return dateB - dateA;
    });

    if (type === 'popular') {
      // 返回排序后的前6篇博客（用于Popular Posts）
      return NextResponse.json({
        blogs: sortedBlogs.slice(0, 6),
        totalViews: Object.values(blogViews.views).reduce((sum, count) => sum + count, 0),
        lastUpdated: blogViews.lastUpdated
      });
    } else {
      // 返回所有博客的统计数据
      return NextResponse.json({
        blogs: sortedBlogs,
        totalViews: Object.values(blogViews.views).reduce((sum, count) => sum + count, 0),
        lastUpdated: blogViews.lastUpdated,
        viewStats: blogViews.views
      });
    }

  } catch (error) {
    console.error('获取博客统计数据失败:', error);
    return NextResponse.json(
      { error: '获取博客统计数据失败', details: error.message },
      { status: 500 }
    );
  }
} 