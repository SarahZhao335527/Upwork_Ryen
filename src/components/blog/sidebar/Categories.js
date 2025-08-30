'use client';

import React from "react";
import Link from "next/link";
import { dasherize } from 'underscore.string';

const Categories = () => {
  // 分类与tag映射表，可扩展
  const categories = [
    { name: "Education Guide" },
    { name: "Market Insights" },
    // 未来可扩展其它分类，如Market Trend等
  ];

  return (
    <div className="sidebar-widget mb30">
      <h6 className="widget-title">Categories</h6>
      <div className="category-list d-flex flex-column mt20">
        {categories.map((category, index) => (
          <Link
            href={`/blog/category/${dasherize(category.name.toLowerCase())}`}
            key={index}
          >
            {category.name}
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Categories; 