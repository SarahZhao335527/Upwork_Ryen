import React, { useRef, useEffect, useState } from 'react';
import Portal from './Portal';

export default function DropdownWithPortal({ 
  triggerRef, 
  open, 
  children, 
  offsetY = 4, 
  offsetX = 0, 
  minWidth, 
  onClose 
}) {
  const [style, setStyle] = useState({});
  const menuRef = useRef(null);

  useEffect(() => {
    if (open && triggerRef?.current && typeof window !== 'undefined') {
      // 获取触发按钮的父容器（整个按钮组）的位置
      const buttonGroup = triggerRef.current.closest('.filter-button-group');
      const rect = buttonGroup ? buttonGroup.getBoundingClientRect() : triggerRef.current.getBoundingClientRect();
      
      const newStyle = {
        position: 'absolute',
        top: rect.bottom + offsetY + window.scrollY,
        left: rect.left + offsetX + window.scrollX,
        minWidth: minWidth || rect.width,
        zIndex: 2000,
        backgroundColor: '#fff',
        border: '1px solid #ddd',
        borderRadius: '4px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        maxHeight: '300px',
        overflowY: 'auto'
      };
      
      setStyle(newStyle);
    }
  }, [open, triggerRef, offsetY, offsetX, minWidth]);

  // 点击菜单外关闭
  useEffect(() => {
    if (!open || typeof document === 'undefined') return;
    function handleClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target) && 
          triggerRef.current && !triggerRef.current.contains(e.target)) {
        onClose && onClose();
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open, onClose, triggerRef]);

  if (!open) {
    return null;
  }

  return (
    <Portal>
      <div ref={menuRef} style={style}>
        {children}
      </div>
    </Portal>
  );
} 