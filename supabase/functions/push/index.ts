// Функция «push» для Supabase Edge Functions: отправляет пуш-уведомления.
// Ключи VAPID создаёт сама при первом запуске и хранит в таблице app_secrets
// (их никто не видит и никуда пересылать не нужно).
// При создании функции выключить «Verify JWT»: вход проверяется здесь, в коде.
import * as webpush from "jsr:@negrel/webpush@0.5.0";

const URL = Deno.env.get("SUPABASE_URL")!;
function secretKey(): string {
  try {
    const all = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
    if (all.default) return all.default;
  } catch (_) { /* старый формат */ }
  return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
}
const SECRET = secretKey();
// Адреса сайта. Пуш открывается на том адресе, где человек включил уведомления,
// поэтому на подписки с других (старых) адресов не шлём и удаляем их. Новый домен — добавить сюда первым.
const SITES = ["https://aac-study.github.io"];

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

async function db(path: string, init: RequestInit = {}) {
  const res = await fetch(`${URL}/rest/v1/${path}`, {
    ...init,
    // новый ключ sb_secret_… передаётся только в apikey; старый JWT-ключ — ещё и в Authorization
    headers: { apikey: SECRET, ...(SECRET.startsWith("eyJ") ? { Authorization: `Bearer ${SECRET}` } : {}), "Content-Type": "application/json", ...(init.headers || {}) },
  });
  const txt = await res.text();
  if (!res.ok) throw new Error(`db ${res.status}: ${txt}`);
  return txt ? JSON.parse(txt) : null;
}
// Всё целиком страницами по 1000 «после последней строки» по уникальному ключу keys (1–2 столбца), а не сдвигом:
// строка, добавленная или удалённая между страницами, не повторяет и не теряет другие (CQ4; так же — Store.sb.all на сайте)
async function dbAll(path: string, keys: string[]) {
  const out = [], q = (v: unknown) => `"${String(v).replace(/(["\\])/g, "\\$1")}"`;
  let last: Record<string, unknown> | null = null;
  for (;;) {
    let p = `${path}&order=${keys.join(",")}&limit=1000`;
    if (last) p += keys.length === 1 ? `&${keys[0]}=gt.${encodeURIComponent(String(last[keys[0]]))}`
      : `&or=${encodeURIComponent(`(${keys[0]}.gt.${q(last[keys[0]])},and(${keys[0]}.eq.${q(last[keys[0]])},${keys[1]}.gt.${q(last[keys[1]])}))`)}`;
    const rows = await db(p);
    out.push(...rows);
    if (rows.length < 1000) return out;
    last = rows[rows.length - 1];
  }
}
// Список id в адресе (in.(…)) — по 100: длиннее ~220 человек сервер отвечает 414 (круг 3)
async function dbAllIn(ids: string[], path: (list: string) => string, keys: string[]) {
  const out = [];
  for (let i = 0; i < ids.length; i += 100) out.push(...await dbAll(path(ids.slice(i, i + 100).join(",")), keys));
  return out;
}
// Бюджет на человека (жетоны, см. push_budget в social.sql): true = можно
async function budget(uid: string, kind: string, burst: number, gap: number): Promise<boolean> {
  try { return (await db("rpc/push_budget", { method: "POST", body: JSON.stringify({ p_user: uid, p_kind: kind, p_burst: burst, p_gap: gap }) })) !== false; }
  catch (e) { console.error("push_budget", String(e)); return true; }
}

let server: webpush.ApplicationServer | null = null;
let publicKey = "";
async function appServer() {
  if (server) return server;
  let rows = await db("app_secrets?key=eq.vapid&select=value");
  if (!rows.length) {
    const keys = await webpush.generateVapidKeys({ extractable: true });
    const exported = await webpush.exportVapidKeys(keys);
    await db("app_secrets?on_conflict=key", {
      method: "POST",
      headers: { Prefer: "resolution=ignore-duplicates" },
      body: JSON.stringify({ key: "vapid", value: JSON.stringify(exported) }),
    });
    rows = await db("app_secrets?key=eq.vapid&select=value");
  }
  const vapidKeys = await webpush.importVapidKeys(JSON.parse(rows[0].value), { extractable: false });
  server = await webpush.ApplicationServer.new({ contactInformation: SITES[0] + "/", vapidKeys });
  publicKey = await webpush.exportApplicationServerKey(vapidKeys);
  return server;
}

async function currentUser(req: Request): Promise<string | null> {
  const auth = req.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ")) return null;
  const res = await fetch(`${URL}/auth/v1/user`, { headers: { apikey: SECRET, Authorization: auth } });
  if (!res.ok) return null;
  const u = await res.json();
  // забаненный: старый токен ещё живёт до часа — пуши и подписки ему уже не нужны (проверка 28.12, круг 2)
  if (u?.banned_until && Date.parse(u.banned_until) > Date.now()) return null;
  if (!u || !u.id) return null;
  // бан и в самой базе (profiles.banned): иначе такой человек ещё сохранял подписки (круг 25, AY5)
  if ((await db(`profiles?id=eq.${encodeURIComponent(u.id)}&select=banned`))[0]?.banned) return null;
  return u.id;
}

type Msg = { title: string; body: string; url?: string; tag?: string };
// x — подробности: имя, группа, текст, задержка
type X = { name?: string; chat?: string | null; text?: string; mkind?: string; delay?: number; support?: boolean; url?: string; tag?: string;
  ls?: Record<string, string>; sjn?: Record<string, string>; n?: number; hwt?: Record<string, string> };
