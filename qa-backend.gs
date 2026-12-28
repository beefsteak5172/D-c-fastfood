/**
 * 畚旦主廚的廚藝站 Q&A 討論區後端（Google Apps Script + Google 試算表）
 *
 * 一次性部署步驟（站長做一次就好）：
 * 1. 開 https://script.google.com → 新增專案 → 把這整份貼進去存檔。
 * 2. 執行一次 setup()（會自動建立試算表「畚旦主廚Q&A討論區資料」與每天清理觸發器，第一次要按授權）。
 * 3. 右上「部署」→「新增部署作業」→ 類型選「網頁應用程式」→
 *    執行身分選「我」、存取權選「所有人」→ 部署 → 複製網頁應用程式網址（.../exec）。
 * 4. 把網址填進 qa.html 裡的 QA_API_URL，重新推上 GitHub，討論區就活了。
 *
 * 功能：提問、回答、按「有幫助」、檢舉（只標記待審，由站長決定下架）、
 *       伺服器端擋連結/QR/LINE/電話/推銷字眼、只保留 3 天（每天自動清空過期）。
 * 管理員刪文：POST action=adminDelete&id=...&key=管理員密鑰
 *   （密鑰在 setup() 時自動產生，存在指令碼屬性 ADMIN_KEY，可在專案設定查看/修改）
 */

var MAX_AGE_MS = 3 * 24 * 60 * 60 * 1000; // 只保留 3 天
var REPORT_HIDE_THRESHOLD = Infinity;     // F2：檢舉只標待審，不自動下架
var QA_CATS = ['配方問題','創業問題','弱勢與生活料理','其他問題'];
var GLOBAL_PER_MIN = 30; // 全站每分鐘寫入上限
var SHEET_NAME = '畚旦主廚Q&A討論區資料';

// ---------- 內容過濾（伺服器端，客人改前端也擋得住） ----------
var BLOCK_PATTERNS = [
  /https?:\/\//i, /www\./i, /\b[a-z0-9-]+\.(com|net|org|tw|io|me|cc|xyz|top|shop|store|link|site|online)\b/i,
  /line\s*(id)?\s*[:：@]/i, /加\s*(我)?\s*(line|賴|好友)/i, /賴\s*(id)?\s*[:：@]/i,
  /qr\s*code/i, /掃\s*(碼|qr)/i, /私訊我/, /私下聯絡/, /加好友/,
  /0\d{2,3}[- ]?\d{3,4}[- ]?\d{3,4}/, /09\d{8}/, // 電話
  /團購|下單|訂購|限時優惠|特價中|代理加盟|招募代理|保證獲利|投資報酬|博弈|娛樂城|貸款|借錢|刷單|兼職賺錢|在家賺錢|免費領取|點擊連結|點我頭像|看我主頁/
];
function findBlock(text) {
  for (var i = 0; i < BLOCK_PATTERNS.length; i++) {
    if (BLOCK_PATTERNS[i].test(text)) return true;
  }
  return false;
}
function cleanText(s, maxLen) {
  s = String(s == null ? '' : s).replace(/<[^>]*>/g, '').trim();
  if (s.length > maxLen) s = s.slice(0, maxLen);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return s;
}

// ---------- 試算表 ----------
function getBook_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('SHEET_ID');
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) { /* fallthrough */ }
  }
  var book = SpreadsheetApp.create(SHEET_NAME);
  props.setProperty('SHEET_ID', book.getId());
  return book;
}
function getSheet_(book, name, headers) {
  var sh = book.getSheetByName(name);
  if (!sh) {
    sh = book.insertSheet(name);
    sh.appendRow(headers);
  }
  return sh;
}
function sheets_() {
  var book = getBook_();
  return {
    posts:   getSheet_(book, 'posts',   ['id', 'ts', 'cat', 'name', 'title', 'body', 'deleted']),
    replies: getSheet_(book, 'replies', ['id', 'postId', 'ts', 'name', 'body', 'deleted']),
    likes:   getSheet_(book, 'likes',   ['id', 'targetId', 'ts', 'client']),
    reports: getSheet_(book, 'reports', ['id', 'targetId', 'ts', 'reason', 'client'])
  };
}
function rows_(sh) {
  var v = sh.getDataRange().getValues();
  var out = [];
  for (var i = 1; i < v.length; i++) out.push(v[i]);
  return out;
}
function uid_() {
  return Utilities.getUuid().replace(/-/g, '').slice(0, 16);
}

