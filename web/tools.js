// すぐできるツール（写真なし）：国語ことばクイズ・算数れんしゅう・理科（天体の図・クイズ）・社会クイズ
import { LS, lsGet, lsSet, h, $app, go, topbar, confirmDialog, newId, openSim } from "./lib.js";
import { personalizeDrill, STUDENT } from "./profile.js";
import { SIMS, SIM_SUBJECT } from "./sims/index.js";
import { dueCount } from "./quiz.js";
import { runQuiz, showQuizResult, saveQuizRecord, deckWrongCount, startDeckWrong } from "./quiz.js";
import { cheer } from "./themes.js";
import { KOKUGO, KOKUGO_CATS } from "./data/kokugo.js";
import { SHAKAI, SHAKAI_CATS } from "./data/shakai.js";
import { makeProblem, SANSU_GROUPS } from "./data/tokushu.js";
import { RIKA, RIKA_CATS } from "./data/rika.js";

const QUIZ_SIZE = 10;
// 答えの比べ方（小数は小数第2位までで比べる）
const same = (v, ans) => v != null && Math.abs(Math.round(v * 100) / 100 - ans) < 1e-6;
// 教科ごとの動かせる図の一覧
const simList = (subject, title) => h("div", { class: "actions" },
  h("h2", { style: "margin-top:0" }, title),
  ...Object.entries(SIMS).filter(([key]) => SIM_SUBJECT[key] === subject).map(([key, sim]) => h("button", { class: "link-row", onclick: () => openSim(key) },
    h("span", { class: "emoji" }, sim.emoji), h("span", {}, h("b", {}, sim.title), h("span", { class: "muted" }, sim.desc)))));
const DRILL_SIZE = 5;

// 算数れんしゅうでまちがえた問題（同じ数字のまま、もう一度解けるように保存する）
const RETRY_KEY = "katekyo.retry";
const getRetry = () => lsGet(RETRY_KEY, []);
export const sansuRetryCount = () => getRetry().length;
function keepForRetry(p, groupName) {
  const list = getRetry();
  const { firstWrong, retryId, ...clean } = p;
  if (retryId) { const x = list.find((r) => r.id === retryId); if (x) x.addedAt = new Date().toISOString(); }
  else list.push({ id: newId(), groupName, p: clean, addedAt: new Date().toISOString() });
  lsSet(RETRY_KEY, list.slice(-60));
}
const clearRetry = (retryId) => lsSet(RETRY_KEY, getRetry().filter((r) => r.id !== retryId));
export function startSansuRetry(back = "#tool/sansu") {
  const list = getRetry();
  if (!list.length) return alert("まちがえた問題はありません！");
  const preset = list.slice(0, 10).map((r) => ({ ...r.p, retryId: r.id }));
  drill("retry", "まちがえた問題", "算数れんしゅう", preset, back);
}

function shuffle(a) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}

// 問題ごとの成績（正解・まちがいの回数）。まちがえた問題ほど出やすくする
const getStats = () => lsGet(LS.bank, {});
function record(id, correct) {
  const s = getStats();
  const x = s[id] ?? { r: 0, w: 0 };
  if (correct) x.r++; else x.w++;
  x.last = correct ? "r" : "w"; // 最後の答え（「まちがえた問題だけ」は、最後にまちがえた問題）
  s[id] = x;
  lsSet(LS.bank, s);
}
// 最後の答えがまちがいの問題（前のバージョンの成績は、まちがいの回数が多いもの）
const isWeak = (stats, id) => { const x = stats[id]; if (!x) return false; return x.last ? x.last === "w" : x.w > x.r; };

function pickQuestions(items, onlyWeak) {
  const stats = getStats();
  if (onlyWeak) return shuffle(items.filter((q) => isWeak(stats, q.id))).slice(0, QUIZ_SIZE);
  const weak = shuffle(items.filter((q) => isWeak(stats, q.id)));
  const unseen = shuffle(items.filter((q) => !stats[q.id]));
  const rest = shuffle(items.filter((q) => stats[q.id] && !isWeak(stats, q.id)));
  // 苦手を最大4問、のこりは未出題を優先
  return [...weak.slice(0, 4), ...unseen, ...rest, ...weak.slice(4)].slice(0, QUIZ_SIZE);
}

// ============ 4択クイズの選択画面（国語・社会で共通） ============

