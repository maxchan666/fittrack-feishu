import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import {
  listAll, listRecords, createRecord, updateRecord, deleteRecord,
  flat, eqFilter
} from './_feishu.mjs';
import { EXERCISES, PLAN_TEMPLATES, pickExercises } from './_exercises.mjs';

const TABLES = {
  users:    () => process.env.FEISHU_TABLE_USERS,
  plans:    () => process.env.FEISHU_TABLE_PLANS,
  workouts: () => process.env.FEISHU_TABLE_WORKOUTS,
  meals:    () => process.env.FEISHU_TABLE_MEALS,
  weights:  () => process.env.FEISHU_TABLE_WEIGHTS
};

const PROFILE_DEFAULTS = {
  name: '我',
  gender: 'male',
  age: 25,
  height: 170,
  current_weight: 70,
  target_weight: 65,
  target_parts: '[]',
  goal_type: 'lose',
  days_per_week: 4,
  daily_protein_target: 120,
  daily_carb_target: 200,
  daily_calorie_target: 1800
};

const json = (data, status = 200) => ({
  statusCode: status,
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(data)
});
const err = (msg, status = 400) => json({ error: msg }, status);

function signToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET || 'dev', { expiresIn: '30d' });
}
function verifyToken(authHeader) {
  if (!authHeader) return null;
  const token = authHeader.replace(/^Bearer\s+/i, '');
  try { return jwt.verify(token, process.env.JWT_SECRET || 'dev'); }
  catch { return null; }
}

function parseProfile(rec) {
  const f = flat(rec);
  let target_parts = [];
  try { target_parts = JSON.parse(f.target_parts || '[]'); } catch {}
  return {
    id: rec.record_id,
    email: f.email,
    name: f.name || '我',
    gender: f.gender || 'male',
    age: f.age || 0,
    height: f.height || 0,
    current_weight: f.current_weight || 0,
    target_weight: f.target_weight || 0,
    target_parts,
    goal_type: f.goal_type || 'lose',
    days_per_week: f.days_per_week || 4,
    daily_protein_target: f.daily_protein_target || 0,
    daily_carb_target: f.daily_carb_target || 0,
    daily_calorie_target: f.daily_calorie_target || 0
  };
}

async function findUserByEmail(email) {
  const data = await listRecords(TABLES.users(), { filter: eqFilter('email', email.toLowerCase()) });
  return data.items?.[0] || null;
}
async function findUserById(recordId) {
  // 飞书没有按 record_id 直接查的接口，列出来过滤；用户量不会很大
  const data = await listRecords(TABLES.users(), { filter: eqFilter('id', recordId) });
  return data.items?.[0] || null;
}

// 飞书没有内建主键字段；我们用 record_id 当 id，但写入时也存到 id 字段方便筛选
async function getUserOrThrow(req) {
  const decoded = verifyToken(req.headers.authorization || req.headers.Authorization);
  if (!decoded) throw new Error('UNAUTHORIZED');
  const rec = await findUserById(decoded.userId);
  if (!rec) throw new Error('UNAUTHORIZED');
  return rec;
}

const today = () => new Date().toISOString().slice(0,10);
const dateToTs = (d) => new Date(d + 'T00:00:00Z').getTime();
const tsToDate = (ts) => new Date(ts).toISOString().slice(0,10);

/* =====================================================
   Routes
   ===================================================== */

async function routeRegister(body) {
  const { email, password, name } = body;
  if (!email || !password) return err('邮箱和密码必填');
  if (password.length < 6) return err('密码至少 6 位');

  const exist = await findUserByEmail(email);
  if (exist) return err('该邮箱已注册');

  const hash = await bcrypt.hash(password, 10);
  // 先创建一条带 placeholder id 的记录，再回写 record_id 到 id 字段
  const created = await createRecord(TABLES.users(), {
    email: email.toLowerCase(),
    password_hash: hash,
    name: name || '我',
    ...PROFILE_DEFAULTS,
    name: name || '我'  // 覆盖默认
  });
  const recordId = created.record.record_id;
  await updateRecord(TABLES.users(), recordId, { id: recordId });

  return json({
    token: signToken(recordId),
    user: { id: recordId, email: email.toLowerCase(), name: name || '我' }
  });
}

async function routeLogin(body) {
  const { email, password } = body;
  if (!email || !password) return err('邮箱和密码必填');
  const rec = await findUserByEmail(email);
  if (!rec) return err('邮箱或密码错误', 401);
  const f = flat(rec);
  const ok = await bcrypt.compare(password, f.password_hash || '');
  if (!ok) return err('邮箱或密码错误', 401);
  return json({
    token: signToken(rec.record_id),
    user: { id: rec.record_id, email: f.email, name: f.name || '我' }
  });
}

