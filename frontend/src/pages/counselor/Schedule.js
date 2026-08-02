import React, { useState, useEffect } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { CalendarDays, Clock, MapPin, Building, ArrowLeftRight, Loader } from 'lucide-react';
import api from '../../utils/api';
import dayjs from 'dayjs';
import './Counselor.css';

export default function CounselorSchedule() {
  const { user } = useOutletContext();
  const navigate = useNavigate();
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pendingMap, setPendingMap] = useState({});

  useEffect(() => { loadSchedules(); }, []);

  const loadSchedules = async () => {
    setLoading(true);
    try {
      const res = await api.get('/duty/my/upcoming');
      setSchedules(res.data || []);
      const map = {};
      for (const s of (res.data || [])) {
        try {
          const r = await api.get(`/duty/check-pending/${s.id}`);
          map[s.id] = r.data;
        } catch { map[s.id] = false; }
      }
      setPendingMap(map);
    } catch {} finally { setLoading(false); }
  };

  const getDayOfWeek = (date) => {
    const days = ['日', '一', '二', '三', '四', '五', '六'];
    return '星期' + days[dayjs(date).day()];
  };

  if (loading) {
    return <div className="empty-state"><Loader size={32} className="spin" /><p>加载中...</p></div>;
  }

  return (
    <div>
      <div className="page-header"><h2>值班安排</h2></div>
      {schedules.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <CalendarDays size={48} />
            <p>暂无排班</p>
          </div>
        </div>
      ) : (
        <div className="schedule-list">
          {schedules.map((s) => (
            <div key={s.id} className="schedule-card card">
              <div className="schedule-card-header">
                <div className="schedule-date">
                  <CalendarDays size={18} />
                  <span>{dayjs(s.dutyDate).format('YYYY年MM月DD日')}</span>
                  <span className="schedule-weekday">{getDayOfWeek(s.dutyDate)}</span>
                  <span className={`badge ${s.isWorkday ? 'badge-info' : 'badge-warning'}`}>
                    {s.isWorkday ? '工作日' : '休息日'}
                  </span>
                </div>
                <span className={`badge ${s.status === '值班中' ? 'badge-success' : s.status === '已结束' ? 'badge-default' : 'badge-warning'}`}>
                  {s.status}
                </span>
              </div>
              <div className="schedule-card-body">
                <div className="schedule-info-grid">
                  <div className="schedule-info-item">
                    <Clock size={16} />
                    <span>{dayjs(s.startTime).format('HH:mm')} - {dayjs(s.endTime).format('HH:mm')}</span>
                  </div>
                  <div className="schedule-info-item">
                    <Building size={16} />
                    <span>{s.campus}</span>
                  </div>
                  <div className="schedule-info-item">
                    <MapPin size={16} />
                    <span>{s.location}</span>
                  </div>
                  <div className="schedule-info-item">
                    <span className="info-label">性质：</span>
                    <span>{s.dutyType || '值班'}</span>
                  </div>
                </div>
              </div>
              <div className="schedule-card-footer">
                {pendingMap[s.id] ? (
                  <span className="badge badge-warning">正在审核中</span>
                ) : (
                  <button className="btn btn-outline btn-sm" onClick={() => navigate('/counselor/shift-change', { state: { scheduleId: s.id } })}>
                    <ArrowLeftRight size={14} /> 换班申请
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
