import { useEffect, useState } from 'react';
import api from '../api';
import { BODY_PARTS, partLabel } from '../utils';

export default function Library() {
  const [list, setList] = useState([]);
  const [filter, setFilter] = useState('');
  const [active, setActive] = useState(null);

  useEffect(() => {
    api.get('/exercises', { params: filter ? { body_part: filter } : {} }).then(r => setList(r.data));
  }, [filter]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">动作库</h1>
      <div className="text-sm text-gray-500">每个动作都有标准要点，点击查看详情</div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        <button onClick={() => setFilter('')} className={`chip whitespace-nowrap ${!filter ? 'bg-brand-500 text-white' : 'bg-white border border-gray-200'}`}>全部</button>
        {BODY_PARTS.map(p => (
          <button key={p.key} onClick={() => setFilter(p.key)}
            className={`chip whitespace-nowrap ${filter === p.key ? 'bg-brand-500 text-white' : 'bg-white border border-gray-200'}`}>
            {p.emoji} {p.label}
          </button>
        ))}
      </div>
      <div className="grid md:grid-cols-2 gap-3">
        {list.map(ex => (
          <button key={ex.id} onClick={() => setActive(ex)} className="card p-4 text-left hover:shadow-md transition">
            <div className="flex items-baseline justify-between mb-1">
              <div className="font-semibold">{ex.name}</div>
              <span className="text-xs text-gray-400">{ex.equipment}</span>
            </div>
            <div className="text-xs text-gray-500">{partLabel(ex.body_part)} · {ex.target_muscles}</div>
            <div className="text-xs text-gray-400 mt-2 line-clamp-2">{ex.description}</div>
          </button>
        ))}
      </div>
      {active && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-end md:items-center justify-center p-0 md:p-4" onClick={() => setActive(null)}>
          <div className="bg-white rounded-t-2xl md:rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-baseline justify-between mb-3">
              <h2 className="text-xl font-bold">{active.name}</h2>
              <button onClick={() => setActive(null)} className="text-gray-400 hover:text-gray-700 text-xl">×</button>
            </div>
            <div className="flex gap-2 mb-4 flex-wrap">
              <span className="chip bg-orange-100 text-orange-700">{partLabel(active.body_part)}</span>
              <span className="chip bg-gray-100 text-gray-700">{active.equipment}</span>
              <span className="chip bg-gray-100 text-gray-700">{active.difficulty}</span>
            </div>
            <Section title="🎯 目标肌群" content={active.target_muscles} />
            <Section title="📖 动作描述" content={active.description} />
            <Section title="✅ 标准要点" content={active.standard_form} pre />
            {active.common_mistakes && <Section title="⚠️ 常见错误" content={active.common_mistakes} />}
            <div className="text-sm text-gray-500 mt-4">
              推荐 {active.default_sets} 组 × {active.default_reps} 次
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Section({ title, content, pre }) {
  return (
    <div className="mb-3">
      <div className="font-semibold text-sm mb-1">{title}</div>
      {pre
        ? <pre className="whitespace-pre-wrap font-sans text-sm text-gray-700">{content}</pre>
        : <p className="text-sm text-gray-700">{content}</p>}
    </div>
  );
}
