/* 訂單看板推播 service worker — 版本 2026-12-03-v21-custpush（店家看板＋客人共用）
 * 放在看板頁（kitchen_board.html）同一個資料夾。
 * 不載入 Firebase SDK：後端（LineAll.gs）送的是「純資料」推播，這裡收到 push 事件後自己顯示通知。 */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('push', function (e) {
  var p = {};
  try { p = e.data ? e.data.json() : {}; }
  catch (err) { try { p = { data: { body: e.data.text() } }; } catch (err2) {} }
  // FCM 網頁推播的內容在 p.data（有些包法會放在 p.notification），兩邊都收
  var d = Object.assign({}, p.notification || {}, p.data || {});
  var title = d.title || '🔔 新訂單';
  // v21：客人推播（kind=cust）—— 客人的頁面正開著且在前景時，頁面自己會響鈴，這裡不再重複跳通知
  if (d.kind === 'cust') {
    e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) { if (list[i].visibilityState === 'visible' && list[i].focused) return; }
      return self.registration.showNotification(title, {
        body: d.body || '餐點好了', tag: d.tag || 'cust', renotify: true, requireInteraction: true,
        vibrate: [300, 150, 300, 150, 300], data: { url: d.url || '' }
      });
    }));
    return;
  }
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || '請看訂單看板',
    tag: d.tag || 'board',
    renotify: true,              // 同一個 tag 再來一則也要再響一次
    requireInteraction: true,    // 通知會一直留著，直到店員點掉
    vibrate: [300, 150, 300, 150, 300],
    data: { url: d.url || '' }
  }));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || self.registration.scope;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) { if ('focus' in list[i]) return list[i].focus(); }
    return self.clients.openWindow(url);
  }));
});
