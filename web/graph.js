// AIの返事の [[graph:...]] タグから、グラフ（SVG）を描く
// AIは数字だけを書き、線の位置・傾き・目盛りはアプリが計算して描く（AIは座標をまちがえやすいため）
//
// 書き方（項目は | で区切る。順番は自由）
//   title=水そうの水の深さ
//   x=時間(分)  y=深さ(cm)          … 軸の名前
//   line=0,0 8,12 14,30             … 折れ線（点は「横,縦」をスペースで区切る）
//   line=兄:0,0 10,800  line=弟:…   … 名前つきで2本まで（ダイヤグラム）。3本まで描ける
//   note=8,12,管Bも開く             … 点に印と説明を付ける（いくつでも）
//   bar=月:12 火:8 水:15            … 棒グラフ（line とは同時に使わない）
//   xmax=20  ymax=40                … 軸の最大（なくてもよい）

const COLORS = ["#2f6fdf", "#d9534f", "#1f8a5b"];
const MAX_POINTS = 30;

// 全角の数字・記号を半角に
const half = (s) => String(s).replace(/[０-９．，：－]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/[、]/g, ",");
const num = (s) => { const t = half(s ?? "").trim(); if (!t) return null; const v = Number(t); return Number.isFinite(v) ? v : null; };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function parseGraph(body) {
  const g = { title: "", x: "", y: "", lines: [], notes: [], bars: [], xmax: null, ymax: null };
  for (const part of String(body).split("|")) {
    const i = part.indexOf("=");
    if (i < 0) continue;
    const key = part.slice(0, i).trim().toLowerCase();
    const val = part.slice(i + 1).trim();
    if (key === "title") g.title = val.slice(0, 40);
    else if (key === "x") g.x = val.slice(0, 20);
    else if (key === "y") g.y = val.slice(0, 20);
    else if (key === "xmax") g.xmax = num(val);
    else if (key === "ymax") g.ymax = num(val);
    else if (key === "line" && g.lines.length < 3) {
      // 「名前:点…」の名前は、数字だけでないときだけ名前とみなす
      const m = val.match(/^([^:：]*[^\d\s.,:：-][^:：]*)[:：](.*)$/);
      const name = m ? m[1].trim().slice(0, 12) : "";
      const pts = (m ? m[2] : val).trim().split(/\s+/).map((p) => half(p).split(",").map(num)).filter((p) => p.length === 2 && p[0] != null && p[1] != null);
      if (pts.length >= 2) g.lines.push({ name, pts: pts.slice(0, MAX_POINTS) });
    } else if (key === "note" && g.notes.length < 6) {
      const [a, b, ...rest] = half(val).split(",");
      const x = num(a), y = num(b);
      if (x != null && y != null) g.notes.push({ x, y, text: rest.join(",").trim().slice(0, 20) });
    } else if (key === "bar") {
      for (const item of val.split(/\s+/)) {
        const j = item.search(/[:：]/);
        const v = j >= 0 ? num(item.slice(j + 1)) : null;
        if (v != null && v >= 0) g.bars.push({ label: item.slice(0, j).slice(0, 8), v });
      }
      g.bars = g.bars.slice(0, 12);
    }
  }
  return g.lines.length || g.bars.length ? g : null;
}

// きりのよい目盛りの間かく（1・2・5 × 10のn乗）
function niceStep(max, target = 5) {
  if (max <= 0) return 1;
  const raw = max / target, p = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 5, 10].map((m) => m * p).find((s) => raw <= s) ?? 10 * p;
}
const fmt = (v) => String(Math.round(v * 1000) / 1000);

