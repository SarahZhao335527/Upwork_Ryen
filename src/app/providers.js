'use client'

import { useEffect } from 'react'

export function Providers({ children }) {
  useEffect(() => {
    // 这里可以放置需要在客户端初始化的全局代码
    // 例如第三方分析、全局事件监听器等
  }, [])

  return children
} 