async function routeMe(user) {
  const f = flat(user);
  return json({ id: user.record_id, email: f.email, name: f.name });
}

async function routeGetProfile(user) {
  return json(parseProfile(user));
}

async function routeUpdateProfile(user, body) {
  const fields = {};
  const keys = ['name','gender','age','height','current_weight','target_weight','goal_type','days_per_week','daily_protein_target','daily_carb_target','daily_calorie_target'];
  for (const k of keys) {
    if (body[k] !== undefined) fields[k] = body[k];
  }
  if (Array.isArray(body.target_parts)) {
    fields.target_parts = JSON.stringify(body.target_parts);
  }
  if (Object.keys(fields).length) {
    await updateRecord(TABLES.users(), user.record_id, fields);
  }
  const fresh = await findUserById(user.record_id);
  return json(parseProfile(fresh));
}

async function routePlansActive(user) {
  const data = await listRecords(TABLES.plans(), {
    filter: {
      conjunction: 'and',
      conditions: [
        { field_name: 'user_id', operator: 'is', value: [user.record_id] },
        { field_name: 'is_active', operator: 'is', value: ['true'] }
      ]
    },
    sort: [{ field_name: 'created_at', desc: true }],
    page_size: 1
  });
  const rec = data.items?.[0];
  if (!rec) return json(null);
  const f = flat(rec);
  let parsed = null;
  try { parsed = JSON.parse(f.data || 'null'); } catch {}
  return json({ id: rec.record_id, name: f.name, days_per_week: f.days_per_week, data: parsed });
}

async function routePlansGenerate(user) {
  const profile = parseProfile(user);
  const tmpl = PLAN_TEMPLATES[profile.days_per_week] || PLAN_TEMPLATES[4];
  const userParts = profile.target_parts || [];
  const days = tmpl.map((t, i) => {
    let parts = t.body_parts;
    if (userParts.length) {
      const preferred = parts.filter(p => userParts.includes(p));
      if (preferred.length) parts = preferred;
    }
    const exs = pickExercises(parts);
    return {
      day_index: i,
      title: t.title,
      body_parts: parts,
      exercises: exs.map(e => ({
        exercise_id: e.id, name: e.name, body_part: e.body_part,
        sets: e.default_sets, reps: e.default_reps, rest: 60
      }))
    };
  });
  const planData = {
    name: `${profile.goal_type==='lose'?'减脂':profile.goal_type==='gain'?'增肌':'维持'}计划 ${profile.days_per_week}天/周`,
    days_per_week: profile.days_per_week,
    goal_type: profile.goal_type,
    days
  };

  // 把同用户其它计划设为 inactive
  const old = await listAll(TABLES.plans(), {
    filter: {
      conjunction: 'and',
      conditions: [
        { field_name: 'user_id', operator: 'is', value: [user.record_id] },
        { field_name: 'is_active', operator: 'is', value: ['true'] }
      ]
    }
  });
  for (const o of old) {
    await updateRecord(TABLES.plans(), o.record_id, { is_active: 'false' });
  }

  const created = await createRecord(TABLES.plans(), {
    user_id: user.record_id,
    name: planData.name,
    days_per_week: planData.days_per_week,
    goal_type: planData.goal_type,
    is_active: 'true',
    data: JSON.stringify(planData),
    created_at: Date.now()
  });
  return json({ ok: true, id: created.record.record_id });
}

async function routeListWorkouts(user, params) {
  // 简单起见：拿全部，前端再筛（个人单用户量不会大）
  const all = await listAll(TABLES.workouts(), {
    filter: eqFilter('user_id', user.record_id)
  });
  return json(all.map(r => {
    const f = flat(r);
    let sets = [];
    try { sets = JSON.parse(f.sets || '[]'); } catch {}
    return { id: r.record_id, log_date: f.log_date, day_title: f.day_title, sets };
  }));
}

async function routeGetWorkout(user, date) {
  const data = await listRecords(TABLES.workouts(), {
    filter: {
      conjunction: 'and',
      conditions: [
        { field_name: 'user_id',  operator: 'is', value: [user.record_id] },
        { field_name: 'log_date', operator: 'is', value: [date] }
      ]
    }
  });
  const rec = data.items?.[0];
  if (!rec) return json(null);
  const f = flat(rec);
  let sets = []; try { sets = JSON.parse(f.sets || '[]'); } catch {}
  return json({ id: rec.record_id, log_date: f.log_date, day_title: f.day_title, sets });
}

