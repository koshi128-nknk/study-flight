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

  let W = 0, H = 0, img = null, last = 0;
  function size() {
    H = 320;
    W = Math.max(110, Math.round(H * innerWidth / innerHeight));
    cvs.width = W;
    cvs.height = H;
    img = ctx.createImageData(W, H);
  }

  function update(lat, lng, hd, alt, hr) {
    if (!document.body.classList.contains("win") || document.documentElement.classList.contains("gearth-on")) return;
    const now = performance.now();
    if (now - last < 45) return;
    last = now;

    const targetW = Math.max(110, Math.round(320 * innerWidth / innerHeight));
    if (!img || W !== targetW) size();

    const v = look(hr);
    const hk = alt / 1000;
    const vb = (hd + 90) * R;
    const fE = Math.sin(vb), fN = Math.cos(vb), rE = Math.cos(vb), rN = -Math.sin(vb);
    const pitch = 25 * R, ty = Math.tan(29 * R), tx = ty * W / H;
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const kx = 111 * Math.cos(lat * R);
    const y0 = (.5 - Math.tan(pitch) / (2 * ty)) * H;

    const windLon = (now * 0.0000042) % 10;
    const windLat = (now * 0.0000016) % 10;
    const lt = v[0];
    const hz = [v[9], v[10], v[11]];
    const tp = [hz[0] * .30, hz[1] * .44, hz[2] * .80];
    const ta = v[8];
    const nightAmt = v[12];
    const d = img.data;

    for (let y = 0; y < H; y++) {
      const u = -((y + .5) / H - .5) * 2 * ty;
      const vv = -sp + u * cp;

      // 空・水平線・星
      if (vv >= -1e-4) {
        const s = cl(y / Math.max(1, y0));
        const horizonGlow = Math.exp(-Math.pow((s - .92) / .14, 2));
        for (let x = 0; x < W; x++) {
          const i = (y * W + x) * 4;
          const starSeed = h2(x + 17, y + 31);
          const star = nightAmt > .25 && s < .78 && starSeed > .993 ? 255 * (1 - s * 1.15) : 0;
          const r = lerp(tp[0], hz[0], s) + hz[0] * .22 * horizonGlow + star;
          const g = lerp(tp[1], hz[1], s) + hz[1] * .19 * horizonGlow + star;
          const b = lerp(tp[2], hz[2], s) + hz[2] * .16 * horizonGlow + star;
          d[i] = cl(r, 0, 255);
          d[i + 1] = cl(g, 0, 255);
          d[i + 2] = cl(b, 0, 255);
          d[i + 3] = 255;
        }
        continue;
      }

      // 海・陸・地区の細かい建物・流れる雲・夜の街明かり
      const t = hk / -vv;
      const fwd = (cp + u * sp) * t;
      const pf = (t * 2 * ty / H) / Math.max(.12, -vv);
      const lod = Math.pow(2, Math.round(Math.log2(Math.max(.08, pf * 1.25))));
      const lseed = Math.round(Math.log2(lod)) * 37;
      // 近い距離（低空〜中空）では細かい建物・道路を描画
      const showBuildings = t < 52;

      for (let x = 0; x < W; x++) {
        const lat_ = ((x + .5) / W - .5) * 2 * tx * t;
        const E = fE * fwd + rE * lat_;
        const N = fN * fwd + rN * lat_;
        const lo = lng + E / kx;
        const la = lat + N / 111;
        const i = (y * W + x) * 4;

        const coastJitterX = (vn(lo * 32, la * 32) - .5) * .04;
        const coastJitterY = (vn(lo * 32 + 9, la * 32) - .5) * .04;
        const lm = samp(LD, lo + coastJitterX, la + coastJitterY);

        let r, g, b, ur = 0, extraLight = 0;
        if (lm < .5) {
          // 海（波のゆらぎ＋浅瀬のターコイズ＋太陽/月の反射）
          const wave = fbm(lo * 55 + windLon * 2, la * 55, 2) * 18;
          const sh = cl((lm - .18) / .32);
          const glint = Math.pow(cl(vn(lo * 90 + windLon * 4, la * 90)), 6) * 24 * lt;
          r = 16 + wave + sh * 34 + glint;
          g = 58 + wave + sh * 50 + glint;
          b = 112 + wave + sh * 36 + glint;
        } else {
          const el = fbm(lo * 14, la * 14, 3);
          const fieldPattern = vn(lo * 220, la * 220);
          ur = samp(UR, lo, la);
          // ベース地形（農地・森・山の陰影）
          r = 52 + el * 64 + (fieldPattern - .5) * 16;
          g = 96 + el * 26 + (fieldPattern - .5) * 14;
          b = 46 + el * 24;

          if (ur > 0.08 && showBuildings) {
            const dist = sampleDistrict(lo, la, ur, nightAmt);
            const blend = cl(ur * 1.4) * cl(1 - (t - 18) / 34, 0.2, 1);
            if (dist.isRoad) {
              r = lerp(r, 78, blend);
              g = lerp(g, 82, blend);
              b = lerp(b, 88, blend);
              extraLight = dist.light;
            } else if (dist.isBuilding) {
              r = lerp(r, dist.r, blend);
              g = lerp(g, dist.g, blend);
              b = lerp(b, dist.b, blend);
              extraLight = dist.light;
            } else if (dist.isPark) {
              r = lerp(r, 64, blend);
              g = lerp(g, 118, blend);
              b = lerp(b, 62, blend);
            } else {
              r = lerp(r, 112 * dist.shade, blend);
              g = lerp(g, 114 * dist.shade, blend);
              b = lerp(b, 116 * dist.shade, blend);
              extraLight = dist.light;
            }
          } else if (ur > 0.04) {
            // 遠景の市街地（灰色っぽい広がり）
            const uu = cl(ur * 1.15) * (.82 + vn(lo * 60, la * 60) * .28);
            r = lerp(r, 152, uu);
            g = lerp(g, 148, uu);
            b = lerp(b, 144, uu);
          }
        }

        r *= lt; g *= lt; b *= lt;

        // 流れる雲（陰影つき・少し高さを感じさせる層）
        const clo = lo + windLon;
        const cla = la + windLat;
        const cd = fbm(clo * 7 + 50, cla * 7, 3);
        const cdEdge = fbm(clo * 7 + 50.03, cla * 7 - 0.02, 2);
        const ca = cl((cd - .63) * 3.2) * .88;
        const shade = cl((cdEdge - cd) * 4.2 + .56, .48, 1);
        const cloudCol = 255 * lt * shade;
        r = lerp(r, cloudCol, ca);
        g = lerp(g, cloudCol, ca);
        b = lerp(b, cloudCol, ca);

        // 夜の街明かり（建物ごとの灯り＋遠景の点群）
        if (lm >= .5 && nightAmt > .02) {
          const X = lo * 91, Y = la * 111;
          const cx = Math.floor(X / lod) + lseed, cy = Math.floor(Y / lod);
          const dens = .52 * Math.pow(ur, 1.2) + .016;
          const dot = h2(cx, cy) > 1 - dens ? .62 + .38 * h2(cx + 7, cy + 3) : 0;
          const li = (dot + ur * ur * .24 + extraLight * .9) * nightAmt * (1 - ca * .85);
          r += 255 * li;
          g += 206 * li;
          b += 120 * li;
        }

        r = lerp(r, v[5], ta);
        g = lerp(g, v[6], ta);
        b = lerp(b, v[7], ta);

        const fog = Math.min(.93, 1 - Math.exp(-Math.hypot(fwd, lat_) / 150));
        d[i] = cl(lerp(r, hz[0], fog), 0, 255);
        d[i + 1] = cl(lerp(g, hz[1], fog), 0, 255);
        d[i + 2] = cl(lerp(b, hz[2], fog), 0, 255);
        d[i + 3] = 255;
      }
    }

    ctx.putImageData(img, 0, 0);
  }

  window.GroundView = { update };
})();
