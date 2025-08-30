import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useTranslations } from 'next-intl';

const SchoolNameSearch = React.memo(({ onSchoolSelect, selectedSchoolName, onClear, showResetButton, onReset }) => {
  const t = useTranslations('map');
  
  // 内部状态管理
  const [searchInput, setSearchInput] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  // 防抖和请求管理
  const suggestionTimeoutRef = useRef(null);
  const lastRequestRef = useRef(null);

  // 获取学校名称建议
  const getSchoolSuggestions = useCallback(async (input) => {
    if (!input.trim()) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    
    // 创建请求标识符
    const requestId = Date.now();
    lastRequestRef.current = requestId;
    
    try {
      const response = await fetch(`/api/school-suggestions?q=${encodeURIComponent(input.trim())}`);
      
      // 检查这是否还是最新的请求
      if (lastRequestRef.current !== requestId) {
        return;
      }
      
      if (!response.ok) {
        throw new Error('获取学校建议失败');
      }
      
      const data = await response.json();
      
      // 再次检查是否还是最新请求
      if (lastRequestRef.current === requestId) {
        setSuggestions(data.suggestions || []);
        setShowSuggestions((data.suggestions || []).length > 0);
      }
    } catch (error) {
      // 只有是最新请求时才处理错误
      if (lastRequestRef.current === requestId) {
        console.error('获取学校建议失败:', error);
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }
  }, []);

  // 优化输入处理
  const handleInputChange = useCallback((e) => {
    const value = e.target.value;
    setSearchInput(value);
    
    // 清除之前的定时器
    if (suggestionTimeoutRef.current) {
      clearTimeout(suggestionTimeoutRef.current);
    }
    
    // 如果输入为空，立即清除建议
    if (!value.trim()) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    
    // 设置防抖，600ms后执行搜索
    suggestionTimeoutRef.current = setTimeout(() => {
      getSchoolSuggestions(value);
    }, 600);
  }, [getSchoolSuggestions]);

  // 选择学校建议
  const selectSchoolSuggestion = useCallback((schoolName) => {
    setSearchInput(schoolName);
    setShowSuggestions(false);
    // 通知父组件用户的选择
    onSchoolSelect(schoolName);
  }, [onSchoolSelect]);

  // 确认搜索（回车键）
  const confirmSchoolSearch = useCallback(() => {
    setShowSuggestions(false);
    // 通知父组件用户的选择
    onSchoolSelect(searchInput);
  }, [searchInput, onSchoolSelect]);

  // 清除搜索
  const clearSearch = useCallback(() => {
    setSearchInput('');
    setSuggestions([]);
    setShowSuggestions(false);
    onClear();
  }, [onClear]);

  // 当外部清除时，同步清除内部状态
  useEffect(() => {
    if (!selectedSchoolName) {
      setSearchInput('');
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [selectedSchoolName]);

  // 清理定时器
  useEffect(() => {
    return () => {
      if (suggestionTimeoutRef.current) {
        clearTimeout(suggestionTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="filter-item">
      {/* 学校名称标题和重置按钮同一行 */}
      <div className="d-flex justify-content-between align-items-center" style={{ marginBottom: '8px' }}>
        <h6 className="m-0 d-flex align-items-center" style={{ 
          fontSize: '13px', 
          fontWeight: '600',
          color: '#374151' 
        }}>
          🔍 {t('SchoolName') || '学校名称'}
        </h6>
        {showResetButton && (
          <button 
            onClick={onReset}
            style={{
              padding: '4px 8px',
              borderRadius: '6px',
              border: '1px solid rgba(79, 172, 254, 0.3)',
              backgroundColor: 'rgba(79, 172, 254, 0.1)',
              color: '#4facfe',
              fontSize: '11px',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = 'rgba(79, 172, 254, 0.2)';
              e.target.style.borderColor = 'rgba(79, 172, 254, 0.5)';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = 'rgba(79, 172, 254, 0.1)';
              e.target.style.borderColor = 'rgba(79, 172, 254, 0.3)';
            }}
          >
            🔄 Reset All
          </button>
        )}
      </div>
      <div className="filter-options" style={{ position: 'relative' }}>
        <input
          type="text"
          placeholder={t('SearchSchoolPlaceholder') || '输入学校名称搜索...'}
          value={searchInput}
          onChange={handleInputChange}
          onKeyPress={(e) => {
            if (e.key === 'Enter') {
              confirmSchoolSearch();
            }
          }}
          onFocus={() => {
            if (suggestions.length > 0) {
              setShowSuggestions(true);
            }
          }}
          onBlur={(e) => {
            // 延迟隐藏建议列表，以便可以点击建议项
            setTimeout(() => {
              setShowSuggestions(false);
            }, 150);
          }}
          style={{
            width: '100%',
            padding: '8px 12px',
            borderRadius: '6px',
            border: '1px solid rgba(209, 213, 219, 0.6)',
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            fontSize: '13px',
            color: '#374151',
            transition: 'all 0.2s ease',
            outline: 'none'
          }}
        />
        
        {/* 搜索建议下拉列表 */}
        {showSuggestions && suggestions.length > 0 && (
          <div 
            className="school-suggestions-scrollable"
            style={{
              position: 'absolute',
              top: '100%',
              left: 0,
              right: 0,
              backgroundColor: 'white',
              border: '1px solid rgba(209, 213, 219, 0.6)',
              borderRadius: '6px',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
              zIndex: 10000,
              maxHeight: '200px',
              overflowY: 'auto',
              overflowX: 'hidden',
              scrollbarWidth: 'auto',
              scrollbarColor: 'rgba(79, 172, 254, 0.8) rgba(229, 231, 235, 0.8)'
            }}
          >
            {suggestions.map((suggestion, index) => (
              <div
                key={index}
                onMouseDown={(e) => {
                  e.preventDefault(); // 防止触发输入框的 onBlur
                  selectSchoolSuggestion(suggestion);
                }}
                style={{
                  padding: '10px 12px',
                  cursor: 'pointer',
                  fontSize: '13px',
                  color: '#374151',
                  borderBottom: index < suggestions.length - 1 ? '1px solid rgba(209, 213, 219, 0.3)' : 'none',
                  transition: 'background-color 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = 'rgba(74, 144, 226, 0.1)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = 'transparent';
                }}
              >
                {suggestion}
              </div>
            ))}
          </div>
        )}
        
        {/* 已选择的学校名称显示 */}
        {selectedSchoolName && (
          <div style={{
            marginTop: '8px',
            padding: '6px 10px',
            backgroundColor: 'rgba(74, 144, 226, 0.1)',
            border: '1px solid rgba(74, 144, 226, 0.3)',
            borderRadius: '4px',
            fontSize: '12px',
            color: '#1e40af',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <span>
              <strong>{t('SelectedSchool') || '已选择'}:</strong> {selectedSchoolName}
            </span>
            <button
              onClick={clearSearch}
              style={{
                background: 'none',
                border: 'none',
                color: '#ef4444',
                cursor: 'pointer',
                fontSize: '14px',
                padding: '0 4px',
                marginLeft: '8px'
              }}
              title="清除选择"
            >
              ✕
            </button>
          </div>
        )}
      </div>
    </div>
  );
});

// 添加滚动条样式
const suggestionsScrollbarStyles = `
  .school-suggestions-scrollable::-webkit-scrollbar {
    width: 8px;
  }
  
  .school-suggestions-scrollable::-webkit-scrollbar-track {
    background: rgba(229, 231, 235, 0.8);
    border-radius: 4px;
    border: 1px solid rgba(209, 213, 219, 0.3);
  }
  
  .school-suggestions-scrollable::-webkit-scrollbar-thumb {
    background: rgba(79, 172, 254, 0.8);
    border-radius: 4px;
    border: 1px solid rgba(79, 172, 254, 0.3);
  }
  
  .school-suggestions-scrollable::-webkit-scrollbar-thumb:hover {
    background: rgba(59, 130, 246, 0.9);
    border-color: rgba(59, 130, 246, 0.5);
  }
  
  .school-suggestions-scrollable {
    scrollbar-width: auto;
    scrollbar-color: rgba(79, 172, 254, 0.8) rgba(229, 231, 235, 0.8);
  }
`;

// 动态添加样式到页面
if (typeof document !== 'undefined') {
  const styleElement = document.createElement('style');
  styleElement.textContent = suggestionsScrollbarStyles;
  document.head.appendChild(styleElement);
}

SchoolNameSearch.displayName = 'SchoolNameSearch';

export default SchoolNameSearch;
