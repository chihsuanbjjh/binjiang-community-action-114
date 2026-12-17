# 濱江實中｜114 學年度社區行動成果展示

獨立的 GitHub Pages 靜態網站，目前展示 30 組專案（29 組有海報，1 組待補）。

## 發布方式
在 Settings → Pages → Build and deployment 選擇 Deploy from a branch，分支 main，目錄 / (root)，按 Save。

預定網址：https://chihsuanbjjh.github.io/binjiang-community-action-114/

## 檔案結構
- index.html：頁面結構
- style.css：響應式樣式
- script.js：搜尋、篩選、詳情視窗與資料載入
- data/projects-114.json：專案資料，id 為原始順序的對應編號
- data/media.json：封面與各組圖片路徑，可填相對路徑或已確認可公開的 HTTPS 圖片網址
- images/：封面與成果海報
- CHANGELOG.md：修正紀錄

## 更新圖片
將封面上傳至 images/cover.jpg，再將 media.json 的 cover 設為 "images/cover.jpg"。各組圖片上傳至 images/114/ 後，依 projects-114.json 的 id 修改 media.json，例如 "1": ["images/114/project-01.jpg"]。可在陣列加入多張圖片。

## 資料原則
不公開學生姓名、座號、個別成績、評語及未確認授權的影片或照片。缺少的原始欄位留空，不自行補寫。原始 ATL 欄位混有 IB 學習者特質，暫時如實保留並標示。

## 本機預覽
在此資料夾執行 `python3 -m http.server 8000`，以瀏覽器開啟 http://localhost:8000/。因 JSON 透過 fetch 讀取，不建議直接雙擊 HTML 預覽。