async function routeUpsertWorkout(user, body) {
  const { log_date, day_title, sets } = body;
  if (!log_date) return err('log_date 必填');
  // 找已有
  const data = await listRecords(TABLES.workouts(), {
    filter: {
      conjunction: 'and',
      conditions: [
        { field_name: 'user_id',  operator: 'is', value: [user.record_id] },
        { field_name: 'log_date', operator: 'is', value: [log_date] }
      ]
    }
  });
  const fields = {
    user_id: user.record_id,
    log_date,
    day_title: day_title || '',
    sets: JSON.stringify(sets || []),
    set_count: (sets || []).length
  };
  if (data.items?.length) {
    await updateRecord(TABLES.workouts(), data.items[0].record_id, fields);
    return json({ ok: true, id: data.items[0].record_id });
  }
  const created = await createRecord(TABLES.workouts(), fields);
  return json({ ok: true, id: created.record.record_id });
}

async function routeDeleteWorkout(user, date) {
  const data = await listRecords(TABLES.workouts(), {
    filter: {
      conjunction: 'and',
      conditions: [
        { field_name: 'user_id',  operator: 'is', value: [user.record_id] },
        { field_name: 'log_date', operator: 'is', value: [date] }
      ]
    }
  });
  for (const r of (data.items || [])) {
    await deleteRecord(TABLES.workouts(), r.record_id);
  }
  return json({ ok: true });
}

async function routeListMeals(user, params) {
  const all = await listAll(TABLES.meals(), {
    filter: eqFilter('user_id', user.record_id)
  });
  let rows = all.map(r => {
    const f = flat(r);
    let items = []; try { items = JSON.parse(f.items || '[]'); } catch {}
    return {
      id: r.record_id, log_date: f.log_date, meal_type: f.meal_type,
      calories: +f.calories || 0, protein: +f.protein || 0, carbs: +f.carbs || 0, fat: +f.fat || 0,
      items, summary: f.summary || ''
    };
  });
  if (params.date) rows = rows.filter(r => r.log_date === params.date);
  rows.sort((a,b) => b.log_date.localeCompare(a.log_date));
  return json(rows);
}

async function routeCreateMeal(user, body) {
  const { log_date, meal_type, calories, protein, carbs, fat, items, summary } = body;
  if (!log_date || !meal_type) return err('log_date 和 meal_type 必填');
  const created = await createRecord(TABLES.meals(), {
    user_id: user.record_id,
    log_date, meal_type,
    calories: +calories || 0,
    protein: +protein || 0,
    carbs: +carbs || 0,
    fat: +fat || 0,
    items: JSON.stringify(items || []),
    summary: summary || ''
  });
  return json({ ok: true, id: created.record.record_id });
}

async function routeAnalyzeMeal(body) {
  const { image_data } = body;
  if (!image_data) return err('缺少 image_data');
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return json({
      items: [
        { name:'白米饭', quantity:'约150g', calories:195, protein:4,  carbs:43, fat:0.5 },
        { name:'鸡胸肉', quantity:'约120g', calories:198, protein:37, carbs:0,  fat:4 },
        { name:'西兰花', quantity:'约80g',  calories:27,  protein:2,  carbs:5,  fat:0.3 }
      ],
      total: { calories:420, protein:43, carbs:48, fat:4.8 },
      summary:'⚠️ 服务端未配置 ANTHROPIC_API_KEY，这是示例数据。'
    });
  }
  const m = image_data.match(/^data:(image\/[a-z]+);base64,(.+)$/);
  if (!m) return err('图片格式错误');
  const [, mime, base64] = m;

  const prompt = `你是一名专业营养师。请分析这张餐食照片，识别所有可见食物，估算各项营养。
请严格只返回 JSON（不要markdown不要解释），格式如下：
{
  "items": [
    {"name": "食物名称", "quantity": "估计份量(如100g)", "calories": 数字, "protein": 数字, "carbs": 数字, "fat": 数字}
  ],
  "total": {"calories": 总热量, "protein": 总蛋白质g, "carbs": 总碳水g, "fat": 总脂肪g},
  "summary": "一句中文点评"
}`;

  const resp = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-5',
      max_tokens: 1500,
      messages: [{
        role: 'user',
        content: [
          { type:'image', source:{ type:'base64', media_type: mime, data: base64 }},
          { type:'text', text: prompt }
        ]
      }]
    })
  });
  if (!resp.ok) {
    const t = await resp.text();
    return err(`Anthropic API 错误 ${resp.status}：${t.slice(0,200)}`, 500);
  }
  const r = await resp.json();
  const text = r.content?.find(c => c.type === 'text')?.text || '{}';
  const cleaned = text.replace(/```json|```/g, '').trim();
  const match = cleaned.match(/\{[\s\S]*\}/);
  return json(match ? JSON.parse(match[0]) : { items:[], total:{}, summary:'解析失败' });
}

