import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, RefreshCw, Check, X } from 'lucide-react';
import api from '../utils/api';
import toast from '../utils/toast';
import './Auth.css';

const passwordRules = [
  { label: '长度8~16位', test: (p) => p.length >= 8 && p.length <= 16 },
  { label: '包含数字', test: (p) => /\d/.test(p) },
  { label: '包含大写字母', test: (p) => /[A-Z]/.test(p) },
  { label: '包含小写字母', test: (p) => /[a-z]/.test(p) },
  { label: '包含符号(?!@;)', test: (p) => /[?!@;]/.test(p) },
];

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', employeeId: '', department: '', password: '', confirmPassword: '' });
  const [captcha, setCaptcha] = useState({ captchaId: '', image: '', code: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadCaptcha(); }, []);

  const loadCaptcha = async () => {
    try {
      const res = await api.get('/captcha/generate');
      setCaptcha(prev => ({ ...prev, captchaId: res.data.captchaId, image: res.data.image, code: '' }));
    } catch {}
  };

  const getPassedCount = () => {
    const categories = passwordRules.slice(1);
    return categories.filter(r => r.test(form.password)).length;
  };

  const isPasswordValid = () => {
    return passwordRules[0].test(form.password) && getPassedCount() >= 2;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('请输入姓名'); return; }
    if (!form.employeeId.trim()) { toast.error('请输入工号'); return; }
    if (!form.department.trim()) { toast.error('请输入所在单位'); return; }
    if (!isPasswordValid()) { toast.error('密码不满足规则要求'); return; }
    if (form.password !== form.confirmPassword) { toast.error('两次输入的密码不一致'); return; }
    if (!captcha.code.trim()) { toast.error('请输入验证码'); return; }

    setLoading(true);
    try {
      const verifyRes = await api.post('/captcha/verify', { captchaId: captcha.captchaId, code: captcha.code });
      if (!verifyRes.data) { loadCaptcha(); return; }
    } catch { setLoading(false); loadCaptcha(); return; }

    try {
      await api.post('/auth/register', form);
      toast.success('注册成功，请登录');
      navigate('/login');
    } catch { loadCaptcha(); } finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-left">
          <div className="auth-brand">
            <h1>辅导员值班系统</h1>
            <p>高效管理值班安排，保障校园安全稳定</p>
          </div>
        </div>
        <div className="auth-right">
          <div className="auth-form-wrapper">
            <h2>用户注册</h2>
            <p className="auth-subtitle">请填写以下信息完成注册</p>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>姓名</label>
                  <input className="form-input" type="text" placeholder="请输入姓名" value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>工号</label>
                  <input className="form-input" type="text" placeholder="请输入工号" value={form.employeeId}
                    onChange={e => setForm({ ...form, employeeId: e.target.value })} autoComplete="username" />
                </div>
              </div>
              <div className="form-group">
                <label>所在单位</label>
                <input className="form-input" type="text" placeholder="请输入所在单位" value={form.department}
                  onChange={e => setForm({ ...form, department: e.target.value })} />
              </div>
              <div className="form-group">
                <label>密码</label>
                <div className="password-wrapper">
                  <input className="form-input" type={showPassword ? 'text' : 'password'} placeholder="请输入密码"
                    value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} autoComplete="new-password" />
                  <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {form.password && (
                  <div className="password-rules">
                    {passwordRules.map((rule, i) => {
                      const passed = i === 0 ? rule.test(form.password) : rule.test(form.password);
                      return (
                        <div key={i} className={`rule-item ${passed ? 'passed' : 'failed'}`}>
                          {passed ? <Check size={14} /> : <X size={14} />}
                          <span>{rule.label}</span>
                        </div>
                      );
                    })}
                    <div className={`rule-summary ${isPasswordValid() ? 'valid' : 'invalid'}`}>
                      {isPasswordValid() ? '✓ 密码符合要求（至少满足2种字符类型）' : `需至少满足2种字符类型（当前${getPassedCount()}种）`}
                    </div>
                  </div>
                )}
              </div>
              <div className="form-group">
                <label>确认密码</label>
                <div className="password-wrapper">
                  <input className="form-input" type={showConfirm ? 'text' : 'password'} placeholder="请再次输入密码"
                    value={form.confirmPassword} onChange={e => setForm({ ...form, confirmPassword: e.target.value })} autoComplete="new-password" />
                  <button type="button" className="password-toggle" onClick={() => setShowConfirm(!showConfirm)}>
                    {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {form.confirmPassword && form.password !== form.confirmPassword && (
                  <div className="field-error">两次输入的密码不一致</div>
                )}
              </div>
              <div className="form-group">
                <label>验证码</label>
                <div className="captcha-row">
                  <input className="form-input captcha-input" type="text" placeholder="请输入验证码"
                    value={captcha.code} onChange={e => setCaptcha({ ...captcha, code: e.target.value })} autoComplete="off" />
                  <div className="captcha-image" onClick={loadCaptcha} title="点击刷新验证码">
                    {captcha.image ? <img src={captcha.image} alt="验证码" /> : <span>加载中</span>}
                    <RefreshCw size={14} className="captcha-refresh" />
                  </div>
                </div>
              </div>
              <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
                {loading ? '注册中...' : '注 册'}
              </button>
            </form>
            <div className="auth-footer">
              <span>已有账号？</span>
              <Link to="/login">立即登录</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
