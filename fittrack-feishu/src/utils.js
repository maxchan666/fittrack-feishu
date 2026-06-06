export const BODY_PARTS = [
  { key:'chest',     label:'胸',   emoji:'💪' },
  { key:'back',      label:'背',   emoji:'🔙' },
  { key:'legs',      label:'腿',   emoji:'🦵' },
  { key:'shoulders', label:'肩',   emoji:'🤾' },
  { key:'arms',      label:'手臂', emoji:'💪' },
  { key:'core',      label:'核心', emoji:'🧘' },
  { key:'cardio',    label:'有氧', emoji:'🏃' }
];
export const partLabel = (k) => BODY_PARTS.find(p => p.key === k)?.label || k;
export const today = () => new Date().toISOString().slice(0,10);
export const fmtDate = (d) => { if (!d) return ''; const [y,m,da] = d.split('-'); return `${y}年${parseInt(m)}月${parseInt(da)}日`; };