const clip = (s: string, n = 140) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
const pickLangs = (o: unknown, n: number) => {
  const r: Record<string, string> = {};
  for (const l of ["he", "ru", "en"]) r[l] = clip(String(((o || {}) as Record<string, unknown>)[l] || ""), n);
  return r;
};
function msgBody(x: X, media: Record<string, string>) {
  const t = x.mkind && x.mkind !== "text" ? (media[x.mkind] || "") + (x.text ? " " + x.text : "") : (x.text || "");
  return clip(x.chat ? `${x.name}: ${t}` : t);
}
// заголовок поддержки начинается с 🛟: ни имя, ни название группы его содержать не могут (name_reserved, круг 27 BA4)
const TEXT: Record<string, Record<string, (x: X) => Msg>> = {
  he: {
    test: (x) => ({ title: "בדיקה 🔔", body: "התראות עובדות במכשיר הזה." + (x.delay ? ` (אחרי ${x.delay} שניות)` : ""), tag: "test" }),
    goal: () => ({ title: "המטרה הושגה! 🎯", body: "לחצת על 3 הכפתורים. ככה יגיעו התראות על הישגים.", tag: "goal" }),
    issue: (x) => ({ title: "דיווח חדש על בעיה", body: x.text || "", url: "#/admin", tag: "issue" }),
    request: (x) => ({ title: "בקשת חברות 👋", body: `${x.name} רוצה להוסיף אותך לחברים`, tag: "friends" }),
    accepted: (x) => ({ title: "חבר חדש 🤝", body: `${x.name} אישר/ה את בקשת החברות`, tag: "friends" }),
    added: (x) => ({ title: "קבוצה חדשה 👥", body: `הוסיפו אותך לקבוצה «${x.chat || ""}»`, tag: "group" }),
    message: (x) => ({ title: x.support ? "🛟 תמיכה" : (x.chat || x.name || ""), body: msgBody(x, { photo: "📷 תמונה", file: "📎 קובץ", sticker: "מדבקה" }) }),
    lesson: (x) => ({ title: `שיעור חדש 📚 ${x.sjn?.he || ""}`.trim(), body: x.ls?.he || "", tag: "lesson" }),
    hw: (x) => ({ title: "שיעורי בית 📝", body: x.n === 1 ? `עוד לא סיימת: «${x.hwt?.he || ""}». כשתסיים, לחץ «עשיתי».` : `יש לך ${x.n} שיעורי בית שעוד לא סומנו «עשיתי».`, url: "#/homework", tag: "hw" }),
  },
  ru: {
    test: (x) => ({ title: "Проверка 🔔", body: "Уведомления на этом устройстве работают." + (x.delay ? ` (через ${x.delay} сек)` : ""), tag: "test" }),
    goal: () => ({ title: "Цель выполнена! 🎯", body: "Все 3 кнопки нажаты. Так будут приходить уведомления о достижениях.", tag: "goal" }),
    issue: (x) => ({ title: "Новое сообщение о проблеме", body: x.text || "", url: "#/admin", tag: "issue" }),
    request: (x) => ({ title: "Заявка в друзья 👋", body: `${x.name} хочет добавить тебя в друзья`, tag: "friends" }),
    accepted: (x) => ({ title: "Новый друг 🤝", body: `${x.name} принял(а) твою заявку`, tag: "friends" }),
    added: (x) => ({ title: "Новая группа 👥", body: `Тебя добавили в группу «${x.chat || ""}»`, tag: "group" }),
    message: (x) => ({ title: x.support ? "🛟 Поддержка" : (x.chat || x.name || ""), body: msgBody(x, { photo: "📷 Фото", file: "📎 Файл", sticker: "Стикер" }) }),
    lesson: (x) => ({ title: `Новый урок 📚 ${x.sjn?.ru || ""}`.trim(), body: x.ls?.ru || "", tag: "lesson" }),
    hw: (x) => ({ title: "Домашнее задание 📝", body: x.n === 1 ? `Ещё не сделано: «${x.hwt?.ru || ""}». Когда закончишь, нажми «Я сделал».` : `Ещё не сделано заданий: ${x.n}. Когда закончишь, нажми «Я сделал».`, url: "#/homework", tag: "hw" }),
  },
  en: {
    test: (x) => ({ title: "Test 🔔", body: "Notifications work on this device." + (x.delay ? ` (after ${x.delay} s)` : ""), tag: "test" }),
    goal: () => ({ title: "Goal reached! 🎯", body: "You pressed 3 buttons. Achievement alerts will arrive like this.", tag: "goal" }),
    issue: (x) => ({ title: "New problem report", body: x.text || "", url: "#/admin", tag: "issue" }),
    request: (x) => ({ title: "Friend request 👋", body: `${x.name} wants to add you as a friend`, tag: "friends" }),
    accepted: (x) => ({ title: "New friend 🤝", body: `${x.name} accepted your request`, tag: "friends" }),
    added: (x) => ({ title: "New group 👥", body: `You were added to the group “${x.chat || ""}”`, tag: "group" }),
    message: (x) => ({ title: x.support ? "🛟 Support" : (x.chat || x.name || ""), body: msgBody(x, { photo: "📷 Photo", file: "📎 File", sticker: "Sticker" }) }),
    lesson: (x) => ({ title: `New lesson 📚 ${x.sjn?.en || ""}`.trim(), body: x.ls?.en || "", tag: "lesson" }),
    hw: (x) => ({ title: "Homework 📝", body: x.n === 1 ? `Not done yet: “${x.hwt?.en || ""}”. When you finish, tap “I did it”.` : `${x.n} homework tasks are not done yet. When you finish, tap “I did it”.`, url: "#/homework", tag: "hw" }),
  },
};

