import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ChevronDown, ChevronUp, Clock, MapPin, Building, Home, Users } from 'lucide-react';
import api from '../../utils/api';
import dayjs from 'dayjs';
import './College.css';

export default function CollegeDutyStatus() {
  const [currentDate, setCurrentDate] = useState(dayjs());
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedItems, setExpandedItems] = useState({});

  useEffect(() => { loadSchedules(); }, [currentDate]);

  const loadSchedules = async () => {
    setLoading(true);
    try {
      const res = await api.get('/duty/by-date', { params: { dutyDate: currentDate.format('YYYY-MM-DD') } });
      setSchedules(res.data || []);
    } catch {} finally { setLoading(false); }
  };

  const prevDay = () => setCurrentDate(currentDate.subtract(1, 'day'));
  const nextDay = () => setCurrentDate(currentDate.add(1, 'day'));

  const toggleExpand = (id) => {
    setExpandedItems(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const groupByCampus = () => {
    const groups = {};
    schedules.forEach(s => {
      if (!groups[s.campus]) groups[s.campus] = [];
      groups[s.campus].push(s);
    });
    return groups;
  };

  const campusGroups = groupByCampus();

  return (
    <div>
      <div className="page-header"><h2>值班情况</h2></div>

      <div className="date-navigator">
        <button className="btn btn-secondary btn-sm" onClick={prevDay}><ChevronLeft size={18} /></button>
        <span className="current-date">{currentDate.format('YYYY年MM月DD日')}</span>
        <button className="btn btn-secondary btn-sm" onClick={nextDay}><ChevronRight size={18} /></button>
        <button className="btn btn-outline btn-sm" onClick={() => setCurrentDate(dayjs())} style={{ marginLeft: 12 }}>今日</button>
      </div>

      {loading ? (
        <div className="empty-state"><p>加载中...</p></div>
      ) : schedules.length === 0 ? (
        <div className="card"><div className="empty-state" style={{ padding: 60 }}><Building size={48} /><p>今日无值班安排</p></div></div>
      ) : (
        <div className="campus-groups">
          {Object.entries(campusGroups).map(([campus, items]) => (
            <div key={campus} className="campus-group card">
              <div className="campus-header">
                <div className="campus-title">
                  <Building size={20} />
                  <span>{campus}</span>
                </div>
                <div className="campus-count">
                  <Users size={16} />
                  <span>值班人数：{items.length}人</span>
                </div>
              </div>
              <div className="campus-body">
                {items.map((s) => (
                  <div key={s.id} className="duty-person-item">
                    <div className="duty-person-header" onClick={() => toggleExpand(s.id)}>
                      <div className="duty-person-basic">
                        <div className="colleague-avatar" style={{ width: 36, height: 36, fontSize: 13 }}>
                          {s.userName?.slice(-2)}
                        </div>
                        <div>
                          <span className="duty-person-name">{s.userName}</span>
                          <span className="duty-person-eid">{s.employeeId}</span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className={`badge ${s.status === '值班中' ? 'badge-success' : s.status === '已结束' ? 'badge-default' : 'badge-warning'}`}>
                          {s.status}
                        </span>
                        {expandedItems[s.id] ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                      </div>
                    </div>
                    {expandedItems[s.id] && (
                      <div className="duty-person-detail">
                        <div className="detail-row"><Clock size={15} /><span>时间：{dayjs(s.startTime).format('HH:mm')} - {dayjs(s.endTime).format('HH:mm')}</span></div>
                        <div className="detail-row"><Building size={15} /><span>校区：{s.campus}</span></div>
                        <div className="detail-row"><MapPin size={15} /><span>地点：{s.location}</span></div>
                        <div className="detail-row"><Home size={15} /><span>住宿地址：{s.dormitoryAddress || '-'}</span></div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
