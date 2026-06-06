import { useEffect, useState } from 'react';
import api from '../api';
import { ChevronLeft, ChevronRight, Dumbbell, UtensilsCrossed } from 'lucide-react';
import { fmtDate } from '../utils';

const WEEKDAYS = ['一','二','三','四','五','六','日'];

export default function Calendar() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [data, setData] = useState({ workouts: [], meals: [] });
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    api.get('/stats/calendar', { params: { year, month } }).then(r => setData(r.data));
  }, [year, month]);

  useEffect(() => {
    if (!selected) { setDetail(null); return; }
    Promise.all([
      api.get(`/workouts/${selected}`).then(r => r.data),
      api.get('/meals', { params: { date: selected } }).then(r => r.data)
    ]).then(([w, m]) => setDetail({ workout: w, meals: m }));
  }, [selected]);

  const firstDay = new Date(year, month - 1, 1);
  const offset = (firstDay.getDay() + 6) % 7;
  const lastDate = new Date(year, month, 0).getDate();
  const cells = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= lastDate; d++) cells.push(d);

  const workoutMap = Object.fromEntries(data.workouts.map(w => [w.log_date, w]));
  const mealMap = Object.fromEntries(data.meals.map(m => [m.log_date, m]));
  const todayStr = new Date().toISOString().slice(0,10);
  const fmt = d => `${year}-${String(month).padStart(2,'0')}-${String(d).padStart(2,'0')}`;

  const prev = () => { if (month === 1) { setYear(year - 1); setMonth(12); } else setMonth(month - 1); };
  const next = () => { if (month === 12) { setYear(year + 1); setMonth(1); } else setMonth(month + 1); };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">训练日历</h1>
        <div className="text-sm text-gray-500">本月已训练 <b className="text-brand-600">{data.workouts.length}</b> 天</div>
      </div>

      <div className="card p-4">
        <div className="flex items-center justify-between mb-4">
          <button className="btn-ghost" onClick={prev}><ChevronLeft className="w-5 h-5" /></button>
          <div className="font-semibold text-lg">{year} 年 {month} 月</div>
          <button className="btn-ghost" onClick={next}><ChevronRight className="w-5 h-5" /></button>
        </div>
        <div className="grid grid-cols-7 gap-1 mb-2">
          {WEEKDAYS.map(w => <div key={w} className="text-center text-xs text-gray-500 font-medium py-1">{w}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {cells.map((d, i) => {
            if (!d) return <div key={i} />;
            const dateStr = fmt(d);
            const w = workoutMap[dateStr];
            const m = mealMap[dateStr];
            const isToday = dateStr === todayStr;
            const isSelected = selected === dateStr;
            return (
              <button key={i} onClick={() => setSelected(dateStr)}
                className={`aspect-square rounded-lg flex flex-col items-center justify-center transition ${
                  isSelected ? 'bg-brand-500 text-white' :
                  w ? 'bg-orange-100 hover:bg-orange-200 text-gray-800' :
                  'hover:bg-gray-100 text-gray-700'
                } ${isToday && !isSelected ? 'ring-2 ring-brand-500' : ''}`}>
                <div className="text-sm font-medium">{d}</div>
                <div className="flex gap-0.5 mt-0.5">
                  {w && <div className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-orange-500'}`} />}
                  {m && <div className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-green-500'}`} />}
                </div>
              </button>
            );
          })}
        </div>
        <div className="flex gap-4 mt-3 text-xs text-gray-500">
          <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-orange-500" />训练</span>
          <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-green-500" />饮食</span>
        </div>
      </div>

      {selected && (
        <div className="card p-5">
          <div className="font-semibold mb-3">{fmtDate(selected)}</div>
          {detail ? (
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <Dumbbell className="w-4 h-4 text-brand-500" />训练记录
                </div>
                {detail.workout ? (
                  <div className="bg-orange-50 rounded-lg p-3 text-sm">
                    <div className="font-medium mb-1">{detail.workout.day_title || '自由训练'}</div>
                    <div className="text-gray-600 text-xs mb-2">完成 {detail.workout.sets?.length || 0} 组</div>
                    <div className="space-y-1">
                      {(detail.workout.sets || []).map((s, i) => (
                        <div key={i} className="text-xs text-gray-700">
                          {s.name} 第{s.set_number}组：{s.reps || '-'}次 {s.weight ? `× ${s.weight}kg` : ''}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : <div className="text-sm text-gray-400">这一天没有训练记录</div>}
              </div>

              <div>
                <div className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <UtensilsCrossed className="w-4 h-4 text-green-500" />饮食记录
                </div>
                {detail.meals.length > 0 ? (
                  <div className="space-y-2">
                    {detail.meals.map(m => (
                      <div key={m.id} className="bg-green-50 rounded-lg p-3 text-sm">
                        <div className="flex justify-between items-baseline">
                          <span className="font-medium">{m.meal_type}</span>
                          <span className="text-xs text-gray-500">{Math.round(m.calories)} kcal</span>
                        </div>
                        <div className="text-xs text-gray-600 mt-1">
                          蛋白 {Math.round(m.protein)}g · 碳水 {Math.round(m.carbs)}g · 脂肪 {Math.round(m.fat)}g
                        </div>
                      </div>
                    ))}
                  </div>
                ) : <div className="text-sm text-gray-400">这一天没有饮食记录</div>}
              </div>
            </div>
          ) : <div className="text-sm text-gray-400">加载中...</div>}
        </div>
      )}
    </div>
  );
}
