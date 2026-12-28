/**
 * 畚旦主廚的廚藝站「熱食接力」報名後端（Google Apps Script + Google 試算表）
 *
 * 一次性部署步驟（站長做一次就好）：
 * 1. 開 https://script.google.com → 新增專案 → 把這整份貼進去存檔（檔名 Code.gs）。
 * 2. 執行一次 setup()（自動建立試算表「熱食接力報名資料」，第一次要按授權）。
 * 3. 右上「部署」→「新增部署作業」→ 類型選「網頁應用程式」→
 *    執行身分選「我」、存取權選「所有人」→ 部署 → 複製網頁應用程式網址（.../exec）。
 * 4. 把網址填進 signup.html 裡的 SIGNUP_API_URL，重新推上 GitHub，報名就活了。
 *
 * 管理者審核：打開試算表「signups」工作表，在「公開核准」欄打勾（TRUE），
 *   該筆才會出現在網頁名單。聯絡方式永遠不會回傳到網頁。
 * 累積人數：以聯絡方式去重計算，同一人重複報名不重複計算；名單不清空。
 * 取消／刪除個資：報名者用暱稱＋聯絡方式在 signup.html 自行取消或刪除全部資料。
 * 防垃圾：蜜罐欄位、填表時間檢查、同一聯絡方式 20 秒限送一次、欄位長度與格式驗證。
 * 防試算表公式注入：所有寫入文字若以 = + - @ 開頭，自動加單引號前綴。
 */

var SHEET_NAME = '熱食接力報名資料';
var START_DATE = '2027-03-01';
var ROLES = ['主煮', '幫手', '候補'];

// ---------- 工具 ----------
function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
function cleanText_(s, maxLen) {
  s = String(s == null ? '' : s).replace(/<[^>]*>/g, '').trim();
  if (s.length > maxLen) s = s.slice(0, maxLen);
  return s;
}
// 防公式注入：= + - @ 開頭加單引號
function safeCell_(s) {
  s = String(s == null ? '' : s);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return s;
}
function normContact_(s) {
  return cleanText_(s, 60).toLowerCase().replace(/^'/, '').replace(/[\s\-()]/g, '');
}
function validDate_(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  if (s < START_DATE) return false;
  var p = s.split('-');
  var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  return d.getFullYear() === Number(p[0]) && d.getMonth() === Number(p[1]) - 1 && d.getDate() === Number(p[2]);
}
function uid_() {
  return Utilities.getUuid().replace(/-/g, '').slice(0, 16);
}

// ---------- 試算表 ----------
var HEADERS = ['id', '報名時間', '暱稱', '聯絡方式(不公開)', '日期', '角色', '預計餐點', '預計份數', '公開核准', '狀態', '取消碼雜湊(不公開)'];
function getBook_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('SIGNUP_SHEET_ID');
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) { /* fallthrough */ }
  }
  var book = SpreadsheetApp.create(SHEET_NAME);
  props.setProperty('SIGNUP_SHEET_ID', book.getId());
  return book;
}
function getSheet_() {
  var book = getBook_();
  var sh = book.getSheetByName('signups');
  if (!sh) {
    sh = book.insertSheet('signups');
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    // 公開核准欄（I）設為核取方塊
    sh.getRange('I2:I1000').insertCheckboxes();
    sh.getRange('D2:D1000').setNumberFormat('@'); // F4 聯絡方式純文字，保留開頭 0
  }
  try { sh.getRange('D2:D1000').setNumberFormat('@'); } catch (e) {}
  return sh;
}

// ---------- 一次性設定 ----------
function setup() {
  var sh = getSheet_();
  Logger.log('試算表已建立：' + getBook_().getUrl());
  Logger.log('工作表 signups 已就緒，公開核准欄打勾後才會公開到網頁。');
  return sh.getName();
}

// ---------- 讀取公開名單（永遠不回傳聯絡方式） ----------
function doGet(e) {
  try {
    var action = (e && e.parameter && e.parameter.action) || 'list';
    if (action !== 'list') return jsonOut_({ ok: false, error: '未知操作' });
    var sh = getSheet_();
    var values = sh.getDataRange().getValues();
    var roster = [];
    var people = {}; // 累積人數：聯絡方式去重（取消者不計）
    for (var i = 1; i < values.length; i++) {
      var r = values[i];
      var status = String(r[9] || 'active');
      if (status === 'cancelled' || status === 'deleted') continue;
      var approved = (r[8] === true || String(r[8]).toUpperCase() === 'TRUE');
      if (!approved) continue;
      var contactKey = normContact_(r[3]);
      if (contactKey) people[contactKey] = true; // F3：累積只算已核准
      var dateStr = r[4] instanceof Date
        ? Utilities.formatDate(r[4], 'Asia/Taipei', 'yyyy-MM-dd')
        : String(r[4]);
      roster.push({
        nickname: String(r[2]),
        date: dateStr,
        role: String(r[5]),
        meal: String(r[6]),
        portions: Number(r[7]) || 100
      });
    }
    roster.sort(function (a, b) { return a.date < b.date ? -1 : (a.date > b.date ? 1 : 0); });
    return jsonOut_({ ok: true, count: Object.keys(people).length, roster: roster });
  } catch (err) {
    return jsonOut_({ ok: false, error: '讀取失敗，請稍後再試' });
  }
}

