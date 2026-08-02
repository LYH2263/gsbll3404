import React, { useState, useEffect } from 'react';
import { useLocation, useOutletContext } from 'react-router-dom';
import { Search, Send, ArrowLeftRight, Clock, MapPin, Building } from 'lucide-react';
import api from '../../utils/api';
import toast from '../../utils/toast';
import Modal from '../../components/Modal';
import dayjs from 'dayjs';
import './Counselor.css';

export default function CounselorShiftChange() {
  const { user } = useOutletContext();
  const location = useLocation();
  const [myChanges, setMyChanges] = useState([]);
  const [colleagues, setColleagues] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [selectedColleague, setSelectedColleague] = useState(null);
  const [mySchedules, setMySchedules] = useState([]);
  const [selectedScheduleId, setSelectedScheduleId] = useState(location.state?.scheduleId || '');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [colleagueSchedules, setColleagueSchedules] = useState([]);

  useEffect(() => {
    loadMyChanges();
    loadMySchedules();
  }, []);

  const loadMyChanges = async () => {
    try {
      const res = await api.get('/shift-change/my');
      setMyChanges(res.data || []);
    } catch {}
  };

  const loadMySchedules = async () => {
    try {
      const res = await api.get('/duty/my/upcoming');
      setMySchedules(res.data || []);
    } catch {}
  };

  const searchColleagues = async () => {
    try {
      const res = await api.get('/user/colleagues', { params: { keyword } });
      setColleagues(res.data || []);
    } catch {}
  };

  useEffect(() => { searchColleagues(); }, [keyword]);

  const selectColleague = async (colleague) => {
    setSelectedColleague(colleague);
    try {
      const startDate = dayjs().format('YYYY-MM-DD');
      const endDate = dayjs().add(30, 'day').format('YYYY-MM-DD');
      const res = await api.get('/duty/by-date-range', { params: { startDate, endDate, userId: colleague.id } });
      setColleagueSchedules(res.data || []);
    } catch { setColleagueSchedules([]); }
    setShowApplyModal(true);
  };

  const handleApply = async () => {
    if (!selectedScheduleId) { toast.error('请选择要换班的值班安排'); return; }
    if (!selectedColleague) return;
    setLoading(true);
    try {
      await api.post('/shift-change', {
        targetId: selectedColleague.id,
        originalScheduleId: Number(selectedScheduleId),
        reason,
      });
      toast.success('换班申请已提交');
      setShowApplyModal(false);
      setReason('');
      setSelectedColleague(null);
      loadMyChanges();
    } catch {} finally { setLoading(false); }
  };

  const getStatusBadge = (status) => {
    const map = { '审核中': 'badge-warning', '已通过': 'badge-info', '已拒绝': 'badge-error', '已执行': 'badge-success' };
    return map[status] || 'badge-default';
  };

  return (
    <div>
      <div className="page-header"><h2>换班申请</h2></div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <span style={{ fontWeight: 600 }}>搜索可换班同事</span>
        </div>
        <div className="card-body">
          <div className="search-bar">
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#999' }} />
              <input className="form-input" style={{ paddingLeft: 36 }} placeholder="输入姓名或工号搜索"
                value={keyword} onChange={e => setKeyword(e.target.value)} />
            </div>
          </div>
          {colleagues.length > 0 ? (
            <div className="colleague-list">
              {colleagues.map((c) => (
                <div key={c.id} className="colleague-item">
                  <div className="colleague-info">
                    <div className="colleague-avatar">{c.name?.slice(-2)}</div>
                    <div>
                      <div className="colleague-name">{c.name} <span className="colleague-eid">({c.employeeId})</span></div>
                      <div className="colleague-dept">{c.department}</div>
                    </div>
                  </div>
                  <button className="btn btn-outline btn-sm" onClick={() => selectColleague(c)}>
                    <ArrowLeftRight size={14} /> 申请换班
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state" style={{ padding: 30 }}><p>暂无可换班同事</p></div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-header"><span style={{ fontWeight: 600 }}>我的换班申请记录</span></div>
        <div className="card-body">
          {myChanges.length === 0 ? (
            <div className="empty-state" style={{ padding: 30 }}><p>暂无换班申请记录</p></div>
          ) : (
            <div className="change-list">
              {myChanges.map((c) => (
                <div key={c.id} className="change-item card" style={{ marginBottom: 12 }}>
                  <div className="change-header">
                    <span>申请换班: {c.applicantName} → {c.targetName}</span>
                    <span className={`badge ${getStatusBadge(c.status)}`}>{c.status}</span>
                  </div>
                  <div className="change-body">
                    {c.originalSchedule && (
                      <div className="change-schedule">
                        <span className="info-label">原值班：</span>
                        <span>{dayjs(c.originalSchedule.dutyDate).format('MM/DD')} {dayjs(c.originalSchedule.startTime).format('HH:mm')}-{dayjs(c.originalSchedule.endTime).format('HH:mm')} {c.originalSchedule.campus}</span>
                      </div>
                    )}
                    {c.reason && <div className="change-reason">说明：{c.reason}</div>}
                    <div className="change-time">申请时间：{dayjs(c.createdAt).format('YYYY-MM-DD HH:mm')}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showApplyModal && selectedColleague && (
        <Modal title="发起换班申请" onClose={() => setShowApplyModal(false)}
          footer={<>
            <button className="btn btn-secondary" onClick={() => setShowApplyModal(false)}>取消</button>
            <button className="btn btn-primary" onClick={handleApply} disabled={loading}>{loading ? '提交中...' : '提交'}</button>
          </>}>
          <div className="form-group">
            <label>换班对象</label>
            <div style={{ padding: '10px 14px', background: '#f5f5f5', borderRadius: 6, display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className="colleague-avatar" style={{ width: 32, height: 32, fontSize: 12 }}>{selectedColleague.name?.slice(-2)}</div>
              <span>{selectedColleague.name} ({selectedColleague.employeeId})</span>
            </div>
          </div>
          <div className="form-group">
            <label>选择要换班的排班</label>
            <select className="form-select" value={selectedScheduleId} onChange={e => setSelectedScheduleId(e.target.value)}>
              <option value="">请选择</option>
              {mySchedules.map(s => (
                <option key={s.id} value={s.id}>
                  {dayjs(s.dutyDate).format('MM/DD')} {dayjs(s.startTime).format('HH:mm')}-{dayjs(s.endTime).format('HH:mm')} {s.campus}
                </option>
              ))}
            </select>
          </div>
          {colleagueSchedules.length > 0 && (
            <div className="form-group">
              <label>对方值班信息</label>
              <div style={{ background: '#f9f9f9', padding: 12, borderRadius: 6, fontSize: 13 }}>
                {colleagueSchedules.map(s => (
                  <div key={s.id} style={{ marginBottom: 4 }}>
                    {dayjs(s.dutyDate).format('MM/DD')} {dayjs(s.startTime).format('HH:mm')}-{dayjs(s.endTime).format('HH:mm')} {s.campus} {s.location}
                    <span className={`badge badge-sm ${s.status === '未开始' ? 'badge-warning' : 'badge-default'}`} style={{ marginLeft: 8 }}>{s.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="form-group">
            <label>换班说明</label>
            <textarea className="form-input" rows={3} placeholder="请填写换班原因"
              value={reason} onChange={e => setReason(e.target.value)} style={{ resize: 'vertical' }} />
          </div>
        </Modal>
      )}
    </div>
  );
}
