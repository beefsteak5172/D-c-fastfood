# F1 訂單後台權限（卡住：缺原始碼）

狀態：卡住，未測試。訂單後台（control_board / kitchen_board / payment_board / progress 呼叫的 Apps Script）原始碼不在本 repo，無法確認或修改後端驗證，不猜測、不假造。

## 需要站長提供（先移除密鑰/密碼/金鑰值，只留變數名）
- 訂單後台 Apps Script 完整原始碼（移除密鑰值）
- Worker 程式（abei-claim-proxy，移除密鑰值）

## 拿到後驗收（只用測試部署/假資料）
1. 空白與錯誤密鑰呼叫 list_line_orders、void_line_orders、list_payment_reports、review_payment_report 均被拒。
2. line_order_status 只給訂單編號、不給查詢憑證，不回姓名/電話/品項。
3. A 帳號查/取消 B 帳號訂單失敗。
4. 匯款截圖雲端連結未登入不可看。

## 修正要求
所有管理動作後端驗證密鑰；密鑰 20 字以上亂碼定期更換；連續輸錯暫停；員工離職立即換；查單需查詢憑證；截圖不可公開瀏覽。
