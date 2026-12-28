# F9 Firebase 金鑰限制（待站長在主控台操作，未測試）
Firebase 網頁金鑰公開屬正常，須限制：
1. Google Cloud Console → API 和服務 → 憑證 → 選該瀏覽器金鑰。
2. 應用程式限制：HTTP 參照網址，只加本站網域（beefsteak5172.github.io/*）與需要的本機測試網址。
3. API 限制：只勾實際用到的 API（Firebase Cloud Messaging / Installations 等），其餘不開。
4. Firebase Console → 專案設定確認只啟用 Messaging；Firestore/Storage 若沒用就關閉或規則設 deny all。
5. 改完用真手機測推播通知是否還到。

