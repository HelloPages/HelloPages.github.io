# 2026 三星尾牙相簿

網址：<https://hellopages.github.io/weiya2026/>

照「金鈎盃相簿」同一套模式做的純靜態相簿：照片、影片放在 Google Drive 的 `202611-三星尾牙` 資料夾，網站只存檔案 ID，用 Drive 的縮圖、播放器與下載連結顯示。

## 檔案

| 檔案 | 用途 |
|---|---|
| `index.html` | 介面：密碼、分類、照片牆、放大檢視、影片播放、下載、10 套配色 |
| `site-config.js` | 標題文字、配色，以及**加密過的媒體清單**（由工具產生，不要手改） |
| `tools/album-vault.mjs` | 把清單加密成 `site-config.js`，或解密回 JSON |

## 和金鈎盃模板不同的地方

- **清單有加密**：這個 Repo 是公開的，所以 Drive 檔案 ID 用相簿密碼加密（PBKDF2-SHA256 → AES-256-GCM），密碼對了才解得開。密碼不分大小寫，沒有寫在任何檔案裡。
- **記住登入 90 天**：瀏覽器只存解密用的金鑰與到期時間，不存密碼；按頁尾「登出」會清掉。
- **照片不裁切**：每張照片照原本的直橫比例排版（清單裡每筆有寬高比）。
- **小圖瀏覽**：照片多，可切換成小圖快速找人。
- 分類一樣是 8 個槽位，用 `enabled` 決定顯示哪些。大合照、背板合照、360 環景影片各對應一個 Drive 子資料夾；`03-活動紀錄` 的 535 張在 Drive 上是同一個資料夾，網站依活動流程（檔名序號）分成 5 個分類：報到・開場、頒獎表揚、摸彩・遊戲、表演・Dress Code、致詞・壓軸摸彩。
- **分類一次全部看得到**：桌機的分類按鈕會自動換行，手機排成兩欄，不必左右滑。

## 更新照片或分類

```powershell
# 1. 解出目前清單（密碼用環境變數帶入，不要寫進檔案）
$env:ALBUM_PASSWORD = "相簿密碼"
node tools/album-vault.mjs dump site-config.js > inventory.json

# 2. 編輯 inventory.json
#    items 每筆是 [槽位索引(0 起算), Drive 檔案 ID, 原始檔名, 寬÷高]
#    folderSlots 固定保留 8 個，不顯示的設 enabled:false

# 3. 重新加密
node tools/album-vault.mjs build inventory.json site-config.js
Remove-Item inventory.json   # 未加密清單不要提交
```

新加進 Drive 的檔案要在 `202611-三星尾牙` 資料夾底下（資料夾已設成「知道連結的人可檢視」），網站才讀得到。

從別人的共用雲端硬碟「複製」檔案進來時，Drive 會在檔名最後加上「的副本」，副檔名就不在最後面，同仁下載後會打不開。複製完要把檔名改回原檔名（這一批 721 個都已改回）。

## 注意

- 密碼擋的是「看不到清單」。Drive 上的檔案本身是「知道連結就能看」，連結外流的話不需要密碼也打得開。
- 本機預覽：`python -m http.server 4173`，再開 <http://127.0.0.1:4173/>（加解密需要 HTTPS 或 localhost）。
