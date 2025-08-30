"use client";
import { useTranslations } from "next-intl";

const SearchBox = () => {
  const t = useTranslations('common');
  
  return (
    <div className="sidebar-widget mb30">
      <div className="search_area">
        <input
          type="text"
          className="form-control"
          placeholder={t('What are you looking for?')}
        />
        <label>
          <span className="flaticon-search" />
        </label>
      </div>
    </div>
  );
};

export default SearchBox;
