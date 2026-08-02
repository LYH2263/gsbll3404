import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Clock, Building, MapPin, Home } from 'lucide-react';
import api from '../../utils/api';
import dayjs from 'dayjs';
import './Admin.css';

const HOURS = Array.from({ length: 15 }, (_, i) => i + 9);

const statusColors = {
  '空闲': '#ffffff',
  '未开始': '#e8f5e9',
  '值班中': '#e3f2fd',
  '已结束': '#f5f5f5',
};

const statusBorder = {
  '未开始': '#4caf50',
  '值班中': '#1976d2',
  '已结束': '#bdbdbd',
};

export default function AdminCalendar() {
  const [currentDate, setCurrentDate] = useState(dayjs());
  const [campus, setCampus] = useState('全部校区');
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadSchedules(); }, [currentDate, campus]);

  const loadSchedules = async () => {
    setLoading(true);
    try {
      const res = await api.get('/duty/by-date', { params: { dutyDate: currentDate.format('YYYY-MM-DD'), campus } });
      setSchedules(res.data || []);
    } catch {} finally { setLoading(false); }
  };

  const getScheduleForHour = (hour) => {
    return schedules.filter(s => {
      const start = dayjs(s.startTime).hour();
      const end = dayjs(s.endTime).hour();
      return hour >= start && hour < end;
    });
  };

  return (
    <div>
      <div className="page-header"><h2>值班日历</h2></div>

      <div className="calendar-toolbar">
        <div className="calendar-nav">
          <select className="form-select" style={{ width: 140 }} value={campus} onChange={e => setCampus(e.target.value)}>
            <option>全部校区</option>
            <option>A校区</option>
            <option>B校区</option>
          </select>
          <button className="btn btn-secondary btn-sm" onClick={() => setCurrentDate(d => d.subtract(1, 'day'))}><ChevronLeft size={18} /></button>
          <input type="date" className="form-input" style={{ width: 160 }} value={currentDate.format('YYYY-MM-DD')}
            onChange={e => setCurrentDate(dayjs(e.target.value))} />
          <button className="btn btn-secondary btn-sm" onClick={() => setCurrentDate(d => d.add(1, 'day'))}><ChevronRight size={18} /></button>
          <button className="btn btn-outline btn-sm" onClick={() => setCurrentDate(dayjs())}>今日</button>
        </div>
        <div className="calendar-legend">
          <span className="legend-item"><span className="legend-dot" style={{ background: '#fff', border: '1px solid #ddd' }}></span>空闲</span>
          <span className="legend-item"><span className="legend-dot" style={{ background: '#4caf50' }}></span>未开始</span>
          <span className="legend-item"><span className="legend-dot" style={{ background: '#1976d2' }}></span>值班中</span>
          <span className="legend-item"><span className="legend-dot" style={{ background: '#bdbdbd' }}></span>已结束</span>
        </div>
      </div>

      <div className="card">
        <div className="timeline-container">
          {loading ? (
            <div className="empty-state"><p>加载中...</p></div>
          ) : (
            <div className="timeline">
              {HOURS.map(hour => {
                const hourSchedules = getScheduleForHour(hour);
                return (
                  <div key={hour} className="timeline-row">
                    <div className="timeline-hour">{String(hour).padStart(2, '0')}:00</div>
                    <div className="timeline-content">
                      {hourSchedules.length === 0 ? (
                        <div className="timeline-empty"></div>
                      ) : (
                        <div className="timeline-cards">
                          {hourSchedules.map(s => (
                            <div key={s.id} className="timeline-card" style={{
                              background: statusColors[s.status] || '#fff',
                              borderLeft: `4px solid ${statusBorder[s.status] || '#ddd'}`,
                            }}>
                              <div className="tc-header">
                                <span className="tc-name">{s.userName} ({s.employeeId})</span>
                                <span className={`badge badge-sm ${s.status === '值班中' ? 'badge-info' : s.status === '已结束' ? 'badge-default' : 'badge-success'}`}>{s.status}</span>
                              </div>
                              <div className="tc-info">{s.department}</div>
                              <div className="tc-info"><Home size={12} /> {s.dormitoryAddress || '-'}</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
