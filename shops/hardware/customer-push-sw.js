/* 顧客商品完成推播 service worker — 版本 2026-12-09-v23-any-page
 * 與客人頁放在同一個網站工作手套；店家看板使用獨立的 board-push-sw.js。
 * 不載入 Firebase SDK：後端（LineAll.gs）送的是「純資料」推播，這裡收到 push 事件後自己顯示通知。
 * v23：顧客推播不再因其他網站分頁在前景而略過系統通知。 */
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
    title = d.title || '🍽️ 商品好了';
    opts.body = d.body || '商品好了';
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
