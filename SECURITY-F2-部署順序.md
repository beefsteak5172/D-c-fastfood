# F2 部署順序（避免中途全部無法發文）
1. 先部署 security-worker.js 到 Cloudflare，設定 TURNSTILE_SECRET、WORKER_SECRET、QA_GAS_URL、SIGNUP_GAS_URL（此時後端尚未設 WORKER_SECRET，直連仍可運作）。
2. 網頁填 Worker URL 與 Turnstile site key（qa.html、signup.html），推送並確認正常客人能送出（經 Worker）。
3. 最後才在 Apps Script 後端（qa-backend、Code.gs）指令碼屬性設 WORKER_SECRET（與 Worker 相同）並更新部署新版本（網址不變）。
4. 驗收：經 Worker 發文成功；直連後端無 workerSecret 被拒；無 Turnstile token 被拒。
注意：順序不可顛倒。先設後端密鑰而 Worker/網頁未就緒，會全部無法發文。