// ---------- 送出：報名 / 取消 / 刪除個資 ----------
function doPost(e) {
  try {
    var body = {};
    try { body = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) {
      return jsonOut_({ ok: false, error: '資料格式錯誤' });
    }
    if (body.action === 'signup') return signup_(body);
    if (body.action === 'cancel') return cancel_(body, false);
    if (body.action === 'deleteAll') return cancel_(body, true);
    return jsonOut_({ ok: false, error: '未知操作' });
  } catch (err) {
    return jsonOut_({ ok: false, error: '處理失敗，請稍後再試' });
  }
}

function cancelCodeHash_(code) {
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(code), Utilities.Charset.UTF_8);
  return bytes.map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
}
function globalLimit_() {
  var cache = CacheService.getScriptCache();
  var key = 'signup_global_' + Math.floor(Date.now() / 60000);
  var n = Number(cache.get(key) || 0) + 1;
  cache.put(key, String(n), 70);
  return n > 30;
}
function turnstileGate_(body) {
  var ws = PropertiesService.getScriptProperties().getProperty('WORKER_SECRET');
  if (ws && body.workerSecret !== ws) return '請由網站送出';
  if (ws && body.workerSecret === ws) return ''; // Worker 已驗 Turnstile（token 只能驗一次，不重驗）
  var ts = PropertiesService.getScriptProperties().getProperty('TURNSTILE_SECRET');
  if (!ts) return '';
  if (!body.turnstileToken) return '請完成驗證再送出';
  try {
    var res = UrlFetchApp.fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'post', payload: { secret: ts, response: String(body.turnstileToken) }, muteHttpExceptions: true });
    return JSON.parse(res.getContentText()).success ? '' : '驗證未通過，請再試一次';
  } catch (e) { return '驗證服務忙碌，請稍後再試'; }
}
function signup_(body) {
  // 防垃圾：蜜罐 + 填太快
  if (body.website) return jsonOut_({ ok: true }); // 機器人，假裝成功不寫入
  var gate = turnstileGate_(body); if (gate) return jsonOut_({ ok: false, error: gate });
  if (globalLimit_()) return jsonOut_({ ok: false, error: '現在報名的人很多，請等一分鐘再試' });
  if (body.elapsedMs != null && Number(body.elapsedMs) < 3000) {
    return jsonOut_({ ok: false, error: '送出太快了，請確認內容後再送一次' });
  }
  var nickname = cleanText_(body.nickname, 30);
  var contact = cleanText_(body.contact, 60);
  var role = cleanText_(body.role, 10);
  var meal = cleanText_(body.meal, 60);
  var portions = Number(body.portions);
  var dates = Array.isArray(body.dates) ? body.dates : [];

  if (!nickname || !contact || !meal) return jsonOut_({ ok: false, error: '暱稱、聯絡方式、預計餐點都要填' });
  if (ROLES.indexOf(role) < 0) return jsonOut_({ ok: false, error: '角色請選主煮／幫手／候補' });
  if (!(portions >= 1 && portions <= 500)) return jsonOut_({ ok: false, error: '預計份數請填 1 到 500' });
  if (!body.agreeRules || !body.agreeContact) return jsonOut_({ ok: false, error: '兩個同意勾選都要勾' });
  if (!dates.length || dates.length > 31) return jsonOut_({ ok: false, error: '請選 1 到 31 天可值班日期' });
  for (var i = 0; i < dates.length; i++) {
    if (!validDate_(String(dates[i]))) return jsonOut_({ ok: false, error: '日期不正確，活動籌備中，暫定 2027 年 3 月 1 號開始' });
  }
  // 推銷／連結擋下（暱稱與餐點不該出現）
  if (/https?:\/\/|www\.|qr\s*code|加\s*(line|賴|好友)/i.test(nickname + ' ' + meal)) {
    return jsonOut_({ ok: false, error: '暱稱和餐點請勿放連結或推銷內容' });
  }
  // 同一聯絡方式 20 秒限送一次
  var cache = CacheService.getScriptCache();
  var key = 'signup_' + Utilities.base64EncodeWebSafe(normContact_(contact)).slice(0, 40);
  if (cache.get(key)) return jsonOut_({ ok: false, error: '剛送出過，請等 20 秒再試' });
  cache.put(key, '1', 20);

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = getSheet_();
    var values = sh.getDataRange().getValues();
    var existing = {}; // 同人同日同角色不重複寫
    for (var r = 1; r < values.length; r++) {
      if (String(values[r][9] || 'active') !== 'active') continue;
      var dStr = values[r][4] instanceof Date
        ? Utilities.formatDate(values[r][4], 'Asia/Taipei', 'yyyy-MM-dd')
        : String(values[r][4]);
      existing[normContact_(values[r][3]) + '|' + dStr + '|' + String(values[r][5])] = true;
    }
    var now = new Date();
    var added = 0;
    var cancelCode = uid_().slice(0, 10).toUpperCase();
    var prevCode = cleanText_(body.prevCancelCode, 32).toUpperCase();
    if (prevCode) {
      for (var pv = 1; pv < values.length; pv++) {
        if (normContact_(values[pv][3]) === contact && values[pv][10] &&
            String(values[pv][10]) === cancelCodeHash_(prevCode)) { cancelCode = prevCode; break; }
      }
    }
    dates.forEach(function (d) {
      d = String(d);
      if (existing[normContact_(contact) + '|' + d + '|' + role]) return;
      sh.appendRow([
        uid_(), now, safeCell_(nickname), "'" + safeCell_(contact), d, // F4 純文字前綴
        role, safeCell_(meal), portions, false, 'active', cancelCodeHash_(cancelCode)
      ]);
      added++;
    });
    if (!added) return jsonOut_({ ok: false, error: '這些日期你已經報名過了，不用重複送' });
    return jsonOut_({ ok: true, added: added, cancelCode: cancelCode });
  } finally {
    lock.releaseLock();
  }
}

