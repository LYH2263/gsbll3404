import React, { useState, useEffect } from 'react';
import { Plus, Search, RotateCcw, Edit2, Trash2 } from 'lucide-react';
import api from '../../utils/api';
import toast from '../../utils/toast';
import Modal from '../../components/Modal';
import { ConfirmModal } from '../../components/Modal';
import dayjs from 'dayjs';
import './Admin.css';

export default function AdminDutyTable() {
  const [schedules, setSchedules] = useState([]);
  const [yearMonth, setYearMonth] = useState(dayjs().format('YYYY-MM'));
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({
    userId: '', dutyDate: '', startTime: '', endTime: '', campus: 'A校区',
    location: '', dormitoryAddress: '', dutyType: '值班',
  });

  useEffect(() => { loadSchedules(); }, [yearMonth, keyword]);
  useEffect(() => { loadUsers(); }, []);

  const loadSchedules = async () => {
    setLoading(true);
    try {
      const res = await api.get('/duty/search', { params: { yearMonth, keyword: keyword || undefined } });
      setSchedules(res.data || []);
    } catch {} finally { setLoading(false); }
  };

  const loadUsers = async () => {
    try {
      const res = await api.get('/user/members');
      setUsers(res.data || []);
    } catch {}
  };

  const resetFilters = () => {
    setYearMonth(dayjs().format('YYYY-MM'));
    setKeyword('');
  };

  const openAddModal = () => {
    setEditingSchedule(null);
    setForm({ userId: '', dutyDate: '', startTime: '', endTime: '', campus: 'A校区', location: '', dormitoryAddress: '', dutyType: '值班' });
    setShowModal(true);
  };

  const openEditModal = (s) => {
    setEditingSchedule(s);
    setForm({
      userId: String(s.userId), dutyDate: dayjs(s.dutyDate).format('YYYY-MM-DD'),
      startTime: dayjs(s.startTime).format('YYYY-MM-DD HH:mm:ss'),
      endTime: dayjs(s.endTime).format('YYYY-MM-DD HH:mm:ss'),
      campus: s.campus, location: s.location || '', dormitoryAddress: s.dormitoryAddress || '', dutyType: s.dutyType || '值班',
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.userId) { toast.error('请选择值班人员'); return; }
    if (!form.dutyDate) { toast.error('请选择值班日期'); return; }
    if (!form.startTime || !form.endTime) { toast.error('请填写值班时间'); return; }
    if (!form.campus) { toast.error('请选择校区'); return; }
    try {
      const payload = { ...form, userId: Number(form.userId) };
      if (editingSchedule) {
        await api.put(`/duty/${editingSchedule.id}`, payload);
        toast.success('更新成功');
      } else {
        await api.post('/duty', payload);
        toast.success('新增成功');
      }
      setShowModal(false);
      loadSchedules();
    } catch {}
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/duty/${deleteId}`);
      toast.success('删除成功');
      setDeleteId(null);
      loadSchedules();
    } catch { setDeleteId(null); }
  };

  const handleDateChange = (date) => {
    setForm(prev => ({
      ...prev,
      dutyDate: date,
      startTime: date ? `${date} 08:00:00` : '',
      endTime: date ? `${date} 17:00:00` : '',
    }));
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>值班表</h2>
        <button className="btn btn-primary" onClick={openAddModal}><Plus size={16} /> 新增值班</button>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-body">
          <div className="search-bar">
            <input type="month" className="form-input" style={{ maxWidth: 200 }} value={yearMonth}
              onChange={e => setYearMonth(e.target.value)} />
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#999' }} />
              <input className="form-input" style={{ paddingLeft: 36 }} placeholder="辅导员姓名/工号"
                value={keyword} onChange={e => setKeyword(e.target.value)} />
            </div>
            <button className="btn btn-secondary" onClick={resetFilters}><RotateCcw size={14} /> 重置</button>
          </div>
        </div>
      </div>

      <div className="card">
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>序号</th><th>辅导员姓名</th><th>工号</th><th>所在单位</th><th>联系电话</th>
                <th>值班校区</th><th>值班住宿地址</th><th>开始时间</th><th>结束时间</th><th>操作</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={10} style={{ textAlign: 'center', padding: 40, color: '#999' }}>加载中...</td></tr>
              ) : schedules.length === 0 ? (
                <tr><td colSpan={10} style={{ textAlign: 'center', padding: 40, color: '#999' }}>暂无值班记录</td></tr>
              ) : schedules.map((s, i) => (
                <tr key={s.id}>
                  <td>{i + 1}</td>
                  <td>{s.userName}</td>
                  <td>{s.employeeId}</td>
                  <td>{s.department}</td>
                  <td>{s.phone || '-'}</td>
                  <td>{s.campus}</td>
                  <td>{s.dormitoryAddress || '-'}</td>
                  <td>{dayjs(s.startTime).format('MM-DD HH:mm')}</td>
                  <td>{dayjs(s.endTime).format('MM-DD HH:mm')}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-sm btn-secondary" onClick={() => openEditModal(s)}><Edit2 size={13} /> 编辑</button>
                      <button className="btn btn-sm btn-danger" onClick={() => setDeleteId(s.id)}><Trash2 size={13} /> 删除</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <Modal title={editingSchedule ? '编辑值班' : '新增值班'} onClose={() => setShowModal(false)}
          footer={<>
            <button className="btn btn-secondary" onClick={() => setShowModal(false)}>取消</button>
            <button className="btn btn-primary" onClick={handleSave}>保存</button>
          </>}>
          <div className="form-group">
            <label>值班人员</label>
            <select className="form-select" value={form.userId} onChange={e => setForm({ ...form, userId: e.target.value })}>
              <option value="">请选择</option>
              {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.employeeId})</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>值班日期</label>
            <input type="date" className="form-input" value={form.dutyDate} onChange={e => handleDateChange(e.target.value)} />
          </div>
          <div className="form-row" style={{ display: 'flex', gap: 12 }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label>开始时间</label>
              <input className="form-input" placeholder="YYYY-MM-DD HH:mm:ss" value={form.startTime}
                onChange={e => setForm({ ...form, startTime: e.target.value })} />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label>结束时间</label>
              <input className="form-input" placeholder="YYYY-MM-DD HH:mm:ss" value={form.endTime}
                onChange={e => setForm({ ...form, endTime: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label>校区</label>
            <select className="form-select" value={form.campus} onChange={e => setForm({ ...form, campus: e.target.value })}>
              <option>A校区</option><option>B校区</option>
            </select>
          </div>
          <div className="form-group">
            <label>值班地点</label>
            <input className="form-input" placeholder="如：行政楼101" value={form.location}
              onChange={e => setForm({ ...form, location: e.target.value })} />
          </div>
          <div className="form-group">
            <label>值班住宿地址</label>
            <input className="form-input" placeholder="如：学生公寓1号楼值班室" value={form.dormitoryAddress}
              onChange={e => setForm({ ...form, dormitoryAddress: e.target.value })} />
          </div>
        </Modal>
      )}

      {deleteId && (
        <ConfirmModal title="确认删除" message="确定要删除该值班记录吗？删除后无法恢复。"
          onConfirm={handleDelete} onCancel={() => setDeleteId(null)} confirmText="删除" danger />
      )}
    </div>
  );
}
