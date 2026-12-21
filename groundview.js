// APIキー・外部通信不要：日本の海岸線・道路網・地区ごとの細かい建物（屋根・影・窓明かり）・海面反射・流れる立体雲を描画
(() => {
  const cvs = document.getElementById("gview");
  if (!cvs) return;
  const ctx = cvs.getContext("2d");
  const R = Math.PI / 180;
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => t * t * (3 - 2 * t);

  /* 日本の海岸線（大まかな多角形 [経度, 緯度]） */
  const LAND = [
    [[140.1,41.4],[140.7,41.8],[141.15,41.8],[140.85,42.3],[141.0,42.35],[141.6,42.6],[142.5,42.5],[143.25,42.0],[143.9,42.6],[144.4,42.95],[145.0,43.25],[145.6,43.4],[145.2,43.8],[144.7,43.95],[144.0,44.1],[143.6,44.5],[143.0,44.9],[142.6,45.3],[141.95,45.55],[141.65,45.1],[141.6,44.5],[141.35,43.9],[141.25,43.4],[140.5,43.2],[140.35,42.7],[139.85,42.4],[140.05,42.0]],
    [[140.9,41.45],[141.4,41.4],[141.5,40.5],[141.95,40.0],[141.9,39.2],[141.5,38.4],[141.0,38.1],[140.95,37.3],[140.85,36.6],[140.85,35.95],[140.8,35.7],[140.4,35.2],[139.85,34.95],[139.85,35.15],[140.05,35.4],[140.0,35.65],[139.8,35.65],[139.75,35.35],[139.65,35.2],[139.55,35.2],[139.15,35.25],[139.1,34.75],[138.85,34.65],[138.8,35.0],[138.5,34.6],[138.2,34.6],[137.6,34.65],[137.0,34.6],[137.3,34.7],[136.95,34.9],[136.9,35.0],[136.85,34.7],[136.6,34.5],[136.9,34.25],[136.3,34.1],[135.8,33.5],[135.1,33.85],[135.1,34.3],[135.4,34.6],[135.2,34.7],[134.7,34.7],[134.0,34.65],[133.5,34.45],[133.0,34.3],[132.5,34.2],[132.0,33.95],[131.5,33.95],[130.95,33.95],[130.9,34.35],[131.4,34.4],[131.7,34.7],[132.4,35.1],[133.0,35.5],[133.9,35.55],[134.7,35.65],[135.4,35.75],[135.95,35.6],[136.1,35.9],[136.7,36.7],[136.7,36.9],[137.2,37.5],[137.3,37.45],[137.1,37.0],[137.0,36.8],[137.8,37.05],[138.4,37.4],[138.9,37.95],[139.5,38.5],[139.85,39.2],[139.95,39.9],[139.9,40.4],[140.0,40.6],[140.2,40.85],[140.35,41.25],[140.65,41.2]],
    [[134.65,34.2],[134.0,34.35],[133.6,34.3],[133.0,34.05],[132.5,33.95],[132.1,33.6],[132.5,32.95],[133.0,32.75],[133.6,33.45],[134.2,33.25],[134.65,33.8]],
    [[130.9,33.95],[131.5,33.65],[131.7,33.3],[131.9,33.2],[131.7,32.6],[131.5,31.9],[131.4,31.4],[131.0,31.0],[130.65,31.0],[130.2,31.2],[130.2,32.0],[130.4,32.3],[130.0,32.6],[130.1,33.0],[129.7,32.7],[129.7,33.2],[129.9,33.4],[130.4,33.6]],
    [[127.7,26.85],[128.25,26.85],[127.85,26.5],[127.8,26.1],[127.65,26.05],[127.65,26.4]],
    [[138.2,37.8],[138.5,38.3],[138.6,38.25],[138.5,37.9]],[[134.85,34.25],[135.0,34.6],[135.05,34.55],[134.95,34.25]],[[129.2,34.3],[129.4,34.7],[129.5,34.65],[129.3,34.2]],
    [[130.4,30.3],[130.65,30.4],[130.6,30.2]],[[130.9,30.4],[131.05,30.75],[131.1,30.7],[131.0,30.4]],[[129.3,28.3],[129.7,28.5],[129.7,28.3],[129.4,28.2]],
    [[125.2,24.7],[125.4,24.9],[125.45,24.75],[125.3,24.7]],[[124.1,24.4],[124.3,24.55],[124.35,24.4],[124.2,24.3]]
  ];

  /* 約40都市 [経度, 緯度, 規模] */
  const CITY = [
    [139.7,35.68,3],[139.64,35.44,1.5],[140.12,35.6,.8],[139.65,35.86,1],[135.5,34.69,2],[135.2,34.69,.7],[135.77,35.01,.7],[136.9,35.18,1.5],[130.4,33.59,1],[130.88,33.88,.6],[141.35,43.06,1],[140.87,38.27,.8],[132.46,34.39,.8],[139.04,37.9,.5],[138.38,34.98,.5],[133.92,34.66,.5],[130.74,32.8,.5],[130.56,31.6,.5],[127.68,26.21,.5],[132.77,33.84,.4],[136.65,36.56,.4],[139.88,36.57,.3],[131.42,31.91,.3],[129.87,32.75,.3],[131.6,33.24,.3],[134.05,34.34,.3],[133.53,33.56,.25],[137.21,36.7,.3],[137.97,36.24,.2],[140.1,39.72,.25],[140.74,40.82,.25],[140.73,41.77,.25],[142.37,43.77,.2],[144.38,42.98,.2],[141.15,39.7,.2],[140.47,37.75,.2],[140.36,38.24,.2],[130.3,33.25,.2],[138.2,36.65,.2],[136.2,35.0,.2],[137.4,34.77,.4],[131.0,34.2,.3],[134.55,34.07,.25],[130.55,33.3,.3]
  ];

  const MW = 480, MH = 440, LD = new Float32Array(MW * MH), UR = new Float32Array(MW * MH);
  (() => {
    const c = document.createElement("canvas");
    c.width = MW; c.height = MH;
    const x = c.getContext("2d");
    const X = lo => (lo - 122) * 20;
    const Y = la => (46 - la) * 20;

    x.fillStyle = "#fff";
    LAND.forEach(p => {
      x.beginPath();
      p.forEach((q, i) => i ? x.lineTo(X(q[0]), Y(q[1])) : x.moveTo(X(q[0]), Y(q[1])));
      x.closePath();
      x.fill();
    });
    let d = x.getImageData(0, 0, MW, MH).data;
    for (let i = 0; i < MW * MH; i++) LD[i] = d[i * 4] / 255;

    x.clearRect(0, 0, MW, MH);
    x.globalCompositeOperation = "lighter";
    CITY.forEach(([lo, la, w]) => {
      const r = (.13 + .09 * w) * 20;
      const g = x.createRadialGradient(X(lo), Y(la), 0, X(lo), Y(la), r);
      g.addColorStop(0, `rgba(255,255,255,${Math.min(1, .58 + .2 * w)})`);
      g.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = g;
      x.fillRect(X(lo) - r, Y(la) - r, 2 * r, 2 * r);
    });
    d = x.getImageData(0, 0, MW, MH).data;
    for (let i = 0; i < MW * MH; i++) UR[i] = d[i * 4] / 255;
  })();

  /* 山地ラスタ（アルプス・東北・北海道中央・九州山地・富士山など） [経度,緯度,半径(度),高さ] */
  const MT = new Float32Array(MW * MH);
  (() => {
    const c = document.createElement("canvas"); c.width = MW; c.height = MH;
    const x = c.getContext("2d"); x.globalCompositeOperation = "lighter";
    [[137.75,36.2,1.0,1],[138.0,35.7,.7,.7],[140.7,39.5,1.1,.7],[142.9,43.6,.9,.8],[138.73,35.36,.16,1],[131.1,32.9,.35,.6],[130.9,32.3,.5,.6],[133.5,33.8,.6,.5],[135.9,34.1,.5,.5],[139.0,37.0,.7,.55],[136.8,35.9,.5,.45],[130.55,30.35,.12,.8],[143.9,43.7,.5,.5],[141.2,42.7,.5,.4]].forEach(([lo, la, r, h]) => {
      const px = (lo - 122) * 20, py = (46 - la) * 20, rp = r * 20, g = x.createRadialGradient(px, py, 0, px, py, rp);
      g.addColorStop(0, `rgba(255,255,255,${h})`); g.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = g; x.fillRect(px - rp, py - rp, 2 * rp, 2 * rp);
    });
    const dd = x.getImageData(0, 0, MW, MH).data;
    for (let i = 0; i < MW * MH; i++) MT[i] = Math.min(1, dd[i * 4] / 255);
  })();

  function samp(a, lo, la) {
    const x = (lo - 122) * 20 - .5, y = (46 - la) * 20 - .5;
    if (x < 0 || y < 0 || x >= MW - 1 || y >= MH - 1) return 0;
    const ix = x | 0, iy = y | 0, fx = x - ix, fy = y - iy, i = iy * MW + ix;
    return lerp(
      lerp(a[i], a[i + 1], fx),
      lerp(a[i + MW], a[i + MW + 1], fx),
      fy
    );
  }

  function h2(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function vn(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = smooth(x - ix), fy = smooth(y - iy);
    return lerp(
      lerp(h2(ix, iy), h2(ix + 1, iy), fx),
      lerp(h2(ix, iy + 1), h2(ix + 1, iy + 1), fx),
      fy
    );
  }

  function fbm(x, y, oct = 3) {
    let sum = 0, amp = .5, freq = 1, norm = 0;
    for (let i = 0; i < oct; i++) {
      sum += vn(x * freq, y * freq) * amp;
      norm += amp;
      amp *= .5;
      freq *= 2.02;
    }
    return sum / norm;
  }

  /* 地区・街区ごとの建物テクスチャ（道路網・区画・屋根の明暗・影・夜の灯り）を返す */
  function sampleDistrict(lo, la, ur, nightAmt) {
    // 1グリッド約0.0018度（約180m）の幹線道路・街区
    const gx = lo * 550;
    const gy = la * 650;
    const fx = gx - Math.floor(gx);
    const fy = gy - Math.floor(gy);
    const isMainRoad = (fx < 0.055 || fy < 0.055) && ur > 0.12;
    if (isMainRoad) {
      // 道路は昼は暗いアスファルト、夜はオレンジ色の街灯
      return { isRoad: true, shade: 0.42, roofType: 0, light: nightAmt * (0.28 + 0.35 * ur) };
    }

    // 細かい建物ブロック（約25〜40m四方の区画）
    const bx = lo * 2600;
    const by = la * 3100;
    const ibx = Math.floor(bx);
    const iby = Math.floor(by);
    const bfx = bx - ibx;
    const bfy = by - iby;
    const rnd = h2(ibx, iby);
    const rnd2 = h2(ibx + 19, iby + 47);

    // 都市密度が高いほど建物が密集し、中心部は高層・商業ビル、郊外は戸建て・低層屋根になる
    const buildThresh = 1 - cl(ur * 1.15 + 0.18, 0.08, 0.92);
    if (rnd < buildThresh) {
      // 空き地・公園・庭
      return { isBuilding: false, isPark: rnd2 > 0.68, shade: 0.72, light: 0 };
    }

    // 建物の余白（路地・影）
    const margin = ur > 0.55 ? 0.08 : 0.16;
    const inside = bfx > margin && bfx < 1 - margin && bfy > margin && bfy < 1 - margin;
    const inShadow = bfx > 1 - margin - 0.12 && bfy > margin + 0.12 && bfy < 1 - margin;

    if (!inside) {
      return { isBuilding: false, isAlley: true, shade: inShadow ? 0.45 : 0.62, light: nightAmt * ur * 0.12 };
    }

    // 屋根の種類：都市中心部はコンクリート系ビル、郊外はスレート/瓦/切妻屋根
    const isHighrise = ur > 0.52 && rnd2 > 0.45;
    const roofLit = 0.85 + 0.3 * (1 - bfx) - 0.15 * bfy; // 左上からの太陽光を表現
    let r = 158, g = 154, b = 150;
    if (isHighrise) {
      const tone = 135 + rnd2 * 65;
      r = tone * 0.96; g = tone; b = tone * 1.06; // クールなビル屋上
    } else if (rnd2 > 0.72) {
      // 青系・スレート屋根
      r = 95; g = 112; b = 132;
    } else if (rnd2 > 0.44) {
      // 赤茶・テラコッタ瓦屋根
      r = 154; g = 104; b = 88;
    } else {
      // 白・明るいグレーの陸屋根
      r = 186; g = 184; b = 178;
    }

    // 夜の窓明かり・ビル灯り
    const winFlicker = h2(ibx * 3, iby * 7) > 0.35 ? 1 : 0.3;
    const light = nightAmt * (isHighrise ? 0.95 : 0.58) * winFlicker * cl(ur + 0.25);
    return {
      isBuilding: true,
      r: r * roofLit,
      g: g * roofLit,
      b: b * roofLit,
      light
    };
  }

  /* 時刻ごとの見た目 [明るさ, _, _, _, _, 色味RGB, もやRGB, 街の灯り・星] */
  const NI = [.34, 0, 0, 0, 0, 10, 18, 66, .28, 16, 26, 66, 1];
  const DY = [1.04, 0, 0, 0, 0, 0, 0, 0, 0, 198, 226, 250, 0];
  const KF = [
    [0, NI],
    [5, NI],
    [6.5, [.68, 0, 0, 0, 0, 255, 145, 92, .18, 255, 178, 125, .45]],
    [8, [1.05, 0, 0, 0, 0, 255, 168, 96, .11, 255, 222, 184, 0]],
    [10, DY],
    [15.5, DY],
    [17.5, [.84, 0, 0, 0, 0, 255, 92, 54, .18, 255, 154, 92, .12]],
    [19, [.54, 0, 0, 0, 0, 86, 34, 92, .25, 115, 58, 102, .62]],
    [20.5, NI],
    [24, NI]
  ];

  function look(h) {
    const i = Math.max(1, KF.findIndex(k => k[0] > h));
    const [a, x] = KF[i - 1], [b, y] = KF[i];
    const t = smooth((h - a) / (b - a || 1));
    return x.map((n, j) => lerp(n, y[j], t));
  }

  const NAMES = ["東京","横浜","千葉","さいたま","大阪","神戸","京都","名古屋","福岡","北九州","札幌","仙台","広島","新潟","静岡","岡山","熊本","鹿児島","那覇","松山","金沢","宇都宮","宮崎","長崎","大分","高松","高知","富山","松本","秋田","青森","函館","旭川","釧路","盛岡","福島","山形","佐賀","長野","大津","浜松","山口","徳島","久留米"];
  const wrap = a => { a %= 2 * Math.PI; if (a > Math.PI) a -= 2 * Math.PI; if (a < -Math.PI) a += 2 * Math.PI; return a; };
  const infoEl = document.getElementById("gInfo");
  // 画質は自動調整（重い端末では解像度を下げ、余裕があれば上げる）
  let W = 0, H = 0, img = null, last = 0, qH = 220, avg = 18, infoAt = 0, vxs = null;

  function size() {
    H = Math.round(qH);
    W = Math.max(100, Math.round(H * innerWidth / innerHeight));
    cvs.width = W; cvs.height = H;
    img = ctx.createImageData(W, H);
    vxs = new Float32Array(W);
    for (let x = 0; x < W; x++) { const dx = (x + .5) / W * 2 - 1; vxs[x] = dx * dx; }
  }
  function nearest(lat, lng) {
    let bi = 0, bd = 1e9; const kx = Math.cos(lat * R);
    for (let i = 0; i < CITY.length; i++) {
      const dx = (CITY[i][0] - lng) * kx, dy = CITY[i][1] - lat, d = dx * dx + dy * dy;
      if (d < bd) { bd = d; bi = i; }
    }
    return [NAMES[bi] || "", Math.sqrt(bd) * 111];
  }

  /* lat,lng=機体位置 / hd=機首方位 / alt=高度(m) / hr=時刻(0-24) / o={cruise,zoom,force} */
  function update(lat, lng, hd, alt, hr, o) {
    o = o || {};
    if (!document.body.classList.contains("win") || document.documentElement.classList.contains("gearth-on")) return;
    const now = performance.now();
    if (!o.force && now - last < (avg > 26 ? 64 : 40)) return;
    last = now;
    const tw = Math.max(100, Math.round(Math.round(qH) * innerWidth / innerHeight));
    if (!img || H !== Math.round(qH) || W !== tw) size();

    const v = look(hr), hk = alt / 1000;
    const vb = (hd + 90) * R, fE = Math.sin(vb), fN = Math.cos(vb), rE = Math.cos(vb), rN = -Math.sin(vb);
    const zoom = o.zoom || 1, pitch = 25 * R, ty = Math.tan(29 * R) / zoom, tx = ty * W / H;
    const cp = Math.cos(pitch), sp = Math.sin(pitch), kx = 111 * Math.cos(lat * R);
    const lt = v[0], hz = [v[9], v[10], v[11]], tp = [hz[0] * .30, hz[1] * .44, hz[2] * .80], ta = v[8], night = v[12], d = img.data;

    /* 太陽と月（方位は北=0・東=90°） */
    const sunEl = 62 * Math.sin(Math.PI * (hr - 6) / 12) * R, sunAz = (90 + (hr - 6) * 15) * R;
    const sunUp = sunEl > 0 ? cl(sunEl / .35) : 0;
    const moonEl = cl(-sunEl * .8 + .2, .15, .9), moonAz = sunAz + Math.PI;
    const sdx = Math.sin(sunAz) / Math.cos(lat * R) * .006, sdy = Math.cos(sunAz) * .006;
    const sunCol = sunEl > .5 ? [255, 246, 222] : [255, 176, 110];

    /* 雲の層：底〜頂（約1.3〜3.2km）。層より上＝雲海、層の中＝真っ白、層より下＝雲の下 */
    const seed = (Math.floor(Date.now() / 864e5) % 97) * 3.1;
    const cb = 1.3 + .5 * vn(lng * 1.3, lat * 1.3), ct = cb + 1.4, cov0 = .3 + .55 * vn(lng * 1.1 + seed, lat * 1.1);
    const above = hk > ct + .08;
    const fin = smooth(cl((hk - (cb - .25)) / .5)) * (1 - smooth(cl((hk - (ct - .1)) / .45))) * (.4 + .6 * cov0);
    const amb = hk < cb ? 1 - .22 * cov0 : 1;
    const windLon = (now * .0000042) % 10, windLat = (now * .0000016) % 10;
    const shadowK = above && sunEl > .12 ? Math.min(60, ct / Math.tan(sunEl)) : 0;

    for (let y = 0; y < H; y++) {
      const u = -((y + .5) / H - .5) * 2 * ty, vv = -sp + u * cp, hf = cp + u * sp, vy = ((y + .5) / H * 2 - 1) ** 2;

      /* ---- 空 ---- */
      if (vv >= -1e-4) {
        for (let x = 0; x < W; x++) {
          const i = (y * W + x) * 4, r0 = ((x + .5) / W - .5) * 2 * tx;
          const az = vb + Math.atan2(r0, hf), el = Math.atan2(vv, Math.hypot(hf, r0));
          const k = Math.pow(1 - cl(el / .95), 1.9);
          let r = lerp(tp[0], hz[0], k), g = lerp(tp[1], hz[1], k), b = lerp(tp[2], hz[2], k);
          if (sunEl > -.12) {   // 太陽のグロー
            const da = wrap(az - sunAz) * Math.cos(el), de = el - sunEl, q = da * da + de * de;
            const gl = Math.exp(-q / .16) * .55 + Math.exp(-q / .006) * .9, disc = q < .0011 ? 2.2 : 0;
            const vis = cl((sunEl + .12) / .2);
            r += sunCol[0] * (gl + disc) * vis * .6; g += sunCol[1] * (gl + disc) * vis * .6; b += sunCol[2] * (gl + disc) * vis * .6;
          }
          if (night > .25) {
            const sd = h2(x + 17, y + 31);
            if (sd > .993 && k < .75) { const tw2 = (.7 + .3 * Math.sin(now * .004 + sd * 90)) * 255 * (1 - k * 1.3); r += tw2; g += tw2; b += tw2; }
            const da = wrap(az - moonAz) * Math.cos(el), de = el - moonEl, q = da * da + de * de;   // 月
            const m = (q < .0006 ? 1.6 : 0) + Math.exp(-q / .03) * .22;
            r += 235 * m * night; g += 238 * m * night; b += 250 * m * night;
          }
          if (fin > .01) {   // 雲の中
            const stk = vn(x * .07 + now * .0007, y * .28) * .5 + vn(x * .2 - now * .0011, y * .06) * .5, cc = lt * (214 + 34 * stk);
            r = lerp(r, cc * .97, fin); g = lerp(g, cc, fin); b = lerp(b, cc * 1.03, fin);
          }
          d[i] = cl(r, 0, 255); d[i + 1] = cl(g, 0, 255); d[i + 2] = cl(b, 0, 255); d[i + 3] = 255;
        }
        continue;
      }

      /* ---- 地表・雲海 ---- */
      const t = hk / -vv, fwd = hf * t;
      const pf = (t * 2 * ty / H) / Math.max(.12, -vv);
      const lod = Math.pow(2, Math.round(Math.log2(Math.max(.08, pf * 1.25))));
      const lseed = Math.round(Math.log2(lod)) * 37;
      const bdt = cl(1 - (pf - .04) / .1), showBuildings = bdt > .02, near = t < 40;
      const tc = above ? (hk - ct) / -vv : 0, fwdc = hf * tc, fogRow = 1 - Math.exp(-Math.hypot(fwd, 0) / 150);

      for (let x = 0; x < W; x++) {
        const rr = ((x + .5) / W - .5) * 2 * tx, lat_ = rr * t;
        const E = fE * fwd + rE * lat_, N = fN * fwd + rN * lat_;
        const lo = lng + E / kx, la = lat + N / 111, i = (y * W + x) * 4;
        const lm = samp(LD, lo + (vn(lo * 32, la * 32) - .5) * .04, la + (vn(lo * 32 + 9, la * 32) - .5) * .04);
        let r, g, b, ur = 0, extraLight = 0;

        if (lm < .5) {
          /* 海：波・浅瀬・太陽の反射 */
          const wave = vn(lo * 55 + windLon * 2, la * 55) * 18, sh = cl((lm - .18) / .32);
          r = 16 + wave + sh * 34; g = 58 + wave + sh * 50; b = 112 + wave + sh * 36;
          if (sunEl > .03) {
            const da = wrap(Math.atan2(E, N) - sunAz);
            if (da > -.7 && da < .7) {
              const alpha = Math.atan2(hk, Math.hypot(fwd, lat_)), dal = alpha - sunEl;
              const gl = Math.exp(-((da / .2) * (da / .2)) - ((dal / .13) * (dal / .13))) * (.35 + .65 * vn(lo * 130 + windLon * 5, la * 130)) * sunUp;
              r += sunCol[0] * gl * .9; g += sunCol[1] * gl * .85; b += sunCol[2] * gl * .7;
            }
          }
        } else {
          const mt = samp(MT, lo, la), hb = vn(lo * 14, la * 14) * .62 + vn(lo * 45, la * 45) * .38, hh = hb * (.5 + mt * 1.1), el = cl(hh, 0, 1.1) * .9;
          ur = samp(UR, lo, la);
          r = 52 + el * 64; g = 96 + el * 26; b = 46 + el * 24;
          if (near) { const fp = (vn(lo * 220, la * 220) - .5); r += fp * 16; g += fp * 14; }
          const rock = cl((hh - .55) * 3) * cl(mt * 2), snow = cl((hh - .78) * 7) * cl(mt * 2.2);
          r = lerp(r, 112, rock); g = lerp(g, 104, rock); b = lerp(b, 92, rock);
          r = lerp(r, 238, snow); g = lerp(g, 242, snow); b = lerp(b, 246, snow);
          if (sunUp > 0 && t < 160) {   // 地形の陰影
            const h2v = (vn((lo + sdx) * 14, (la + sdy) * 14) * .62 + vn((lo + sdx) * 45, (la + sdy) * 45) * .38) * (.5 + mt * 1.1);
            const sh = 1 + cl((h2v - hh) * 14, -.45, .45) * sunUp; r *= sh; g *= sh; b *= sh;
          }
          if (ur > .08 && showBuildings) {
            const dist = sampleDistrict(lo, la, ur, night), blend = cl(ur * 1.4) * cl(1 - (t - 18) / 34, .2, 1) * bdt;
            if (dist.isRoad) { r = lerp(r, 78, blend); g = lerp(g, 82, blend); b = lerp(b, 88, blend); extraLight = dist.light; }
            else if (dist.isBuilding) { r = lerp(r, dist.r, blend); g = lerp(g, dist.g, blend); b = lerp(b, dist.b, blend); extraLight = dist.light; }
            else if (dist.isPark) { r = lerp(r, 64, blend); g = lerp(g, 118, blend); b = lerp(b, 62, blend); }
            else { r = lerp(r, 112 * dist.shade, blend); g = lerp(g, 114 * dist.shade, blend); b = lerp(b, 116 * dist.shade, blend); extraLight = dist.light; }
          } else if (ur > .04) {
            const uu = cl(ur * 1.15) * (.82 + vn(lo * 60, la * 60) * .28);
            r = lerp(r, 152, uu); g = lerp(g, 148, uu); b = lerp(b, 144, uu);
          }
        }
        r *= lt * amb; g *= lt * amb; b *= lt * amb;

        /* 雲の影（雲海の上を飛んでいる時、地表に落ちる影） */
        if (shadowK > 0 && lm >= .5) {
          const cs = fbm((lo + sdx / .006 * shadowK / kx + windLon) * 6 + 50, (la + sdy / .006 * shadowK / 111 + windLat) * 6, 2);
          const sa = smooth(cl((cs - (.80 - cov0 * .42)) / .14)) * .5 * sunUp;
          r *= 1 - sa; g *= 1 - sa; b *= 1 - sa;
        }

        /* 雲海：層の上から見下ろす雲の頂（地表より手前にあるので視差が出る） */
        let ca = 0;
        if (above) {
          const lc = ((x + .5) / W - .5) * 2 * tx * tc;
          const cE = fE * fwdc + rE * lc, cN = fN * fwdc + rN * lc, clo = lng + cE / kx, cla = lat + cN / 111;
          const covp = .3 + .55 * vn(clo * 1.1 + seed, cla * 1.1), px = (clo + windLon) * 6 + 50, py = (cla + windLat) * 6;
          const cd = fbm(px * 1.6, py * 1.6, 4), cdE = fbm(px * 1.6 + Math.sin(sunAz) * .09, py * 1.6 + Math.cos(sunAz) * .09, 2);
          ca = smooth(cl((cd - (.80 - covp * .42)) / .14)) * .95;
          if (ca > .01) {
            const shade = cl(.93 + (cdE - cd) * 6, .72, 1.06), cc = 255 * lt * shade * (.92 + .1 * cd);
            r = lerp(r, cc, ca); g = lerp(g, cc * .995, ca); b = lerp(b, cc * 1.02, ca);
          }
        }

        /* 夜の街明かり */
        if (lm >= .5 && night > .02) {
          const X = lo * 91, Y = la * 111, cx = Math.floor(X / lod) + lseed, cy = Math.floor(Y / lod);
          const dens = .30 * Math.pow(ur, 1.5) + .012, dot = h2(cx, cy) > 1 - dens ? .55 + .45 * h2(cx + 7, cy + 3) : 0;
          const li = (dot + ur * ur * .13 + extraLight * .9) * night * (1 - ca * .9);
          r += 255 * li; g += 206 * li; b += 120 * li;
        }

        r = lerp(r, v[5], ta); g = lerp(g, v[6], ta); b = lerp(b, v[7], ta);
        const fog = Math.min(.93, 1 - Math.exp(-Math.hypot(fwd, lat_) / 150));
        r = lerp(r, hz[0], fog); g = lerp(g, hz[1], fog); b = lerp(b, hz[2], fog);

        if (fin > .01) {   // 雲の中
          const stk = vn(x * .07 + now * .0007, y * .28) * .5 + vn(x * .2 - now * .0011, y * .06) * .5, cc = lt * (214 + 34 * stk);
          r = lerp(r, cc * .97, fin); g = lerp(g, cc, fin); b = lerp(b, cc * 1.03, fin);
        }
        const vg = 1 - .3 * (vxs[x] * .6 + vy * .4);   // 窓ガラスのふち暗さ
        d[i] = cl(r * vg, 0, 255); d[i + 1] = cl(g * vg, 0, 255); d[i + 2] = cl(b * vg, 0, 255); d[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    document.body.style.setProperty("--nl", night.toFixed(2));

    /* 負荷に応じて解像度を自動調整 */
    avg = avg * .85 + (performance.now() - now) * .15;
    if (avg > 30 && qH > 130) qH = Math.max(130, qH * .9);
    else if (avg < 13 && qH < 260) qH = Math.min(260, qH * 1.06);

    /* 現在地の表示 */
    if (infoEl && now - infoAt > 800) {
      infoAt = now;
      const [nm, dk] = nearest(lat, lng), onLand = samp(LD, lng, lat) > .5;
      const place = dk < 45 ? nm + "付近上空" : onLand ? "山間部上空" : "海上";
      const cloud = fin > .35 ? "　☁ 雲の中" : hk > ct ? "　☁ 雲の上" : hk < cb ? "" : "　☁ 雲の層";
      const spd = Math.round(240 + 560 * cl((alt - 500) / 6000));
      infoEl.textContent = `🛩 ${place} ・ 高度 ${(Math.round(alt / 100) * 100).toLocaleString()}m ・ ${spd}km/h${cloud}`;
    }
  }

  window.GroundView = { update };
})();
