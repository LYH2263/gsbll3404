import React, { useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { Shield, GraduationCap, Building2, Check } from 'lucide-react';
import api from '../../utils/api';
import toast from '../../utils/toast';
import './Common.css';

const roles = [
  { key: 'COUNSELOR', label: '辅导员角色', desc: '查看个人值班安排，发起换班申请', icon: GraduationCap },
  { key: 'COLLEGE', label: '学院角色', desc: '查看学院值班情况，按校区分组查看', icon: Building2 },
  { key: 'ADMIN', label: '管理员角色', desc: '管理值班表、成员、协助换班、值班日历', icon: Shield },
];

export default function RoleSwitch() {
  const navigate = useNavigate();
  const { user, setUser } = useOutletContext();
  const [selectedRole, setSelectedRole] = useState(user?.currentRole || 'COUNSELOR');
  const [loading, setLoading] = useState(false);

  const isAdmin = user?.systemRole === 'ADMIN';

  const handleSwitch = async () => {
    if (selectedRole === user?.currentRole) {
      toast.info('当前已是该角色');
      return;
    }
    if (isAdmin && selectedRole !== 'ADMIN') {
      toast.error('管理员不能切换为其他角色');
      return;
    }
    setLoading(true);
    try {
      await api.post('/user/switch-role', { role: selectedRole });
      const updatedUser = { ...user, currentRole: selectedRole };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      toast.success('角色切换成功');
      if (selectedRole === 'ADMIN') navigate('/admin/duty-status', { replace: true });
      else if (selectedRole === 'COLLEGE') navigate('/college/duty-status', { replace: true });
      else navigate('/counselor/schedule', { replace: true });
    } catch {} finally { setLoading(false); }
  };

  return (
    <div>
      <div className="page-header"><h2>角色切换</h2></div>
      <div className="role-switch-container">
        {roles.map((role) => {
          const Icon = role.icon;
          const isCurrent = user?.currentRole === role.key;
          const isSelected = selectedRole === role.key;
          const disabled = isAdmin && role.key !== 'ADMIN';
          return (
            <div
              key={role.key}
              className={`role-card card ${isSelected ? 'selected' : ''} ${disabled ? 'disabled' : ''}`}
              onClick={() => !disabled && setSelectedRole(role.key)}
            >
              <div className="role-card-icon"><Icon size={32} /></div>
              <div className="role-card-label">{role.label}</div>
              <div className="role-card-desc">{role.desc}</div>
              {isCurrent && <div className="role-current-badge"><Check size={14} /> 当前角色</div>}
              {disabled && <div className="role-disabled-text">管理员不可切换</div>}
            </div>
          );
        })}
      </div>
      <div style={{ textAlign: 'center', marginTop: 24 }}>
        <button className="btn btn-primary" style={{ minWidth: 160 }} onClick={handleSwitch} disabled={loading || (isAdmin && selectedRole !== 'ADMIN')}>
          {loading ? '切换中...' : '确认切换'}
        </button>
      </div>
    </div>
  );
}
