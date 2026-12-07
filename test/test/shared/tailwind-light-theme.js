/**
 * Tailwind 淺色主題設定（single / multi / drought 三頁共用）
 *
 * 原本的設計是深色配色。這裡把每個色階的順序反轉（50 ↔ 950），
 * 這樣頁面上原有的 class（例如 text-slate-300）不必修改，就會變成淺色版。
 *
 * 必須在 Tailwind CDN 腳本「之後」、頁面內容之前載入，因為它會寫入 tailwind.config。
 */
(function () {
  // 色階由淺到深各 11 個，順序對應 SHADES
  var PALETTE = {
    slate: ["f8fafc", "f1f5f9", "e2e8f0", "cbd5e1", "94a3b8", "64748b", "475569", "334155", "1e293b", "0f172a", "020617"],
    sky: ["f0f9ff", "e0f2fe", "bae6fd", "7dd3fc", "38bdf8", "0ea5e9", "0284c7", "0369a1", "075985", "0c4a6e", "082f49"],
    amber: ["fffbeb", "fef3c7", "fde68a", "fcd34d", "fbbf24", "f59e0b", "d97706", "b45309", "92400e", "78350f", "451a03"],
    emerald: ["ecfdf5", "d1fae5", "a7f3d0", "6ee7b7", "34d399", "10b981", "059669", "047857", "065f46", "064e3b", "022c22"],
    teal: ["f0fdfa", "ccfbf1", "99f6e4", "5eead4", "2dd4bf", "14b8a6", "0d9488", "0f766e", "115e59", "134e4a", "042f2e"],
    rose: ["fff1f2", "ffe4e6", "fecdd3", "fda4af", "fb7185", "f43f5e", "e11d48", "be123c", "9f1239", "881337", "4c0519"],
    purple: ["faf5ff", "f3e8ff", "e9d5ff", "d8b4fe", "c084fc", "a855f7", "9333ea", "7e22ce", "6b21a8", "581c87", "3b0764"],
    indigo: ["eef2ff", "e0e7ff", "c7d2fe", "a5b4fc", "818cf8", "6366f1", "4f46e5", "4338ca", "3730a3", "312e81", "1e1b4b"],
    orange: ["fff7ed", "ffedd5", "fed7aa", "fdba74", "fb923c", "f97316", "ea580c", "c2410c", "9a3412", "7c2d12", "431407"]
  };
  var SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

  // 反轉：最淺的色碼指派給 950，最深的指派給 50
  var colors = {};
  Object.keys(PALETTE).forEach(function (family) {
    colors[family] = {};
    SHADES.forEach(function (shade, i) {
      colors[family][shade] = '#' + PALETTE[family][SHADES.length - 1 - i];
    });
  });

  // 個別微調：500 色階在淺色背景上需要更深才夠對比
  colors.sky[500] = '#0369a1';
  colors.emerald[500] = '#047857';

  // 實驗室介面專用色
  colors.lab = { bg: '#f4f5f7', panel: '#ffffff', border: '#d4d8de', accent: '#0369a1' };

  tailwind.config = {
    darkMode: 'class',
    theme: {
      extend: {
        fontFamily: {
          sans: ['system-ui', '-apple-system', 'Segoe UI', 'Noto Sans TC', 'PingFang TC', 'Microsoft JhengHei', 'sans-serif'],
          mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace']
        },
        colors: colors
      }
    }
  };
})();
