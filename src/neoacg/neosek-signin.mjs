// NeoSekai 每日签到

// apex 域解析异常，固定用 www
const SITE = 'https://www.neosek.ai';
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const login = process.env.NEOSEKAI_USERNAME;
const password = process.env.NEOSEKAI_PASSWORD;
if (!login || !password) throw new Error('缺少环境变量 NEOSEKAI_USERNAME / NEOSEKAI_PASSWORD');

const loginRes = await fetch(`${SITE}/api/session/password`, {
  method: 'POST',
  headers: {
    'User-Agent': UA,
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'x-acg-request': '1',
    Origin: SITE,
  },
  body: JSON.stringify({ login, password }),
  signal: AbortSignal.timeout(20000),
});
const loginBody = await loginRes.json().catch(() => null);

const cookies = (loginRes.headers.getSetCookie?.() ?? [])
  .map((c) => c.split(';')[0])
  .filter((c) => c.startsWith('__Host-acg_token=') || c.startsWith('acg_session='))
  .join('; ');

if (loginBody?.code !== 0) throw new Error(`login: [${loginBody?.code ?? loginRes.status}] ${loginBody?.message ?? loginRes.statusText}`);
if (!cookies.includes('__Host-acg_token=')) throw new Error('login: 未获取到 __Host-acg_token Cookie');

const headers = {
  'User-Agent': UA,
  Accept: 'application/json',
  Cookie: cookies,
  'x-acg-request': '1',
};

const read = async (res) => {
  const body = await res.json().catch(() => null);
  if (!res.ok || (body?.code !== 0 && body?.code != null)) {
    const err = new Error(`checkin: [${body?.code ?? res.status}] ${body?.message ?? res.statusText}`);
    err.code = body?.code;
    throw err;
  }
  return body?.data;
};

const points = await read(await fetch(`${SITE}/api/v1/me/points`, { headers }));
const user = await read(await fetch(`${SITE}/api/v1/me`, { headers })).catch(() => null);
console.log(`登录成功：${user?.name || user?.username || login}（积分 ${points?.balance ?? 0}）`);

if (points?.checkin?.done_today) {
  console.log(`今日已签到，跳过（每日 ${points.checkin.amount ?? 0} 积分）`);
  process.exit(0);
}

let data;
try {
  data = await read(await fetch(`${SITE}/api/v1/me/checkin`, { method: 'POST', headers }));
} catch (err) {
  if (err.code === 76015) throw new Error('签到功能当前已关闭');
  throw err;
}

const { already, granted = 0, balance = 0 } = data ?? {};
if (already) {
  console.log('今日已签到，跳过');
  process.exit(0);
}

const now = new Date().toLocaleString('zh-CN', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

console.log(`NeoSekai 签到成功（${now} 北京时间）`);
console.log(`- 本次获得：${granted} 积分`);
console.log(`- 当前积分：${balance}`);
console.log(`原始数据：${JSON.stringify(data)}`);
