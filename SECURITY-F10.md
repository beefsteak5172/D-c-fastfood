# F10 公開檔案引用清單（更正版，待同意才刪，未刪）
更正：上一版「cola-test.txt 無引用、shorts64 無引用」錯誤，實際引用如下（grep html/js/py，排除 shorts64/ 與 player-test/ 本身）：
- cola-test.txt（2.3MB）：被 player-test2.html:40 `fetch('cola-test.txt')` 引用。刪 txt 前須先刪/改 player-test2.html。
- cola-test.mp4（1.7MB）：站內 html/js/py 無引用（grep 0）。
- shorts64/（57MB，55 個 .txt）：被 push_all.py:5 `paths=[f'shorts64/{p}.txt' ...]` 引用（本機推送腳本，非網站頁面）。刪前確認該腳本是否還要用。
- player-test.html（24K）/ player-test2.html（20K）/ player-drive-test.html（20K）/ player-ia-test.html（24K）：無其他頁引用；player-test2.html 本身引用 cola-test.txt（見上）。
- player-test/（3.0MB：cola-480.mp4、cola-540.mp4、cola-frame.jpg、compress_all_947.py）：無其他頁引用。
刪除需站長同意；刪檔後 Git 歷史仍保留，敏感需另清歷史。需要保護的內容改由後端驗證後提供，不放公開 repo。