// ---------- 一次性設定 ----------
function setup() {
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('ADMIN_KEY')) {
    props.setProperty('ADMIN_KEY', uid_() + uid_());
  }
  sheets_();
  var triggers = ScriptApp.getProjectTriggers();
  var has = false;
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === 'clearOld') has = true;
  }
  if (!has) {
    ScriptApp.newTrigger('clearOld').timeBased().everyDays(1).atHour(3).create();
  }
  Logger.log('設定完成。試算表已建立，每天凌晨自動清空 3 天前的討論。');
}

// ---------- 每 3 天清空（每天跑，刪掉超過 3 天的） ----------
function clearOld() {
  var cutoff = Date.now() - MAX_AGE_MS;
  var s = sheets_();
  [s.posts, s.replies, s.likes, s.reports].forEach(function (sh) {
    var v = sh.getDataRange().getValues();
    for (var i = v.length - 1; i >= 1; i--) {
      var ts = Number(v[i][sh === s.posts ? 1 : 2]) || 0;
      if (ts && ts < cutoff) sh.deleteRow(i + 1);
    }
  });
}

// ---------- 讀取 ----------
function listData_() {
  var s = sheets_();
  var cutoff = Date.now() - MAX_AGE_MS;
  var likeCount = {}, reportCount = {};
  rows_(s.likes).forEach(function (r) { likeCount[r[1]] = (likeCount[r[1]] || 0) + 1; });
  rows_(s.reports).forEach(function (r) { reportCount[r[1]] = (reportCount[r[1]] || 0) + 1; });

  var repliesByPost = {};
  rows_(s.replies).forEach(function (r) {
    var id = r[0], postId = r[1], ts = Number(r[2]);
    if (r[5] || ts < cutoff) return;
    (repliesByPost[postId] = repliesByPost[postId] || []).push({
      id: id, ts: ts, name: r[3], body: r[4],
      likes: likeCount[id] || 0, reports: reportCount[id] || 0
    });
  });

  var posts = [];
  rows_(s.posts).forEach(function (r) {
    var id = r[0], ts = Number(r[1]);
    if (r[6] || ts < cutoff) return;
    var reps = (repliesByPost[id] || []).sort(function (a, b) { return a.ts - b.ts; });
    posts.push({
      id: id, ts: ts, cat: r[2], name: r[3], title: r[4], body: r[5],
      likes: likeCount[id] || 0, reports: reportCount[id] || 0, replies: reps
    });
  });

  // 熱門置頂：有幫助數 + 回答數最高的前 3 則（至少 1 個有幫助或 2 則回答）置頂，其餘新到舊
  posts.sort(function (a, b) { return b.ts - a.ts; });
  var hot = posts.filter(function (p) { return p.likes >= 1 || p.replies.length >= 2; })
    .sort(function (a, b) {
      return (b.likes + b.replies.length) - (a.likes + a.replies.length);
    }).slice(0, 3);
  var hotIds = {};
  hot.forEach(function (p) { p.hot = true; hotIds[p.id] = true; });
  var rest = posts.filter(function (p) { return !hotIds[p.id]; });
  return { ok: true, now: Date.now(), posts: hot.concat(rest) };
}

// ---------- 寫入 ----------
function rateLimit_(client) {
  if (!client) return true; // F2：沒有 client 一律拒絕
  var cache = CacheService.getScriptCache();
  var key = 'rl_' + client;
  if (cache.get(key)) return true;
  cache.put(key, '1', 20); // 同一裝置 20 秒只能送一則
  return false;
}
function markDeleted_(sh, id, deletedCol) {
  var v = sh.getDataRange().getValues();
  for (var i = 1; i < v.length; i++) {
    if (v[i][0] === id) { sh.getRange(i + 1, deletedCol).setValue(1); return true; }
  }
  return false;
}

