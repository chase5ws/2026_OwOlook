# Mail Skin

把網頁換成像 Outlook 信箱的外觀。上班看起來就像在收信。

支援：

- **104 履歷診療室**（`resume-clinic.104.com.tw`）：完整 Outlook 版面，諮詢紀錄變收件匣，聊天變郵件對話
- **Facebook、Instagram、Threads、YouTube、巴哈姆特**：完整 Outlook 外框（藍色頂列、圖示列、資料夾窗格），網站內容放在右邊閱讀窗格；網站頂列改成白色指令列、Logo 換成 Outlook 字樣、強制淺色、紅橘色按鈕改成藍色、圖片和影片變淡灰（滑鼠移上去才顯示）、分頁標題和圖示換成「收件匣 - 郵件」

## 只改外觀

- 只用 CSS 和少量 DOM 標記換掉畫面，網站原本的按鈕和功能都照常運作
- 不讀取、不儲存、不傳送任何內容，也不連到任何伺服器
- 只要 `storage` 權限（記住開或關）

## 安裝

1. 下載這個 repo（Code → Download ZIP，解壓縮）
2. Chrome 打開 `chrome://extensions`
3. 右上角打開「開發人員模式」
4. 按「載入未封裝項目」，選這個資料夾

更新版本時，到 `chrome://extensions` 按擴充功能上的重新載入，再重新整理網頁。

## 開關

- 點工具列上的 Mail Skin 圖示，選「Outlook 外觀」或「關閉」
- 或按 `Alt+Shift+M` 一鍵開關（可在 `chrome://extensions/shortcuts` 改）

關掉時圖示會顯示 `off`，頁面馬上變回原樣。

## 104 對照表

| 104 履歷診療室 | Outlook |
| --- | --- |
| 進行中 | 收件匣 |
| 已結束 | 封存 |
| 回饋 | 已標幟 |
| 求職者 | 寄件者 |
| 健診主題 | 郵件主旨 |
| 聊天訊息 | 郵件對話 |

## 開發

```bash
npm test          # 檢查 manifest、語法、樣式範圍
npm run icons     # 重新產生圖示
```

結構：

- `src/shell.js`：共用外殼（`window.OfficeSkin`），負責開關、分頁標題、把橘紅色改成 Outlook 藍
- `src/frame.css`：共用 Outlook 外框（頂列、圖示列、資料夾窗格）
- `src/104.css`、`src/sites/104-clinic.js`：104 的完整 Outlook 版面
- `src/social.css`、`src/sites/social.js`：社群和影音網站的資料夾、浮動元素移位、強制淺色
- `src/popup.*`：開關小視窗；`src/background.js`：快捷鍵和 `off` 標示

新增網站：在 `src/sites/social.js` 的 `SITES` 加網域，再到 `manifest.json` 的 `content_scripts` 加網址。所有樣式都要以 `html.ols-on` 開頭，關掉時才會完全還原。

## 免責聲明

本專案與 Microsoft、104 人力銀行、Meta、Google、巴哈姆特無關，也未經其授權或背書。Outlook 是 Microsoft 的商標，各網站名稱屬於其所有者，這裡只是描述風格。網站改版時畫面可能跑掉，歡迎發 issue 或 PR。

## License

MIT
