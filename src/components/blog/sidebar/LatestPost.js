"use client";
import Image from "next/image";
import Link from "next/link";
import React, { useState, useEffect } from "react";
import { useTranslations } from "next-intl";

const LatestPost = () => {
  const t = useTranslations('common');
  const [popularPosts, setPopularPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPopularPosts = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/blog-stats?type=popular');
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        setPopularPosts(data.blogs || []);
        setError(null);
      } catch (err) {
        console.error('获取热门博客失败:', err);
        setError(err.message);
        // 如果API失败，使用默认的空数组
        setPopularPosts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPopularPosts();
  }, []);

  if (loading) {
    return (
      <div className="sidebar-widget mb30">
        <h6 className="widget-title">{t('Popular Posts')}</h6>
        <div className="text-center py-3">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">{t('Loading')}</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="sidebar-widget mb30">
        <h6 className="widget-title">{t('Popular Posts')}</h6>
        <div className="text-center py-3 text-muted">
          <small>暂时无法加载热门文章</small>
        </div>
      </div>
    );
  }

  return (
    <div className="sidebar-widget mb30">
      <h6 className="widget-title">{t('Popular Posts')}</h6>
      {popularPosts.map((post, index) => (
        <div
          className="list-news-style d-flex align-items-center mt20 mb20"
          key={post.id}
        >
          <div className="news-img flex-shrink-0">
            <Image width={90} height={80} className="cover" src={post.image} alt="blog" />
          </div>
          <div className="news-content flex-shrink-1 ms-3">
            <h6 className="new-text mb0 fz14">
              <Link href={`/blogs/${post.id}`}>{post.title}</Link>
            </h6>
            <a className="body-light-color" href="#">
              {post.date.month}{' '}{post.date.day}, {' '}{post.date.year}
            </a>
            <div className="mt-1">
              <small className="text-muted">
                <i className="fas fa-eye me-1"></i>
                {post.viewCount || 0} {t('views')}
              </small>
            </div>
            {/* 显示标签 */}
            {post.tag && (
              <div className="mt-1">
                <small className="text-muted">
                  {Array.isArray(post.tag) ? (
                    post.tag.map((tag, index) => (
                      <span key={index} className="me-1">
                        {tag}
                      </span>
                    ))
                  ) : (
                    <span>{post.tag}</span>
                  )}
                </small>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default LatestPost;