async function routeDeleteMeal(user, id) {
  await deleteRecord(TABLES.meals(), id);
  return json({ ok: true });
}

async function routeListWeights(user) {
  const all = await listAll(TABLES.weights(), { filter: eqFilter('user_id', user.record_id) });
  const rows = all.map(r => {
    const f = flat(r);
    return { id: r.record_id, log_date: f.log_date, weight: +f.weight || 0 };
  });
  rows.sort((a,b) => b.log_date.localeCompare(a.log_date));
  return json(rows);
}

async function routeUpsertWeight(user, body) {
  const { log_date, weight } = body;
  if (!log_date || !weight) return err('log_date 和 weight 必填');
  // 同日覆盖
  const data = await listRecords(TABLES.weights(), {
    filter: {
      conjunction: 'and',
      conditions: [
        { field_name: 'user_id',  operator: 'is', value: [user.record_id] },
        { field_name: 'log_date', operator: 'is', value: [log_date] }
      ]
    }
  });
  if (data.items?.length) {
    await updateRecord(TABLES.weights(), data.items[0].record_id, { weight });
  } else {
    await createRecord(TABLES.weights(), { user_id: user.record_id, log_date, weight });
  }
  await updateRecord(TABLES.users(), user.record_id, { current_weight: weight });
  return json({ ok: true });
}

async function routeStatsOverview(user) {
  const profile = parseProfile(user);
  // 训练
  const ws = await listAll(TABLES.workouts(), { filter: eqFilter('user_id', user.record_id) });
  const dates = ws.map(r => flat(r).log_date).filter(Boolean).sort((a,b) => b.localeCompare(a));

  let streak = 0;
  if (dates.length) {
    const t = today();
    const y = new Date(Date.now() - 86400000).toISOString().slice(0,10);
    if (dates[0] === t || dates[0] === y) {
      streak = 1;
      for (let i = 1; i < dates.length; i++) {
        const diff = (new Date(dates[i-1]) - new Date(dates[i])) / 86400000;
        if (diff === 1) streak++; else break;
      }
    }
  }

  const monthPrefix = today().slice(0,7);
  const thisMonth = dates.filter(d => d.startsWith(monthPrefix)).length;

  // 饮食 - 近 7 天
  const sinceDate = new Date(Date.now() - 6*86400000).toISOString().slice(0,10);
  const meals = await listAll(TABLES.meals(), { filter: eqFilter('user_id', user.record_id) });
  const mealAgg = {};
  for (const m of meals) {
    const f = flat(m);
    if (!f.log_date || f.log_date < sinceDate) continue;
    const k = f.log_date;
    mealAgg[k] = mealAgg[k] || { log_date: k, calories:0, protein:0, carbs:0, fat:0 };
    mealAgg[k].calories += +f.calories || 0;
    mealAgg[k].protein  += +f.protein  || 0;
    mealAgg[k].carbs    += +f.carbs    || 0;
    mealAgg[k].fat      += +f.fat      || 0;
  }
  const dailyMeals = Object.values(mealAgg).sort((a,b) => a.log_date.localeCompare(b.log_date));

  // 体重
  const ws2 = await listAll(TABLES.weights(), { filter: eqFilter('user_id', user.record_id) });
  const weights = ws2.map(r => {
    const f = flat(r);
    return { log_date: f.log_date, weight: +f.weight || 0 };
  }).sort((a,b) => a.log_date.localeCompare(b.log_date));

  return json({
    streak,
    totalWorkoutDays: dates.length,
    thisMonth,
    meals: dailyMeals,
    weights,
    profile
  });
}