// 問題集の設定（「まちがえた問題をもう一度」の画面からも使う）
export const QUIZ_SETS = {
  kotoba: { title: "国語 ことばクイズ", emoji: "🔤", bank: KOKUGO, cats: KOKUGO_CATS, subject: "kokugo", label: "ことばクイズ", hash: "#tool/kotoba" },
  rika: { title: "理科", emoji: "🔬", bank: RIKA, cats: RIKA_CATS, subject: "rika", label: "理科クイズ", hash: "#tool/rika" },
  shakai: { title: "社会クイズ", emoji: "🗺️", bank: SHAKAI, cats: SHAKAI_CATS, subject: "shakai", label: "社会クイズ", hash: "#tool/shakai" },
};
export const weakCountOf = (key) => { const stats = getStats(); return QUIZ_SETS[key].bank.filter((q) => isWeak(stats, q.id)).length; };

function startBankQuiz(cfg, cat, onlyWeak = false, back = cfg.hash) {
  const { title, emoji, bank, cats, subject, label } = cfg;
  const items = cat === "all" ? bank : bank.filter((q) => q.cat === cat);
  const picked = pickQuestions(items, onlyWeak);
  if (!picked.length) return alert("まちがえた問題はありません！");
  const short = (name) => name.replace(/（.*）$/, ""); // 「物理（力・電気…）」→「物理」
  const catLabel = cat === "all" ? "ぜんぶ" : short(cats.find((c) => c[0] === cat)[1]);
  runQuiz({
    title: `${emoji} ${onlyWeak ? "まちがえた問題" : title}`, back, subject, askMode: "tool",
    unitLabel: `${label}（${onlyWeak ? "まちがえた問題" : catLabel}）`,
    cards: picked.map((q) => ({ id: q.id, question: q.q, answer: q.a, wrongChoices: q.w, why: q.why, unit: short(cats.find((c) => c[0] === q.cat)[1]) })),
    onAnswer: (card, correct) => record(card.id, correct),
  });
}
export const startWeakQuiz = (key, back) => startBankQuiz(QUIZ_SETS[key], "all", true, back);

function quizMenu({ title, emoji, bank, cats, subject, label, hash, note, extra = null }) {
  const stats = getStats();
  const start = (cat, onlyWeak = false) => startBankQuiz({ title, emoji, bank, cats, subject, label, hash }, cat, onlyWeak);
  const weakCount = bank.filter((q) => isWeak(stats, q.id)).length;
  const seen = bank.filter((q) => stats[q.id]).length;
  $app.replaceChildren(
    topbar(`${emoji} ${title}`, "#"),
    h("div", { class: "page" },
      extra,
      extra ? h("h2", {}, "クイズ") : null,
      h("p", { class: "muted" }, `1回${QUIZ_SIZE}問。まちがえた問題は、あとでまた出やすくなるよ。（${bank.length}問中 ${seen}問にちょうせん済み）`),
      h("div", { class: "actions" },
        cats.map(([key, name]) => h("button", { class: "big-action plain-action", onclick: () => start(key) },
          h("span", { class: "emoji" }, "▶"), h("span", {}, h("b", {}, name), h("span", { class: "muted" }, `${bank.filter((q) => q.cat === key).length}問`)))),
        h("button", { class: "big-action plain-action", onclick: () => start("all") }, h("span", { class: "emoji" }, "🔀"), h("span", {}, h("b", {}, "ぜんぶまぜる"))),
        weakCount ? h("button", { class: "big-action weak-action", onclick: () => start("all", true) }, h("span", { class: "emoji" }, "🔁"),
          h("span", {}, h("b", {}, `まちがえた問題だけ（${weakCount}問）`))) : null),
      note ? h("p", { class: "muted", style: "margin-top:16px" }, note) : null),
  );
}

export function viewKotoba() {
  quizMenu(QUIZ_SETS.kotoba);
}

