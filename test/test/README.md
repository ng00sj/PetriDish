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
| `shared/app.css` | **五個頁面＋外殼共用的唯一一份樣式表**：設計代號、頁首、版面、卡片、按鈕、滑桿、統計格、圓形培養皿外框 |
| `shared/katex-init.js` | 啟動 KaTeX 公式渲染 |
| `shared/dish-grid.js` | **五個模擬器共用的培養皿**：160×160 格、半徑 70 格的圓形遮罩、鄰居索引、8 鄰居有限體積介面，以及統一的圓形繪製函式 `paintDish` |

## 備註

- 頁面之間以相對路徑讀取檔案，請保持資料夾結構不變。
- 若直接用 `file://` 開啟，部分瀏覽器對 iframe 載入本機檔案較嚴格；
  遇到問題時可在此資料夾執行 `python3 -m http.server`，再開 `http://localhost:8000`。

## 統一的模擬底層

五個模擬器都使用 `shared/dish-grid.js` 的同一個計算域：

- 160 × 160 格，圓形培養皿半徑 70 格，圓外的格子不計算（零通量邊界）
- 8 鄰居各向同性有限體積介面（水平/垂直權重 2/3、對角線 1/6）

各頁自己決定一格代表多大、格子上跑什麼模型：

| 頁面 | 一格代表 | 備註 |
| --- | --- | --- |
| single / multi / drought | 無單位（dx = 1） | 原本就是 160 格，改為引用共用模組 |
| penicillin | 90 mm 培養皿 ÷ 140 格 ≈ 0.643 mm | 原為 104 格（≈ 0.978 mm）；擴散的穩定步長由程式依 dx 自動切分 |
| compete | 舊 48 格的 1/2.95 | 原為 48 格方形網格；擴散係數、族群量刻度、鄰近範圍都依尺寸換算；初始菌量改為在培養皿上按住滑鼠左鍵塗抹（菌種、單次塗抹量、筆刷半徑可調，可清除全部） |

## 統一的畫面與樣式

- **培養皿一律是圓形**：所有頁面都用 `DishGrid.paintDish()` 把 160×160 的像素圖畫成半徑 70 格的圓，圓外保持透明，並描上同一圈灰色外框；快照縮圖用 `DishGrid.snapshotURL()`，同樣是圓形。HTML 端只需要 `<div class="dish"><canvas></canvas></div>`。
- **一份樣式**：`shared/app.css` 定義全站共用的顏色、字型、4px 圓角、頁首（`.app-header`）、版面（`.app-grid` = 主舞台 + 右側欄）、`.card`、`.btn`、`.seg-group`、滑桿、`.stat`、`.metric-pill`、`.dish`、`.colorbar` 等。五頁的頁首、版面順序（主舞台在左、控制欄在右）、按鈕與切換鈕外觀都一致。
- 盤尼西林、乳酸桿菌兩頁只保留各自專屬的少量樣式；single / multi / drought 內部的細節仍用 Tailwind 工具類別（需要 CDN），其外殼與控制元件已改用上述共用 class。
