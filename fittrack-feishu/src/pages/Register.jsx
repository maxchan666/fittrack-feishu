import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { Dumbbell } from 'lucide-react';

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr(''); setLoading(true);
    try {
      await register(email, password, name);
      nav('/', { replace: true });
    } catch (e) {
      setErr(e.response?.data?.error || e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="card p-8 w-full max-w-md">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-500 to-orange-600 flex items-center justify-center" style={{ boxShadow:'0 6px 16px rgba(249,115,22,.35)' }}>
            <Dumbbell className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="font-bold text-xl">FitTrack</div>
            <div className="text-xs text-gray-500">健身计划与记录</div>
          </div>
        </div>
        <h2 className="text-lg font-semibold mb-1">注册账号</h2>
        <p className="text-sm text-gray-500 mb-5">免费创建账号，开启健身之旅</p>
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="label">昵称</label>
            <input className="input" value={name} onChange={e => setName(e.target.value)} placeholder="可选，默认「我」" />
          </div>
          <div>
            <label className="label">邮箱</label>
            <input className="input" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>
          <div>
            <label className="label">密码</label>
            <input className="input" type="password" required minLength={6} value={password} onChange={e => setPassword(e.target.value)} placeholder="至少 6 位" />
          </div>
          {err && <div className="text-sm text-red-500">{err}</div>}
          <button className="btn-primary w-full" disabled={loading}>{loading ? '注册中...' : '注册'}</button>
        </form>
        <div className="text-center text-sm text-gray-500 mt-5">
          已有账号？<Link to="/login" className="text-brand-600 hover:underline">去登录</Link>
        </div>
      </div>
    </div>
  );
}