// Пуши шлём только настоящим службам браузеров (Google, Mozilla, Microsoft, Apple) и только по https.
// Иначе любой мог бы сохранить «подписку» с адресом внутреннего сервера и заставить функцию стучаться туда (SSRF).
const PUSH_HOSTS = /(^|\.)(fcm\.googleapis\.com|android\.googleapis\.com|updates\.push\.services\.mozilla\.com|notify\.windows\.com|push\.apple\.com)$/i;
const okEndpoint = (u: unknown) => {
  try { const x = new globalThis.URL(String(u)); return x.protocol === "https:" && !x.port && PUSH_HOSTS.test(x.hostname); } catch (_) { return false; }
};
// один и тот же адрес по-разному (E#, E?, Fcm.GoogleApis.com) — одно устройство (круг 30, BG4)
const normEndpoint = (u: string) => { try { const x = new globalThis.URL(u); x.hash = ""; if (!x.search) x.search = ""; return x.href; } catch (_) { return u; } };
// сохраняем адрес только в том виде, как его даёт браузер (Chrome/FCM, Firefox, Safari, Edge/WNS): «E?x=1», «E/», «//send/», «%62», «%23»
// чужого адреса иначе были «новым устройством» (круг 31, BI2). Запрос, «%» и «/» в конце — только у WNS (…/w/?token=…%3d)
const FCM = /^(fcm|android)\.googleapis\.com$/;
const canonEndpoint = (u: string) => {
  if (!okEndpoint(u) || /[#\s]/.test(u) || /%(3[0-9]|[46][1-9a-f]|[57][0-9a]|2d|2e|5f|7e)/i.test(u)) return false;
  const x = new globalThis.URL(u), wns = /(^|\.)notify\.windows\.com$/.test(x.hostname);
  if (x.href !== u || x.pathname.includes("//") || (wns ? u.includes("?") && x.search.length < 2 : /[?%]/.test(u) || x.pathname.endsWith("/"))) return false;
  if (/\.(fcm|android)\.googleapis\.com$/.test(x.hostname)) return false;
  return !FCM.test(x.hostname) || /^\/((fcm|gcm)\/send|wp)\/[^/]+$/.test(x.pathname);   // новый Chrome — /wp/<токен>
};
// у Google один токен — одно устройство, по какому бы из адресов (fcm/send, gcm/send, wp) его ни прислали
const fcmAliases = (u: string) => {
  const x = new globalThis.URL(u); if (!FCM.test(x.hostname)) return [];
  const t = x.pathname.split("/").pop();
  return ["fcm", "android"].flatMap((h) => ["fcm/send", "gcm/send", "wp"].map((p) => `https://${h}.googleapis.com/${p}/${t}`));
};
// точка на кривой P-256: y² = x³ − 3x + b (mod p); importKey в Edge Runtime этого не проверяет
const P256 = { p: 2n ** 256n - 2n ** 224n + 2n ** 192n + 2n ** 96n - 1n, b: 0x5ac635d8aa3a93e7b3ebbd55769886bc651d06b0cc53b0f63bce3c3e27d2604bn };
const onCurve = (b: Uint8Array) => {
  const num = (u: Uint8Array) => u.reduce((a, x) => (a << 8n) | BigInt(x), 0n), { p } = P256, x = num(b.subarray(1, 33)), y = num(b.subarray(33, 65));
  return x < p && y < p && (y * y - (x * x * x - 3n * x + P256.b)) % p === 0n;
};
// ключ устройства — как байты (круг 45, CM4): p256dh — точка P-256 без сжатия (65 байт, 0x04, на кривой), auth — 16 байт.
// Возвращает base64url без «=» (один вид для сравнения и хранения) или null
const keyCanon = async (v: unknown, n: number): Promise<string | null> => {
  if (typeof v !== "string" || !/^[A-Za-z0-9+/_-]+={0,2}$/.test(v)) return null;
  let b: Uint8Array;
  try { const t = v.replace(/=+$/, "").replace(/-/g, "+").replace(/_/g, "/"); b = Uint8Array.from(atob(t + "===".slice((t.length + 3) % 4)), (c) => c.charCodeAt(0)); }
  catch (_) { return null; }
  if (b.length !== n || (n === 65 && b[0] !== 4)) return null;
  if (n === 65 && !onCurve(b)) return null;
  return btoa(String.fromCharCode(...b)).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
};
const host = (u: string) => { try { return new globalThis.URL(u).host; } catch (_) { return "?"; } };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const runtime = () => (globalThis as { EdgeRuntime?: { waitUntil(p: Promise<unknown>): void } }).EdgeRuntime;
// пуш другим людям: ответ всегда один и сразу, доставка — в фоне. Иначе «sent: 0/1» и время ответа выдавали отправителю
// чужое «без звука», «сейчас в чате» (и через блок) и есть ли у человека устройства (круг 31, BI1)
const quiet = (work: () => Promise<unknown>) => {
  const job = work().catch((e) => console.error("push failed", String(e)));
  const rt = runtime();
  return rt ? (rt.waitUntil(job), Promise.resolve(json({ ok: true }))) : job.then(() => json({ ok: true }));
};

// Защита от спама: сколько ждать перед пушем этому человеку (0 = сразу, -1 = не слать). См. push_take в social.sql.
async function takeSlot(uid: string): Promise<number> {
  try { return Number(await db("rpc/push_take", { method: "POST", body: JSON.stringify({ p_user: uid }) })) || 0; }
  catch (e) { console.error("push_take", String(e)); return 0; }   // если что-то не так с базой — лучше отправить
}

type Sub = { user_id: string; endpoint: string; p256dh: string; auth: string; lang: string; origin?: string | null };
async function deliver(subs: Sub[], kind: string, x: X): Promise<number> {
  const as = await appServer();
  let sent = 0;
  await Promise.all(subs.map(async (s) => {
    if (!okEndpoint(s.endpoint)) { console.error(`push skipped: not a browser push service → ${host(s.endpoint)}`); return; }
    // одна странная подписка (например lang "__proto__") не должна ломать пуши остальным (проверка 28.12)
    try {
      const msg = (["he", "ru", "en"].includes(s.lang) ? TEXT[s.lang] : TEXT.he)[kind](x);
      if (x.url) msg.url = x.url;
      if (x.tag) msg.tag = x.tag;
      await as.subscribe({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } })
        .pushTextMessage(JSON.stringify(msg), { ttl: 24 * 3600, urgency: webpush.Urgency.High });
      sent++;
      console.log(`push ok ${kind} → ${host(s.endpoint)}`);
    } catch (e) {
      // устройство отписалось или подписка устарела — удаляем
      if (e instanceof webpush.PushMessageError && e.isGone()) {
        console.log(`push gone ${host(s.endpoint)} — подписка удалена`);
        await db(`push_subs?endpoint=eq.${encodeURIComponent(s.endpoint)}`, { method: "DELETE" });
      } else {
        let detail = "";
        try {
          const r = (e as { response?: Response }).response;
          if (r) detail = ` status=${r.status} ${(await r.text()).slice(0, 300)}`;
        } catch (_) { /* */ }
        console.error(`push failed ${kind} → ${host(s.endpoint)}: ${String(e)}${detail}`);
      }
    }
  }).map((p) => p.catch((e) => console.error(`push failed ${kind}: ${String(e)}`))));
  return sent;
}

// Отправить пуш людям userIds на все их устройства. Возвращает, сколько ушло сразу
// (пуши, отложенные защитой от спама, уходят в фоне).
async function sendTo(userIds: string[], kind: string, x: X = {}, onlyEndpoint?: string) {
  if (!userIds.length) return 0;
  // забаненным не шлём (проверка 28.12)
  const q = (list: string) => `push_subs?user_id=in.(${list})&select=user_id,endpoint,p256dh,auth,lang,origin,profiles!inner(banned)&profiles.banned=is.false` +
    (onlyEndpoint ? `&endpoint=eq.${encodeURIComponent(onlyEndpoint)}` : "");
  const [all] = await Promise.all([dbAllIn(userIds, q, ["endpoint"]) as Promise<Sub[]>, appServer()]);
  const subs: Sub[] = [];
  for (const s of all) {
    if (!s.origin || SITES.includes(s.origin)) { subs.push(s); continue; }
    console.log(`push: подписка со старого адреса ${s.origin} удалена`);
    await db(`push_subs?endpoint=eq.${encodeURIComponent(s.endpoint)}`, { method: "DELETE" });
  }
  if (!subs.length) { console.log(`push ${kind}: у получателя нет ни одного устройства с уведомлениями`); return 0; }
  const byUser = new Map<string, Sub[]>();
  for (const s of subs) byUser.set(s.user_id, [...(byUser.get(s.user_id) || []), s]);
  const limited = kind !== "test" && kind !== "goal";   // проверочные пуши не ограничиваем
  // напоминание, урок, заявка — по одному на день/урок/заявку и уже «заняты» (claim): очередь их не задерживает и не
  // выбрасывает, иначе чужие сообщения около 11:00 съедали напоминание навсегда (BW1). Жетон всё равно тратят
  const urgent = kind === "hw" || kind === "lesson" || kind === "issue";
  const counts = await Promise.all([...byUser].map(async ([u, list]) => {
    let wait = limited ? await takeSlot(u) : 0;
    if (urgent) wait = 0;
    if (wait < 0) { console.log(`push ${kind}: слишком много пушей подряд, этот пропущен`); return 0; }
    if (!wait) return deliver(list, kind, x);
    console.log(`push ${kind}: защита от спама, отправка через ${wait} мс`);
    const job = sleep(wait).then(() => deliver(list, kind, x)).catch((e) => { console.error("delayed push failed", String(e)); return 0; });
    const rt = runtime();
    if (rt) rt.waitUntil(job); else await job;
    return 0;
  }));
  return counts.reduce((a, b) => a + b, 0);
}

// «Занять» отправку: каждое событие пушится только один раз, даже если сайт попросит дважды.
async function claim(keys: string[]): Promise<Set<string>> {
  if (!keys.length) return new Set();
  const rows = await db("push_log?on_conflict=key", {
    method: "POST",
    headers: { Prefer: "resolution=ignore-duplicates,return=representation" },
    body: JSON.stringify(keys.map((key) => ({ key }))),
  });
  return new Set((rows || []).map((r: { key: string }) => r.key));
}
const ago = (ms: number) => new Date(Date.now() - ms).toISOString();
// ---------- напоминания о домашке (зовёт расписание pg_cron раз в 10 минут) ----------
// ручные виды заявок — копия public.issue_manual() из schema.sql (тест push-hw сверяет списки)
const MANUAL_TYPES = ["user", "guest"];
const HW_TZ = "Asia/Jerusalem", HW_TIME = "11:00", HW_WINDOW = 120;   // по умолчанию Израиль, 11:00; окно — 2 часа
function localNow(tz: string): { day: string; min: number } | null {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
    const g = (t: string) => parts.find((p) => p.type === t)?.value || "";
    return { day: `${g("year")}-${g("month")}-${g("day")}`, min: Number(g("hour")) * 60 + Number(g("minute")) };
  } catch (_) { return null; }
}
type HwCfg = { on?: boolean; tz?: string; time?: string };
async function hwTick() {
  const items: { id: string; due: string | null; title: Record<string, string> }[] = await db("hw_items?select=id,due,title");
  const open = items.filter((i) => !i.due || new Date(i.due).getTime() > Date.now());
  if (!open.length) return { sent: 0, open: 0 };
  const subs: { user_id: string }[] = await dbAll("push_subs?select=user_id,endpoint", ["endpoint"]);
  const withPush = [...new Set(subs.map((x) => x.user_id))];
  if (!withPush.length) return { sent: 0, open: open.length };
  const people: { id: string; prefs?: { hwRemind?: HwCfg } }[] = await dbAllIn(withPush, (l) => `profiles?banned=is.false&id=in.(${l})&select=id,prefs`, ["id"]);
  const done: { user_id: string; hw_id: string }[] = await dbAllIn(withPush, (l) => `hw_done?user_id=in.(${l})&select=user_id,hw_id`, ["user_id", "hw_id"]);
  let sent = 0;
  for (const p of people) try {   // один странный профиль пропускаем, остальным напоминание всё равно уходит (круг 26, K4/AE1)
    const c: HwCfg = (p.prefs && typeof p.prefs.hwRemind === "object" && p.prefs.hwRemind) || {};
    if (c.on === false) continue;
    const time = /^([01]\d|2[0-3]):[0-5]\d$/.test(String(c.time || "")) ? String(c.time) : HW_TIME;
    // цифры и ± — для Etc/GMT-14 и т. п.; что такое пояс, решает Intl (неизвестный — null, тогда Израиль, BM6)
    const now = localNow(typeof c.tz === "string" && /^[A-Za-z_]+(\/[A-Za-z0-9_+-]+){0,2}$/.test(c.tz) ? c.tz : HW_TZ) || localNow(HW_TZ)!;
    const at = Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
    // окно через полночь: 23:55 придёт в тик 00:00, а «день» — тот, в котором выбранное время (BM7)
    if ((now.min - at + 1440) % 1440 >= HW_WINDOW) continue;
    if (now.min < at) now.day = new Date(Date.parse(now.day + "T12:00:00Z") - 864e5).toISOString().slice(0, 10);
    const mine = new Set(done.filter((d) => d.user_id === p.id).map((d) => d.hw_id));
    const left = open.filter((i) => !mine.has(i.id));
    if (!left.length) continue;
    if (!(await claim([`hw:${p.id}:${now.day}`])).size) continue;   // не чаще раза в день
    sent += await sendTo([p.id], "hw", { n: left.length, hwt: pickLangs(left[0].title, 80) });
  } catch (e) { console.error("hw_tick skip", p.id, String(e)); }
  return { sent, open: open.length };
}

