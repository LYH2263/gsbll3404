import React, { useState, useEffect } from 'react';
import { Clock, Building, MapPin, Home, ArrowLeftRight } from 'lucide-react';
import api from '../../utils/api';
import dayjs from 'dayjs';
import './Admin.css';

export default function AdminShiftHistory() {
  const [records, setRecords] = useState([]);
  const [timeRange, setTimeRange] = useState('year');
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadRecords(); }, [timeRange]);

  const loadRecords = async () => {
    setLoading(true);
    const endDate = dayjs().format('YYYY-MM-DD HH:mm:ss');
    let startDate;
    if (timeRange === 'month') startDate = dayjs().subtract(1, 'month').format('YYYY-MM-DD HH:mm:ss');
    else if (timeRange === 'quarter') startDate = dayjs().subtract(3, 'month').format('YYYY-MM-DD HH:mm:ss');
    else startDate = dayjs().subtract(1, 'year').format('YYYY-MM-DD HH:mm:ss');
    try {
      const res = await api.get('/shift-change/history', { params: { startDate, endDate } });
      setRecords(res.data || []);
    } catch {} finally { setLoading(false); }
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>换班安排记录</h2>
        <select className="form-select" style={{ width: 'auto' }} value={timeRange} onChange={e => setTimeRange(e.target.value)}>
          <option value="month">近一月</option>
          <option value="quarter">近三月</option>
          <option value="year">近一年</option>
        </select>
      </div>

      {loading ? (
        <div className="empty-state"><p>加载中...</p></div>
      ) : records.length === 0 ? (
        <div className="card"><div className="empty-state" style={{ padding: 60 }}><ArrowLeftRight size={48} /><p>暂无换班记录</p></div></div>
      ) : (
        <div className="history-list">
          {records.map((r) => (
            <div key={r.id} className="history-card card">
              <div className="history-header">
                <div className="history-title">
                  <ArrowLeftRight size={18} />
                  <span>换班记录 #{r.id}</span>
                </div>
                <span className="badge badge-success">已执行</span>
              </div>
              <div className="history-body">
                <div className="history-section">
                  <div className="history-section-title">原值班人员</div>
                  <div className="history-info">
                    <span className="history-person">{r.applicantName} ({r.applicantEmployeeId})</span>
                    {r.originalSchedule && (
                      <div className="history-schedule-info">
                        <div className="detail-row"><Clock size={14} /><span>{dayjs(r.originalSchedule.startTime).format('YYYY-MM-DD HH:mm')} - {dayjs(r.originalSchedule.endTime).format('HH:mm')}</span></div>
                        <div className="detail-row"><Building size={14} /><span>{r.originalSchedule.campus}</span></div>
                        <div className="detail-row"><MapPin size={14} /><span>{r.originalSchedule.location || '-'}</span></div>
                        <div className="detail-row"><Home size={14} /><span>{r.originalSchedule.dormitoryAddress || '-'}</span></div>
                      </div>
                    )}
                  </div>
                </div>
                <div className="history-arrow">
                  <ArrowLeftRight size={20} />
                </div>
                <div className="history-section">
                  <div className="history-section-title">计划值班人员</div>
                  <div className="history-info">
                    <span className="history-person">{r.targetName} ({r.targetEmployeeId})</span>
                    {r.targetSchedule && (
                      <div className="history-schedule-info">
                        <div className="detail-row"><Clock size={14} /><span>{dayjs(r.targetSchedule.startTime).format('YYYY-MM-DD HH:mm')} - {dayjs(r.targetSchedule.endTime).format('HH:mm')}</span></div>
                        <div className="detail-row"><Building size={14} /><span>{r.targetSchedule.campus}</span></div>
                        <div className="detail-row"><MapPin size={14} /><span>{r.targetSchedule.location || '-'}</span></div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="history-footer">
                <span className="history-time">执行时间：{r.executedAt ? dayjs(r.executedAt).format('YYYY-MM-DD HH:mm:ss') : '-'}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