async function routeStatsCalendar(user, params) {
  const y = parseInt(params.year);
  const m = parseInt(params.month);
  const start = `${y}-${String(m).padStart(2,'0')}-01`;
  const lastDay = new Date(y, m, 0).getDate();
  const end = `${y}-${String(m).padStart(2,'0')}-${String(lastDay).padStart(2,'0')}`;

  const ws = await listAll(TABLES.workouts(), { filter: eqFilter('user_id', user.record_id) });
  const monthWorkouts = ws.map(r => {
    const f = flat(r);
    let setCount = 0; try { setCount = JSON.parse(f.sets||'[]').length; } catch {}
    return { log_date: f.log_date, day_title: f.day_title, set_count: setCount };
  }).filter(w => w.log_date >= start && w.log_date <= end);

  const meals = await listAll(TABLES.meals(), { filter: eqFilter('user_id', user.record_id) });
  const mealAgg = {};
  for (const r of meals) {
    const f = flat(r);
    if (!f.log_date || f.log_date < start || f.log_date > end) continue;
    const k = f.log_date;
    mealAgg[k] = mealAgg[k] || { log_date: k, protein:0, carbs:0, calories:0 };
    mealAgg[k].protein  += +f.protein  || 0;
    mealAgg[k].carbs    += +f.carbs    || 0;
    mealAgg[k].calories += +f.calories || 0;
  }
  return json({ workouts: monthWorkouts, meals: Object.values(mealAgg) });
}

async function routeListExercises(params) {
  let list = EXERCISES;
  if (params.body_part) list = list.filter(e => e.body_part === params.body_part);
  return json(list);
}

/* =====================================================
   Dispatcher
   ===================================================== */

export const handler = async (event) => {
  // CORS（Netlify 同源不需要，但本地 vite dev 有时跨端口）
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
      }
    };
  }

  // Netlify 把 /.netlify/functions/api/xxx 映射到 path = /xxx
  // 同时支持来自 redirect 的 /api/xxx
  const rawPath = event.path || '';
  const path = rawPath
    .replace(/^\/\.netlify\/functions\/api/, '')
    .replace(/^\/api/, '')
    .replace(/\/+$/, '') || '/';

  const method = event.httpMethod;
  const body = (() => { try { return event.body ? JSON.parse(event.body) : {}; } catch { return {}; } })();
  const params = event.queryStringParameters || {};

  try {
    // 公开接口
    if (method === 'POST' && path === '/auth/register') return await routeRegister(body);
    if (method === 'POST' && path === '/auth/login')    return await routeLogin(body);
    if (method === 'GET'  && path === '/health')        return json({ ok:true, time: new Date().toISOString() });

    // 鉴权接口
    let user = null;
    const decoded = verifyToken(event.headers.authorization || event.headers.Authorization);
    if (decoded) {
      user = await findUserById(decoded.userId);
    }

    // /exercises 不强制登录（其实也行，简单起见允许公开）
    if (method === 'GET' && path === '/exercises') return await routeListExercises(params);

    if (!user) return err('未登录', 401);

    if (method === 'GET'  && path === '/auth/me')        return await routeMe(user);
    if (method === 'GET'  && path === '/profile')       return await routeGetProfile(user);
    if (method === 'PUT'  && path === '/profile')       return await routeUpdateProfile(user, body);

    if (method === 'GET'  && path === '/plans/active')  return await routePlansActive(user);
    if (method === 'POST' && path === '/plans/generate') return await routePlansGenerate(user);

    if (method === 'GET'  && path === '/workouts')      return await routeListWorkouts(user, params);
    if (method === 'POST' && path === '/workouts')      return await routeUpsertWorkout(user, body);

    let m = path.match(/^\/workouts\/([^/]+)$/);
    if (m && method === 'GET')    return await routeGetWorkout(user, m[1]);
    if (m && method === 'DELETE') return await routeDeleteWorkout(user, m[1]);

    if (method === 'GET'  && path === '/meals')           return await routeListMeals(user, params);
    if (method === 'POST' && path === '/meals')           return await routeCreateMeal(user, body);
    if (method === 'POST' && path === '/meals/analyze')   return await routeAnalyzeMeal(body);
    m = path.match(/^\/meals\/([^/]+)$/);
    if (m && method === 'DELETE') return await routeDeleteMeal(user, m[1]);

    if (method === 'GET'  && path === '/weights')         return await routeListWeights(user);
    if (method === 'POST' && path === '/weights')         return await routeUpsertWeight(user, body);

    if (method === 'GET'  && path === '/stats/overview')  return await routeStatsOverview(user);
    if (method === 'GET'  && path === '/stats/calendar')  return await routeStatsCalendar(user, params);

    return err(`未匹配路由 ${method} ${path}`, 404);
  } catch (e) {
    console.error('API ERROR:', e);
    if (e.message === 'UNAUTHORIZED') return err('未登录', 401);
    return err(e.message || '服务器错误', 500);
  }
};
