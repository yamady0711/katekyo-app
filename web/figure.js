// AIの返事の [[fig:...]] タグから、平面図形（SVG）を描く
// AIは点の座標と、辺・長さ・角の書き込みだけを書き、図の位置はアプリが計算して描く（AIは図をまちがえやすいため）
// 座標は「横,縦」（縦は上が＋）。単位はcmのつもりで、だいたいの形が合っていればよい
//
// 書き方（項目は | で区切る。順番は自由。同じ項目を何回書いてもよい）
//   title=題名
//   pt=A:0,0 B:8,0 C:8,6 D:0,6      … 点（名前:横,縦）。名前が _ で始まる点は、名前を表示しない
//   cross=O:A,C,B,D                  … 直線ACと直線BDの交点O（アプリが計算する）
//   div=E:A,B,1,2                    … AE:EB＝1:2 になる点E（アプリが計算する）
//   mid=M:A,B                        … ABの真ん中の点M
//   poly=A,B,C,D                     … 多角形のふち
//   shade=A,B,E                      … 色をぬる多角形（色は順番に変わる）
//   seg=A,C B,E                      … 線分（スペースで区切って何本でも）
//   dash=A,C                         … 点線
//   len=A,B,8cm                      … 辺の長さの書き込み（? も可）。辺の外側に書く
//   angle=B,A,C,30°                  … 角の印（Aが頂点）と書き込み（? も可）
//   right=B,A,D                      … 直角の印（Aが頂点）
//   circle=O,3                       … 円（中心の点, 半径）
//   sector=O,3,0,90                  … おうぎ形（中心, 半径, はじめの角度, おわりの角度。度。0°が右、反時計回り）。色をぬる
//   label=3,4,ア                     … 好きな位置に文字（面積の「ア」「イ」など）

const SHADES = ["#cfe8ff", "#ffe2b8", "#d4f2dc", "#f6d6f0"];
const MAX_PTS = 26;

const half = (s) => String(s).replace(/[０-９．，：－]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/[、]/g, ",");
const num = (s) => { const t = half(s ?? "").trim(); if (!t) return null; const v = Number(t); return Number.isFinite(v) ? v : null; };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const names = (s) => half(s).split(",").map((x) => x.trim()).filter(Boolean);