export function viewShakaiQuiz() {
  const due = dueCount();
  const extra = h("div", { class: "actions" },
    h("h2", { style: "margin-top:0" }, "塾テキストの地理カード"),
    h("button", { class: "big-action chiri", onclick: () => go("#quiz") }, h("span", { class: "emoji" }, "🃏"),
      h("span", {}, h("b", {}, due ? `今日の地理カード（${due}問）` : "地理カード"), h("span", { class: "muted" }, "テキストから作ったカード。まちがえた問題は、間をあけてまた出るよ"))),
    deckWrongCount() ? h("button", { class: "big-action weak-action", onclick: () => startDeckWrong("#tool/shakai") }, h("span", { class: "emoji" }, "🔁"),
      h("span", {}, h("b", {}, `まちがえたカードだけ（${deckWrongCount()}枚）`))) : null,
    h("button", { class: "link-row", onclick: () => go("#quizmake") }, h("span", { class: "emoji" }, "➕"),
      h("span", {}, h("b", {}, "テキストからカードを作る"), h("span", { class: "muted" }, "塾テキストのページを撮ると、クイズカードができる"))));
  quizMenu({ ...QUIZ_SETS.shakai, extra,
    note: "生産量の順位など、年によって変わる統計は入れていません。統計は塾テキストの数字で覚えよう。" });
}

export function viewRika() {
  quizMenu({ ...QUIZ_SETS.rika, extra: simList("rika", "天体の図（月・太陽・星）") });
}

// ============ 算数れんしゅう（特殊算・場合の数・規則性） ============

export function viewSansu() {
  $app.replaceChildren(
    topbar("🧮 算数れんしゅう", "#"),
    h("div", { class: "page" },
      sansuRetryCount() ? h("button", { class: "big-action weak-action", style: "margin-bottom:12px", onclick: () => startSansuRetry() }, h("span", { class: "emoji" }, "🔁"),
        h("span", {}, h("b", {}, `まちがえた問題をもう一度（${sansuRetryCount()}問）`), h("span", { class: "muted" }, "同じ数字の問題をもう一度。1回目で正解したらリストから消えるよ"))) : null,
      h("button", { class: "big-action weak-mix", style: "margin-bottom:12px", onclick: () => drill(`list:${STUDENT.weakDrill.join(",")}`, "苦手克服ミックス", "算数れんしゅう") },
        h("span", { class: "emoji" }, "🔥"),
        h("span", {}, h("b", {}, "苦手克服ミックス（5問）"), h("span", { class: "muted" }, "規則性・整数・線分図・図形を中心にまぜて出すよ"))),
      simList("sansu", "図形の図（動かせる）"),
      h("h2", {}, "れんしゅう問題"),
      h("p", { class: "muted" }, `1回${DRILL_SIZE}問。数字は毎回かわるよ。こまったら「ヒント」をおしてね。`),
      ...SANSU_GROUPS.map(([g, gName, types]) => h("div", { class: "drill-group" },
        h("h2", {}, gName),
        h("div", { class: "drill-grid" },
          [...types, [`mix:${g}`, "いろいろまぜる"]].map(([key, name]) =>
            h("button", { class: `drill-btn ${key.startsWith("mix:") ? "mix" : ""}`, onclick: () => drill(key, name, gName) },
              key.startsWith("mix:") ? "🔀 " : "", name)))))),
  );
}

// 志望校対策：学校の頻出分野（種類のリスト）からまぜて5問
// 学校でよく出る × 本人の苦手 を多めに（web/profile.js）
export function startSchoolDrill(types, label, back) {
  drill(`list:${personalizeDrill(types).join(",")}`, label, "志望校対策", null, back);
}