export function graphSvg(g) {
  const W = 360, H = 270, L = 46, R = 16, T = g.title ? 46 : 28, B = 40;
  const pw = W - L - R, ph = H - T - B;
  const parts = [];
  const text = (x, y, s, opt = "") => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" ${opt}>${esc(s)}</text>`;
  if (g.title) parts.push(text(W / 2, 18, g.title, 'text-anchor="middle" font-size="13" font-weight="700"'));

  if (g.bars.length) {
    const ymax0 = g.ymax ?? Math.max(...g.bars.map((b) => b.v));
    const step = niceStep(ymax0), ymax = Math.ceil(ymax0 / step) * step || 1;
    const Y = (v) => T + ph - (v / ymax) * ph;
    for (let v = 0; v <= ymax + 1e-9; v += step) {
      parts.push(`<line x1="${L}" y1="${Y(v)}" x2="${L + pw}" y2="${Y(v)}" stroke="#e3e7ef"/>`, text(L - 6, Y(v) + 4, fmt(v), 'text-anchor="end" font-size="11" fill="#5d6575"'));
    }
    const bw = pw / g.bars.length;
    g.bars.forEach((b, i) => {
      const x = L + i * bw + bw * 0.18, w = bw * 0.64;
      parts.push(`<rect x="${x}" y="${Y(b.v)}" width="${w}" height="${T + ph - Y(b.v)}" fill="${COLORS[0]}" opacity=".8"/>`,
        text(x + w / 2, Y(b.v) - 4, fmt(b.v), 'text-anchor="middle" font-size="11" font-weight="700"'),
        text(x + w / 2, T + ph + 16, b.label, 'text-anchor="middle" font-size="11"'));
    });
  } else {
    const all = g.lines.flatMap((l) => l.pts).concat(g.notes.map((n) => [n.x, n.y]));
    const xmax0 = g.xmax ?? Math.max(...all.map((p) => p[0])), ymax0 = g.ymax ?? Math.max(...all.map((p) => p[1]));
    const xmin = Math.min(0, ...all.map((p) => p[0])), ymin = Math.min(0, ...all.map((p) => p[1]));
    const xs = niceStep(xmax0 - xmin), ys = niceStep(ymax0 - ymin);
    const xmax = Math.ceil(xmax0 / xs) * xs || 1, ymax = Math.ceil(ymax0 / ys) * ys || 1;
    const X = (v) => L + ((v - xmin) / (xmax - xmin)) * pw, Y = (v) => T + ph - ((v - ymin) / (ymax - ymin)) * ph;
    // 方眼（うすい線）
    for (let v = xmin; v <= xmax + 1e-9; v += xs) parts.push(`<line x1="${X(v)}" y1="${T}" x2="${X(v)}" y2="${T + ph}" stroke="#eef1f6"/>`);
    for (let v = ymin; v <= ymax + 1e-9; v += ys) parts.push(`<line x1="${L}" y1="${Y(v)}" x2="${L + pw}" y2="${Y(v)}" stroke="#eef1f6"/>`);
    // 目盛りの数字：入試のグラフのように、大事な点（折れ目）の値を軸に書く。きりのよい目盛りは、重ならないときだけ
    const keyX = [...new Set(all.map((p) => p[0]))], keyY = [...new Set(all.map((p) => p[1]))];
    const placed = { x: [], y: [] };
    const putX = (v, strong) => { const px = X(v); if (placed.x.some((q) => Math.abs(q - px) < 18)) return; placed.x.push(px); parts.push(text(px, T + ph + 15, fmt(v), `text-anchor="middle" font-size="11" ${strong ? 'font-weight="700"' : 'fill="#8a92a3"'}`)); };
    const putY = (v, strong) => { const py = Y(v); if (placed.y.some((q) => Math.abs(q - py) < 14)) return; placed.y.push(py); parts.push(text(L - 6, py + 4, fmt(v), `text-anchor="end" font-size="11" ${strong ? 'font-weight="700"' : 'fill="#8a92a3"'}`)); };
    keyX.forEach((v) => putX(v, true)); keyY.forEach((v) => putY(v, true));
    for (let v = xmin; v <= xmax + 1e-9; v += xs) putX(v, false);
    for (let v = ymin; v <= ymax + 1e-9; v += ys) putY(v, false);
    // 折れ目から軸への点線
    for (const l of g.lines) for (const [x, y] of l.pts) {
      if (x !== 0) parts.push(`<line x1="${X(x)}" y1="${Y(y)}" x2="${X(x)}" y2="${T + ph}" stroke="#9aa3b5" stroke-dasharray="3 3"/>`);
      if (y !== 0) parts.push(`<line x1="${L}" y1="${Y(y)}" x2="${X(x)}" y2="${Y(y)}" stroke="#9aa3b5" stroke-dasharray="3 3"/>`);
    }
    // 折れ線と点
    g.lines.forEach((l, i) => {
      const c = COLORS[i % COLORS.length];
      parts.push(`<polyline points="${l.pts.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(" ")}" fill="none" stroke="${c}" stroke-width="2.6" stroke-linejoin="round"/>`);
      for (const [x, y] of l.pts) parts.push(`<circle cx="${X(x)}" cy="${Y(y)}" r="3.2" fill="${c}"/>`);
      if (l.name) {
        const [x, y] = l.pts[l.pts.length - 1];
        parts.push(text(Math.min(X(x) + 4, W - 4), Y(y) - 6, l.name, `font-size="12" font-weight="700" fill="${c}" text-anchor="${X(x) > W - 60 ? "end" : "start"}" stroke="#fff" stroke-width="3" paint-order="stroke"`));
      }
    });
    // 注釈（印と吹き出し）
    for (const n of g.notes) {
      const px = X(n.x), py = Y(n.y), right = px < L + pw * 0.6;
      parts.push(`<circle cx="${px}" cy="${py}" r="6" fill="none" stroke="#e0a100" stroke-width="2.4"/>`);
      if (n.text) parts.push(text(right ? px + 10 : px - 10, Math.max(T + 10, py - 8), n.text, `font-size="12" font-weight="700" fill="#9a6a00" text-anchor="${right ? "start" : "end"}" stroke="#fff" stroke-width="4" paint-order="stroke"`));
    }
  }
  // 軸と軸の名前
  parts.push(`<line x1="${L}" y1="${T + ph}" x2="${L + pw}" y2="${T + ph}" stroke="#333" stroke-width="1.6"/>`, `<line x1="${L}" y1="${T}" x2="${L}" y2="${T + ph}" stroke="#333" stroke-width="1.6"/>`);
  if (g.x) parts.push(text(L + pw, H - 6, g.x, 'text-anchor="end" font-size="12" fill="#333"'));
  if (g.y) parts.push(text(6, T - 12, g.y, 'font-size="12" fill="#333"'));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" font-family="-apple-system, 'Hiragino Sans', 'Noto Sans JP', sans-serif"><rect width="100%" height="100%" fill="#fff"/>${parts.join("")}</svg>`;
}

// 表示用の要素（img）。読めないタグは null
export function graphEl(body, h) {
  const g = parseGraph(body);
  if (!g) return null;
  return h("img", { class: "graph-figure", alt: g.title || "グラフ", src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(graphSvg(g))}` });
}
