import React from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import '../counselor/Counselor.css';

export default function CollegeMore() {
  const navigate = useNavigate();

  return (
    <div>
      <div className="page-header"><h2>更多功能</h2></div>
      <div className="feature-grid">
        <div className="feature-card card" onClick={() => navigate('/role-switch')}>
          <div className="feature-icon"><RefreshCw size={28} /></div>
          <div className="feature-label">角色切换</div>
          <div className="feature-desc">切换不同角色身份</div>
        </div>
      </div>
    </div>
  );
}