export function parseFigure(body) {
  const derived = []; // 交点・内分点・中点（あとでまとめて計算する）
  const f = { title: "", pts: {}, polys: [], shades: [], segs: [], dashes: [], lens: [], angles: [], rights: [], circles: [], sectors: [], labels: [] };
  for (const part of String(body).split("|")) {
    const i = part.indexOf("=");
    if (i < 0) continue;
    const key = part.slice(0, i).trim().toLowerCase();
    const val = part.slice(i + 1).trim();
    if (key === "title") f.title = val.slice(0, 40);
    else if (key === "pt") {
      for (const item of val.split(/\s+/)) {
        const m = half(item).match(/^([^:]{1,4}):(-?[\d.]+),(-?[\d.]+)$/);
        if (m && Object.keys(f.pts).length < MAX_PTS) { const x = num(m[2]), y = num(m[3]); if (x != null && y != null) f.pts[m[1]] = [x, y]; }
      }
    } else if (key === "cross" || key === "div" || key === "mid") {
      const m = half(val).match(/^([^:]{1,4}):(.+)$/);
      if (m) derived.push([key, m[1].trim(), names(m[2])]);
    } else if (key === "poly" || key === "shade") { const n = names(val); if (n.length >= 3) f[key === "poly" ? "polys" : "shades"].push(n); }
    else if (key === "seg" || key === "dash") {
      for (const pair of val.split(/\s+/)) { const n = names(pair); if (n.length === 2) f[key === "seg" ? "segs" : "dashes"].push(n); }
    } else if (key === "len") { const [a, b, ...t] = names(val); if (a && b) f.lens.push([a, b, t.join(",").slice(0, 10)]); }
    else if (key === "angle") { const [a, b, c, ...t] = names(val); if (a && b && c) f.angles.push([a, b, c, t.join(",").slice(0, 8)]); }
    else if (key === "right") { const n = names(val); if (n.length === 3) f.rights.push(n); }
    else if (key === "circle") { const [o, r] = names(val); if (o && num(r) > 0) f.circles.push([o, num(r)]); }
    else if (key === "sector") { const [o, r, a1, a2] = names(val); if (o && num(r) > 0 && num(a1) != null && num(a2) != null) f.sectors.push([o, num(r), num(a1), num(a2)]); }
    else if (key === "label") { const [x, y, ...t] = names(val); if (num(x) != null && num(y) != null) f.labels.push([num(x), num(y), t.join(",").slice(0, 8)]); }
  }
  // 交点・内分点・中点を計算する（ほかの計算した点を使ってもよいので、何回かくり返す）
  for (let round = 0; round < 4 && derived.length; round++) {
    for (let i = derived.length - 1; i >= 0; i--) {
      const [kind, name, args] = derived[i];
      const P = (n) => f.pts[n];
      let pt = null;
      if (kind === "mid" && args.length === 2 && P(args[0]) && P(args[1])) pt = lerp(P(args[0]), P(args[1]), 0.5);
      else if (kind === "div" && args.length === 4 && P(args[0]) && P(args[1])) {
        const a = num(args[2]), b = num(args[3]);
        if (a > 0 && b > 0) pt = lerp(P(args[0]), P(args[1]), a / (a + b));
      } else if (kind === "cross" && args.length === 4 && args.every(P)) pt = intersect(...args.map(P));
      if (pt) { if (Object.keys(f.pts).length < MAX_PTS) f.pts[name] = pt; derived.splice(i, 1); }
    }
  }
  // 存在しない点を使う書き込みは捨てる
  const ok = (...ns) => ns.every((n) => f.pts[n]);
  f.polys = f.polys.filter((p) => ok(...p)); f.shades = f.shades.filter((p) => ok(...p));
  f.segs = f.segs.filter((p) => ok(...p)); f.dashes = f.dashes.filter((p) => ok(...p));
  f.lens = f.lens.filter(([a, b]) => ok(a, b)); f.angles = f.angles.filter(([a, b, c]) => ok(a, b, c));
  f.rights = f.rights.filter((p) => ok(...p)); f.circles = f.circles.filter(([o]) => ok(o)); f.sectors = f.sectors.filter(([o]) => ok(o));
  const drawn = f.polys.length + f.shades.length + f.segs.length + f.dashes.length + f.circles.length + f.sectors.length;
  return Object.keys(f.pts).length >= 2 && drawn ? f : null;
}

