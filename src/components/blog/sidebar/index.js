import React from "react";
import SearchBox from "./SearchBox";
import LatestPost from "./LatestPost";

const BlogSidebar = () => {
  return (
    <div className="blog-sidebar">
      <SearchBox />
      <LatestPost />
    </div>
  );
};

export default BlogSidebar;
