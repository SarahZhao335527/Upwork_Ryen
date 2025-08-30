import React, { useState, useEffect, useRef } from 'react';
import { listings } from '@/data/listingsData';
import { useTranslations } from "next-intl";

const SearchFilter = ({ value, onChange, config }) => {
  const t = useTranslations('filter')
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef(null);

  const getSuggestions = (searchText) => {
    if (!searchText) return [];
    
    // 添加对listings的检查，确保它存在
    if (!listings || !Array.isArray(listings)) {
      console.error('Listings data is not available or not an array');
      return [];
    }

    const searchLower = searchText.toLowerCase();
    const matches = new Set();

    listings.forEach(listing => {
      // 检查ListingKey
      if (listing.id?.toLowerCase().includes(searchLower)) {
        matches.add({ type: 'Listing ID', value: listing.id });
      }

      // 检查地址
      if (listing.address?.full?.toLowerCase().includes(searchLower)) {
        matches.add({ type: 'Address', value: listing.address.full });
      }

      // 检查邮编
      if (listing.address?.postCode?.toLowerCase().includes(searchLower)) {
        matches.add({ type: 'Postcode', value: listing.address.postCode });
      }

      // 检查城市
      if (listing.address?.city?.toLowerCase().includes(searchLower)) {
        matches.add({ type: 'City', value: listing.address.city });
      }
    });

    return Array.from(matches).slice(0, 5); // 限制显示前5个建议
  };

  const handleInputChange = (e) => {
    const newValue = e.target.value;
    onChange(newValue);
    setSuggestions(getSuggestions(newValue));
    setShowSuggestions(true);
  };

  const handleSuggestionClick = (suggestion) => {
    onChange(suggestion.value);
    setShowSuggestions(false);
  };

  // 点击外部时关闭建议列表
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="search-filter" ref={searchRef}>
      <input
        type="text"
        value={value}
        onChange={handleInputChange}
        placeholder={t(config.placeholder)}
        className="search-input"
      />
      
      {showSuggestions && suggestions.length > 0 && (
        <ul className="suggestions-list">
          {suggestions.map((suggestion, index) => (
            <li
              key={index}
              onClick={() => handleSuggestionClick(suggestion)}
              className="suggestion-item"
            >
              <span className="suggestion-type">{suggestion.type}:</span>
              <span className="suggestion-value">{suggestion.value}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default SearchFilter; 