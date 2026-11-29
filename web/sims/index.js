import * as moon from "./moon.js";
import * as sun from "./sun.js";
import * as stars from "./stars.js";
import * as cuboid from "./cuboid.js";
import * as area from "./area.js";
import * as sector from "./sector.js";
import * as revolve from "./revolve.js";

// キーは、プロンプトの [[sim:キー]] タグと対応する
export const SIMS = {
  moon: { title: "月の満ち欠け", emoji: "🌙", desc: "月の位置と形、月の出・月の入りの時刻", mount: moon.mount },
  sun: { title: "太陽の動きと影", emoji: "☀️", desc: "季節ごとの太陽の通り道、南中高度、棒の影", mount: sun.mount },
  stars: { title: "北の空の星", emoji: "⭐", desc: "北極星・北斗七星・カシオペヤ座の動き", mount: stars.mount },
  cuboid: { title: "直方体・立方体", emoji: "🧊", desc: "見取図・積み木・展開図、体積と表面積", mount: cuboid.mount },
  area: { title: "面積のしくみ", emoji: "📐", desc: "平行四辺形・三角形・台形を動かして公式がわかる", mount: area.mount },
  sector: { title: "おうぎ形", emoji: "🍕", desc: "半径と中心角で、弧の長さ・面積が変わる", mount: sector.mount },
  revolve: { title: "回転体", emoji: "🌀", desc: "長方形→円柱、直角三角形→円すい、体積", mount: revolve.mount },
};
// 教科ごとの図（チャットの「図」ボタンや、すぐできるの各ページで使う）
export const SIM_SUBJECT = { moon: "rika", sun: "rika", stars: "rika", cuboid: "sansu", area: "sansu", sector: "sansu", revolve: "sansu" };
