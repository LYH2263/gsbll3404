import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, RefreshCw } from 'lucide-react';
import api from '../utils/api';
import toast from '../utils/toast';
import './Auth.css';

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ employeeId: '', password: '' });
  const [captcha, setCaptcha] = useState({ captchaId: '', image: '', code: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) navigate('/', { replace: true });
    loadCaptcha();
  }, []);

  const loadCaptcha = async () => {
    try {
      const res = await api.get('/captcha/generate');
      setCaptcha(prev => ({ ...prev, captchaId: res.data.captchaId, image: res.data.image, code: '' }));
    } catch {}
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.employeeId.trim()) { toast.error('请输入工号'); return; }
    if (!form.password) { toast.error('请输入密码'); return; }
    if (!captcha.code.trim()) { toast.error('请输入验证码'); return; }

    setLoading(true);
    try {
      const verifyRes = await api.post('/captcha/verify', { captchaId: captcha.captchaId, code: captcha.code });
      if (!verifyRes.data) { loadCaptcha(); return; }
    } catch { setLoading(false); loadCaptcha(); return; }

    try {
      const res = await api.post('/auth/login', { employeeId: form.employeeId, password: form.password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      toast.success('登录成功');
      const role = res.data.user.currentRole || 'COUNSELOR';
      if (role === 'ADMIN') navigate('/admin/duty-status', { replace: true });
      else if (role === 'COLLEGE') navigate('/college/duty-status', { replace: true });
      else navigate('/counselor/schedule', { replace: true });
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
            <h2>欢迎登录</h2>
            <p className="auth-subtitle">请使用工号和密码登录系统</p>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>工号</label>
                <input
                  className="form-input"
                  type="text"
                  placeholder="请输入工号"
                  value={form.employeeId}
                  onChange={e => setForm({ ...form, employeeId: e.target.value })}
                  autoComplete="username"
                />
              </div>
              <div className="form-group">
                <label>密码</label>
                <div className="password-wrapper">
                  <input
                    className="form-input"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="请输入密码"
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    autoComplete="current-password"
                  />
                  <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <div className="form-group">
                <label>验证码</label>
                <div className="captcha-row">
                  <input
                    className="form-input captcha-input"
                    type="text"
                    placeholder="请输入验证码"
                    value={captcha.code}
                    onChange={e => setCaptcha({ ...captcha, code: e.target.value })}
                    autoComplete="off"
                  />
                  <div className="captcha-image" onClick={loadCaptcha} title="点击刷新验证码">
                    {captcha.image ? <img src={captcha.image} alt="验证码" /> : <span>加载中</span>}
                    <RefreshCw size={14} className="captcha-refresh" />
                  </div>
                </div>
              </div>
              <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
                {loading ? '登录中...' : '登 录'}
              </button>
            </form>
            <div className="auth-footer">
              <span>还没有账号？</span>
              <Link to="/register">立即注册</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