export function figureSvg(f) {
  const W = 340, H0 = 250, pad = 34, top = f.title ? 26 : 0;
  // 図全体（円・おうぎ形もふくむ）が入る範囲
  const P = Object.values(f.pts);
  const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]);
  for (const [o, r] of [...f.circles, ...f.sectors]) { const [x, y] = f.pts[o]; xs.push(x - r, x + r); ys.push(y - r, y + r); }
  for (const [x, y] of f.labels) { xs.push(x); ys.push(y); }
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const k = Math.min((W - pad * 2) / Math.max(1e-6, maxX - minX), (H0 - pad * 2) / Math.max(1e-6, maxY - minY));
  const H = Math.round((maxY - minY) * k + pad * 2 + top);
  const X = (x) => pad + (x - minX) * k + ((W - pad * 2) - (maxX - minX) * k) / 2;
  const Y = (y) => top + pad + (maxY - y) * k;
  const S = (n) => [X(f.pts[n][0]), Y(f.pts[n][1])];
  const cx = P.reduce((a, p) => a + X(p[0]), 0) / P.length, cy = P.reduce((a, p) => a + Y(p[1]), 0) / P.length; // 図の中心（書き込みを外側に出すため）
  const out = [];
  const placed = []; // 書いた文字の位置（重ならないようにする）
  const free = (x, y, w = 14) => !placed.some(([px, py, pw]) => Math.abs(px - x) < (w + pw) / 2 && Math.abs(py - y) < 14);
  const text = (x, y, s, opt = "") => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="middle" stroke="#fff" stroke-width="4" paint-order="stroke" ${opt}>${esc(s)}</text>`;
  const pts = (ns) => ns.map((n) => S(n).map((v) => v.toFixed(1)).join(",")).join(" ");
  if (f.title) out.push(`<text x="${W / 2}" y="18" text-anchor="middle" font-size="13" font-weight="700">${esc(f.title)}</text>`);

  f.shades.forEach((p, i) => out.push(`<polygon points="${pts(p)}" fill="${SHADES[i % SHADES.length]}" stroke="none"/>`));
  f.sectors.forEach(([o, r, a1, a2], i) => {
    const [ox, oy] = S(o), R = r * k, t1 = (a1 * Math.PI) / 180, t2 = (a2 * Math.PI) / 180;
    const p1 = [ox + R * Math.cos(t1), oy - R * Math.sin(t1)], p2 = [ox + R * Math.cos(t2), oy - R * Math.sin(t2)];
    const large = ((a2 - a1) % 360 + 360) % 360 > 180 ? 1 : 0;
    out.push(`<path d="M ${ox} ${oy} L ${p1[0].toFixed(1)} ${p1[1].toFixed(1)} A ${R.toFixed(1)} ${R.toFixed(1)} 0 ${large} 0 ${p2[0].toFixed(1)} ${p2[1].toFixed(1)} Z" fill="${SHADES[(f.shades.length + i) % SHADES.length]}" stroke="#333" stroke-width="2"/>`);
  });
  for (const [o, r] of f.circles) { const [ox, oy] = S(o); out.push(`<circle cx="${ox}" cy="${oy}" r="${(r * k).toFixed(1)}" fill="none" stroke="#333" stroke-width="2"/>`); }
  for (const p of f.polys) out.push(`<polygon points="${pts(p)}" fill="none" stroke="#333" stroke-width="2.2" stroke-linejoin="round"/>`);
  for (const [a, b] of f.segs) { const [x1, y1] = S(a), [x2, y2] = S(b); out.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#333" stroke-width="2"/>`); }
  for (const [a, b] of f.dashes) { const [x1, y1] = S(a), [x2, y2] = S(b); out.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#666" stroke-width="1.6" stroke-dasharray="5 4"/>`); }

  // 直角の印
  for (const [a, b, c] of f.rights) {
    const [bx, by] = S(b), u = unit(S(a), [bx, by]), v = unit(S(c), [bx, by]), s = 11;
    out.push(`<path d="M ${bx + u[0] * s} ${by + u[1] * s} L ${bx + (u[0] + v[0]) * s} ${by + (u[1] + v[1]) * s} L ${bx + v[0] * s} ${by + v[1] * s}" fill="none" stroke="#333" stroke-width="1.4"/>`);
  }
  // 角の印（小さい方の角に弧）と書き込み
  for (const [a, b, c, t] of f.angles) {
    const [bx, by] = S(b), u = unit(S(a), [bx, by]), v = unit(S(c), [bx, by]);
    let t1 = Math.atan2(u[1], u[0]), t2 = Math.atan2(v[1], v[0]);
    let d = t2 - t1; while (d <= -Math.PI) d += 2 * Math.PI; while (d > Math.PI) d -= 2 * Math.PI;
    const r = 16, sweep = d > 0 ? 1 : 0;
    out.push(`<path d="M ${bx + r * Math.cos(t1)} ${by + r * Math.sin(t1)} A ${r} ${r} 0 0 ${sweep} ${bx + r * Math.cos(t1 + d)} ${by + r * Math.sin(t1 + d)}" fill="none" stroke="#d9534f" stroke-width="1.8"/>`);
    if (t) { const m = t1 + d / 2, lx = bx + 30 * Math.cos(m), ly = by + 30 * Math.sin(m); placed.push([lx, ly, t.length * 8 + 4]); out.push(text(lx, ly, t, 'font-size="12" font-weight="700" fill="#d9534f"')); }
  }
  // 辺の長さ（辺の外側＝図の中心と反対側）
  for (const [a, b, t] of f.lens) {
    if (!t) continue;
    const [x1, y1] = S(a), [x2, y2] = S(b), mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    let nx = -(y2 - y1), ny = x2 - x1; const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L;
    if ((mx - cx) * nx + (my - cy) * ny < 0) { nx = -nx; ny = -ny; }
    const tw = t.length * 8 + 4;
    let lx = mx + nx * 14, ly = my + ny * 14;
    // 重なるときは、辺にそって少しずらす
    const ex = (x2 - x1) / (Math.hypot(x2 - x1, y2 - y1) || 1), ey = (y2 - y1) / (Math.hypot(x2 - x1, y2 - y1) || 1);
    for (const sh of [0, 22, -22, 40, -40]) { if (free(mx + nx * 14 + ex * sh, my + ny * 14 + ey * sh, tw)) { lx = mx + nx * 14 + ex * sh; ly = my + ny * 14 + ey * sh; break; } }
    placed.push([lx, ly, tw]);
    out.push(text(lx, ly, t, 'font-size="12" font-weight="700" fill="#2f6fdf"'));
  }
  for (const [x, y, t] of f.labels) { placed.push([X(x), Y(y), t.length * 9 + 4]); out.push(text(X(x), Y(y), t, 'font-size="14" font-weight="700" fill="#444"')); }
  // 点の名前（中心と反対側に少しずらす）
  for (const [n, [x, y]] of Object.entries(f.pts)) {
    const px = X(x), py = Y(y);
    out.push(`<circle cx="${px}" cy="${py}" r="2.2" fill="#333"/>`);
    if (n.startsWith("_")) continue;
    let dx = px - cx, dy = py - cy; const L = Math.hypot(dx, dy) || 1;
    // 図の中心と反対側に置く。ほかの文字と重なるときは、ほかの向きをためす
    const base = Math.atan2(dy / L, dx / L);
    let lx = px + (dx / L) * 13, ly = py + (dy / L) * 13;
    for (const turn of [0, 0.7, -0.7, 1.4, -1.4, 2.2, -2.2, Math.PI]) {
      const qx = px + 13 * Math.cos(base + turn), qy = py + 13 * Math.sin(base + turn);
      if (free(qx, qy)) { lx = qx; ly = qy; break; }
    }
    placed.push([lx, ly, 14]);
    out.push(text(lx, ly, n, 'font-size="13" font-weight="700"'));
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" font-family="-apple-system, 'Hiragino Sans', 'Noto Sans JP', sans-serif"><rect width="100%" height="100%" fill="#fff"/>${out.join("")}</svg>`;
}

const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
// 直線PQと直線RSの交点（平行なら null）
function intersect(p, q, r, s) {
  const d1 = [q[0] - p[0], q[1] - p[1]], d2 = [s[0] - r[0], s[1] - r[1]];
  const den = d1[0] * d2[1] - d1[1] * d2[0];
  if (Math.abs(den) < 1e-9) return null;
  const t = ((r[0] - p[0]) * d2[1] - (r[1] - p[1]) * d2[0]) / den;
  return lerp(p, q, t);
}

function unit([x, y], [ox, oy]) { const dx = x - ox, dy = y - oy, L = Math.hypot(dx, dy) || 1; return [dx / L, dy / L]; }

export function figureEl(body, h) {
  const f = parseFigure(body);
  if (!f) return null;
  return h("img", { class: "graph-figure", alt: f.title || "図", src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(figureSvg(f))}` });
}
