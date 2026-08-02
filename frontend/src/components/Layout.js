import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { CalendarDays, ArrowLeftRight, MoreHorizontal, ClipboardList, Users, CalendarRange, HelpCircle, LogOut, ArrowRightLeft } from 'lucide-react';
import api from '../utils/api';
import toast from '../utils/toast';
import './Layout.css';

const roleLabels = { COUNSELOR: '辅导员', COLLEGE: '学院', ADMIN: '管理员' };

const navConfigs = {
  COUNSELOR: [
    { key: 'schedule', path: '/counselor/schedule', label: '值班安排', icon: CalendarDays },
    { key: 'shift-change', path: '/counselor/shift-change', label: '换班申请', icon: ArrowLeftRight },
    { key: 'more', path: '/counselor/more', label: '更多功能', icon: MoreHorizontal },
  ],
  COLLEGE: [
    { key: 'duty-status', path: '/college/duty-status', label: '值班情况', icon: ClipboardList },
    { key: 'more', path: '/college/more', label: '更多功能', icon: MoreHorizontal },
  ],
  ADMIN: [
    { key: 'duty-status', path: '/admin/duty-status', label: '值班情况', icon: ClipboardList },
    { key: 'assist-shift', path: '/admin/assist-shift', label: '协助换班', icon: ArrowLeftRight },
    { key: 'calendar', path: '/admin/calendar', label: '值班日历', icon: CalendarRange },
    { key: 'duty-table', path: '/admin/duty-table', label: '值班表', icon: CalendarDays },
    { key: 'members', path: '/admin/members', label: '值班成员', icon: Users },
    { key: 'more', path: '/admin/more', label: '更多功能', icon: MoreHorizontal },
  ],
};

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [showSwitchUser, setShowSwitchUser] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) {
      try { setUser(JSON.parse(stored)); } catch { navigate('/login'); }
    } else {
      fetchUserInfo();
    }
  }, []);

  const fetchUserInfo = async () => {
    try {
      const res = await api.get('/user/info');
      setUser(res.data);
      localStorage.setItem('user', JSON.stringify(res.data));
    } catch {
      navigate('/login');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    toast.success('已退出登录');
    navigate('/login');
  };

  const handleSwitchUser = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (!user) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', color: '#999' }}>加载中...</div>;

  const currentRole = user.currentRole || 'COUNSELOR';
  const navItems = navConfigs[currentRole] || navConfigs.COUNSELOR;
  const avatarText = user.name ? user.name.slice(-2) : '用户';

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h1 className="sidebar-title">辅导员值班工作</h1>
        </div>
        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname.startsWith(item.path);
            return (
              <button
                key={item.key}
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => navigate(item.path)}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="sidebar-footer">
          <div className="sidebar-role">{roleLabels[currentRole]}</div>
        </div>
      </aside>

      <main className="main-content">
        <header className="top-bar">
          <div className="top-bar-left">
            <button className="logout-btn" onClick={handleLogout}>
              <LogOut size={16} />
              <span>退出登录</span>
            </button>
          </div>
          <div className="top-bar-right">
            <div className="user-info">
              <div className="user-avatar">{avatarText}</div>
              <span className="user-name">{user.name}</span>
              <button
                className="switch-user-btn"
                onClick={() => setShowSwitchUser(!showSwitchUser)}
                title="切换用户"
              >
                <ArrowRightLeft size={16} />
              </button>
              {showSwitchUser && (
                <div className="switch-dropdown">
                  <button onClick={handleSwitchUser}>切换用户</button>
                </div>
              )}
            </div>
          </div>
        </header>
        <div className="page-content">
          <Outlet context={{ user, setUser, fetchUserInfo }} />
        </div>
      </main>
    </div>
  );
}
