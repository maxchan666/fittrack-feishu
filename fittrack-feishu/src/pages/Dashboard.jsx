import { useEffect, useState } from 'react';
import api from '../api';
import { Flame, Trophy, Dumbbell, TrendingDown, TrendingUp } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, CartesianGrid } from 'recharts';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/stats/overview').then(r => setData(r.data));
  }, []);

  if (!data) return <div className="text-gray-500 p-8">加载中...</div>;
  const { profile, streak, totalWorkoutDays, thisMonth, meals, weights } = data;

  const todayMeal = meals[meals.length - 1] || { protein: 0, carbs: 0, calories: 0 };
  const proteinPct = Math.min(100, (todayMeal.protein / (profile.daily_protein_target || 1)) * 100);
  const carbsPct   = Math.min(100, (todayMeal.carbs   / (profile.daily_carb_target    || 1)) * 100);
  const calPct     = Math.min(100, (todayMeal.calories/ (profile.daily_calorie_target || 1)) * 100);

  const weightDelta = weights.length > 1 ? (weights[weights.length-1].weight - weights[0].weight).toFixed(1) : 0;

  return (
    <div className="space-y-5">
      <div>
        <div className="text-sm text-gray-500">你好，{profile.name} 👋</div>
        <h1 className="text-2xl font-bold mt-1">今天来训练吗？</h1>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="card p-4 text-center">
          <Flame className="w-6 h-6 text-orange-500 mx-auto mb-1" />
          <div className="text-2xl font-bold">{streak}</div>
          <div className="text-xs text-gray-500 mt-1">连续天数</div>
        </div>
        <div className="card p-4 text-center">
          <Trophy className="w-6 h-6 text-yellow-500 mx-auto mb-1" />
          <div className="text-2xl font-bold">{totalWorkoutDays}</div>
          <div className="text-xs text-gray-500 mt-1">累计训练</div>
        </div>
        <div className="card p-4 text-center">
          <Dumbbell className="w-6 h-6 text-brand-500 mx-auto mb-1" />
          <div className="text-2xl font-bold">{thisMonth}</div>
          <div className="text-xs text-gray-500 mt-1">本月训练</div>
        </div>
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <div className="text-sm text-gray-500">当前体重 → 目标</div>
            <div className="text-xl font-bold mt-0.5">
              {profile.current_weight}kg <span className="text-gray-300 mx-1">→</span> {profile.target_weight}kg
            </div>
          </div>
          <div className={`flex items-center gap-1 text-sm font-medium ${weightDelta < 0 ? 'text-green-600' : weightDelta > 0 ? 'text-red-500' : 'text-gray-500'}`}>
            {weightDelta < 0 ? <TrendingDown className="w-4 h-4" /> : weightDelta > 0 ? <TrendingUp className="w-4 h-4" /> : null}
            {weightDelta} kg
          </div>
        </div>
        {weights.length > 1 ? (
          <ResponsiveContainer width="100%" height={120}>
            <LineChart data={weights}>
              <Line type="monotone" dataKey="weight" stroke="#f97316" strokeWidth={2} dot={{ r: 3 }} />
              <XAxis dataKey="log_date" hide />
              <YAxis hide domain={['dataMin - 1', 'dataMax + 1']} />
              <Tooltip />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="text-sm text-gray-400 text-center py-4">在「我的」中记录体重以查看曲线</div>
        )}
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold">今日营养摄入</h3>
          <Link to="/meals" className="text-sm text-brand-600 hover:underline">记录 →</Link>
        </div>
        <Macro name="蛋白质" cur={todayMeal.protein||0} target={profile.daily_protein_target} unit="g" pct={proteinPct} color="bg-blue-500" />
        <Macro name="碳水"   cur={todayMeal.carbs||0}   target={profile.daily_carb_target}    unit="g" pct={carbsPct}   color="bg-green-500" />
        <Macro name="热量"   cur={todayMeal.calories||0}target={profile.daily_calorie_target} unit="kcal" pct={calPct}   color="bg-orange-500" />
      </div>

      {meals.length > 0 && (
        <div className="card p-5">
          <h3 className="font-semibold mb-3">最近 7 天蛋白质 / 碳水</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={meals}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="log_date" tick={{ fontSize: 11 }} tickFormatter={(v) => v.slice(5)} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="protein" fill="#3b82f6" name="蛋白(g)" radius={[4,4,0,0]} />
              <Bar dataKey="carbs"   fill="#10b981" name="碳水(g)" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

function Macro({ name, cur, target, unit, pct, color }) {
  return (
    <div className="mb-3 last:mb-0">
      <div className="flex items-baseline justify-between mb-1.5">
        <span className="text-sm text-gray-700">{name}</span>
        <span className="text-sm">
          <span className="font-semibold">{Math.round(cur)}</span>
          <span className="text-gray-400"> / {target} {unit}</span>
        </span>
      </div>
      <div className="progress-bar">
        <div className={color} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
