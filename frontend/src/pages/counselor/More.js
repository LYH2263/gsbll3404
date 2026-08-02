import React from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw, History } from 'lucide-react';
import './Counselor.css';

export default function CounselorMore() {
  const navigate = useNavigate();

  const features = [
    { icon: RefreshCw, label: '角色切换', desc: '切换不同角色身份', path: '/role-switch' },
    { icon: History, label: '值班安排记录', desc: '查看历史值班信息', path: '/counselor/history' },
  ];

  return (
    <div>
      <div className="page-header"><h2>更多功能</h2></div>
      <div className="feature-grid">
        {features.map((f, i) => {
          const Icon = f.icon;
          return (
            <div key={i} className="feature-card card" onClick={() => navigate(f.path)}>
              <div className="feature-icon"><Icon size={28} /></div>
              <div className="feature-label">{f.label}</div>
              <div className="feature-desc">{f.desc}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
