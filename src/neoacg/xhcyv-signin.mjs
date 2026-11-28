// 芯幻 (xhcyv.com) 每日签到

const SITE = 'https://xhcyv.com';
const API = 'https://api.xhcyv.com/api/v1';
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const account = process.env.XHCYV_USERNAME;
const password = process.env.XHCYV_PASSWORD;
if (!account || !password) throw new Error('缺少环境变量 XHCYV_USERNAME / XHCYV_PASSWORD');

const loginRes = await fetch(`${SITE}/api/session/login`, {
  method: 'POST',
  headers: { 'User-Agent': UA, 'Content-Type': 'application/json', Accept: 'application/json' },
  body: JSON.stringify({ account, password }),
  signal: AbortSignal.timeout(20000),
});
const loginBody = await loginRes.json().catch(() => null);

const token = (loginRes.headers.getSetCookie?.() ?? [])
  .find((c) => c.startsWith('x_bbs_token='))
  ?.split(';')[0]
  .slice('x_bbs_token='.length);

if (loginBody?.code !== 0) throw new Error(`login: [${loginBody?.code ?? loginRes.status}] ${loginBody?.message ?? loginRes.statusText}`);
if (loginBody?.data?.two_factor_required) throw new Error('login: 账号开启了两步验证，需要手动登录');
if (!token) throw new Error('login: 未获取到 x_bbs_token Cookie');

const user = loginBody.data?.user ?? {};
console.log(`登录成功：${user.nickname || user.username}（Lv.${user.level}，积分 ${user.points}）`);

const headers = {
  'User-Agent': UA,
  Accept: 'application/json',
  'Accept-Language': 'zh-CN',
  'Content-Type': 'application/json',
  Authorization: `Bearer ${token}`,
};

const read = async (res) => {
  const body = await res.json().catch(() => null);
  if (!res.ok || (body?.code !== 0 && body?.code != null)) {
    const err = new Error(`signin: [${body?.code ?? res.status}] ${body?.message ?? res.statusText}`);
    err.code = body?.code;
    throw err;
  }
  return body?.data;
};

const status = await read(await fetch(`${API}/users/me/signin`, { headers }));
if (status?.signed) {
  console.log(`今日已签到，跳过（已连签 ${status.streak ?? 0} 天）`);
  process.exit(0);
}

let data;
try {
  data = await read(await fetch(`${API}/users/me/signin`, { method: 'POST', headers }));
} catch (err) {
  if (err.code === 11006) {
    console.log('今日已签到，跳过');
    process.exit(0);
  }
  throw err;
}

const { points = 0, bonus = 0, member_bonus = 0, day_order = 0, streak = 0 } = data ?? {};
const now = new Date().toLocaleString('zh-CN', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

console.log(`芯幻签到成功（${now} 北京时间）`);
console.log(`- 本次获得：${points + bonus + member_bonus} 积分（基础 ${points} + 奖励 ${bonus} + 会员 ${member_bonus}）`);
console.log(`- 今日第 ${day_order} 位签到，连签 ${streak} 天`);
console.log(`原始数据：${JSON.stringify(data)}`);