function cancel_(body, deleteAll) {
  var gate = turnstileGate_(body); if (gate) return jsonOut_({ ok: false, error: gate });
  var nickname = cleanText_(body.nickname, 30);
  var contact = normContact_(body.contact);
  var date = String(body.date || '');
  var cancelCode = cleanText_(body.cancelCode, 32).toUpperCase();
  if (!nickname || !contact || !cancelCode) return jsonOut_({ ok: false, error: '請填暱稱、聯絡方式和報名時給你的取消碼' });
  if (!deleteAll && !validDate_(date)) return jsonOut_({ ok: false, error: '請選要取消的日期' });

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = getSheet_();
    var values = sh.getDataRange().getValues();
    // 先驗證：取消碼須對上同聯絡方式任一筆（舊報名無取消碼不放行，待站長選方案，見 SECURITY-F3.md）
    var verified = false;
    for (var v = 1; v < values.length; v++) {
      if (normContact_(values[v][3]) === contact && values[v][10] &&
          String(values[v][10]) === cancelCodeHash_(cancelCode)) { verified = true; break; }
    }
    if (!verified) return jsonOut_({ ok: false, error: '找不到符合的報名，請確認暱稱、聯絡方式和取消碼與報名時相同' });
    var changed = 0;
    for (var i = 1; i < values.length; i++) {
      var r = values[i];
      if (normContact_(r[3]) !== contact) continue;
      if (!r[10] || String(r[10]) !== cancelCodeHash_(cancelCode)) continue; // 只處理取消碼雜湊相符的列
      var dStr = r[4] instanceof Date
        ? Utilities.formatDate(r[4], 'Asia/Taipei', 'yyyy-MM-dd')
        : String(r[4]);
      if (deleteAll) {
        if (String(r[9] || 'active') === 'deleted' && !r[2] && !r[3]) continue;
        // 只刪取消碼相符列（所有日期/角色/暱稱寫法），個資欄全清
        sh.getRange(i + 1, 3).setValue('');
        sh.getRange(i + 1, 4).setValue('');
        sh.getRange(i + 1, 7).setValue('');
        sh.getRange(i + 1, 9).setValue(false);
        sh.getRange(i + 1, 10).setValue('deleted');
        sh.getRange(i + 1, 11).setValue('');
      } else {
        if (String(r[9] || 'active') !== 'active') continue;
        if (String(r[2]) !== nickname) continue;
        if (dStr !== date) continue;
        sh.getRange(i + 1, 9).setValue(false);
        sh.getRange(i + 1, 10).setValue('cancelled');
      }
      changed++;
    }
    if (!changed) return jsonOut_({ ok: false, error: '找不到符合的報名，請確認暱稱和聯絡方式與報名時相同' });
    var noCode = 0;
    if (deleteAll) {
      for (var n = 1; n < values.length; n++) {
        if (normContact_(values[n][3]) === contact && !values[n][10] &&
            !(String(values[n][9] || 'active') === 'deleted' && !values[n][2] && !values[n][3])) noCode++;
      }
    }
    return jsonOut_({ ok: true, changed: changed, deleted: deleteAll ? changed : 0,
      remainingNoCode: noCode,
      message: deleteAll ? ('已刪除 ' + changed + ' 筆。' + (noCode ? '另有 ' + noCode + ' 筆沒有取消碼，未刪除，請本人聯絡站長處理。' : '')) : '' });
  } finally {
    lock.releaseLock();
  }
}
