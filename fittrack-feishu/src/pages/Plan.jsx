import { useEffect, useState } from 'react';
import api from '../api';
import { partLabel, today } from '../utils';
import { CheckCircle2, RefreshCw, Save } from 'lucide-react';

export default function Plan() {
  const [plan, setPlan] = useState(null);
  const [activeDay, setActiveDay] = useState(0);
  const [logSets, setLogSets] = useState({});
  const [loading, setLoading] = useState(false);
  const [savedAt, setSavedAt] = useState(null);

  const load = () => api.get('/plans/active').then(r => setPlan(r.data));
  useEffect(() => { load(); }, []);

  const generate = async () => {
    setLoading(true);
    await api.post('/plans/generate');
    await load();
    setLoading(false);
  };

  const updateSet = (exId, idx, field, val) => {
    setLogSets(prev => {
      const sets = prev[exId] ? [...prev[exId]] : [];
      sets[idx] = { ...sets[idx], [field]: val };
      return { ...prev, [exId]: sets };
    });
  };

  const submitWorkout = async () => {
    const day = plan.data.days[activeDay];
    const sets = [];
    for (const ex of day.exercises) {
      const recs = logSets[ex.exercise_id] || [];
      recs.forEach((s, i) => {
        if (s && (s.reps || s.weight)) {
          sets.push({
            exercise_id: ex.exercise_id,
            name: ex.name,
            set_number: i + 1,
            reps: parseInt(s.reps) || null,
            weight: parseFloat(s.weight) || null
          });
        }
      });
    }
    if (sets.length === 0) {
      alert('请至少填写一组动作完成情况');
      return;
    }
    await api.post('/workouts', {
      log_date: today(),
      day_title: day.title,
      sets
    });
    setSavedAt(new Date().toLocaleTimeString());
    setLogSets({});
  };

  if (!plan) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">训练计划</h1>
        <div className="card p-8 text-center">
          <div className="text-gray-500 mb-4">还没有生成训练计划</div>
          <div className="text-xs text-gray-400 mb-6">先到「我的」设置目标体重和锻炼部位</div>
          <button className="btn-primary" disabled={loading} onClick={generate}>
            {loading ? '生成中...' : '🎯 一键生成专属计划'}
          </button>
        </div>
      </div>
    );
  }

  const planData = plan.data;
  const day = planData.days[activeDay];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{planData.name}</h1>
          <div className="text-sm text-gray-500 mt-0.5">每周 {planData.days_per_week} 次 · 共 {planData.days.length} 天</div>
        </div>
        <button className="btn-secondary text-sm flex items-center gap-2" onClick={generate} disabled={loading}>
          <RefreshCw className="w-4 h-4" /> 重新生成
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {planData.days.map((d, i) => (
          <button key={i} onClick={() => setActiveDay(i)}
            className={`chip whitespace-nowrap ${
              i === activeDay ? 'bg-brand-500 text-white' : 'bg-white border border-gray-200 text-gray-700'
            }`}>
            Day {i+1}：{d.title}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {day.exercises.map((ex, idx) => {
          const sets = logSets[ex.exercise_id] || [];
          return (
            <div key={idx} className="card p-4">
              <div className="mb-3">
                <div className="font-semibold text-gray-800">{idx+1}. {ex.name}</div>
                <div className="text-xs text-gray-500 mt-1 flex flex-wrap gap-2">
                  <span className="chip bg-gray-100 text-gray-700">{partLabel(ex.body_part)}</span>
                  <span className="text-gray-400">推荐 {ex.sets}组 × {ex.reps}次</span>
                </div>
              </div>
              <div className="space-y-2">
                {Array.from({ length: ex.sets }).map((_, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <div className="w-12 text-gray-500">第{i+1}组</div>
                    <input type="number" placeholder="次数" className="input flex-1 py-1.5"
                      value={sets[i]?.reps || ''}
                      onChange={e => updateSet(ex.exercise_id, i, 'reps', e.target.value)} />
                    <input type="number" placeholder="重量(kg)" className="input flex-1 py-1.5" step="0.5"
                      value={sets[i]?.weight || ''}
                      onChange={e => updateSet(ex.exercise_id, i, 'weight', e.target.value)} />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="sticky bottom-20 md:bottom-4 z-20">
        <button onClick={submitWorkout} className="btn-primary w-full flex items-center justify-center gap-2">
          <Save className="w-5 h-5" />
          完成今日训练（{today()}）
        </button>
        {savedAt && (
          <div className="text-center text-sm text-green-600 mt-2 flex items-center justify-center gap-1">
            <CheckCircle2 className="w-4 h-4" /> 已保存 · {savedAt}
          </div>
        )}
      </div>
    </div>
  );
}
