# Mail Skin

把網頁換成像信箱的介面，可以選 **Gmail** 或 **Outlook** 外觀。上班看起來就像在收信。

目前支援：

- **104 履歷診療室**（`resume-clinic.104.com.tw`）：諮詢紀錄變成收件匣，聊天變成郵件對話

之後預計加入：104 訊息、Facebook、Instagram、Threads。

## 只改外觀

- 只用 CSS 和少量 DOM 標記換掉畫面，網站原本的按鈕和功能都照常運作
- 不讀取、不儲存、不傳送任何訊息內容，也不連到任何伺服器
- 只要 `storage` 權限（記住選了哪個外觀）
- 分頁標題和圖示換成信箱的樣子，關掉時還原

## 安裝

1. 下載這個 repo（Code → Download ZIP，解壓縮）
2. Chrome 打開 `chrome://extensions`
3. 右上角打開「開發人員模式」
4. 按「載入未封裝項目」，選這個資料夾
5. 打開 104 履歷診療室

## 切換外觀

- 點工具列上的 Mail Skin 圖示，選 **Gmail**、**Outlook** 或 **關閉**
- 或按 `Alt+Shift+M` 一鍵開關（可在 `chrome://extensions/shortcuts` 改）

關掉時圖示會顯示 `off`，頁面馬上變回原樣。

## 對照表

| 104 履歷診療室 | Gmail 外觀 | Outlook 外觀 |
| --- | --- | --- |
| 進行中 | 收件匣 | 收件匣 |
| 已結束 | 所有郵件 | 封存 |
| 回饋 | 已加星號 | 已標幟 |
| 求職者 | 寄件者 | 寄件者 |
| 健診主題 | 郵件主旨 | 郵件主旨 |
| 聊天訊息 | 郵件對話 | 郵件對話 |

## 開發

```bash
npm test          # 檢查 manifest、語法、樣式範圍
npm run icons     # 重新產生圖示
```

結構：

- `src/gmail/`：Gmail 外觀（`window.MailSkin`，樣式以 `html.msk-on` 開頭）
- `src/outlook/`：Outlook 外觀（`window.OfficeSkin`，樣式以 `html.ols-on` 開頭）
- `src/popup.*`：選外觀的小視窗
- `src/background.js`：快捷鍵和 `off` 標示

新增網站：在兩個外觀資料夾各加一組網站檔案，用各自的 `register()` 註冊，再到 `manifest.json` 的 `content_scripts` 加上網址。所有樣式都要以對應的 `html.*-on` 開頭，關掉時才會完全還原。

## 免責聲明

本專案與 Google、Microsoft、104 人力銀行無關，也未經其授權或背書。Gmail 是 Google 的商標，Outlook 是 Microsoft 的商標，這裡只是描述風格。圖示採 Material 風格（Apache-2.0）。網站改版時畫面可能跑掉，歡迎發 issue 或 PR。

## License

MIT
