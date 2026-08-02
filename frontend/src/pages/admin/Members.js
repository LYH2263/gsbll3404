import React, { useState, useEffect } from 'react';
import { Plus, Search, RotateCcw, Eye, MoreHorizontal, Edit2, Trash2 } from 'lucide-react';
import api from '../../utils/api';
import toast from '../../utils/toast';
import Modal from '../../components/Modal';
import { ConfirmModal } from '../../components/Modal';
import './Admin.css';

export default function AdminMembers() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [department, setDepartment] = useState('');
  const [counselorType, setCounselorType] = useState('');
  const [jobStatus, setJobStatus] = useState('');
  const [keyword, setKeyword] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [moreMenuId, setMoreMenuId] = useState(null);
  const [form, setForm] = useState({
    name: '', employeeId: '', department: '', phone: '', position: '',
    counselorType: '', jobStatus: '在岗', systemRole: 'COUNSELOR',
    jurisdiction: '', accountStatus: '启用', password: '',
  });

  useEffect(() => { loadMembers(); }, [department, counselorType, jobStatus, keyword]);

  const loadMembers = async () => {
    setLoading(true);
    try {
      const params = {};
      if (department) params.department = department;
      if (counselorType) params.counselorType = counselorType;
      if (jobStatus) params.jobStatus = jobStatus;
      if (keyword) params.keyword = keyword;
      const res = await api.get('/user/members', { params });
      setMembers(res.data || []);
    } catch {} finally { setLoading(false); }
  };

  const resetFilters = () => {
    setDepartment('');
    setCounselorType('');
    setJobStatus('');
    setKeyword('');
  };

  const openAddModal = () => {
    setForm({ name: '', employeeId: '', department: '', phone: '', position: '',
      counselorType: '专职辅导员', jobStatus: '在岗', systemRole: 'COUNSELOR',
      jurisdiction: '', accountStatus: '启用', password: 'Abc@1234' });
    setShowAddModal(true);
  };

  const openEditModal = (m) => {
    setForm({
      name: m.name || '', employeeId: m.employeeId || '', department: m.department || '',
      phone: m.phone || '', position: m.position || '', counselorType: m.counselorType || '',
      jobStatus: m.jobStatus || '', systemRole: m.systemRole || 'COUNSELOR',
      jurisdiction: m.jurisdiction || '', accountStatus: m.accountStatus || '启用', password: '',
    });
    setSelectedMember(m);
    setShowEditModal(true);
    setMoreMenuId(null);
  };

  const viewDetail = async (id) => {
    try {
      const res = await api.get(`/user/members/${id}`);
      setSelectedMember(res.data);
      setShowDetailModal(true);
    } catch {}
  };

  const handleAdd = async () => {
    if (!form.name.trim()) { toast.error('请输入姓名'); return; }
    if (!form.employeeId.trim()) { toast.error('请输入工号'); return; }
    try {
      await api.post('/user/members', form);
      toast.success('添加成功');
      setShowAddModal(false);
      loadMembers();
    } catch {}
  };

  const handleEdit = async () => {
    if (!selectedMember) return;
    try {
      const payload = { ...form };
      if (!payload.password) delete payload.password;
      await api.put(`/user/members/${selectedMember.id}`, payload);
      toast.success('更新成功');
      setShowEditModal(false);
      loadMembers();
    } catch {}
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/user/members/${deleteId}`);
      toast.success('删除成功');
      setDeleteId(null);
      loadMembers();
    } catch { setDeleteId(null); }
  };

  const roleLabels = { COUNSELOR: '辅导员', COLLEGE: '学院', ADMIN: '管理员' };

  const renderFormFields = () => (
    <>
      <div style={{ display: 'flex', gap: 12 }}>
        <div className="form-group" style={{ flex: 1 }}>
          <label>姓名 *</label>
          <input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
        </div>
        <div className="form-group" style={{ flex: 1 }}>
          <label>工号 *</label>
          <input className="form-input" value={form.employeeId} onChange={e => setForm({ ...form, employeeId: e.target.value })}
            disabled={!!selectedMember} />
        </div>
      </div>
      <div style={{ display: 'flex', gap: 12 }}>
        <div className="form-group" style={{ flex: 1 }}>
          <label>所在单位</label>
          <input className="form-input" value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} />
        </div>
        <div className="form-group" style={{ flex: 1 }}>
          <label>联系电话</label>
          <input className="form-input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
        </div>
      </div>
      <div style={{ display: 'flex', gap: 12 }}>
        <div className="form-group" style={{ flex: 1 }}>
          <label>职务</label>
          <input className="form-input" value={form.position} onChange={e => setForm({ ...form, position: e.target.value })} />
        </div>
        <div className="form-group" style={{ flex: 1 }}>
          <label>辅导员类型</label>
          <select className="form-select" value={form.counselorType} onChange={e => setForm({ ...form, counselorType: e.target.value })}>
            <option value="">请选择</option>
            <option>专职辅导员</option><option>兼职辅导员</option><option>学工部</option>
          </select>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 12 }}>
        <div className="form-group" style={{ flex: 1 }}>
          <label>岗位状态</label>
          <select className="form-select" value={form.jobStatus} onChange={e => setForm({ ...form, jobStatus: e.target.value })}>
            <option>在岗</option><option>离岗</option><option>休假</option>
          </select>
        </div>
        <div className="form-group" style={{ flex: 1 }}>
          <label>系统角色</label>
          <select className="form-select" value={form.systemRole} onChange={e => setForm({ ...form, systemRole: e.target.value })}>
            <option value="COUNSELOR">辅导员</option><option value="COLLEGE">学院</option><option value="ADMIN">管理员</option>
          </select>
        </div>
      </div>
      <div className="form-group">
        <label>管辖范围</label>
        <input className="form-input" value={form.jurisdiction} onChange={e => setForm({ ...form, jurisdiction: e.target.value })} />
      </div>
      <div style={{ display: 'flex', gap: 12 }}>
        <div className="form-group" style={{ flex: 1 }}>
          <label>账号状态</label>
          <select className="form-select" value={form.accountStatus} onChange={e => setForm({ ...form, accountStatus: e.target.value })}>
            <option>启用</option><option>禁用</option>
          </select>
        </div>
        <div className="form-group" style={{ flex: 1 }}>
          <label>{selectedMember ? '修改密码（留空不修改）' : '初始密码'}</label>
          <input className="form-input" type="password" placeholder={selectedMember ? '留空则不修改' : 'Abc@1234'}
            value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} autoComplete="new-password" />
        </div>
      </div>
    </>
  );

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>值班成员</h2>
        <button className="btn btn-primary" onClick={openAddModal}><Plus size={16} /> 添加辅导员</button>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-body">
          <div className="search-bar">
            <select className="form-select" value={department} onChange={e => setDepartment(e.target.value)}>
              <option value="">所在单位</option>
              <option>计算机学院</option><option>数学学院</option><option>外国语学院</option>
              <option>物理学院</option><option>化学学院</option><option>经济学院</option><option>法学院</option>
            </select>
            <select className="form-select" value={counselorType} onChange={e => setCounselorType(e.target.value)}>
              <option value="">辅导员类型</option>
              <option>专职辅导员</option><option>兼职辅导员</option><option>学工部</option>
            </select>
            <select className="form-select" value={jobStatus} onChange={e => setJobStatus(e.target.value)}>
              <option value="">岗位状态</option>
              <option>在岗</option><option>离岗</option><option>休假</option>
            </select>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#999' }} />
              <input className="form-input" style={{ paddingLeft: 36 }} placeholder="姓名/工号"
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
                <th>序号</th><th>姓名</th><th>工号</th><th>所在单位</th><th>职务</th>
                <th>辅导员类型</th><th>岗位状态</th><th>系统角色</th><th>管辖范围</th><th>账号状态</th><th>操作</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={11} style={{ textAlign: 'center', padding: 40, color: '#999' }}>加载中...</td></tr>
              ) : members.length === 0 ? (
                <tr><td colSpan={11} style={{ textAlign: 'center', padding: 40, color: '#999' }}>暂无成员数据</td></tr>
              ) : members.map((m, i) => (
                <tr key={m.id}>
                  <td>{i + 1}</td>
                  <td>{m.name}</td>
                  <td>{m.employeeId}</td>
                  <td>{m.department || '-'}</td>
                  <td>{m.position || '-'}</td>
                  <td>{m.counselorType || '-'}</td>
                  <td><span className={`badge ${m.jobStatus === '在岗' ? 'badge-success' : 'badge-default'}`}>{m.jobStatus}</span></td>
                  <td>{roleLabels[m.systemRole] || m.systemRole}</td>
                  <td>{m.jurisdiction || '-'}</td>
                  <td><span className={`badge ${m.accountStatus === '启用' ? 'badge-success' : 'badge-error'}`}>{m.accountStatus}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, position: 'relative' }}>
                      <button className="btn btn-sm btn-secondary" onClick={() => viewDetail(m.id)}><Eye size={13} /> 查看</button>
                      <div style={{ position: 'relative' }}>
                        <button className="btn btn-sm btn-secondary" onClick={() => setMoreMenuId(moreMenuId === m.id ? null : m.id)}>
                          <MoreHorizontal size={13} /> 更多
                        </button>
                        {moreMenuId === m.id && (
                          <div className="action-dropdown">
                            <button onClick={() => openEditModal(m)}><Edit2 size={13} /> 编辑</button>
                            <button onClick={() => { setDeleteId(m.id); setMoreMenuId(null); }} className="danger-action"><Trash2 size={13} /> 删除</button>
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showAddModal && (
        <Modal title="添加辅导员" onClose={() => setShowAddModal(false)}
          footer={<>
            <button className="btn btn-secondary" onClick={() => setShowAddModal(false)}>取消</button>
            <button className="btn btn-primary" onClick={handleAdd}>添加</button>
          </>}>
          {renderFormFields()}
        </Modal>
      )}

      {showEditModal && (
        <Modal title="编辑成员信息" onClose={() => setShowEditModal(false)}
          footer={<>
            <button className="btn btn-secondary" onClick={() => setShowEditModal(false)}>取消</button>
            <button className="btn btn-primary" onClick={handleEdit}>保存</button>
          </>}>
          {renderFormFields()}
        </Modal>
      )}

      {showDetailModal && selectedMember && (
        <Modal title="成员详情" onClose={() => setShowDetailModal(false)}>
          <div className="detail-grid">
            <div className="detail-field"><span className="detail-label">姓名</span><span>{selectedMember.name}</span></div>
            <div className="detail-field"><span className="detail-label">工号</span><span>{selectedMember.employeeId}</span></div>
            <div className="detail-field"><span className="detail-label">所在单位</span><span>{selectedMember.department || '-'}</span></div>
            <div className="detail-field"><span className="detail-label">联系电话</span><span>{selectedMember.phone || '-'}</span></div>
            <div className="detail-field"><span className="detail-label">职务</span><span>{selectedMember.position || '-'}</span></div>
            <div className="detail-field"><span className="detail-label">辅导员类型</span><span>{selectedMember.counselorType || '-'}</span></div>
            <div className="detail-field"><span className="detail-label">岗位状态</span><span>{selectedMember.jobStatus || '-'}</span></div>
            <div className="detail-field"><span className="detail-label">系统角色</span><span>{roleLabels[selectedMember.systemRole] || '-'}</span></div>
            <div className="detail-field"><span className="detail-label">管辖范围</span><span>{selectedMember.jurisdiction || '-'}</span></div>
            <div className="detail-field"><span className="detail-label">账号状态</span><span>{selectedMember.accountStatus || '-'}</span></div>
          </div>
        </Modal>
      )}

      {deleteId && (
        <ConfirmModal title="确认删除" message="确定要删除该成员吗？删除后无法恢复。"
          onConfirm={handleDelete} onCancel={() => setDeleteId(null)} confirmText="删除" danger />
      )}
    </div>
  );
}
