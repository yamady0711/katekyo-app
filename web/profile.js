// 子どもの得意・苦手（日能研「学習相談」2026年7月・10月・12月から、おうちの人がまとめたもの）
// 公開リポジトリなので、名前・番号・点数・偏差値の数字は入れない（区分と単元名だけ）
// AI向けの同じ内容は prompts/student.md。どちらかを直したら、もう片方も直す
import { SUBJECTS, h, $app, topbar } from "./lib.js";

export const STUDENT = {
  updated: "2026年12月9日",
  sources: ["日能研「学習相談」2026年7月25日・10月6日・12月9日（公開模試・学習力育成テスト・講習テスト・合格力実践テスト・合格力育成テスト）"],
  overall: "公開模試の偏差値は春より秋の方が上がっている。周りと比べた位置は、社会がいちばん安定して高く、国語は大きく伸び、理科は春にいちばん低かったが追いついてきた。算数は平均より上だが回による差が大きい。志望校4校とも算数で差がつくので、算数の得点を安定させることを優先する（苦手だからではない）。",
  subjects: {
    sansu: {
      place: "波がある（安定させたい）", cls: "weak",
      trend: "偏差値は平均より上（前期→後期で上昇）だが、回による差が大きい。単元別テストでは得意な単元が多い。4校とも合否を分ける教科",
      strong: ["体積・表面積と比", "進行グラフ（速さ）・通過算・流水算", "複合図形の面積", "周期算・数列の一般化"],
      weak: ["規則性・調べ上げ（法則と調査）", "和差算などの線分図", "図形をいろいろな見方でとらえる問題"],
      app: "頻出分野のれんしゅうで苦手寄りの分野を多めに出す（得意な体積・速さは少なめ）。算数れんしゅうに「苦手克服ミックス」。AIは小さなステップと早めのヒントで教える",
    },
    kokugo: {
      place: "大きく伸びた", cls: "up",
      trend: "偏差値が春から秋にかけて大きく上がった",
      strong: ["説明文の要約", "文章の展開をつかむ"],
      weak: ["随筆の構成と表現", "物語の心情・比喩で表されていること", "表現技法の効果"],
      app: "桐朋（物語・随筆が中心）・学習院（友だち関係の物語）の記述の類題を優先",
    },
    rika: {
      place: "改善中", cls: "up",
      trend: "偏差値は春に4教科でいちばん低かったが、秋に追いついてきた。応用（実験考察）が課題",
      strong: ["熱と燃焼・音", "中和", "月の動き", "電流と発熱・電磁石"],
      weak: ["星・太陽の動き", "動物・人体", "応用問題（実験の結果から考える）"],
      app: "AIは知識の確認のあとに考察の問いを1つ加える。実験考察の類題を優先",
    },
    shakai: {
      place: "安定した得点源", cls: "strong",
      trend: "偏差値が4教科の中でいちばん安定して高い",
      strong: ["持続可能な社会・環境", "明治維新〜日清・日露戦争", "食料生産・資源とエネルギー", "日本国憲法・三権"],
      weak: ["貿易"],
      app: "得意を保ちつつ、記述（成蹊・学習院）に慣れる",
    },
  },
  // 算数れんしゅうの種類（web/data/tokushu.js のキー）
  weakDrill: ["shuki", "tousa", "gun", "match", "amari", "baisuu", "wasa", "menseki", "kakudo"], // 規則性・調べ上げ・整数／線分図／図形の見方
  strongDrill: ["taiseki", "hyomen", "tabibito", "tsuuka", "ryusui"], // 体積・表面積／速さ
  // 学校ページの類題ボタンに「🔥 苦手克服」を付けるためのことば（教科ごとに、いちばん合うもの1つにだけ付ける）
  weakWords: {
    sansu: ["調べ", "整数", "規則", "数列", "論理", "和差"],
    kokugo: ["気持ち", "心情", "描写", "随筆", "物語"],
    rika: ["星", "太陽", "生き物", "動物", "実験の理由", "考察", "記述"],
    shakai: ["貿易"],
  },
};

// 頻出分野のれんしゅう：学校でよく出る × 本人の苦手 を多めに、得意は少なめに
export function personalizeDrill(types) {
  const out = [];
  for (const t of types) {
    if (STUDENT.strongDrill.includes(t) && out.includes(t)) continue; // 得意は1回分だけ残す
    out.push(t);
    if (STUDENT.weakDrill.includes(t)) out.push(t); // 苦手寄りは2倍
  }
  return out;
}

// 類題ボタンのうち、苦手と重なるもの（教科ごとに1つ）の index
export function weakTopicIndex(subject, topics) {
  const words = STUDENT.weakWords[subject] || [];
  let best = -1, bestScore = 0;
  topics.forEach(([label, desc], i) => {
    const text = `${label} ${desc}`;
    const score = words.reduce((a, w, j) => a + (text.includes(w) ? words.length - j : 0), 0); // 前のことばほど重い
    if (score > bestScore) { best = i; bestScore = score; }
  });
  return best;
}

// ============ おうちの人：得意・苦手マップ ============

export function viewProfile() {
  const order = ["sansu", "kokugo", "rika", "shakai"];
  $app.replaceChildren(
    topbar("📈 得意・苦手マップ"),
    h("div", { class: "page profile" },
      h("p", { class: "muted" }, `${STUDENT.updated}時点。子どもの画面には出しません（AIの教え方と、れんしゅうの出し方の調整に使っています）。`),
      h("div", { class: "tips" }, h("b", {}, "全体"), h("p", { style: "margin:4px 0 0" }, STUDENT.overall)),
      order.map((k) => {
        const x = STUDENT.subjects[k];
        return h("div", { class: `profile-card ${SUBJECTS[k].cls}` },
          h("div", { class: "profile-head" }, h("b", {}, `${SUBJECTS[k].emoji} ${SUBJECTS[k].label}`), h("span", { class: `place ${x.cls}` }, x.place)),
          h("p", { class: "muted small" }, x.trend),
          h("div", { class: "profile-cols" },
            h("div", {}, h("b", { class: "ok" }, "得意"), h("ul", {}, x.strong.map((t) => h("li", {}, t)))),
            h("div", {}, h("b", { class: "ng" }, "苦手寄り"), h("ul", {}, x.weak.map((t) => h("li", {}, t))))),
          h("p", { class: "profile-app" }, "アプリでの対応：", x.app));
      }),
      h("h2", {}, "情報元と更新のしかた"),
      h("ul", {}, STUDENT.sources.map((t) => h("li", {}, t))),
      h("p", { class: "muted small" }, "教科どうしの比較は、公開模試の偏差値（周りの平均との差）で見ています。得点率は教科ごとに平均点がちがうので比較に使っていません。合格力テストは平均点がないため参考にとどめています。点数や偏差値の数字は、公開リポジトリのためアプリには入れていません（区分と単元名だけ）。新しい「学習相談」の紙をもらったら、写真をClaudeに送れば更新できます。"),
    ),
  );
}