function drill(type, typeName, groupName = "特殊算", preset = null, back = "#tool/sansu") {
  const problems = preset ?? Array.from({ length: DRILL_SIZE }, () => makeProblem(type));
  const results = [];
  let index = 0;
  const startedAt = new Date().toISOString();
  const recId = newId();
  const unitLabel = `${groupName}（${typeName}）`;
  const body = h("div", { class: "page quiz" });
  $app.replaceChildren(topbar(`🧮 ${typeName}`, async () => {
    if (!results.length) return go(back);
    if (await confirmDialog("れんしゅうをやめる？", "やめる", "ここまでの結果は「ふりかえり」に記録されるよ")) go(back);
  }), body);

  const wrongList = () => results.filter((r) => !r.correct).map((r) => ({
    question: r.p.q, answer: `${r.p.answer}${r.p.unit}`, chosen: r.chosen != null ? `${r.chosen}${r.p.unit}` : "（解き方を見た）",
    why: r.p.solution.join(" ／ "), unit: r.p.title,
  }));

  function show() {
    const p = problems[index];
    let hintsShown = 0, done = false;
    const hintBox = h("div", { class: "hints" });
    const feedback = h("div");
    // 小数の答え（おうぎ形など）のときは、小数点が打てるキーボードにする
    const input = h("input", { type: "text", inputmode: p.decimal ? "decimal" : "numeric", pattern: p.decimal ? null : "[0-9]*", class: "num-input", placeholder: "答え", autocomplete: "off",
      onkeydown: (e) => { if (e.key === "Enter") check(); } });
    const checkBtn = h("button", { class: "btn", onclick: check }, "答える");
    const hintBtn = h("button", { class: "btn small ghost", onclick: showHint }, "💡 ヒント");
    const giveUpBtn = h("button", { class: "btn small plain", onclick: () => finishProblem(null) }, "答えと解き方を見る");

    function showHint() {
      if (hintsShown >= p.hints.length) return;
      hintBox.append(h("div", { class: "hint-item" }, `ヒント${hintsShown + 1}：${p.hints[hintsShown]}`));
      hintsShown++;
      if (hintsShown >= p.hints.length) hintBtn.disabled = true;
    }

    function check() {
      if (done) return;
      const v = Number(String(input.value).replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/[^0-9.]/g, ""));
      if (!input.value.trim() || Number.isNaN(v)) { input.focus(); return; }
      if (same(v, p.answer)) finishProblem(v);
      else {
        feedback.replaceChildren(h("div", { class: "feedback ng" }, h("div", {}, `${v}${p.unit}…ちがうみたい。ヒントも使ってね。`), cheer("wrong") ? h("div", { class: "cheer" }, cheer("wrong")) : null));
        if (!p.firstWrong) p.firstWrong = v;
      }
    }

    function finishProblem(v) {
      done = true;
      const correct = same(v, p.answer) && !p.firstWrong;
      results.push({ p, correct, chosen: p.firstWrong ?? v, hints: hintsShown });
      // まちがえた問題は「もう一度」のリストへ。もう一度で1回目から正解したらリストから外す
      if (correct) { if (p.retryId) clearRetry(p.retryId); } else keepForRetry(p, groupName);
      const w = wrongList(); // 1問ごとに「とちゅうまで」の記録を保存
      saveQuizRecord({ id: recId, subject: "sansu", unitLabel, askMode: "tool", startedAt, score: results.length - w.length, total: results.length, wrong: w, partial: true, plannedTotal: problems.length });
      [input, checkBtn, hintBtn, giveUpBtn].forEach((x) => (x.disabled = true));
      feedback.replaceChildren(
        h("div", { class: `feedback ${same(v, p.answer) ? "ok" : "ng"}` },
          h("div", { class: "big" }, same(v, p.answer) ? (correct ? `⭕ せいかい！ ${cheer("correct")}`.trim() : "⭕ せいかい！（2回目で）") : `答えは ${p.answer}${p.unit}`),
          (same(v, p.answer) && correct) || !cheer("wrong") ? null : h("div", { class: "cheer" }, cheer("wrong")),
          h("b", {}, "解き方"),
          h("ol", { class: "solution" }, p.solution.map((s) => h("li", {}, s)))),
        h("button", { class: "btn wide", onclick: next }, index + 1 < problems.length ? "つぎの問題" : "結果を見る"));
      feedback.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    body.replaceChildren(
      h("div", { class: "quiz-progress" },
        h("div", { class: "bar" }, h("span", { style: `width:${(index / problems.length) * 100}%` })),
        h("span", { class: "muted" }, `${index + 1} / ${problems.length}`)),
      h("div", { class: "muted" }, p.title),
      h("div", { class: "question" }, p.q),
      p.figure ? h("img", { class: "problem-figure", alt: "問題の図", src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(p.figure)}` }) : "",
      h("div", { class: "answer-row" }, input, h("span", { class: "unit" }, p.unit), checkBtn),
      h("div", { class: "row" }, hintBtn, giveUpBtn),
      hintBox,
      feedback);
    window.scrollTo(0, 0);
  }

  function next() {
    index++;
    if (index < problems.length) show();
    else {
      const wrong = wrongList();
      showQuizResult({
        id: recId, subject: "sansu", unitLabel, askMode: "tool", back, startedAt,
        score: results.length - wrong.length, total: results.length, wrong, body,
      });
    }
  }

  show();
}
