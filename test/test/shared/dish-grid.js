/**
 * 共用培養皿網格（五個模擬器都使用同一份）
 *
 * 統一規格：
 *   - 計算域 160 × 160 格，圓形培養皿半徑 70 格（圓心在 (80, 80) 格）
 *   - 圓形以外的格子完全不參與計算（遮罩 mask = 0），邊界為零通量
 *   - 8 鄰居各向同性有限體積介面：水平／垂直權重 2/3、對角線權重 1/6（以 dx = 1 計）
 *
 * 各模擬器自己決定「一格代表多大」與「格子上跑什麼模型」：
 *   - 三個 Tailwind 頁面：dx = 1（無單位）
 *   - 盤尼西林：dx = 45 mm / 70 格 ≈ 0.643 mm
 *   - 大腸桿菌 × 乳酸桿菌：以相同的實體尺寸換算原本的 48 格參數
 *
 * 使用方式：先載入本檔，再用 DishGrid.xxx 取用。
 */
var DishGrid = (function () {
  'use strict';

  // ---------- 1. 幾何常數 ----------
  var N = 160;            // 每邊格數
  var SIZE = N * N;       // 總格數
  var R = 70;             // 培養皿半徑（格）
  var HALF = N >> 1;      // 圓心格座標

  // ---------- 2. 圓形遮罩與鄰居索引表 ----------
  var mask = new Uint8Array(SIZE);       // 1 = 培養皿內
  var dishIndices = [];                  // 所有培養皿內的格子索引
  var nUp = new Int32Array(SIZE);        // 四鄰居；碰到邊界或圓外就指回自己（零通量）
  var nDown = new Int32Array(SIZE);
  var nLeft = new Int32Array(SIZE);
  var nRight = new Int32Array(SIZE);
  var nUL = new Int32Array(SIZE);        // 四個對角鄰居
  var nUR = new Int32Array(SIZE);
  var nDL = new Int32Array(SIZE);
  var nDR = new Int32Array(SIZE);

  // 有限體積介面（每條邊只記一次：右、下、右下、左下）
  var edgeAList = [];
  var edgeBList = [];
  var edgeDiagList = [];                 // 0 = 水平／垂直，1 = 對角線

  (function buildDomain() {
    var rSq = R * R;
    var x, y, idx;

    for (y = 0; y < N; y++) {
      for (x = 0; x < N; x++) {
        var ddx = x - HALF;
        var ddy = y - HALF;
        idx = y * N + x;
        if (ddx * ddx + ddy * ddy <= rSq) {
          mask[idx] = 1;
          dishIndices.push(idx);
        }
      }
    }

    // 若鄰居在圓內就回傳鄰居索引，否則回傳自己
    function neighbor(x, y, dxC, dyC, self) {
      var nx = x + dxC;
      var ny = y + dyC;
      if (nx < 0 || nx >= N || ny < 0 || ny >= N) return self;
      var nIdx = ny * N + nx;
      return mask[nIdx] ? nIdx : self;
    }

    for (var k = 0; k < dishIndices.length; k++) {
      idx = dishIndices[k];
      x = idx % N;
      y = (idx / N) | 0;

      nUp[idx] = neighbor(x, y, 0, -1, idx);
      nDown[idx] = neighbor(x, y, 0, 1, idx);
      nLeft[idx] = neighbor(x, y, -1, 0, idx);
      nRight[idx] = neighbor(x, y, 1, 0, idx);
      nUL[idx] = neighbor(x, y, -1, -1, idx);
      nUR[idx] = neighbor(x, y, 1, -1, idx);
      nDL[idx] = neighbor(x, y, -1, 1, idx);
      nDR[idx] = neighbor(x, y, 1, 1, idx);

      if (x < N - 1 && mask[idx + 1]) {
        edgeAList.push(idx); edgeBList.push(idx + 1); edgeDiagList.push(0);
      }
      if (y < N - 1 && mask[idx + N]) {
        edgeAList.push(idx); edgeBList.push(idx + N); edgeDiagList.push(0);
      }
      if (x < N - 1 && y < N - 1 && mask[idx + N + 1]) {
        edgeAList.push(idx); edgeBList.push(idx + N + 1); edgeDiagList.push(1);
      }
      if (x > 0 && y < N - 1 && mask[idx + N - 1]) {
        edgeAList.push(idx); edgeBList.push(idx + N - 1); edgeDiagList.push(1);
      }
    }
  })();

  var edgeA = new Int32Array(edgeAList);
  var edgeB = new Int32Array(edgeBList);
  var edgeDiag = new Uint8Array(edgeDiagList);
  var numEdges = edgeA.length;

  // 以 dx = 1 計的邊權重：水平／垂直 2/3，對角線 (1/3) / (√2)² = 1/6
  // 若一格代表 dx，Laplacian = Σ 權重 × (鄰居 − 自己) / dx²
  var edgeWeight = new Float32Array(numEdges);
  for (var e = 0; e < numEdges; e++) edgeWeight[e] = edgeDiag[e] ? 1.0 / 6.0 : 2.0 / 3.0;

  /** 8 鄰居 Laplacian 的最大特徵值（以 dx = 1 計），用來估算顯式擴散的穩定步長 */
  var LAPLACIAN_MAX_EIGEN = 16.0 / 3.0;

  // ---------- 3. 座標工具 ----------
  /** 格座標 (相對圓心) 是否在培養皿內 */
  function inDish(cx, cy) {
    return cx * cx + cy * cy <= R * R;
  }

  /**
   * 把滑鼠／觸控位置換成格座標。
   * 回傳 gx, gy（y 軸向上為正）與相對圓心的 cx, cy。
   */
  function gridCoordsFromEvent(canvas, clientX, clientY) {
    var rect = canvas.getBoundingClientRect();
    var u = (clientX - rect.left) / rect.width;
    var v = (clientY - rect.top) / rect.height;
    var gx = Math.floor(u * N);
    var gy = N - 1 - Math.floor(v * N);
    return { gx: gx, gy: gy, cx: gx - HALF, cy: gy - HALF };
  }


  // ---------- 3b. 統一的培養皿繪製 ----------
  /** 培養皿圓在畫布上的半徑（畫布邊長的一半 × R / HALF），五個模擬器共用 */
  function dishRadiusPx(canvasSize) {
    return (canvasSize / 2) * (R / HALF);
  }

  /**
   * 把 N × N 的像素圖畫成圓形培養皿（五個模擬器共用同一種外觀）：
   *   1. 清空畫布，圓外保持透明（露出卡片的白底，不再有深色外環）
   *   2. 裁成半徑 R 格的圓，圓內先填 background（可省略），再畫像素圖
   *   3. onClip(ctx, cx, cy, radiusPx) 讓頁面在圓內疊加標記（可省略）
   *   4. 最後描一圈統一的外框
   * source 可以是 canvas 或 ImageBitmap；smoothing 預設開啟。
   */
  function paintDish(ctx, source, opts) {
    opts = opts || {};
    var w = ctx.canvas.width, h = ctx.canvas.height;
    var cx = w / 2, cy = h / 2;
    var r = dishRadiusPx(Math.min(w, h));
    var dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    if (opts.background) {
      ctx.fillStyle = opts.background;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.imageSmoothingEnabled = opts.smoothing !== false;
    if (ctx.imageSmoothingEnabled) ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source, 0, 0, w, h);
    if (opts.onClip) opts.onClip(ctx, cx, cy, r);
    ctx.restore();

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.lineWidth = Math.max(1, dpr);
    ctx.strokeStyle = RING_COLOR;
    ctx.stroke();
    ctx.restore();
  }
  var RING_COLOR = '#9aa3af';

  /** 把 N × N 的像素圖（canvas）輸出成圓形培養皿縮圖的 data URL（快照用） */
  function snapshotURL(source, size) {
    var c = document.createElement('canvas');
    c.width = c.height = size || 200;
    paintDish(c.getContext('2d'), source);
    return c.toDataURL('image/png');
  }

  /** 圓外像素：透明（寫入 ImageData 時使用） */
  function clearPixel(data, pIdx) {
    data[pIdx] = 0; data[pIdx + 1] = 0; data[pIdx + 2] = 0; data[pIdx + 3] = 0;
  }

  // ---------- 4. 色表與亂數 ----------
  /** 由色標 [[位置 0~1, [r, g, b]], ...] 建立 256 階查表（RGB 連續排列） */
  function buildColormapLUT(stops) {
    var lut = new Uint8ClampedArray(256 * 3);
    for (var i = 0; i < 256; i++) {
      var t = i / 255;
      var idx = 0;
      while (idx < stops.length - 2 && t > stops[idx + 1][0]) idx++;
      var t0 = stops[idx][0], c0 = stops[idx][1];
      var t1 = stops[idx + 1][0], c1 = stops[idx + 1][1];
      var localT = (t - t0) / (t1 - t0);
      lut[i * 3]     = Math.round(c0[0] + (c1[0] - c0[0]) * localT);
      lut[i * 3 + 1] = Math.round(c0[1] + (c1[1] - c0[1]) * localT);
      lut[i * 3 + 2] = Math.round(c0[2] + (c1[2] - c0[2]) * localT);
    }
    return lut;
  }

  /** 建立標準常態亂數產生器（Box-Muller / Marsaglia polar，一次產生兩個、快取一個） */
  function createGaussianSampler() {
    var spare = null;
    return function nextGaussian() {
      if (spare !== null) {
        var val = spare;
        spare = null;
        return val;
      }
      var u = 0, v = 0, s = 0;
      do {
        u = Math.random() * 2 - 1;
        v = Math.random() * 2 - 1;
        s = u * u + v * v;
      } while (s >= 1 || s === 0);
      var mul = Math.sqrt(-2.0 * Math.log(s) / s);
      spare = v * mul;
      return u * mul;
    };
  }

  return {
    N: N, SIZE: SIZE, R: R, HALF: HALF,
    mask: mask, dishIndices: dishIndices, dishCellCount: dishIndices.length,
    nUp: nUp, nDown: nDown, nLeft: nLeft, nRight: nRight,
    nUL: nUL, nUR: nUR, nDL: nDL, nDR: nDR,
    edgeA: edgeA, edgeB: edgeB, edgeDiag: edgeDiag, edgeWeight: edgeWeight, numEdges: numEdges,
    LAPLACIAN_MAX_EIGEN: LAPLACIAN_MAX_EIGEN,
    inDish: inDish,
    dishRadiusPx: dishRadiusPx,
    paintDish: paintDish,
    snapshotURL: snapshotURL,
    clearPixel: clearPixel,
    gridCoordsFromEvent: gridCoordsFromEvent,
    buildColormapLUT: buildColormapLUT,
    createGaussianSampler: createGaussianSampler
  };
})();
