import React, { useState, useEffect } from 'react';
import { CalendarDays, Clock, MapPin, Building } from 'lucide-react';
import api from '../../utils/api';
import dayjs from 'dayjs';
import './Counselor.css';

export default function CounselorHistory() {
  const [schedules, setSchedules] = useState([]);
  const [timeRange, setTimeRange] = useState('year');
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadHistory(); }, [timeRange]);

  const loadHistory = async () => {
    setLoading(true);
    const endDate = dayjs().format('YYYY-MM-DD');
    let startDate;
    if (timeRange === 'month') startDate = dayjs().subtract(1, 'month').format('YYYY-MM-DD');
    else if (timeRange === 'quarter') startDate = dayjs().subtract(3, 'month').format('YYYY-MM-DD');
    else startDate = dayjs().subtract(1, 'year').format('YYYY-MM-DD');
    try {
      const res = await api.get('/duty/by-date-range', { params: { startDate, endDate } });
      setSchedules(res.data || []);
    } catch {} finally { setLoading(false); }
  };

  const getDayOfWeek = (date) => {
    const days = ['日', '一', '二', '三', '四', '五', '六'];
    return '星期' + days[dayjs(date).day()];
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>值班安排记录</h2>
        <select className="form-select" style={{ width: 'auto' }} value={timeRange} onChange={e => setTimeRange(e.target.value)}>
          <option value="month">近一月</option>
          <option value="quarter">近三月</option>
          <option value="year">近一年</option>
        </select>
      </div>
      {loading ? (
        <div className="empty-state"><p>加载中...</p></div>
      ) : schedules.length === 0 ? (
        <div className="card"><div className="empty-state"><CalendarDays size={48} /><p>暂无历史值班记录</p></div></div>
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
                  <div className="schedule-info-item"><Clock size={16} /><span>{dayjs(s.startTime).format('HH:mm')} - {dayjs(s.endTime).format('HH:mm')}</span></div>
                  <div className="schedule-info-item"><Building size={16} /><span>{s.campus}</span></div>
                  <div className="schedule-info-item"><MapPin size={16} /><span>{s.location}</span></div>
                  {s.userName && <div className="schedule-info-item"><span className="info-label">值班人：</span><span>{s.userName}</span></div>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
