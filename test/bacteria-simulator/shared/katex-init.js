/**
 * 啟動 KaTeX 數學公式渲染。
 * 以 defer 載入，會在 katex.min.js 與 auto-render.min.js 執行完之後才執行。
 *   $$ ... $$  → 獨立一行的公式
 *   $  ... $   → 行內公式
 */
renderMathInElement(document.body, {
  delimiters: [
    { left: '$$', right: '$$', display: true },
    { left: '$', right: '$', display: false }
  ]
});
