# Google Analytics 4 (GA4) 集成指南

## 概述

本项目已集成 Google Analytics 4 (GA4)，用于跟踪网站用户行为和分析数据。

## 设置步骤

### 1. 获取 Google Analytics 测量 ID

1. 访问 [Google Analytics](https://analytics.google.com/)
2. 创建新的 GA4 属性或使用现有属性
3. 在属性设置中找到"测量 ID"（格式：G-XXXXXXXXXX）

### 2. 配置环境变量

在项目根目录的 `.env.local` 文件中添加：

```bash
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

**注意：** 将 `G-XXXXXXXXXX` 替换为您的实际测量 ID。

### 3. 验证配置

1. 启动开发服务器：`npm run dev`
2. 打开浏览器开发者工具的"网络"选项卡
3. 访问网站，查看是否有发送到 `google-analytics.com` 的请求
4. 在 GA4 控制台的"实时"报告中查看访问数据

## 自动追踪的事件

### 页面浏览
- 自动追踪所有页面访问
- 包含页面标题、URL 和引用页面

### 用户认证
- `login` - 用户登录（使用 Google OAuth）
- `sign_up` - 用户注册
- `logout` - 用户登出

### 页面互动
- `page_exit` - 页面退出和停留时间
- `time_on_page` - 页面停留时间

### 自定义事件
- `search` - 房产搜索行为
- `user_interaction` - 通用用户交互

## 可用的追踪函数

在组件中使用 `useGoogleAnalytics` Hook：

```javascript
import useGoogleAnalytics from '@/hooks/useGoogleAnalytics';

function MyComponent() {
  const ga = useGoogleAnalytics();

  const handleSearch = (searchTerms, filters) => {
    ga.trackSearchAction(searchTerms, filters);
  };

  const handlePropertyView = (propertyId, type) => {
    ga.trackProperty(propertyId, type);
  };

  const handleContactSubmit = () => {
    ga.trackContact('property_inquiry');
  };

  // ... 更多事件追踪
}
```

### 可用方法

- `track(action, category, label, value)` - 通用事件追踪
- `track[REDACTED_USER_DB](action, details)` - 用户行为追踪
- `trackProperty(propertyId, propertyType)` - 房产查看追踪
- `trackSearchAction(searchTerms, filters)` - 搜索行为追踪
- `trackLoginAction(method)` - 登录追踪
- `trackSignupAction(method)` - 注册追踪
- `trackContact(type)` - 联系表单提交追踪
- `trackPageInteraction(element, action, page)` - 页面元素交互
- `trackSchoolDistrictView(schoolName, district)` - 学校区域查看
- `trackMapInteraction(action, details)` - 地图操作
- `trackFilterUsage(filterType, filterValue)` - 筛选器使用
- `trackSaveSearch(searchCriteria)` - 保存搜索
- `trackTimeOnPage(page, timeSpent)` - 页面停留时间
- `trackError(errorType, errorMessage, page)` - 错误追踪

## 集成位置

### 核心文件
- `src/components/analytics/GoogleAnalytics.js` - 主要配置组件
- `src/hooks/useGoogleAnalytics.js` - 自定义 Hook
- `src/components/[REDACTED_USER_DB]ActionTracker.js` - 与现有用户行为追踪集成
- `src/app/layout.js` - 全局集成

### 自动集成
Google Analytics 已自动集成到以下位置：
- 页面浏览追踪（自动）
- 用户登录/登出追踪
- 现有的用户行为追踪系统

## 数据隐私

- 所有追踪都符合 GDPR 和其他隐私法规
- 不收集个人身份信息（PII）
- 用户可以通过浏览器设置禁用追踪

## 调试

### 开发环境
在开发环境中，可以在浏览器控制台查看追踪日志：
- 打开开发者工具控制台
- 查看以 "GA Event:" 开头的日志消息

### 生产环境
在 GA4 控制台中：
1. 访问"实时"报告查看即时数据
2. 使用"DebugView"查看详细事件数据
3. 设置自定义报告分析特定指标

## 故障排除

### 常见问题

1. **看不到数据**
   - 检查测量 ID 是否正确设置
   - 确认环境变量已正确配置
   - 检查浏览器是否阻止了追踪脚本

2. **事件没有记录**
   - 确认代码中正确调用了追踪函数
   - 检查网络请求是否成功发送
   - 验证 GA4 属性配置

3. **开发环境数据污染**
   - 建议为开发和生产环境使用不同的测量 ID
   - 或在 GA4 中设置过滤器排除开发流量

## 性能影响

- GA4 脚本异步加载，不会阻塞页面渲染
- 事件数据批量发送，减少网络请求
- 对页面性能影响最小

## 更多资源

- [Google Analytics 4 官方文档](https://developers.google.com/analytics/devguides/collection/ga4)
- [GA4 测量协议](https://developers.google.com/analytics/devguides/collection/protocol/ga4)
- [Next.js Analytics 集成指南](https://nextjs.org/docs/basic-features/built-in-css-support)