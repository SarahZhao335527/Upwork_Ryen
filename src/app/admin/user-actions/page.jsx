'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';

// 管理员邮箱列表
const ADMIN_EMAILS = ['ake178178@gmail.com', 'admin@redahomes.ca', 'sarahzhaorealtor27@gmail.com', 'lanxikun@gmail.com'];

// 检查用户是否为管理员
function isUserAdmin(user) {
  if (!user) return false;
  
  // 检查公共元数据
  if (user.publicMetadata?.isAdmin) return true;
  
  // 检查邮箱
  const userEmail = user.primaryEmailAddress?.emailAddress;
  if (userEmail && ADMIN_EMAILS.includes(userEmail)) return true;
  
  return false;
}

export default function UserActionsPage() {
  const [userActions, setUserActions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { isSignedIn, user } = useUser();
  const [dataSource, setDataSource] = useState('file'); // 'file' 或 'db'
  const [totalCount, setTotalCount] = useState(0);
  const [pagination, setPagination] = useState({ page: 1, limit: 50 });
  const [filters, setFilters] = useState({ 
    action_type: '', 
    date_start: '', 
    date_end: '',
    user_id: '',
    search: ''
  });
  
  // 获取用户行为数据
  const fetchUserActions = async () => {
    try {
      setLoading(true);
      
      // 构建API调用的URL和参数
      const queryParams = new URLSearchParams({
        source: dataSource,
        page: pagination.page,
        limit: pagination.limit,
        ...Object.fromEntries(
          Object.entries(filters).filter(([_, value]) => value)
        )
      });
      
      const response = await fetch(`/api/user-actions?${queryParams.toString()}`);
      if (!response.ok) {
        throw new Error('获取用户行为数据失败');
      }
      
      const data = await response.json();
      setUserActions(data.userActions || []);
      setTotalCount(data.total || data.userActions?.length || 0);
    } catch (error) {
      console.error('获取用户行为数据失败:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };
  
  // 初始加载和参数变化时重新获取数据
  useEffect(() => {
    fetchUserActions();
  }, [dataSource, pagination.page, pagination.limit]);
  
  // 应用筛选器
  const applyFilters = () => {
    setPagination({ ...pagination, page: 1 }); // 重置到第一页
    fetchUserActions();
  };
  
  // 重置筛选器
  const resetFilters = () => {
    setFilters({ 
      action_type: '', 
      date_start: '', 
      date_end: '',
      user_id: '',
      search: ''
    });
    setPagination({ ...pagination, page: 1 });
    fetchUserActions();
  };
  
  // 处理筛选器变化
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };
  
  // 计算总页数
  const totalPages = Math.ceil(totalCount / pagination.limit);
  
  // 分页控制
  const handlePageChange = (newPage) => {
    if (newPage > 0 && newPage <= totalPages) {
      setPagination({ ...pagination, page: newPage });
    }
  };
  
  // 格式化日期时间
  const formatDateTime = (dateString) => {
    try {
      return new Date(dateString).toLocaleString('zh-CN');
    } catch (e) {
      return dateString;
    }
  };
  
  // 导出CSV数据
  const exportToCsv = () => {
    if (!userActions.length) return;
    
    // 创建CSV内容
    const headers = ['ID', '用户ID', '行为类型', '时间', '描述', '页面URL', '组件ID', 'IP地址', '会话ID'];
    const csvContent = [
      headers.join(','),
      ...userActions.map(action => [
        action.id,
        action.user_id || '未登录',
        action.action_type,
        action.action_time,
        `"${(action.description || '').replace(/"/g, '""')}"`, // 处理描述中的引号
        `"${(action.page_url || '').replace(/"/g, '""')}"`,
        action.component_id || '',
        action.ip_address || '',
        action.session_id || ''
      ].join(','))
    ].join('\n');
    
    // 创建下载链接
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `用户行为数据_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  // 只允许管理员访问，但在开发环境中跳过检查
  if (process.env.NODE_ENV !== 'development' && !isUserAdmin(user)) {
    return <div className="container mt-5">
      <h1>无权访问</h1>
      <p>您没有权限查看此页面。</p>
    </div>;
  }
  
  // 根据数据源获取标题
  const getSourceTitle = () => {
    return dataSource === 'file' ? '文件存储' : '数据库';
  };
  
  return (
    <div className="container-fluid mt-5 px-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>用户行为数据</h1>
        <div>
          <button onClick={exportToCsv} className="btn btn-success me-2">
            导出CSV
          </button>
          <button onClick={fetchUserActions} className="btn btn-primary">
            刷新数据
          </button>
        </div>
      </div>
      
      <div className="card mb-4">
        <div className="card-header">
          <div className="row">
            <div className="col-md-2">
              <div className="form-group">
                <label>数据源</label>
                <select 
                  className="form-select" 
                  value={dataSource} 
                  onChange={(e) => setDataSource(e.target.value)}
                >
                  <option value="file">本地文件</option>
                  <option value="db">数据库</option>
                </select>
              </div>
            </div>
            <div className="col-md-2">
              <div className="form-group">
                <label>行为类型</label>
                <select 
                  className="form-select" 
                  name="action_type" 
                  value={filters.action_type} 
                  onChange={handleFilterChange}
                >
                  <option value="">全部</option>
                  <option value="page_view">页面浏览</option>
                  <option value="login">登录</option>
                  <option value="logout">登出</option>
                  <option value="click">点击</option>
                  <option value="page_exit">页面离开</option>
                  <option value="form_submit">表单提交</option>
                </select>
              </div>
            </div>
            <div className="col-md-2">
              <div className="form-group">
                <label>开始日期</label>
                <input 
                  type="date" 
                  className="form-control" 
                  name="date_start" 
                  value={filters.date_start} 
                  onChange={handleFilterChange}
                />
              </div>
            </div>
            <div className="col-md-2">
              <div className="form-group">
                <label>结束日期</label>
                <input 
                  type="date" 
                  className="form-control" 
                  name="date_end" 
                  value={filters.date_end} 
                  onChange={handleFilterChange}
                />
              </div>
            </div>
            <div className="col-md-2">
              <div className="form-group">
                <label>用户ID</label>
                <input 
                  type="text" 
                  className="form-control" 
                  name="user_id" 
                  value={filters.user_id} 
                  onChange={handleFilterChange} 
                  placeholder="输入用户ID"
                />
              </div>
            </div>
            <div className="col-md-2">
              <div className="form-group">
                <label>搜索</label>
                <input 
                  type="text" 
                  className="form-control" 
                  name="search" 
                  value={filters.search} 
                  onChange={handleFilterChange} 
                  placeholder="搜索关键词"
                />
              </div>
            </div>
          </div>
          <div className="row mt-2">
            <div className="col-12 text-end">
              <button onClick={applyFilters} className="btn btn-primary me-2">
                应用筛选
              </button>
              <button onClick={resetFilters} className="btn btn-secondary">
                重置筛选
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {loading ? (
        <div className="text-center p-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">加载中...</span>
          </div>
          <p className="mt-3">正在从{getSourceTitle()}加载数据...</p>
        </div>
      ) : error ? (
        <div className="alert alert-danger">
          <p className="mb-0">错误: {error}</p>
        </div>
      ) : (
        <>
          <div className="d-flex justify-content-between mb-2">
            <p>共有 <strong>{totalCount}</strong> 条记录，当前显示 <strong>{userActions.length}</strong> 条（来源: {getSourceTitle()}）</p>
            <div className="btn-group">
              <button 
                className="btn btn-sm btn-outline-secondary" 
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
              >
                上一页
              </button>
              <button className="btn btn-sm btn-outline-secondary" disabled>
                第 {pagination.page} 页，共 {totalPages} 页
              </button>
              <button 
                className="btn btn-sm btn-outline-secondary" 
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page >= totalPages}
              >
                下一页
              </button>
            </div>
          </div>
          
          <div className="table-responsive">
            <table className="table table-striped table-bordered table-hover">
              <thead className="table-dark">
                <tr>
                  <th>ID</th>
                  <th>用户ID</th>
                  <th>行为类型</th>
                  <th>时间</th>
                  <th>描述</th>
                  <th>页面URL</th>
                  <th>IP地址</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {userActions.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center">没有找到匹配的记录</td>
                  </tr>
                ) : (
                  userActions.map(action => (
                    <tr key={action.id}>
                      <td>{action.id}</td>
                      <td>{action.user_id || '未登录'}</td>
                      <td>{action.action_type}</td>
                      <td>{formatDateTime(action.action_time)}</td>
                      <td>{action.description}</td>
                      <td>
                        <a href={action.page_url} target="_blank" rel="noopener noreferrer" className="text-truncate d-inline-block" style={{maxWidth: '200px'}}>
                          {action.page_url}
                        </a>
                      </td>
                      <td>{action.ip_address}</td>
                      <td>
                        <button 
                          className="btn btn-sm btn-info"
                          onClick={() => alert(JSON.stringify(action, null, 2))}
                        >
                          详情
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          <div className="d-flex justify-content-center mt-3">
            <nav>
              <ul className="pagination">
                <li className={`page-item ${pagination.page <= 1 ? 'disabled' : ''}`}>
                  <button className="page-link" onClick={() => handlePageChange(1)}>首页</button>
                </li>
                <li className={`page-item ${pagination.page <= 1 ? 'disabled' : ''}`}>
                  <button className="page-link" onClick={() => handlePageChange(pagination.page - 1)}>上一页</button>
                </li>
                {[...Array(Math.min(5, totalPages))].map((_, i) => {
                  const pageNum = Math.max(1, Math.min(
                    pagination.page - 2 + i, 
                    totalPages - 4 + i,
                    totalPages
                  ));
                  return (
                    <li key={i} className={`page-item ${pageNum === pagination.page ? 'active' : ''}`}>
                      <button className="page-link" onClick={() => handlePageChange(pageNum)}>
                        {pageNum}
                      </button>
                    </li>
                  );
                })}
                <li className={`page-item ${pagination.page >= totalPages ? 'disabled' : ''}`}>
                  <button className="page-link" onClick={() => handlePageChange(pagination.page + 1)}>下一页</button>
                </li>
                <li className={`page-item ${pagination.page >= totalPages ? 'disabled' : ''}`}>
                  <button className="page-link" onClick={() => handlePageChange(totalPages)}>末页</button>
                </li>
              </ul>
            </nav>
          </div>
        </>
      )}
    </div>
  );
} 