function globalLimit_() {
  var cache = CacheService.getScriptCache();
  var key = 'qa_global_' + Math.floor(Date.now() / 60000);
  var n = Number(cache.get(key) || 0) + 1;
  cache.put(key, String(n), 70);
  return n > GLOBAL_PER_MIN;
}
function workerGate_(p) {
  var props = PropertiesService.getScriptProperties();
  var secret = props.getProperty('WORKER_SECRET');
  if (secret && p.workerSecret !== secret) return '請由網站送出。';
  if (secret && p.workerSecret === secret) return ''; // Worker 已驗 Turnstile（token 只能驗一次，不重驗）
  var ts = props.getProperty('TURNSTILE_SECRET');
  if (ts) {
    if (!p.turnstileToken) return '請完成驗證再送出。';
    try {
      var res = UrlFetchApp.fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'post', payload: { secret: ts, response: String(p.turnstileToken) }, muteHttpExceptions: true });
      if (!JSON.parse(res.getContentText()).success) return '驗證未通過，請再試一次。';
    } catch (e) { return '驗證服務忙碌，請稍後再試。'; }
  }
  return '';
}
function doGet(e) {
  return json_(listData_());
}

function doPost(e) {
  var p = (e && e.parameter) || {};
  var action = p.action || '';
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var s = sheets_();
    var client = cleanText(p.client, 64);

    if (action === 'post' || action === 'reply') {
      var gate = workerGate_(p); if (gate) return json_({ ok: false, error: gate });
      if (!client) return json_({ ok: false, error: '資料不完整。' });
      if (globalLimit_()) return json_({ ok: false, error: '現在送出的人很多，請等一分鐘再試。' });
      if (rateLimit_(client)) return json_({ ok: false, error: '送太快了，請等 20 秒再送。' });
      var name = cleanText(p.name, 20) || '熱心朋友';
      var body = cleanText(p.body, 1000);
      if (!body) return json_({ ok: false, error: '內容不能空白。' });
      if (findBlock(name + ' ' + body + ' ' + (p.title || '') + ' ' + (p.cat || ''))) {
        return json_({ ok: false, error: '內容含有連結、LINE、電話或推銷字眼，討論區只能用文字討論喔。' });
      }
      if (action === 'post') {
        var title = cleanText(p.title, 80);
        if (!title) return json_({ ok: false, error: '請填菜名或主題。' });
        var cat = cleanText(p.cat, 20); if (QA_CATS.indexOf(cat) < 0) cat = '其他問題';
        s.posts.appendRow([uid_(), Date.now(), cat, name, title, body, '']);
      } else {
        var postId = cleanText(p.postId, 32);
        if (!postId) return json_({ ok: false, error: '找不到要回答的問題。' });
        s.replies.appendRow([uid_(), postId, Date.now(), name, body, '']);
      }
      return json_({ ok: true });
    }

    if (action === 'like') {
      var targetId = cleanText(p.targetId, 32);
      if (!targetId || !client) return json_({ ok: false, error: '資料不完整。' });
      var dup = rows_(s.likes).some(function (r) { return r[1] === targetId && r[3] === client; });
      if (!dup) s.likes.appendRow([uid_(), targetId, Date.now(), client]);
      return json_({ ok: true });
    }

    if (action === 'report') {
      var rid = cleanText(p.targetId, 32);
      if (!rid || !client) return json_({ ok: false, error: '資料不完整。' });
      var rdup = rows_(s.reports).some(function (r) { return r[1] === rid && r[4] === client; });
      if (!rdup) s.reports.appendRow([uid_(), rid, Date.now(), cleanText(p.reason, 100), client]);
      return json_({ ok: true, message: '謝謝你的檢舉，保護自己也保護別人。我們會查看處理。' });
    }

    if (action === 'adminDelete') {
      var key = PropertiesService.getScriptProperties().getProperty('ADMIN_KEY');
      if (!key || p.key !== key) return json_({ ok: false, error: '密鑰不對。' });
      var did = cleanText(p.id, 32);
      var done = markDeleted_(s.posts, did, 7) || markDeleted_(s.replies, did, 6);
      return json_({ ok: done });
    }

    return json_({ ok: false, error: '不支援的動作。' });
  } catch (err) {
    return json_({ ok: false, error: '系統忙碌，請稍後再試。' });
  } finally {
    lock.releaseLock();
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
