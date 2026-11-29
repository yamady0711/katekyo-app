// 直方体・立方体：見取図・積み木・展開図。体積と表面積
// 座標：x＝横、y＝たて（おく行き）、z＝高さ。単位は cm
import { svg, el, slider, segmented, svgPoint } from "./util.js";

const W = 400, H = 300, S = 22; // 1cm を 22px で描く（大きさの変化がわかるよう固定）
const PAIR = { tb: "#ffd59a", fb: "#9fd3ff", lr: "#b8f0c0" };
const FACES = [
  { v: [0, 1, 3, 2], n: [0, 0, -1], c: PAIR.tb, name: "下" },
  { v: [4, 5, 7, 6], n: [0, 0, 1], c: PAIR.tb, name: "上" },
  { v: [0, 1, 5, 4], n: [0, -1, 0], c: PAIR.fb, name: "前" },
  { v: [2, 3, 7, 6], n: [0, 1, 0], c: PAIR.fb, name: "後ろ" },
  { v: [0, 2, 6, 4], n: [-1, 0, 0], c: PAIR.lr, name: "左" },
  { v: [1, 3, 7, 5], n: [1, 0, 0], c: PAIR.lr, name: "右" },
];
const EDGES = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];

export function mount(root) {
  let a = 3, b = 5, c = 4; // たて・横・高さ
  let view = "mitori";
  let yaw = -0.6, pitch = 0.45;

  const svgEl = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "直方体", style: "background:#fff" });
  const info = el("div", { class: "panel" });

  const verts = () => {
    const out = [];
    for (let i = 0; i < 8; i++) out.push([(i & 1 ? b : 0) - b / 2, (i & 2 ? a : 0) - a / 2, (i & 4 ? c : 0) - c / 2]);
    return out;
  };
  const rot = ([x, y, z]) => {
    const x1 = x * Math.cos(yaw) - y * Math.sin(yaw), y1 = x * Math.sin(yaw) + y * Math.cos(yaw);
    return [x1, y1, z];
  };
  const proj = (p) => { const [x1, y1, z1] = rot(p); return [W / 2 + S * x1, H / 2 + 10 - S * (z1 * Math.cos(pitch) + y1 * Math.sin(pitch))]; };
  const toward = (n) => { const [, y1, z1] = rot(n); return -y1 * Math.cos(pitch) + z1 * Math.sin(pitch); };
  const pts = (arr) => arr.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ");

  function drawBox() {
    const V = verts(), P = V.map(proj);
    const vis = FACES.map((f) => toward(f.n) > 1e-6);
    const items = [];
    // 見えない辺（点線）
    EDGES.forEach(([i, j]) => {
      const adj = FACES.map((f, k) => (f.v.includes(i) && f.v.includes(j) ? k : -1)).filter((k) => k >= 0);
      if (adj.every((k) => !vis[k])) items.push(svg("line", { x1: P[i][0], y1: P[i][1], x2: P[j][0], y2: P[j][1], stroke: "#888", "stroke-dasharray": "4 4" }));
    });
    // 見える面
    FACES.forEach((f, k) => {
      if (!vis[k]) return;
      items.push(svg("polygon", { points: pts(f.v.map((i) => P[i])), fill: f.c, "fill-opacity": 0.85, stroke: "#333", "stroke-width": 2, "stroke-linejoin": "round" }));
      if (view === "tsumiki") {
        // 1cm ごとの線（1cm³の積み木の数が見えるように）
        const [p0, p1, p2, p3] = f.v.map((i) => V[i]);
        const len01 = Math.round(Math.hypot(...p1.map((v, t) => v - p0[t])));
        const len03 = Math.round(Math.hypot(...p3.map((v, t) => v - p0[t])));
        for (let s = 1; s < len01; s++) {
          const t = s / len01;
          const A = p0.map((v, q) => v + (p1[q] - v) * t), B = p3.map((v, q) => v + (p2[q] - v) * t);
          const [x1, y1] = proj(A), [x2, y2] = proj(B);
          items.push(svg("line", { x1, y1, x2, y2, stroke: "#333", "stroke-width": 0.8, opacity: 0.6 }));
        }
        for (let s = 1; s < len03; s++) {
          const t = s / len03;
          const A = p0.map((v, q) => v + (p3[q] - v) * t), B = p1.map((v, q) => v + (p2[q] - v) * t);
          const [x1, y1] = proj(A), [x2, y2] = proj(B);
          items.push(svg("line", { x1, y1, x2, y2, stroke: "#333", "stroke-width": 0.8, opacity: 0.6 }));
        }
      }
    });
    // 長さのラベル
    const label = (i, j, text, dx = 0, dy = 0) => {
      const x = (P[i][0] + P[j][0]) / 2 + dx, y = (P[i][1] + P[j][1]) / 2 + dy;
      items.push(svg("text", { x, y, "font-size": 14, "font-weight": 700, fill: "#1f2430", "text-anchor": "middle", stroke: "#fff", "stroke-width": 4, "paint-order": "stroke" }, text));
    };
    label(0, 1, `横 ${b}cm`, 0, 18);
    label(1, 3, `たて ${a}cm`, 26, 10);
    label(1, 5, `高さ ${c}cm`, 34, 0);
    items.push(svg("text", { x: 10, y: 20, "font-size": 12, fill: "#5d6575" }, "指でなぞると回せるよ"));
    svgEl.replaceChildren(...items);
  }

  function drawNet() {
    const k = Math.min(380 / (2 * a + 2 * b), 270 / (2 * a + c));
    const ox = (W - k * (2 * a + 2 * b)) / 2, oy = (H - k * (2 * a + c)) / 2;
    const rect = (x, y, w, h, color, name) => [
      svg("rect", { x: ox + x * k, y: oy + y * k, width: w * k, height: h * k, fill: color, stroke: "#333", "stroke-width": 2 }),
      svg("text", { x: ox + (x + w / 2) * k, y: oy + (y + h / 2) * k + 5, "font-size": 13, "text-anchor": "middle", fill: "#1f2430" }, name),
    ];
    const items = [
      ...rect(0, a, a, c, PAIR.lr, "左"),
      ...rect(a, a, b, c, PAIR.fb, "前"),
      ...rect(a + b, a, a, c, PAIR.lr, "右"),
      ...rect(2 * a + b, a, b, c, PAIR.fb, "後ろ"),
      ...rect(a, 0, b, a, PAIR.tb, "上"),
      ...rect(a, a + c, b, a, PAIR.tb, "下"),
      svg("text", { x: ox + (a + b / 2) * k, y: oy + (2 * a + c) * k + 16, "font-size": 12, "text-anchor": "middle", fill: "#5d6575" }, `横 ${b}cm`),
      svg("text", { x: 10, y: 20, "font-size": 12, fill: "#5d6575" }, "同じ色の面は、向かい合う同じ大きさの面"),
    ];
    svgEl.replaceChildren(...items);
  }

  function draw() {
    if (view === "net") drawNet(); else drawBox();
    const vol = a * b * c, s1 = a * b, s2 = b * c, s3 = c * a;
    info.replaceChildren(
      el("div", { class: "big" }, a === b && b === c ? `立方体（1辺 ${a}cm）` : "直方体"),
      el("dl", {},
        el("dt", {}, "体積"), el("dd", {}, `たて×横×高さ ＝ ${a}×${b}×${c} ＝ ${vol} cm³`),
        el("dt", {}, ""), el("dd", { class: "muted" }, `（1cm³の積み木が ${vol}個）`),
        el("dt", {}, "表面積"), el("dd", {}, `（${a}×${b}＋${b}×${c}＋${c}×${a}）×2 ＝ （${s1}＋${s2}＋${s3}）×2 ＝ ${2 * (s1 + s2 + s3)} cm²`)));
  }

  // ドラッグで回す
  let drag = null;
  svgEl.addEventListener("pointerdown", (e) => { if (view === "net") return; drag = { x: e.clientX, y: e.clientY }; svgEl.setPointerCapture?.(e.pointerId); });
  svgEl.addEventListener("pointermove", (e) => {
    if (!drag) return;
    yaw += (e.clientX - drag.x) * 0.01;
    pitch = Math.max(0.05, Math.min(1.3, pitch + (e.clientY - drag.y) * 0.01));
    drag = { x: e.clientX, y: e.clientY };
    draw();
  });
  const end = () => { drag = null; };
  svgEl.addEventListener("pointerup", end);
  svgEl.addEventListener("pointercancel", end);

  const sl = (label, val, set) => slider({ label, min: 1, max: 8, step: 1, value: val, format: (v) => `${v}cm`, oninput: (v) => { set(v); draw(); } });
  root.replaceChildren(
    el("div", { class: "sim-grid two" }, svgEl, el("div", {}, info,
      el("div", { class: "ctrl" }, segmented([["mitori", "見取図"], ["tsumiki", "積み木"], ["net", "展開図"]], view, (v) => { view = v; draw(); })),
      sl("たて", a, (v) => (a = v)), sl("横", b, (v) => (b = v)), sl("高さ", c, (v) => (c = v)))),
    el("p", { class: "hint" }, "たて・横・高さを変えると、体積と表面積がどう変わるか見てみよう。「積み木」にすると、1cm³の積み木がいくつ入っているか数えられるよ。"),
  );
  draw();
  return () => {};
}
