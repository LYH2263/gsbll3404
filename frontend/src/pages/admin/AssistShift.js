import React, { useState, useEffect } from 'react';
import { Search, ArrowLeftRight, Clock, MapPin, Building } from 'lucide-react';
import api from '../../utils/api';
import toast from '../../utils/toast';
import dayjs from 'dayjs';
import './Admin.css';

export default function AdminAssistShift() {
  const [pendingChanges, setPendingChanges] = useState([]);
  const [colleagues, setColleagues] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadPendingChanges(); }, []);

  const loadPendingChanges = async () => {
    setLoading(true);
    try {
      const res = await api.get('/shift-change/pending');
      setPendingChanges(res.data || []);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => {
    const searchUsers = async () => {
      if (!keyword.trim()) { setColleagues([]); return; }
      try {
        const res = await api.get('/user/colleagues', { params: { keyword } });
        setColleagues(res.data || []);
      } catch {}
    };
    searchUsers();
  }, [keyword]);

  const handleApprove = async (id) => {
    try {
      await api.post(`/shift-change/${id}/approve`);
      toast.success('已通过审批');
      loadPendingChanges();
    } catch {}
  };

  const handleReject = async (id) => {
    try {
      await api.post(`/shift-change/${id}/reject`);
      toast.success('已拒绝');
      loadPendingChanges();
    } catch {}
  };

  const handleExecute = async (id) => {
    try {
      await api.post(`/shift-change/${id}/execute`);
      toast.success('换班已执行');
      loadPendingChanges();
    } catch {}
  };

  return (
    <div>
      <div className="page-header"><h2>协助换班</h2></div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-header"><span style={{ fontWeight: 600 }}>搜索员工</span></div>
        <div className="card-body">
          <div className="search-bar">
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#999' }} />
              <input className="form-input" style={{ paddingLeft: 36 }} placeholder="输入姓名或工号搜索"
                value={keyword} onChange={e => setKeyword(e.target.value)} />
            </div>
          </div>
          {colleagues.length > 0 && (
            <div className="colleague-list">
              {colleagues.map((c) => (
                <div key={c.id} className="assist-employee-card">
                  <div className="colleague-info">
                    <div className="colleague-avatar">{c.name?.slice(-2)}</div>
                    <div>
                      <div className="colleague-name">{c.name} <span className="colleague-eid">({c.employeeId})</span></div>
                      <div className="colleague-dept">{c.department}</div>
                    </div>
                  </div>
                  <button className="btn btn-outline btn-sm" onClick={() => toast.info(`${c.name}的值班信息已展示`)}>
                    <ArrowLeftRight size={14} /> 协助换班
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-header"><span style={{ fontWeight: 600 }}>待处理换班申请</span></div>
        <div className="card-body">
          {loading ? (
            <div className="empty-state"><p>加载中...</p></div>
          ) : pendingChanges.length === 0 ? (
            <div className="empty-state" style={{ padding: 40 }}><ArrowLeftRight size={40} /><p>暂无待处理的换班申请</p></div>
          ) : (
            <div className="pending-list">
              {pendingChanges.map((c) => (
                <div key={c.id} className="pending-item card">
                  <div className="pending-header">
                    <div className="pending-persons">
                      <div className="pending-person">
                        <span className="pending-label">申请人</span>
                        <span className="pending-name">{c.applicantName} ({c.applicantEmployeeId})</span>
                      </div>
                      <ArrowLeftRight size={16} style={{ color: '#999' }} />
                      <div className="pending-person">
                        <span className="pending-label">目标人</span>
                        <span className="pending-name">{c.targetName} ({c.targetEmployeeId})</span>
                      </div>
                    </div>
                    <span className="badge badge-warning">{c.status}</span>
                  </div>
                  {c.originalSchedule && (
                    <div className="pending-schedule">
                      <div className="detail-row"><Clock size={14} /><span>原值班：{dayjs(c.originalSchedule.dutyDate).format('MM/DD')} {dayjs(c.originalSchedule.startTime).format('HH:mm')}-{dayjs(c.originalSchedule.endTime).format('HH:mm')}</span></div>
                      <div className="detail-row"><Building size={14} /><span>{c.originalSchedule.campus} {c.originalSchedule.location}</span></div>
                    </div>
                  )}
                  {c.reason && <div style={{ fontSize: 13, color: '#757575', margin: '8px 0' }}>说明：{c.reason}</div>}
                  <div className="pending-actions">
                    <button className="btn btn-success btn-sm" onClick={() => handleApprove(c.id)}>通过</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleReject(c.id)}>拒绝</button>
                    <button className="btn btn-primary btn-sm" onClick={() => handleExecute(c.id)}>执行换班</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
