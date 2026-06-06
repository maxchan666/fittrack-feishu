import { useEffect, useState } from 'react';
import api from '../api';
import { BODY_PARTS, today } from '../utils';
import { Save, CheckCircle2, LogOut } from 'lucide-react';
import { useAuth } from '../AuthContext';

export default function Profile() {
  const { logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [weight, setWeight] = useState('');
  const [savedAt, setSavedAt] = useState(null);

  useEffect(() => { api.get('/profile').then(r => setProfile(r.data)); }, []);

  const update = (k, v) => setProfile(p => ({ ...p, [k]: v }));
  const togglePart = (key) => {
    const parts = profile.target_parts || [];
    const next = parts.includes(key) ? parts.filter(p => p !== key) : [...parts, key];
    update('target_parts', next);
  };
  const save = async () => {
    const r = await api.put('/profile', profile);
    setProfile(r.data);
    setSavedAt(new Date().toLocaleTimeString());
  };
  const recordWeight = async () => {
    if (!weight) return;
    await api.post('/weights', { log_date: today(), weight: parseFloat(weight) });
    setWeight('');
    const r = await api.get('/profile');
    setProfile(r.data);
    alert('体重已记录 ✅');
  };

  if (!profile) return <div className="p-6 text-gray-500">加载中...</div>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">我的档案</h1>

      <div className="card p-5 space-y-4">
        <h3 className="font-semibold">基础信息</h3>
        <div className="grid grid-cols-2 gap-3">
          <Field label="姓名"><input className="input" value={profile.name || ''} onChange={e => update('name', e.target.value)} /></Field>
          <Field label="性别">
            <select className="input" value={profile.gender} onChange={e => update('gender', e.target.value)}>
              <option value="male">男</option><option value="female">女</option>
            </select>
          </Field>
          <Field label="年龄"><input type="number" className="input" value={profile.age || ''} onChange={e => update('age', parseInt(e.target.value)||0)} /></Field>
          <Field label="身高 (cm)"><input type="number" className="input" value={profile.height || ''} onChange={e => update('height', parseFloat(e.target.value)||0)} /></Field>
        </div>
      </div>

      <div className="card p-5 space-y-4">
        <h3 className="font-semibold">🎯 目标设置</h3>
        <div className="grid grid-cols-2 gap-3">
          <Field label="当前体重 (kg)"><input type="number" step="0.1" className="input" value={profile.current_weight || ''} onChange={e => update('current_weight', parseFloat(e.target.value)||0)} /></Field>
          <Field label="目标体重 (kg)"><input type="number" step="0.1" className="input" value={profile.target_weight || ''} onChange={e => update('target_weight', parseFloat(e.target.value)||0)} /></Field>
          <Field label="目标类型">
            <select className="input" value={profile.goal_type} onChange={e => update('goal_type', e.target.value)}>
              <option value="lose">减脂</option><option value="gain">增肌</option><option value="maintain">维持</option>
            </select>
          </Field>
          <Field label="每周训练">
            <select className="input" value={profile.days_per_week} onChange={e => update('days_per_week', parseInt(e.target.value))}>
              {[3,4,5,6].map(n => <option key={n} value={n}>{n} 天</option>)}
            </select>
          </Field>
        </div>
        <div>
          <div className="label">想要锻炼的部位（可多选）</div>
          <div className="flex flex-wrap gap-2">
            {BODY_PARTS.map(p => {
              const sel = (profile.target_parts || []).includes(p.key);
              return (
                <button key={p.key} onClick={() => togglePart(p.key)}
                  className={`chip ${sel ? 'bg-brand-500 text-white' : 'bg-gray-100 text-gray-700'}`}>
                  {p.emoji} {p.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="card p-5 space-y-4">
        <h3 className="font-semibold">📊 每日营养目标</h3>
        <div className="grid grid-cols-3 gap-3">
          <Field label="蛋白质 (g)"><input type="number" className="input" value={profile.daily_protein_target || ''} onChange={e => update('daily_protein_target', parseInt(e.target.value)||0)} /></Field>
          <Field label="碳水 (g)"><input type="number" className="input" value={profile.daily_carb_target || ''} onChange={e => update('daily_carb_target', parseInt(e.target.value)||0)} /></Field>
          <Field label="热量 (kcal)"><input type="number" className="input" value={profile.daily_calorie_target || ''} onChange={e => update('daily_calorie_target', parseInt(e.target.value)||0)} /></Field>
        </div>
      </div>

      <button onClick={save} className="btn-primary w-full flex items-center justify-center gap-2">
        <Save className="w-5 h-5" /> 保存档案
      </button>
      {savedAt && (
        <div className="text-center text-sm text-green-600 flex items-center justify-center gap-1">
          <CheckCircle2 className="w-4 h-4" /> 已保存 · {savedAt}
        </div>
      )}

      <div className="card p-5">
        <h3 className="font-semibold mb-3">📏 今日记录体重</h3>
        <div className="flex gap-2">
          <input type="number" step="0.1" placeholder={`输入今日体重(当前 ${profile.current_weight}kg)`}
            className="input flex-1" value={weight} onChange={e => setWeight(e.target.value)} />
          <button className="btn-primary" onClick={recordWeight}>记录</button>
        </div>
      </div>

      <button onClick={logout} className="btn-secondary w-full flex items-center justify-center gap-2 text-red-500">
        <LogOut className="w-4 h-4" /> 退出登录
      </button>
    </div>
  );
}

function Field({ label, children }) {
  return <div><div className="label">{label}</div>{children}</div>;
}
