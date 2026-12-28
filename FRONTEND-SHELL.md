# 前端只有畫面（2026-12-28）

分支 `frontend-shell-2026-12-28`（main `a79b6a0` 開出）。**未合併、未部署。**
後端程式含公式與內容資料，只放私人包，**不 push 公開 repo**（push 了等於沒搬）。

## 每個工具狀態
| 工具 | commit | 狀態 | 證據 |
|---|---|---|---|
| A 點餐機 | — | 卡住 | Muse Space 原始碼不在 repo，分支改不到；直接改會動線上私人版。拿法：另建測試副本或匯出原始碼 |
| B 記帳本 | — | 卡住 | 同 A（ledgerSummary 後端計算已存在，前端在 Space） |
| C 損益 | 0d2d35f | 完成未測 | 假後端 9+4 組全過；內容/計算/資格搬後端，本機認證與寫死體驗帳密拿掉，key 不變匯出入保留 |
| D 配方表 | e02fbcc | 完成未測 | 同上；示範配方/材料預設搬後端，本機 3 個月判斷拿掉 |
| K01–K27、K30–K35 | 64c50fe | 完成未測 | kt13，假後端 67 checks 全過；MODS/統計/警示/串聯搬後端，離線放行刪掉，key 不變。未帶入 fix-cloud |
| K28 排班 | 2e48a98 | 完成未測 | kr12，假後端測試全過（K28/K29 合計 46/46）；內容/計算搬後端 |
| K29 物料 | 6afbe614 | 完成未測 | km11，同上；計算與舊公式一致 |
| 訂單三看板 | — | 卡住 | 後端 Apps Script 原始碼不在 repo（F1）。拿法：script.google.com 複製程式遮密鑰交回 |
| 公開頁 recipes/risk/sop/soc/qa/signup/claim/kitchen-tools | — | 待我同意 | 公益公開內容留前端；qa/signup 資料過濾已在後端。recipes 生活幫手小工具計算在前端，要搬另開一輪 |
| 每店範本 qr/shop-cost/kiosk/ledger/order | — | 完成未測 | 密碼與金額重算已在店家自己後端範本，菜單是店家資料 |

後端私人包：合併版 worker.js（C/D+K01–K35+領用代理，每請求逐次 check 驗資格、無快取、
體驗/正式型別相符、體驗 record 擋、前端無密鑰），語法與假上游煙霧測試通過
（C/K01/K28 內容 200、無憑證 403、check 逐次計數）。真部署、真 LINE、真機：**未測試**。

## 留前端清單（不重要、畫面/格式）
版面/CSS/全螢幕/浮水印/擋右鍵、金額日期格式化、搜尋篩選渲染、CSV/JSON 匯出入格式與下載、
列印、複製文字組裝（數字來自後端）、本機紀錄存取（key 不變）、token 存取、
擋住畫面 UI（匯出備份＋重新領用）、體驗閒置登出畫面行為、CLAIM_CODES 對照（後端另驗成對）。

## 斷網會失效
內容載入、所有計算、雲端紀錄、領用/體驗確認：斷網不能用，停擋住畫面。
斷網還能：匯出本機備份 JSON。舊離線 7 天放行已刪，這是代價。

## 手動步驟（一步一個動作，後端新測試部署）
1. 開 dash.cloudflare.com 登入。
2. 左邊點 Workers & Pages。
3. 點 Create，選 Worker，名稱 abei-tool-shell-test，點 Deploy。
4. 點 Edit code，貼私人包 worker.js 全部，點 Deploy。
5. 點 Settings → Variables，新增 UPSTREAM_APPS_URL，值填領用 Apps Script 網址。
6. 把新 Worker 網址貼回對話（網址不是密鑰；密碼金鑰不要貼）。
7. 我改前端 BACKEND_URL（C/D 佔位與 K/K28/K29 網址）＋CSP，假資料驗收後你手機測。

