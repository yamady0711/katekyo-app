// おうぎ形：半径と中心角を変えて、弧の長さ・面積・まわりの長さを見る（円周率 3.14）
import { svg, el, slider } from "./util.js";

const W = 400, H = 280, CX = 200, CY = 145, PX = 12; // 1cm を 12px
const fmt = (v) => String(Number(v.toFixed(2)));
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

export function mount(root) {
  let r = 6, deg = 90;
  const svgEl = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "おうぎ形", style: "background:#fff" });
  const info = el("div", { class: "panel" });

  function draw() {
    const R = r * PX, a = (deg * Math.PI) / 180;
    // 右（3時の方向）から反時計回りに中心角ぶん
    const x2 = CX + R * Math.cos(a), y2 = CY - R * Math.sin(a);
    const large = deg > 180 ? 1 : 0;
    const items = [svg("circle", { cx: CX, cy: CY, r: R, fill: "none", stroke: "#cfd6e6", "stroke-dasharray": "4 4" })];
    if (deg >= 360) {
      items.push(svg("circle", { cx: CX, cy: CY, r: R, fill: "#ffd59a", "fill-opacity": 0.8, stroke: "#333", "stroke-width": 2 }));
    } else {
      items.push(svg("path", { d: `M ${CX} ${CY} L ${CX + R} ${CY} A ${R} ${R} 0 ${large} 0 ${x2} ${y2} Z`, fill: "#ffd59a", "fill-opacity": 0.8, stroke: "#333", "stroke-width": 2, "stroke-linejoin": "round" }));
      items.push(svg("path", { d: `M ${CX + R} ${CY} A ${R} ${R} 0 ${large} 0 ${x2} ${y2}`, fill: "none", stroke: "#d9534f", "stroke-width": 4 }));
      const ar = Math.min(22, R / 2);
      items.push(svg("path", { d: `M ${CX + ar} ${CY} A ${ar} ${ar} 0 ${large} 0 ${CX + ar * Math.cos(a)} ${CY - ar * Math.sin(a)}`, fill: "none", stroke: "#2f6fdf", "stroke-width": 2 }));
      items.push(svg("text", { x: CX + (ar + 16) * Math.cos(a / 2), y: CY - (ar + 16) * Math.sin(a / 2) + 5, "font-size": 13, "font-weight": 700, fill: "#2f6fdf", "text-anchor": "middle" }, `${deg}°`));
    }
    items.push(svg("circle", { cx: CX, cy: CY, r: 3, fill: "#333" }));
    items.push(svg("text", { x: CX + R / 2, y: CY + 18, "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: "#1f2430" }, `半径 ${r}cm`));
    svgEl.replaceChildren(...items);

    const g = gcd(deg, 360);
    const frac = deg >= 360 ? "1（円全体）" : `${deg}/360 ＝ ${deg / g}/${360 / g}`;
    const arc = 2 * r * 3.14 * (deg / 360), area = r * r * 3.14 * (deg / 360);
    info.replaceChildren(
      el("div", { class: "big" }, deg >= 360 ? "円" : "おうぎ形"),
      el("dl", {},
        el("dt", {}, "円の何分の1"), el("dd", {}, frac),
        el("dt", {}, deg >= 360 ? "円周" : "弧の長さ"), el("dd", {}, `${r * 2}×3.14×${deg}/360 ＝ ${fmt(arc)} cm`),
        el("dt", {}, "面積"), el("dd", {}, `${r}×${r}×3.14×${deg}/360 ＝ ${fmt(area)} cm²`),
        ...(deg < 360 ? [el("dt", {}, "まわりの長さ"), el("dd", {}, `弧＋半径×2 ＝ ${fmt(arc)}＋${r * 2} ＝ ${fmt(arc + 2 * r)} cm`)] : [])));
  }

  root.replaceChildren(
    el("div", { class: "sim-grid two" }, svgEl, el("div", {}, info,
      slider({ label: "半径", min: 1, max: 10, step: 1, value: r, format: (v) => `${v}cm`, oninput: (v) => { r = v; draw(); } }),
      slider({ label: "中心角", min: 10, max: 360, step: 5, value: deg, format: (v) => `${v}°`, oninput: (v) => { deg = v; draw(); } }))),
    el("p", { class: "hint" }, "おうぎ形は「円の何分の1か」で考えよう。中心角が90°なら円の1/4、60°なら1/6。弧の長さ（赤い線）と面積を、円全体に「中心角/360」をかけて求めるよ。円周率は3.14。"),
  );
  draw();
  return () => {};
}