// Файлы чата без живого сообщения (удалены, истекли, группа удалена) и аватарки, которых нет ни в одном профиле
// (сменили, убрали, аккаунт удалён) — убираем через Storage API (проверка 28.12)
// Кусками (≤100 имён и ≤64 КБ): одним запросом на 500 длинных имён Storage отвечал 413, и уборка вставала навсегда (BT1).
// Отказ по содержимому (400/413/414/422) — делим пополам до одного имени; имя, которое всё равно не удаляется, отмечаем
// (sc_orphan_files неделю его не даёт). 5xx, сеть, тайм-аут — уборку бросаем до следующего часа, ничего не отмечая:
// иначе медленный Storage давал ~1000 запросов и отметку всех 500 имён (BU1). Не больше 30 запросов и 10 с за раз.
type Budget = { left: number; until: number; n: number };
async function storageDelete(bucket: string, names: string[], b: Budget): Promise<void> {
  const ms = b.until - performance.now();
  if (b.left-- <= 0 || ms <= 0) throw new Error("budget");
  const res = await fetch(`${URL}/storage/v1/object/${bucket}`, {
    method: "DELETE",
    headers: { apikey: SECRET, ...(SECRET.startsWith("eyJ") ? { Authorization: `Bearer ${SECRET}` } : {}), "Content-Type": "application/json" },
    body: JSON.stringify({ prefixes: names }),
    signal: AbortSignal.timeout(Math.ceil(ms)),
  }).catch(() => null);
  if (res && res.ok) { await res.body?.cancel(); b.n += names.length; return; }
  const why = res ? `${res.status} ${(await res.text().catch(() => "")).slice(0, 200)}` : "network/timeout";
  if (!res || ![400, 413, 414, 422].includes(res.status)) throw new Error(why);
  if (names.length > 1) {
    const half = Math.ceil(names.length / 2);
    await storageDelete(bucket, names.slice(0, half), b);
    return storageDelete(bucket, names.slice(half), b);
  }
  console.error("sweep skip", bucket, names[0].slice(0, 120), why);
  await db("rpc/sc_sweep_skip", { method: "POST", body: JSON.stringify({ p_name: names[0] }) }).catch(() => {});   // старой базе без неё — не мешаем
}
async function sweep(bucket: string, fn: string, b: Budget) {
  const names: string[] = await db(`rpc/${fn}`, { method: "POST", body: JSON.stringify({ p_limit: 500 }) });
  let part: string[] = [], size = 0;
  for (const x of names || []) {
    const len = new TextEncoder().encode(x).length + 4;
    if (part.length && (part.length >= 100 || size + len > 65536)) { await storageDelete(bucket, part, b); part = []; size = 0; }
    part.push(x); size += len;
  }
  if (part.length) await storageDelete(bucket, part, b);
}
async function sweepFiles() {
  const b: Budget = { left: 30, until: performance.now() + 10e3, n: 0 };
  await sweep("chat", "sc_orphan_files", b).then(() => sweep("avatars", "sc_orphan_avatars", b)).catch((e) => console.error("sweep stop", String(e)));
  return b.n;
}

