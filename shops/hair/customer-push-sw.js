self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('push', function (e) {
  var p = {};
  try { p = e.data ? e.data.json() : {}; }
  catch (err) { try { p = { data: { body: e.data.text() } }; } catch (err2) {} }
  // FCM 網頁推播的內容在 p.data（有些包法會放在 p.notification），兩邊都收
  var d = Object.assign({}, p.notification || {}, p.data || {});
  var title = d.title || '🔔 新訂單';
  var opts = {
    body: d.body || '請看訂單看板',
    tag: d.tag || 'board',
    renotify: true,              // 同一個 tag 再來一則也要再響一次
    requireInteraction: true,    // 通知會一直留著，直到點掉
    silent: false,
    timestamp: Date.now(),
    vibrate: [300, 150, 300, 150, 300],
    data: { url: d.url || '' }
  };
  // 客人推播（kind=cust）：不論目前前景是哪個同站頁面，都顯示系統通知。
  // store/kiosk 等頁面沒有訂單輪詢；若因任一分頁在前景就跳過，客人會漏掉通知。
  if (d.kind === 'cust') {
    title = d.title || '🍽️ 服務好了';
    opts.body = d.body || '服務好了';
    opts.tag = d.tag || 'cust';
    opts.renotify = false;
    e.waitUntil(self.registration.showNotification(title, opts));
    return;
  }
  e.waitUntil(self.registration.showNotification(title, opts));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || self.registration.scope;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) { if ('focus' in list[i]) return list[i].focus(); }
    return self.clients.openWindow(url);
  }));
});