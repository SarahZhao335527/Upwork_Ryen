"use client";
import { blogDataTwo } from "@/data/blogs";
import { formatDate } from "@/utilis/dates";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import React from "react";
import ReactMarkdown from "react-markdown";
import { useTranslations } from "next-intl";

const Blog = ({ currentPage, postsPerPage }) => {
  const t = useTranslations('common');
  // 按日期排序函数
  const sortByDate = (a, b) => {
    const dateA = new Date(`${a.date.month} ${a.date.day}, ${a.date.year}`);
    const dateB = new Date(`${b.date.month} ${b.date.day}, ${b.date.year}`);
    return dateB - dateA; // 降序排列，最新的在前
  };

  // 对博客数据进行排序
  const sortedBlogs = [...blogDataTwo].sort(sortByDate);

  const indexOfLastPost = currentPage * postsPerPage;
  const indexOfFirstPost = indexOfLastPost - postsPerPage;
  const currentPosts = sortedBlogs.slice(indexOfFirstPost, indexOfLastPost);
  const totalPages = Math.ceil(sortedBlogs.length / postsPerPage);

  // 分页处理函数
  const handlePageChange = (pageNumber) => {
    // 滚动到页面顶部
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {currentPosts.map((item) => (
        <div
          className="blog-style1 list-style bgc-white d-block d-md-flex align-items-xl-center"
          key={item.id}
        >
          <div className="blog-img flex-shrink-0" style={{ width: '200px', height: '150px' }}>
            <Image
              width={200}
              height={150}
              priority
              className="w-100 h-100 cover"
              src={item.image}
              alt="blog"
            />
          </div>
          <div className="blog-content pl30 pb20 flex-grow-1">
            <h4 className="title mt-1 mb20">
              <Link href={`/blogs/${item.id}`}>
                <ReactMarkdown components={{ p: React.Fragment }}>
                  {item.title}
                </ReactMarkdown>
              </Link>
            </h4>
            <div className="post-info mb20">
              <a className="author" href="#">
                {item.author}
              </a>
              {' | '}
              {formatDate(item.date)}
            </div>

            {/* 显示标签 */}
            {item.tag && (
              <div className="blog-tags mb15">
                {Array.isArray(item.tag) ? (
                  item.tag.map((tag, index) => (
                    <span key={index} className="bloglist-tag-block">
                      {tag}
                    </span>
                  ))
                ) : (
                  <span className="bloglist-tag-block">
                    {item.tag}
                  </span>
                )}
              </div>
            )}

            <p className="text mb0">{item.text.split(" ").slice(0, 30).join(" ")}...</p>
          </div>
        </div>
      ))}
    </>
  );
};

export default Blog;