async function nameOf(uid: string) {
  const r = await db(`profiles?id=eq.${uid}&select=name`);
  return (r[0]?.name as string) || "";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const t0 = Date.now();
    const [uid, raw] = await Promise.all([currentUser(req), req.json().catch(() => ({}))]);
    // кривой ввод (null, строка, id не число) — 400, а не 500 (круг 4)
    const body = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
    const id = Number(body.id), badId = !Number.isSafeInteger(id) || id <= 0;
    // гость (ещё без аккаунта) сообщил о проблеме на экране входа/регистрации → пуш админам, один раз и только свежее сообщение
    if (!uid && body.action === "issue_guest") {
      if (badId) return json({ error: "bad id" }, 400);
      const rows = await db(`issues?id=eq.${id}&user_id=is.null&created_at=gt.${ago(2 * 60e3)}&select=info`);
      if (!rows.length || rows[0].info?.type !== "guest") return json({ error: "not found" }, 404);
      return quiet(async () => {
        if (!(await claim([`i:${id}`])).size) return;
        const info = rows[0].info || {};
        const admins = (await db("profiles?role=eq.admin&select=id")).map((x: { id: string }) => x.id);
        const pics = info.images?.length ? ` 📷${info.images.length}` : "";
        const who = "👤 " + String(info.email || "?").slice(0, 60) + (info.err ? " [" + String(info.err).slice(0, 60) + "]" : "") + ": ";
        await sendTo(admins, "issue", { text: clip(who + String(info.text || "")) + pics });
      });
    }
    // расписание (pg_cron) — без пользователя, но со своим ключом из app_secrets
    if (!uid && body.action === "hw_tick") {
      // без ключа нужной формы — отказ до базы: чужие вызовы без входа не тратят запросы (CW, известное)
      if (typeof body.key !== "string" || body.key.length < 32 || body.key.length > 200) return json({ error: "forbidden" }, 403);
      const k = await db("app_secrets?key=eq.cron_key&select=value");
      if (!k.length || body.key !== k[0].value) return json({ error: "forbidden" }, 403);
      // сначала стираем истёкшие сообщения (старой базе без функции — не мешаем), потом их файлы (BM4)
      const purged = await db("rpc/sc_expired_purge", { method: "POST", body: JSON.stringify({ p_limit: 500 }) }).catch((e) => { console.error("purge", String(e)); return 0; });
      // напоминания — до уборки: медленный Storage не должен их задержать (BU1); сбой напоминаний уборку не отменяет
      const r = await hwTick().catch((e) => e);
      const swept = await sweepFiles();
      if (r instanceof Error) throw r;
      console.log(`hw_tick: открытых заданий ${r.open}, отправлено ${r.sent}, стёрто истёкших сообщений ${purged}, убрано файлов ${swept}, ${Date.now() - t0} мс`);
      return json(r);
    }
    if (!uid) return json({ error: "not signed in" }, 401);
    // «разогрев»: сайт зовёт это, когда человек начинает печатать, чтобы пуш потом ушёл без задержки на запуск функции
    if (body.action === "warm") { await appServer(); return json({ ok: true }); }
    const action = String(body.action || "");
    // каждое читаемое поле — своего типа, иначе 400, а не «[object Object]» дальше (круг 6)
    const strOk = (v: unknown) => v == null || typeof v === "string", objOk = (v: unknown) => v == null || (typeof v === "object" && !Array.isArray(v));
    if (typeof body.action !== "string" || !strOk(body.endpoint) || !(body.delay == null || typeof body.delay === "number")
        || !objOk(body.title) || !objOk(body.subjectName)
        || (action === "lesson" && (typeof body.id !== "string" || typeof body.subject !== "string"))) return json({ error: "bad input" }, 400);

    if (action === "key") { await appServer(); return json({ key: publicKey }); }

    if (action === "save") {   // сохранить подписку этого устройства
      const s = body.sub && typeof body.sub === "object" ? body.sub : {};
      const str = (v: unknown, max: number) => typeof v === "string" && v.length > 0 && v.length <= max;
      // только строки нужной длины (как проверяет база): иначе база отказывала и функция отвечала 500 (круг 5)
      if (!str(s.endpoint, 1000) || !okEndpoint(s.endpoint) || !str(s.keys?.p256dh, 200) || !str(s.keys?.auth, 100)
          || (body.ua != null && typeof body.ua !== "string") || (body.lang != null && typeof body.lang !== "string")) {
        return json({ error: "bad subscription" }, 400);
      }
      if (!canonEndpoint(s.endpoint)) return json({ error: "bad subscription" }, 400);
      const p256dh = await keyCanon(s.keys.p256dh, 65), auth = await keyCanon(s.keys.auth, 16);
      if (!p256dh || !auth) return json({ error: "bad subscription" }, 400);
      // запись подписки — с пределом на человека, до чтений и записей базы (круг 52, DA2)
      if (!(await budget(uid, "push_sub", 20, 6))) return json({ error: "too often" }, 429);
      const alias = fcmAliases(s.endpoint);
      if (alias.length) {
        const same = await db(`push_subs?endpoint=in.(${encodeURIComponent(alias.map((a) => `"${a}"`).join(","))})&select=user_id,endpoint`);
        if (same.some((r: { user_id: string }) => r.user_id !== uid)) return json({ error: "endpoint taken" }, 409);
        // своё устройство под другим адресом — одна строка, не два пуша
        for (const r of same) if (r.endpoint !== s.endpoint) await db(`push_subs?endpoint=eq.${encodeURIComponent(r.endpoint)}&user_id=eq.${uid}`, { method: "DELETE" });
      }
      // ключ устройства уже у другого человека — это копия его подписки под другим адресом (круг 44, BK3/BK4).
      // Свой ключ под другим адресом — одна строка. Старая база без key_norm — проверка по адресу, как раньше
      const kn = p256dh;
      let holders: { user_id: string; endpoint: string }[] = [];
      try { holders = await db(`push_subs?key_norm=eq.${encodeURIComponent(kn)}&select=user_id,endpoint`); } catch (_) { /* нет столбца */ }
      if (holders.some((r) => r.user_id !== uid)) return json({ error: "endpoint taken" }, 409);
      for (const r of holders) if (r.endpoint !== s.endpoint) await db(`push_subs?endpoint=eq.${encodeURIComponent(r.endpoint)}&user_id=eq.${uid}`, { method: "DELETE" });
      const row = { endpoint: s.endpoint, user_id: uid, p256dh, auth,
        lang: ["he", "ru", "en"].includes(body.lang) ? body.lang : "he", ua: String(body.ua || "").slice(0, 300),
        origin: String(req.headers.get("origin") || "").slice(0, 200) || null };
      // новый адрес — добавляем; существующий обновляем, только если он уже этого человека (иначе чужой адрес можно было «забрать», проверка 28.12)
      let mine;
      try {
        await db("push_subs?on_conflict=endpoint", { method: "POST", headers: { Prefer: "resolution=ignore-duplicates" }, body: JSON.stringify(row) });
        mine = await db(`push_subs?endpoint=eq.${encodeURIComponent(s.endpoint)}&user_id=eq.${uid}`, {
          method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify(row) });
      } catch (e) {
        // проверка базы (check/длина/not null) — это плохая подписка, а не сбой
        if (/"code":"(23514|22001|23502|22P02)"/.test(String(e))) return json({ error: "bad subscription" }, 400);
        if (/"code":"23505"/.test(String(e))) return json({ error: "endpoint taken" }, 409);   // тот же ключ записали одновременно
        throw e;
      }
      // то же самое ещё раз база не пишет (zz_store_same) и PATCH отдаёт 0 строк — чья подписка, решает чтение (круг 29, BE1)
      if (!mine?.length) mine = await db(`push_subs?endpoint=eq.${encodeURIComponent(s.endpoint)}&user_id=eq.${uid}&select=endpoint`);
      if (!mine?.length) return json({ error: "endpoint taken" }, 409);
      return json({ ok: true });
    }
    if (action === "remove") {
      if (!(await budget(uid, "push_sub", 20, 6))) return json({ error: "too often" }, 429);   // круг 52
      await db(`push_subs?endpoint=eq.${encodeURIComponent(normEndpoint(String(body.endpoint || "")))}&user_id=eq.${uid}`, { method: "DELETE" });
      return json({ ok: true });
    }
    if (action === "test" || action === "goal") {
      if (!(await budget(uid, `push_${action}`, 1, 30))) return json({ error: "too often" }, 429);   // 1 раз в 30 с
      const delay = Math.max(0, Math.min(30, Number(body.delay) || 0));   // до 30 секунд: успеть закрыть сайт
      const job = (async () => {
        if (delay) await new Promise((r) => setTimeout(r, delay * 1000));
        return await sendTo([uid], action, { delay }, body.endpoint ? normEndpoint(body.endpoint) : undefined);
      })();
      // С задержкой отвечаем сразу, а отправляем в фоне: человек может закрыть сайт,
      // и запрос оборвётся, но фоновая задача Supabase (EdgeRuntime.waitUntil) доработает.
      const rt = runtime();
      if (delay && rt) {
        rt.waitUntil(job.catch((e) => console.error("delayed push failed", String(e))));
        return json({ queued: true, delay });
      }
      return json({ sent: await job });
    }
    if (action === "lesson") {   // админ: «вышел новый урок» → всем, у кого включён этот предмет (один раз на урок)
      const meRow = (await db(`profiles?id=eq.${uid}&select=role,banned`))[0];
      if (!meRow || meRow.role !== "admin" || meRow.banned) return json({ error: "not admin" }, 403);
      const lid = String(body.id || ""), subject = String(body.subject || "");
      if (!/^[a-z0-9-]{1,80}$/i.test(lid) || !/^[a-z0-9-]{1,40}$/i.test(subject)) return json({ error: "bad lesson" }, 400);
      if (!(await claim([`l:${lid}`])).size) return json({ sent: 0, again: true });
      const people = await dbAll(`profiles?banned=is.false&select=id,prefs`, ["id"]);
      const ids = people.filter((p: { prefs?: { pushTopics?: Record<string, boolean> } }) => !(p.prefs?.pushTopics && p.prefs.pushTopics[subject] === false))
        .map((p: { id: string }) => p.id);
      const sent = await sendTo(ids, "lesson", { ls: pickLangs(body.title, 120), sjn: pickLangs(body.subjectName, 40), url: `#/lesson/${lid}` });
      return json({ sent });
    }
    if (action === "issue") {   // друг сообщил о проблеме → пуш всем админам (один раз)
      if (badId) return json({ error: "bad id" }, 400);
      const rows = await db(`issues?id=eq.${id}&user_id=eq.${uid}&created_at=gt.${ago(10 * 60e3)}&select=info,profiles(name)`);
      if (!rows.length) return json({ error: "not found" }, 404);
      return quiet(async () => {
        const info = rows[0].info || {};
        if (!MANUAL_TYPES.includes(info.type)) return;   // автоматические ошибки админам не шлём (ответ тот же, BP3)
        if (!(await claim([`i:${id}`])).size) return;
        const who = rows[0].profiles?.name ? rows[0].profiles.name + ": " : "";
        const admins = (await db("profiles?role=eq.admin&banned=is.false&select=id")).map((x: { id: string }) => x.id);
        const pics = info.images?.length ? ` 📷${info.images.length}` : "";
        await sendTo(admins, "issue", { text: clip(who + String(info.text || "")) + pics });
      });
    }
    if (action === "social") {   // заявка в друзья, принятая заявка, добавление в группу
      return quiet(async () => {
        const rows: { id: number; user_id: string; kind: string; chat_id: string | null }[] =
          await db(`sc_notifications?actor_id=eq.${uid}&created_at=gt.${ago(5 * 60e3)}&select=id,user_id,kind,chat_id`);
        // «добавил в группу» и «заявка в друзья» — не чаще раза в час на пару человек: «добавить–выгнать»
        // и «заявка–отмена» по кругу слали пуш каждый раз (круги 6 и 9); новая группа каждый раз — тоже (DJ3), поэтому без группы в ключе
        const pair = (r: { user_id: string; kind: string; chat_id: string | null }) =>
          r.kind === "added" ? `g:${uid}:${r.user_id}` : `r:${uid}:${r.user_id}`;
        const once = rows.filter((r) => r.kind === "added" || r.kind === "request");
        if (once.length) await db(`push_log?key=in.(${once.map((r) => `"${pair(r)}"`).join(",")})&at=lt.${ago(3600e3)}`, { method: "DELETE" });
        const got = await claim(rows.map((r) => `n:${r.id}`).concat(once.map(pair)));
        const used = new Set<string>();   // две группы за 5 минут — один пуш человеку
        const todo = rows.filter((r) => got.has(`n:${r.id}`) && (r.kind === "accepted" || (got.has(pair(r)) && !used.has(pair(r)) && !!used.add(pair(r)))));
        if (!todo.length) return;
        const name = await nameOf(uid);
        const chatIds = [...new Set(todo.map((r) => r.chat_id).filter(Boolean))];
        const titles: Record<string, string> = {};
        if (chatIds.length) for (const c of await db(`chats?id=in.(${chatIds.join(",")})&select=id,title`)) titles[c.id] = c.title || "";
        await Promise.all(todo.map((r) => sendTo([r.user_id], r.kind, {
          name, chat: r.chat_id ? titles[r.chat_id] : null,
          url: r.kind === "added" && r.chat_id ? `#/chat/${r.chat_id}` : (r.kind === "request" ? "#/people" : `#/user/${uid}`),
        })));
      });
    }
    if (action === "message") {   // новое сообщение в чате → всем остальным участникам
      if (badId) return json({ error: "bad id" }, 400);
      return quiet(async () => {
        // служебные строки («вышел», «добавил») пушем не шлём (круг 5)
        const rows = await db(`messages?id=eq.${id}&sender_id=eq.${uid}&deleted=is.false&kind=neq.system&created_at=gt.${ago(2 * 60e3)}&select=id,chat_id,kind,body,created_at`);
        if (!rows.length) return;
        const m = rows[0];
        // всё, что не зависит друг от друга, спрашиваем у базы одновременно — так пуш уходит быстрее
        const [got, chats, members, name, recent, hereHidden, mutedRows] = await Promise.all([
          claim([`m:${m.id}`]),
          db(`chats?id=eq.${m.chat_id}&select=kind,title`),
          // не шлём тем, кто выключил уведомления чата, и тем, кто прямо сейчас сидит в этом чате (отметка here_at, живёт 25 с)
          db(`chat_members?chat_id=eq.${m.chat_id}&user_id=neq.${uid}&muted=is.false&or=(here_at.is.null,here_at.lt.%22${ago(25e3)}%22)&select=user_id`),
          nameOf(uid),
          // только ручная заявка (авто-ошибки проверки — тоже issues, но своего пуша не шлют, BM2)
          db(`issues?user_id=eq.${uid}&info->>type=in.(${MANUAL_TYPES.join(",")})&created_at=gt.${ago(2 * 60e3)}&select=id&limit=1`),
          // у кого блок с кем-то в чате, отметка «я в чате» лежит в chat_reads (круг 28, BD4); старой базе без неё — не мешаем
          db(`chat_reads?chat_id=eq.${m.chat_id}&here_at=gt.%22${ago(25e3)}%22&select=user_id`).catch(() => []),
          // «без звука» теперь тоже там (в строке участника его видели все, круг 30, BH1)
          db(`chat_reads?chat_id=eq.${m.chat_id}&muted=is.true&select=user_id`).catch(() => []),
          appServer(),
        ]);
        const chat = chats[0];
        if (!got.size || !chat) return;
        if (chat.kind === "support" && recent.length) return;   // «Сообщить о проблеме» уже прислало админу свой пуш
        // свой бюджет у отправителя: 6 пушей подряд, дальше 1 в 20 с (сообщения всё равно видны на сайте, проверка 28.12)
        if (!(await budget(uid, "push_msg", 6, 20))) { console.log(`message ${m.id}: бюджет отправителя исчерпан, без пуша`); return; }
        const here = new Set([...hereHidden, ...mutedRows].map((x: { user_id: string }) => x.user_id));
        await sendTo(members.map((x: { user_id: string }) => x.user_id).filter((u: string) => !here.has(u)), "message", {
          name, chat: chat.kind === "group" ? chat.title : null, support: chat.kind === "support",
          text: String(m.body || ""), mkind: m.kind, url: `#/chat/${m.chat_id}`, tag: `chat-${m.chat_id}`,
        });
        console.log(`message ${m.id}: функция ${Date.now() - t0} мс, с момента отправки ${Date.now() - new Date(m.created_at).getTime()} мс`);
      });
    }
    return json({ error: "unknown action" }, 400);
  } catch (e) {
    console.error(e);
    return json({ error: "server error" }, 500);   // подробности только в логах функции
  }
});