## 切換（測通、同意後）
1. 後端先部署測通（順序不可顛倒，前端先上會全擋）。
2. 合併分支到 main，Pages 更新。
3. 手機無痕測 C/D/K/K28/K29：正式、體驗、斷網只剩匯出、舊紀錄還在、匯出一致。
4. 觀察一天，再決定線上 Worker 是否換新版（另行同意）。

## 退回
1. 單一工具壞：只 revert 該工具 commit。
2. 整批壞：revert 合併 commit，Pages 回舊版，本機紀錄不受影響。
3. 後端壞：前端網址改回舊 abei-claim-proxy；測試 Worker 刪掉，線上沒動過。

## 卡住/待確認
- A/B 原始碼、訂單後台原始碼（拿法見上表）。
- 上游 check 須確認唯讀不扣體驗次數；若會扣，Apps 需新增唯讀驗證 action。
- 體驗計算核銷：C/D 體驗 calc 在 Worker 算，憑證核銷靠 check 拒已用；部署時須真機驗一次體驗憑證不能重複用，若可重複，Apps 需加 trialRedeem。
- 每請求驗增加 Apps check 量與延遲，測試部署量測配額；toolStats 整包紀錄接近上限時注意 2.5M body 上限。
- C/D 既有使用者改走領用憑證，上線前確認領用流程發得出正式憑證，否則被擋（仍可匯出）。

## 2026-12-28 六項追加（未合併、未部署）
1. 私人包壓縮檔另行交付（不 push 公開 repo）；已掃描無密碼/金鑰，寫死的 Apps Script 網址已移除，改由變數提供。狀態：完成未測（真部署未測）。
2. K/K28/K29 與 C/D 統一改用測試後端佔位網址，集中設定在 `backend-config.js`（唯一一處）；各頁 CSP 同步佔位網域；版本 kt14/kr13/km12。部署後只改 backend-config.js 一行＋各頁 CSP 網域。狀態：完成未測。
3. 後端 check 是否扣體驗次數、同一體驗憑證能否重複用：**未確認**。本機舊版 Apps Script 的 check 只讀不扣、體驗憑證同日同工具可重複用；但已部署的一次憑證修補若照做，check 會核銷，殼版每請求 check 會在第二次被擋。兩者不一致且手上沒有部署版原始碼，不可猜。拿法：script.google.com 開領用專案→左邊檔案逐一複製（遮 HASH_SALT/金鑰值）→另看「部署→管理部署作業」目前版本號→交回比對；或真機用一次體驗憑證連續操作兩次看第二次是否被擋（會用掉體驗次數）。狀態：卡住（缺部署版原始碼）。
4. fix-cloud 防覆蓋已併入殼版 kitchen-tool（逐模組時間戳、衝突保留兩份、覆蓋前自動備份+還原、匯入/刪除/復原更新時間）；重跑 6 步重現共 16 項全過。狀態：完成未測（實機未測）。
5. 手動步驟見下；Worker 變數只有一個名稱：`UPSTREAM_APPS_URL`（不要把值貼對話）。
6. A、B 先不動。狀態：待我同意（維持卡住）。

## 手動步驟（一步一個動作）
1. 開 dash.cloudflare.com，登入。
2. 左邊點 Workers & Pages。
3. 點 Create。
4. 選 Worker。
5. 名稱填 abei-tool-shell-test。
6. 點 Deploy。
7. 點 Edit code。
8. 把私人包 worker.js 全部貼上，取代原內容。
9. 點 Deploy。
10. 回 Worker 頁，點 Settings。
11. 點 Variables and Secrets。
12. 新增變數，名稱填 UPSTREAM_APPS_URL。
13. 值填領用 Apps Script 的 exec 網址（自己填，不要貼對話）。
14. 點 Save / Deploy。
15. 把新 Worker 網址貼回對話（只有網址，不是密鑰）。
16. 我改 backend-config.js 與各頁 CSP，假資料驗收後回報。
