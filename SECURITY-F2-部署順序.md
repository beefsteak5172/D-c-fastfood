# F2 部署順序（避免中途全部無法發文）
用戶定版順序：備份 → 合併 → 立刻更新 Code.gs、qa-backend.gs（不設 WORKER_SECRET、TURNSTILE_SECRET）→ 部署 Worker → 網頁填網址與 site key 並測試 → 最後後端設 WORKER_SECRET。

1. 備份：記下 main commit、各 Apps Script 部署版本，試算表各複製一份。
2. 合併 security-f1-f11-2026-12-28 到 main，核實 GitHub Pages 更新。
3. 立刻更新 Apps Script（編輯原部署、新版本、網址不變）：Code.gs、qa-backend.gs。此時不設 WORKER_SECRET、不設 TURNSTILE_SECRET，直連與舊網頁仍可運作。
4. 部署 security-worker.js 到 Cloudflare，設定 TURNSTILE_SECRET、WORKER_SECRET、QA_GAS_URL、SIGNUP_GAS_URL（值不寫進 repo）。此時後端尚未設 WORKER_SECRET，不會中斷。
5. 網頁填 Worker URL 與 Turnstile site key（qa.html、signup.html），推送並用假資料確認正常客人能送出（經 Worker）。測不過停在這步，不要往下設後端密鑰。
6. 最後才在 Apps Script 後端（qa-backend、Code.gs）指令碼屬性設 WORKER_SECRET（與 Worker 相同），各更新部署新版本（網址不變）。
7. 驗收：經 Worker 發文／報名成功；直連後端無 workerSecret 被拒；無 Turnstile token 被拒；檢舉只標待審不自動下架。
注意：順序不可顛倒。先設後端密鑰而 Worker／網頁未就緒，會全部無法發文。
退回：網頁 revert 合併；Apps Script 切回上一版；Worker 切回上一版或先拿掉後端 WORKER_SECRET 恢復直連。
