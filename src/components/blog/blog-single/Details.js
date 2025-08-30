'use client'

import { allblogs } from '@/data/blogs';
import Image from 'next/image';
import React, { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useTranslations } from 'next-intl';
import './blog-details.css';

export default function Details({id}) {
    const t = useTranslations('common');
    const data = allblogs.filter((elm) => elm.id == id)[0] || allblogs[0];
    const sidebarRef = useRef(null);
    const containerRef = useRef(null);
    const [sidebarStyle, setSidebarStyle] = useState({});

    // 博客点击跟踪
    useEffect(() => {
      const recordBlogView = async () => {
        try {
          await fetch('/api/blog-views', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              blogId: id,
              action: 'view'
            })
          });
        } catch (error) {
          console.error('记录博客点击失败:', error);
        }
      };

      // 记录博客点击
      recordBlogView();
    }, [id]);

    // Get 8 recent articles excluding current one
    const recentArticles = allblogs
      .filter(blog => blog.id !== id)
      .sort((a, b) => {
        const dateA = new Date(`${a.date.year}-${a.date.month}-${a.date.day}`);
        const dateB = new Date(`${b.date.year}-${b.date.month}-${b.date.day}`);
        return dateB - dateA;
      })
      .slice(0, 8);

    useEffect(() => {
      const handleScroll = () => {
        const sidebar = sidebarRef.current;
        const container = containerRef.current;
        if (!sidebar || !container) return;

        const sidebarWidth = container.offsetWidth;
        const topOffset = 30;
        const windowHeight = window.innerHeight;
        const sidebarHeight = sidebar.offsetHeight;
        const containerRect = container.getBoundingClientRect();
        const containerTop = containerRect.top + window.scrollY;
        const containerBottom = containerTop + containerRect.height;
        const scrollY = window.scrollY;

        const maxScroll = containerRect.height - sidebarHeight;

        if (sidebarHeight >= containerRect.height) {
          setSidebarStyle({
            position: 'relative',
            top: 0
          });
          return;
        }

        if (scrollY < containerTop - topOffset) {
          setSidebarStyle({
            position: 'relative',
            top: 0
          });
        }
        else if (scrollY + topOffset > containerBottom - sidebarHeight) {
          setSidebarStyle({
            position: 'relative',
            top: maxScroll
          });
        }
        else {
          setSidebarStyle({
            position: 'fixed',
            top: topOffset,
            width: sidebarWidth,
          });
        }
      };

      window.addEventListener('scroll', handleScroll);
      window.addEventListener('resize', handleScroll);
      handleScroll();

      return () => {
        window.removeEventListener('scroll', handleScroll);
        window.removeEventListener('resize', handleScroll);
      };
    }, []);

    return (
      <>
        <div className="container">
          <div className="row" data-aos="fade-up" data-aos-delay="100">
            <div className="col-lg-8">
              {(id == 8 || id == 26 || id == 27 || id == 28 || id == 29 || id == 30 || id == 31 || id == 32 || id == 33 || id == 34 || id == 35 || id == 36) && data.subtitle && (
                <h3 className="blog-subtitle mb-2">
                  {t(data.subtitle) || data.subtitle}
                </h3>
              )}
              <h2 className="blog-title">
                <ReactMarkdown components={{ p: React.Fragment }}>{data.title}</ReactMarkdown>
              </h2>
              <div className="blog-single-meta">
                <div className="post-author d-sm-flex align-items-center">
                  <a className="pr15 bdrr1" href="#">
                    {data.author || "Sarah Zhao"}
                  </a>
                  {Array.isArray(data.tag) ? (
                    <span className="ml15 pr15 bdrr1 detail-tags">
                      {data.tag.map((tag, i) => (
                        <a 
                          key={i} 
                          className="detail-tag" 
                          href={`/blog/category/${tag.toLowerCase().replace(/\s+/g, '-')}`}
                        >
                          {tag}
                        </a>
                      ))}
                    </span>
                  ) : (
                    data.tag && <span className="ml15 pr15 bdrr1 detail-tags">
                      <a 
                        className="detail-tag"
                        href={`/blog/category/${data.tag.toLowerCase().replace(/\s+/g, '-')}`}
                      >
                        {data.tag}
                      </a>
                    </span>
                  )}
                  <span className="ml15">
                    {data.date.month} {data.date.day}, {data.date.year}
                  </span>
                </div>
              </div>

              <div className="blog-content mt30" data-aos="fade-up">
                <div className="large-thumb mb30">
                  <Image
                    width={800}
                    height={400}
                    priority
                    className="w-100 h-100 cover"
                    src={data.headerImage || (
                      id == 8 ? "/images/blog/family-moving-couch.jpg" :
                      id == 26 ? "/images/blog/2-0.jpg" :
                      id == 27 ? "/images/blog/3-2.jpg" :
                      id == 28 ? "/images/blog/4-1.jpeg" :
                      id == 29 ? "/images/blog/5-1.jpeg" :
                      id == 30 ? "/images/blog/6-1.jpeg" :
                      id == 31 ? "/images/blog/7-1.jpg" :
                      id == 32 ? "/images/blog/8-1.jpeg" :
                      id == 33 ? "/images/blog/9-2.png" :
                      id == 34 ? "/images/blog/10-1.png" :
                      id == 35 ? "/images/blog/11-1.jpg" :
                      id == 36 ? "/images/blog/12-1.png" :
                      "/images/blog/2-2.jpeg"
                    )}
                    alt={data.title}
                  />
                  {(id == 8 || id == 26 || id == 28 || id == 29 || id == 30 || id == 31 || id == 32 || id == 35) && (
                    <div className="text-center mt-2" style={{color: '#666', fontSize: '14px'}}>
                      Image source: Adobe Stock (licensed for use)
                    </div>
                  )}
                </div>
                
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h2: ({node, children, ...props}) => {
                      const content = children.toString();
                      const isNumberedSection = /^\d+\./.test(content);
                      return (
                        <h2 
                          className={isNumberedSection ? 'section-title' : ''} 
                          {...props}
                        >
                          {children}
                        </h2>
                      );
                    },
                    h3: ({node, children, ...props}) => {
                      return (
                        <h3 className="subsection-title" {...props}>
                          {children}
                        </h3>
                      );
                    },
                    p: ({node, children, ...props}) => {
                      const content = children.toString();
                      // 检查是否以 "Information source" 开头或包含链接的信息来源
                      if (content.trim().startsWith('Information source') || 
                          (content.includes('Information source') && content.includes('['))) {
                        return (
                          <p {...props} style={{ fontWeight: 'bold' }}>
                            {children}
                          </p>
                        );
                      }
                      return <p {...props}>{children}</p>;
                    },
                    img: ({node, ...props}) => (
                      <div className="text-center mb30">
                        <img className="img-fluid" {...props} />
                      </div>
                    ),
                    a: ({node, children, href, ...props}) => (
                      <a 
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        {...props}
                      >
                        {children}
                      </a>
                    )
                  }}
                >
                  {data.text}
                </ReactMarkdown>
              </div>
            </div>

            {/* Right Column - Sidebar */}
            <div className="col-lg-4" ref={containerRef}>
              <div className="blog-sidebar" ref={sidebarRef} style={sidebarStyle}>
                {/* Recent Articles */}
                <div className="sidebar-widget">
                  <h4 className="widget-title">{t('Recent Articles')}</h4>
                  <div className="recent-articles">
                    {recentArticles.map((blog, index) => (
                      <div key={index} className="recent-article-item d-flex">
                        <div className="recent-article-image">
                          <Image
                            width={80}
                            height={80}
                            src={blog.image}
                            alt={blog.title}
                            className="cover"
                          />
                        </div>
                        <div className="recent-article-content">
                          <h6 className="article-title">
                            <a href={`/blogs/${blog.id}`}>{blog.title}</a>
                          </h6>
                          <div className="article-date">{blog.date.month} {blog.date.day}, {blog.date.year || 2024}</div>
                          <div className="article-tag">{blog.tag}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    )
}
