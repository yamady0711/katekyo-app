// 回転体：長方形を回すと円柱、直角三角形を回すと円すい（円周率 3.14）
import { svg, el, slider, segmented } from "./util.js";

const W = 400, H = 290, AX = 200, BY = 245, U = 24, K = 0.32; // 回転の軸は x=AX、底は y=BY。K はだ円のつぶれ具合
const fmt = (v) => String(Number(v.toFixed(2)));

export function mount(root) {
  let shape = "rect", r = 3, h = 5, deg = 0, timer = null;
  const svgEl = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "回転体", style: "background:#fff" });
  const info = el("div", { class: "panel" });

  // 半径方向 x、高さ y の点を、角度 ang だけ軸のまわりに回して画面に写す
  const P = (x, y, ang) => [AX + x * U * Math.cos(ang), BY - y * U + x * U * K * Math.sin(ang)];
  const shapePts = () => (shape === "rect" ? [[0, 0], [r, 0], [r, h], [0, h]] : [[0, 0], [r, 0], [0, h]]);
  const ptsStr = (arr) => arr.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ");
  const arcPts = (x, y, from, to) => { const out = []; for (let a = from; a <= to + 1e-9; a += Math.PI / 60) out.push(P(x, y, a)); return out; };

  function draw() {
    const ang = (deg * Math.PI) / 180;
    const items = [svg("line", { x1: AX, y1: BY + 22, x2: AX, y2: BY - h * U - 30, stroke: "#d9534f", "stroke-width": 2, "stroke-dasharray": "8 5" }),
      svg("text", { x: AX + 6, y: BY - h * U - 34, "font-size": 12, fill: "#d9534f" }, "回転の軸")];

    if (deg >= 360) {
      // できあがった立体（見取図）
      const back = arcPts(r, 0, Math.PI, 2 * Math.PI), front = arcPts(r, 0, 0, Math.PI);
      items.push(svg("polyline", { points: ptsStr(back), fill: "none", stroke: "#555", "stroke-dasharray": "4 4", "stroke-width": 2 }));
      items.push(svg("polyline", { points: ptsStr(front), fill: "none", stroke: "#333", "stroke-width": 2 }));
      if (shape === "rect") {
        const topE = arcPts(r, h, 0, 2 * Math.PI);
        // 側面：前側の底のだ円（右→左）と、前側の上のだ円（左→右）でかこむ
        items.push(svg("polygon", { points: ptsStr([...arcPts(r, 0, 0, Math.PI), ...arcPts(r, h, 0, Math.PI).reverse()]), fill: "#9fd3ff", "fill-opacity": 0.5, stroke: "none" }));
        items.push(svg("polygon", { points: ptsStr(topE), fill: "#cfe8ff", stroke: "#333", "stroke-width": 2 }));
        items.push(svg("line", { x1: AX - r * U, y1: BY, x2: AX - r * U, y2: BY - h * U, stroke: "#333", "stroke-width": 2 }));
        items.push(svg("line", { x1: AX + r * U, y1: BY, x2: AX + r * U, y2: BY - h * U, stroke: "#333", "stroke-width": 2 }));
      } else {
        items.push(svg("polygon", { points: ptsStr([...arcPts(r, 0, 0, Math.PI), [AX, BY - h * U]]), fill: "#9fd3ff", "fill-opacity": 0.5, stroke: "none" }));
        items.push(svg("line", { x1: AX - r * U, y1: BY, x2: AX, y2: BY - h * U, stroke: "#333", "stroke-width": 2 }));
        items.push(svg("line", { x1: AX + r * U, y1: BY, x2: AX, y2: BY - h * U, stroke: "#333", "stroke-width": 2 }));
      }
    } else {
      // 回っているとちゅう：通ったあと（だ円の一部）と、回っている図形
      const trace = (x, y) => svg("polyline", { points: ptsStr(arcPts(x, y, 0, ang)), fill: "none", stroke: "#2f6fdf", "stroke-width": 2, opacity: 0.6 });
      items.push(trace(r, 0));
      if (shape === "rect") items.push(trace(r, h));
      items.push(svg("polygon", { points: ptsStr(shapePts().map(([x, y]) => P(x, y, 0))), fill: "none", stroke: "#999", "stroke-dasharray": "4 4" }));
      items.push(svg("polygon", { points: ptsStr(shapePts().map(([x, y]) => P(x, y, ang))), fill: "#ffd59a", "fill-opacity": 0.85, stroke: "#333", "stroke-width": 2 }));
    }
    items.push(svg("text", { x: AX + (r * U) / 2, y: BY + 18, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, `${r}cm`));
    items.push(svg("text", { x: AX - 10, y: BY - (h * U) / 2, "font-size": 13, "font-weight": 700, "text-anchor": "end" }, `${h}cm`));
    svgEl.replaceChildren(...items);

    const base = r * r * 3.14;
    const vol = shape === "rect" ? base * h : (base * h) / 3;
    info.replaceChildren(
      el("div", { class: "big" }, shape === "rect" ? "長方形 → 円柱" : "直角三角形 → 円すい"),
      el("dl", {},
        el("dt", {}, "底面（円）の面積"), el("dd", {}, `${r}×${r}×3.14 ＝ ${fmt(base)} cm²`),
        el("dt", {}, "体積"), el("dd", {}, shape === "rect"
          ? `底面積×高さ ＝ ${fmt(base)}×${h} ＝ ${fmt(vol)} cm³`
          : `底面積×高さ÷3 ＝ ${fmt(base)}×${h}÷3 ＝ ${fmt(vol)} cm³`)),
      el("p", { class: "muted", style: "margin:6px 0 0" }, shape === "rect" ? "円柱は「底面積×高さ」。" : "円すいの体積は、同じ底面・同じ高さの円柱の 1/3 だよ。"));
  }

  const angSlider = slider({ label: "回す角度", min: 0, max: 360, step: 5, value: 0, format: (v) => `${v}°`, oninput: (v) => { deg = v; draw(); } });
  const playBtn = el("button", { class: "btn small", onclick: () => {
    if (timer) return;
    deg = 0;
    timer = setInterval(() => { deg = Math.min(360, deg + 6); angSlider.set(deg); draw(); if (deg >= 360) { clearInterval(timer); timer = null; } }, 30);
  } }, "▶ 1回転させる");

  root.replaceChildren(
    el("div", { class: "ctrl" }, segmented([["rect", "長方形（→円柱）"], ["tri", "直角三角形（→円すい）"]], shape, (v) => { shape = v; draw(); })),
    el("div", { class: "sim-grid two" }, svgEl, el("div", {}, info, angSlider, el("div", { class: "row" }, playBtn),
      slider({ label: "半径（横の長さ）", min: 1, max: 6, step: 1, value: r, format: (v) => `${v}cm`, oninput: (v) => { r = v; draw(); } }),
      slider({ label: "高さ", min: 2, max: 8, step: 1, value: h, format: (v) => `${v}cm`, oninput: (v) => { h = v; draw(); } }))),
    el("p", { class: "hint" }, "図形を、赤い点線（軸）のまわりに1回転させると立体ができるよ。軸からいちばん遠い長さが、底面の円の半径になる。円周率は3.14。"),
  );
  draw();
  return () => { if (timer) clearInterval(timer); };
}
