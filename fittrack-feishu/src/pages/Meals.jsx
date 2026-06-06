import { useEffect, useState, useRef } from 'react';
import api from '../api';
import { Camera, Loader2, Trash2, Sparkles } from 'lucide-react';
import { today } from '../utils';

const MEAL_TYPES = [
  { key:'breakfast', label:'早餐' },
  { key:'lunch',     label:'午餐' },
  { key:'dinner',    label:'晚餐' },
  { key:'snack',     label:'加餐' }
];

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(new Error('图片读取失败'));
    r.readAsDataURL(file);
  });
}
// 把图片缩到最长边 768，避免数据库塞太大
function resizeImage(dataUrl, maxSize = 768) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      const scale = Math.min(1, maxSize / Math.max(width, height));
      width = Math.round(width * scale);
      height = Math.round(height * scale);
      const canvas = document.createElement('canvas');
      canvas.width = width; canvas.height = height;
      canvas.getContext('2d').drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.src = dataUrl;
  });
}

export default function Meals() {
  const [meals, setMeals] = useState([]);
  const [profile, setProfile] = useState(null);
  const [date, setDate] = useState(today());
  const [mealType, setMealType] = useState('lunch');
  const [uploading, setUploading] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const fileRef = useRef();

  const load = () => api.get('/meals', { params: { date } }).then(r => setMeals(r.data));
  useEffect(() => { load(); }, [date]);
  useEffect(() => { api.get('/profile').then(r => setProfile(r.data)); }, []);

  const onUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true); setLastResult(null);
    try {
      let dataUrl = await fileToDataUrl(file);
      dataUrl = await resizeImage(dataUrl);
      const ana = await api.post('/meals/analyze', { image_data: dataUrl }).then(r => r.data);
      const total = ana.total || {};
      // 注意：飞书表格不存图片本体，只存识别结果
      await api.post('/meals', {
        log_date: date,
        meal_type: mealType,
        calories: total.calories || 0,
        protein: total.protein || 0,
        carbs: total.carbs || 0,
        fat: total.fat || 0,
        items: ana.items || [],
        summary: ana.summary || ''
      });
      setLastResult(ana);
      await load();
    } catch (err) {
      alert('识别失败: ' + (err.response?.data?.error || err.message));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const del = async (id) => {
    if (!confirm('删除该饮食记录？')) return;
    await api.delete(`/meals/${id}`);
    await load();
  };

  const totals = meals.reduce((acc, m) => ({
    calories: acc.calories + (m.calories || 0),
    protein:  acc.protein  + (m.protein  || 0),
    carbs:    acc.carbs    + (m.carbs    || 0),
    fat:      acc.fat      + (m.fat      || 0)
  }), { calories:0, protein:0, carbs:0, fat:0 });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">饮食记录</h1>

      <div className="flex gap-2">
        <input type="date" className="input flex-1" value={date} onChange={e => setDate(e.target.value)} />
      </div>

      <div className="card p-5">
        <h3 className="font-semibold mb-3 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-brand-500" />
          AI 分析餐食照片
        </h3>
        <div className="flex gap-2 mb-3 flex-wrap">
          {MEAL_TYPES.map(t => (
            <button key={t.key} onClick={() => setMealType(t.key)}
              className={`chip ${mealType === t.key ? 'bg-brand-500 text-white' : 'bg-gray-100 text-gray-700'}`}>
              {t.label}
            </button>
          ))}
        </div>
        <input ref={fileRef} type="file" accept="image/*" onChange={onUpload} className="hidden" />
        <button onClick={() => fileRef.current?.click()} disabled={uploading}
          className="w-full py-8 border-2 border-dashed border-gray-200 hover:border-brand-500 rounded-xl flex flex-col items-center gap-2 text-gray-500 hover:text-brand-600 transition">
          {uploading ? (
            <>
              <Loader2 className="w-8 h-8 animate-spin" />
              <div className="text-sm">AI 识别中...</div>
            </>
          ) : (
            <>
              <Camera className="w-8 h-8" />
              <div className="text-sm font-medium">点击上传餐食照片</div>
              <div className="text-xs">由 Claude 自动识别食物并估算营养</div>
            </>
          )}
        </button>

        {lastResult && (
          <div className="mt-4 p-4 bg-orange-50 rounded-xl border border-orange-100">
            <div className="text-sm font-semibold mb-2">📋 AI 识别结果</div>
            <div className="space-y-1 text-sm">
              {(lastResult.items || []).map((it, i) => (
                <div key={i} className="flex justify-between">
                  <span>• {it.name} <span className="text-gray-400">({it.quantity})</span></span>
                  <span className="text-gray-500">{Math.round(it.calories || 0)}kcal</span>
                </div>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-orange-200 text-xs text-gray-700">
              {lastResult.summary}
            </div>
          </div>
        )}
      </div>

      {profile && (
        <div className="card p-5">
          <h3 className="font-semibold mb-3">当日合计</h3>
          <Macro label="蛋白质" cur={totals.protein}  target={profile.daily_protein_target}  unit="g"    color="bg-blue-500" />
          <Macro label="碳水"   cur={totals.carbs}    target={profile.daily_carb_target}     unit="g"    color="bg-green-500" />
          <Macro label="热量"   cur={totals.calories} target={profile.daily_calorie_target}  unit="kcal" color="bg-orange-500" />
        </div>
      )}

      <div className="space-y-2">
        {meals.length === 0 && (
          <div className="card p-8 text-center text-gray-400 text-sm">这一天还没有饮食记录</div>
        )}
        {meals.map(m => (
          <div key={m.id} className="card p-4 flex gap-3">
            {m.image_data && (
              <img src={m.image_data} alt="" className="w-20 h-20 rounded-lg object-cover flex-shrink-0" />
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline justify-between">
                <span className="font-medium">{MEAL_TYPES.find(x => x.key === m.meal_type)?.label || m.meal_type}</span>
                <span className="text-xs text-gray-400">{Math.round(m.calories)} kcal</span>
              </div>
              <div className="text-xs text-gray-600 mt-1">
                蛋白 {Math.round(m.protein)}g · 碳水 {Math.round(m.carbs)}g · 脂肪 {Math.round(m.fat)}g
              </div>
              {m.items && m.items.length > 0 && (
                <div className="text-xs text-gray-500 mt-1 truncate">
                  {m.items.map(it => it.name).join(' / ')}
                </div>
              )}
              {m.summary && <div className="text-xs text-orange-600 mt-1">{m.summary}</div>}
            </div>
            <button onClick={() => del(m.id)} className="text-gray-400 hover:text-red-500 self-start">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function Macro({ label, cur, target, unit, color }) {
  const pct = Math.min(100, (cur / (target || 1)) * 100);
  const enough = cur >= target * 0.9;
  return (
    <div className="mb-3 last:mb-0">
      <div className="flex items-baseline justify-between mb-1.5">
        <span className="text-sm">{label} {enough ? '✅' : ''}</span>
        <span className="text-sm">
          <span className="font-semibold">{Math.round(cur)}</span>
          <span className="text-gray-400"> / {target} {unit}</span>
        </span>
      </div>
      <div className="progress-bar"><div className={color} style={{ width: `${pct}%` }} /></div>
    </div>
  );
}
