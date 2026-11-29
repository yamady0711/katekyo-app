// 面積の等積変形：平行四辺形→長方形、三角形×2→平行四辺形、台形×2→平行四辺形
import { svg, el, slider, segmented } from "./util.js";

const W = 400, H = 250, U = 20, OX = 30, OY = 225; // 1cm を 20px、原点は左下

const P = ([x, y]) => [OX + x * U, OY - y * U];
const pts = (arr) => arr.map((p) => P(p).map((v) => v.toFixed(1)).join(",")).join(" ");
const rotateAround = ([x, y], [mx, my], ang) => {
  const c = Math.cos(ang), s = Math.sin(ang);
  return [mx + (x - mx) * c - (y - my) * s, my + (x - mx) * s + (y - my) * c];
};

export function mount(root) {
  let shape = "para", base = 6, hgt = 4, shift = 2, top = 3, t = 0, timer = null;
  const svgEl = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "面積の図", style: "background:#fff" });
  const info = el("div", { class: "panel" });
  const ctrls = el("div");

  function grid() {
    const g = [];
    for (let x = 0; x <= 18; x++) g.push(svg("line", { x1: OX + x * U, y1: OY - 10 * U, x2: OX + x * U, y2: OY, stroke: "#e6e9f2" }));
    for (let y = 0; y <= 10; y++) g.push(svg("line", { x1: OX, y1: OY - y * U, x2: OX + 18 * U, y2: OY - y * U, stroke: "#e6e9f2" }));
    return g;
  }
  const poly = (arr, fill, extra = {}) => svg("polygon", { points: pts(arr), fill, "fill-opacity": 0.75, stroke: "#333", "stroke-width": 2, "stroke-linejoin": "round", ...extra });
  const heightLine = (x, h) => svg("line", { x1: P([x, 0])[0], y1: P([x, 0])[1], x2: P([x, h])[0], y2: P([x, h])[1], stroke: "#d9534f", "stroke-width": 2, "stroke-dasharray": "5 4" });
  const label = ([x, y], text, color = "#1f2430") => svg("text", { x: P([x, y])[0], y: P([x, y])[1], "font-size": 13, "font-weight": 700, fill: color, "text-anchor": "middle", stroke: "#fff", "stroke-width": 4, "paint-order": "stroke" }, text);

  function draw() {
    const items = grid();
    let area, formula, note;
    if (shape === "para") {
      const s = shift;
      const rest = [[s, 0], [base, 0], [base + s, hgt], [s, hgt]];
      const tri = [[0, 0], [s, 0], [s, hgt]].map(([x, y]) => [x + base * t, y]);
      items.push(poly(rest, "#9fd3ff"), poly(tri, "#ffd59a"), heightLine(s, hgt));
      items.push(label([base / 2, -0.8], `底辺 ${base}cm`), label([s + 0.2 + 1.2, hgt / 2], `高さ ${hgt}cm`, "#d9534f"));
      area = base * hgt; formula = `底辺×高さ ＝ ${base}×${hgt} ＝ ${area} cm²`;
      note = t > 0.98 ? "長方形になった！ たて（高さ）×横（底辺）と同じだね。" : "左の三角形を右に動かすと、長方形になるよ。";
    } else if (shape === "tri") {
      const s = Math.min(shift, base);
      const tri = [[0, 0], [base, 0], [s, hgt]];
      const M = [(base + s) / 2, hgt / 2];
      const copy = tri.map((p) => rotateAround(p, M, Math.PI * t));
      items.push(poly(copy, "#ffd59a", { "fill-opacity": t > 0.01 ? 0.6 : 0 }), poly(tri, "#9fd3ff"), heightLine(s, hgt));
      items.push(label([base / 2, -0.8], `底辺 ${base}cm`), label([s + 1.4, hgt / 2], `高さ ${hgt}cm`, "#d9534f"));
      area = (base * hgt) / 2; formula = `底辺×高さ÷2 ＝ ${base}×${hgt}÷2 ＝ ${area} cm²`;
      note = t > 0.98 ? "同じ三角形を2つ合わせると平行四辺形。三角形はその半分！" : "同じ三角形をくるっと回して、くっつけてみよう。";
    } else {
      const s = shift;
      const trap = [[0, 0], [base, 0], [s + top, hgt], [s, hgt]];
      const M = [(base + s + top) / 2, hgt / 2];
      const copy = trap.map((p) => rotateAround(p, M, Math.PI * t));
      items.push(poly(copy, "#ffd59a", { "fill-opacity": t > 0.01 ? 0.6 : 0 }), poly(trap, "#9fd3ff"), heightLine(s, hgt));
      items.push(label([base / 2, -0.8], `下底 ${base}cm`), label([s + top / 2, hgt + 0.5], `上底 ${top}cm`), label([s + 1.4, hgt / 2], `高さ ${hgt}cm`, "#d9534f"));
      area = ((top + base) * hgt) / 2; formula = `（上底＋下底）×高さ÷2 ＝ （${top}＋${base}）×${hgt}÷2 ＝ ${area} cm²`;
      note = t > 0.98 ? `2つ合わせると、底辺が ${top}＋${base} の平行四辺形。台形はその半分！` : "同じ台形をくるっと回して、くっつけてみよう。";
    }
    svgEl.replaceChildren(...items);
    info.replaceChildren(el("div", { class: "big" }, `面積 ${area} cm²`), el("div", {}, formula), el("p", { class: "muted", style: "margin:6px 0 0" }, note));
  }

  const tSlider = slider({ label: "変形する", min: 0, max: 100, step: 1, value: 0, format: (v) => `${v}%`, oninput: (v) => { t = v / 100; draw(); } });
  const playBtn = el("button", { class: "btn small", onclick: () => {
    if (timer) return;
    t = 0;
    timer = setInterval(() => { t = Math.min(1, t + 0.02); tSlider.set(Math.round(t * 100)); draw(); if (t >= 1) { clearInterval(timer); timer = null; } }, 30);
  } }, "▶ 変形を見る");

  function buildCtrls() {
    const list = [
      slider({ label: shape === "trap" ? "下底" : "底辺", min: 2, max: shape === "trap" ? 8 : 10, step: 1, value: base, format: (v) => `${v}cm`, oninput: (v) => { base = v; draw(); } }),
      slider({ label: "高さ", min: 1, max: 8, step: 1, value: hgt, format: (v) => `${v}cm`, oninput: (v) => { hgt = v; draw(); } }),
      slider({ label: shape === "tri" ? "てっぺんの位置" : "かたむき", min: 0, max: 4, step: 1, value: shift, format: (v) => `${v}`, oninput: (v) => { shift = v; draw(); } }),
    ];
    if (shape === "trap") list.splice(1, 0, slider({ label: "上底", min: 1, max: 6, step: 1, value: top, format: (v) => `${v}cm`, oninput: (v) => { top = v; draw(); } }));
    ctrls.replaceChildren(...list);
  }

  root.replaceChildren(
    el("div", { class: "ctrl" }, segmented([["para", "平行四辺形"], ["tri", "三角形"], ["trap", "台形"]], shape, (v) => {
      shape = v; t = 0; tSlider.set(0); if (shape === "trap" && base > 8) base = 8; buildCtrls(); draw();
    })),
    el("div", { class: "sim-grid two" }, svgEl, el("div", {}, info, tSlider, el("div", { class: "row" }, playBtn), ctrls)),
    el("p", { class: "hint" }, "マス目は1cm。面積の公式は、図形を動かして長方形や平行四辺形にすると、なぜそうなるかがわかるよ。"),
  );
  buildCtrls();
  draw();
  return () => { if (timer) clearInterval(timer); };
}
