# 細菌生長模擬器

用瀏覽器開啟 `index.html` 即可（需要網路，Tailwind 與 KaTeX 從 CDN 載入）。

## 檔案結構

| 檔案 | 說明 |
| --- | --- |
| `index.html` | 外殼：導覽列 + iframe，依網址 `#hash` 切換分頁 |
| `single.html` | 單菌模擬器 |
| `multi.html` | 多菌模擬器 |
| `penicillin.html` | 盤尼西林（純原生 CSS，無外部 CDN） |
| `drought.html` | 乾旱逆境 |
| `compete.html` | 大腸桿菌 × 乳酸桿菌（純原生 CSS，無外部 CDN） |
| `shared/tailwind-light-theme.js` | single / multi / drought 共用的 Tailwind 淺色色階設定 |
| `shared/light-theme.css` | single / multi / drought 共用的樣式覆寫 |
| `shared/katex-init.js` | 啟動 KaTeX 公式渲染 |

## 備註

- 頁面之間以相對路徑讀取檔案，請保持資料夾結構不變。
- 若直接用 `file://` 開啟，部分瀏覽器對 iframe 載入本機檔案較嚴格；
  遇到問題時可在此資料夾執行 `python3 -m http.server`，再開 `http://localhost:8000`。
