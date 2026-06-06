/**
 * 飞书多维表格客户端
 * 文档：https://open.feishu.cn/document/server-docs/docs/bitable-v1/app-table-record/list
 */

const FEISHU_BASE = 'https://open.feishu.cn/open-apis';

let _tokenCache = null;  // { token, expiresAt }

async function getTenantAccessToken() {
  const now = Date.now();
  if (_tokenCache && _tokenCache.expiresAt > now + 60_000) {
    return _tokenCache.token;
  }
  const res = await fetch(`${FEISHU_BASE}/auth/v3/tenant_access_token/internal`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      app_id: process.env.FEISHU_APP_ID,
      app_secret: process.env.FEISHU_APP_SECRET
    })
  });
  const json = await res.json();
  if (json.code !== 0) throw new Error(`飞书鉴权失败：${json.msg || JSON.stringify(json)}`);
  _tokenCache = {
    token: json.tenant_access_token,
    expiresAt: now + (json.expire || 7200) * 1000
  };
  return _tokenCache.token;
}

async function fapi(path, opts = {}) {
  const token = await getTenantAccessToken();
  const res = await fetch(`${FEISHU_BASE}${path}`, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(opts.headers || {})
    }
  });
  const json = await res.json();
  if (json.code !== 0) {
    throw new Error(`飞书 API 错误 [${path}]：${json.msg || JSON.stringify(json)}`);
  }
  return json.data;
}

const APP_TOKEN = () => process.env.FEISHU_APP_TOKEN;

// 列出记录（可选筛选 + 排序）
async function listRecords(tableId, { filter, sort, page_size = 100, page_token } = {}) {
  // 飞书新版用 search 接口提交 filter（POST），更可靠
  const body = {};
  if (filter) body.filter = filter;
  if (sort) body.sort = sort;
  if (page_size) body.page_size = page_size;
  if (page_token) body.page_token = page_token;

  const data = await fapi(
    `/bitable/v1/apps/${APP_TOKEN()}/tables/${tableId}/records/search?page_size=${page_size}${page_token?`&page_token=${page_token}`:''}`,
    { method: 'POST', body: JSON.stringify(body) }
  );
  return data;
}

// 一直翻页直到拿全（数据量小可以这么干）
async function listAll(tableId, opts = {}) {
  const all = [];
  let page_token;
  do {
    const data = await listRecords(tableId, { ...opts, page_token });
    all.push(...(data.items || []));
    page_token = data.has_more ? data.page_token : null;
  } while (page_token);
  return all;
}

async function createRecord(tableId, fields) {
  return fapi(`/bitable/v1/apps/${APP_TOKEN()}/tables/${tableId}/records`, {
    method: 'POST',
    body: JSON.stringify({ fields })
  });
}

async function updateRecord(tableId, recordId, fields) {
  return fapi(`/bitable/v1/apps/${APP_TOKEN()}/tables/${tableId}/records/${recordId}`, {
    method: 'PUT',
    body: JSON.stringify({ fields })
  });
}

async function deleteRecord(tableId, recordId) {
  return fapi(`/bitable/v1/apps/${APP_TOKEN()}/tables/${tableId}/records/${recordId}`, {
    method: 'DELETE'
  });
}

// 工具：把飞书返回的 record 转成扁平 { id, ...fields }
function flat(record) {
  if (!record) return null;
  const fields = record.fields || {};
  // 飞书的「文本」字段返回 [{type:'text', text:'xxx'}]，我们抹平
  const out = { id: record.record_id };
  for (const [k, v] of Object.entries(fields)) {
    if (Array.isArray(v) && v.length > 0 && typeof v[0] === 'object' && v[0].text !== undefined) {
      out[k] = v.map(x => x.text).join('');
    } else {
      out[k] = v;
    }
  }
  return out;
}

// 构造文本字段相等的 filter 表达式（飞书 v2 search filter）
// 文档：https://open.feishu.cn/document/server-docs/docs/bitable-v1/app-table-record/record-filter-guide
function eqFilter(field, value) {
  return {
    conjunction: 'and',
    conditions: [{ field_name: field, operator: 'is', value: [String(value)] }]
  };
}

function dateRangeFilter(field, fromTs, toTs) {
  return {
    conjunction: 'and',
    conditions: [
      { field_name: field, operator: 'isGreaterEqual', value: [String(fromTs)] },
      { field_name: field, operator: 'isLessEqual',    value: [String(toTs)] }
    ]
  };
}

export {
  getTenantAccessToken,
  listRecords, listAll, createRecord, updateRecord, deleteRecord,
  flat, eqFilter, dateRangeFilter
};
