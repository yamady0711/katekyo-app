import { SIMS, SIM_SUBJECT } from "./sims/index.js";
import {
  APP_VERSION, SUBJECTS, SUBJECT_KEYS, subjectOf, subjectLabel, apiModeOf, idb, h, parseReply, renderText, fmtDate, shrinkImage, imgSrc, streamChat,
  $app, $overlay, closeOverlay, confirmDialog, openSim, setRouter, go, topbar, busyDialog, nav, isStale, setCrumbs, setPageNames, findRecord,
  getRecords, upsertRecord, startSession, photoSection, saveSessionProgress, summarizeSession, closeCurrentSession, normalizeMessages,
} from "./lib.js";
import { viewHistory, viewRecords, historyRow } from "./history.js";
import { viewQuiz, viewQuizMake } from "./quiz.js";
import { viewKotoba, viewShakaiQuiz, viewSansu, viewRika } from "./tools.js";
import { overBudget } from "./usage.js";
import { viewReview, reviewTotal } from "./review.js";
import { THEMES, THEME_KEYS, currentThemeKey, themeSetting, setThemeSetting, cheer, themeArt } from "./themes.js";
import { SCHOOLS, viewSchools, viewSchool, viewSchoolGuide, schoolOfMode } from "./schools.js";
import { graphEl } from "./graph.js";
import { viewTrends } from "./trends.js";
import { viewProfile } from "./profile.js";
import { figureEl } from "./figure.js";

// 写真なしですぐできるツール（教科ごとに1つ）
const TOOLS = [
  { hash: "#tool/kotoba", emoji: "🔤", name: "ことばクイズ", desc: "漢字・慣用句・ことわざ・四字熟語", cls: "kokugo", subject: "kokugo" },
  { hash: "#tool/sansu", emoji: "🧮", name: "算数れんしゅう", desc: "特殊算・場合の数・規則性・図形", cls: "sansu", subject: "sansu" },
  { hash: "#tool/rika", emoji: "🔬", name: "理科", desc: "天体の図・物理・化学・生物・地学", cls: "tentai", subject: "rika" },
  { hash: "#tool/shakai", emoji: "🗺️", name: "社会クイズ", desc: "地理・歴史・公民・地理カード", cls: "chiri", subject: "shakai" },
];
const toolTile = (t) => h("button", { class: `tool-tile ${t.cls}`, onclick: () => go(t.hash) },
  h("span", { class: "emoji" }, t.emoji), h("span", { class: "tile-subject" }, SUBJECTS[t.subject].label), h("b", {}, t.name), h("span", { class: "desc" }, t.desc));

// 先生役のパパのアイコン（オリジナルのイラスト）
const PAPA_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
  <circle cx="48" cy="48" r="46" fill="#dbe8ff"/>
  <path d="M18 92 Q20 66 48 64 Q76 66 78 92 Z" fill="#2f6fdf"/>
  <path d="M40 64 L48 76 L56 64 Z" fill="#fff"/><path d="M46 68 L50 68 L52 86 L48 90 L44 86 Z" fill="#d9534f"/>
  <rect x="42" y="54" width="12" height="12" rx="4" fill="#f1c7a3"/>
  <ellipse cx="48" cy="40" rx="20" ry="22" fill="#f6d3b3"/>
  <ellipse cx="27.5" cy="42" rx="4" ry="6" fill="#f1c7a3"/><ellipse cx="68.5" cy="42" rx="4" ry="6" fill="#f1c7a3"/>
  <path d="M27 36 Q26 16 48 15 Q70 16 69 36 Q66 26 56 24 Q50 29 38 26 Q30 28 27 36 Z" fill="#3b2f2a"/>
  <path d="M30 30 Q29 34 29 38 L31 38 Q31 33 33 29 Z M66 30 Q67 34 67 38 L65 38 Q65 33 63 29 Z" fill="#8a7f78"/>
  <circle cx="40" cy="41" r="6.5" fill="#fff" stroke="#333" stroke-width="2"/><circle cx="56" cy="41" r="6.5" fill="#fff" stroke="#333" stroke-width="2"/>
  <path d="M46.5 41 H49.5" stroke="#333" stroke-width="2"/>
  <circle cx="40" cy="42" r="2" fill="#333"/><circle cx="56" cy="42" r="2" fill="#333"/>
  <path d="M35 32 Q40 30 44 32 M52 32 Q56 30 61 32" stroke="#3b2f2a" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path d="M40 52 Q48 59 56 52" stroke="#a0522d" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <path d="M41 49 Q48 51 55 49" stroke="#6b4f3f" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <g transform="translate(72 58) rotate(30)"><rect x="-3" y="-16" width="6" height="26" rx="1" fill="#ffcc33"/><path d="M-3 10 L0 16 L3 10 Z" fill="#f1c7a3"/><rect x="-3" y="-19" width="6" height="4" fill="#ff8fa3"/></g>
</svg>`;

// なんでも相談：パパのアイコンの声かけと、相談例（毎回ランダムに入れかわる）
const PAPA_GREETINGS = [
  "やあ！ 何か相談したいことがあったら、気軽に打ちこんでね。",
  "今日もおつかれさま。どんなことでも、まずは話してみよう。",
  "わからないところ、どこでも聞いていいよ。いっしょに考えよう。",
  "勉強のことでも、それ以外のことでも、なんでも相談してね。",
  "「ここが苦手」って一言だけでもOK。そこから始めよう！",
  "今日は何をやってみる？ 下のボタンを押すだけでも始められるよ。",
  "がんばってるね。こまっていることがあったら、教えてね。",
];
const SOUDAN_EXAMPLES = [
  "場合の数が苦手だから、練習問題をいくつか出して",
  "つるかめ算の考え方をもう一回教えて",
  "記述問題で、何を書けばいいかわからない",
  "月の満ち欠けがよくわからない",
  "工業地帯の覚え方を教えて",
  "慣用句をクイズで出して",
  "おうぎ形の面積の求め方を教えて",
  "割合と比のちがいがわからない",
  "てこのつり合いの問題のコツは？",
  "歴史の流れを、ざっくり教えて",
  "ケアレスミスを減らすには、どうしたらいい？",
  "勉強のやる気が出ないときは、どうしたらいい？",
  "何から勉強すればいいか、まよってる",
  "テストの点が下がって、ちょっと落ちこんでる",
  "四字熟語を覚えるコツは？",
  "速さの問題で、図のかき方がわからない",
];
const pickN = (arr, n) => [...arr].sort(() => Math.random() - 0.5).slice(0, n);

function papaImg(cls = "papa-icon") {
  return h("img", { class: cls, alt: "かてきょ先生", src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(PAPA_SVG)}` });
}

function soudanBox() {
  const input = h("textarea", { class: "soudan-input", rows: 2, placeholder: "ここに相談を書いてね",
    onkeydown: (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); } } });
  const send = () => { const t = input.value.trim(); if (t) startSoudan(t); else input.focus(); };
  return h("div", { class: "soudan-box" },
    // パパが話しかけている吹き出し
    h("div", { class: "soudan-talk" }, papaImg("papa-icon big"),
      h("div", { class: "soudan-bubble" }, PAPA_GREETINGS[Math.floor(Math.random() * PAPA_GREETINGS.length)])),
    h("div", { class: "soudan-form" }, input, h("button", { class: "btn", onclick: send }, "相談する")),
    h("div", { class: "soudan-examples" },
      h("span", { class: "muted" }, "たとえば…（押すとすぐ始まるよ）"),
      pickN(SOUDAN_EXAMPLES, 4).map((t) => h("button", { class: "soudan-chip", onclick: () => startSoudan(t) }, t))));
}

async function startSoudan(text) {
  const current = await idb.get("current");
  if (current && !(await confirmDialog("とちゅうの学習があるよ。新しく始める？", "新しく始める", "とちゅうの学習は、そこまで「ふりかえり」に記録されるよ"))) return;
  await startSession({ apiMode: "soudan", firstText: text.slice(0, 1000) });
  go("#chat");
}

// ============ 画面：ホーム ============

function resumeBanner(current, onDiscard) {
  if (!current) return null;
  return h("div", { class: "resume" },
    h("span", {}, `とちゅうの学習があります（${schoolOfMode(apiModeOf(current)) ? `${schoolOfMode(apiModeOf(current)).name}対策・` : ""}${subjectOf(current) ? subjectLabel(subjectOf(current)) : apiModeOf(current) === "soudan" ? "相談" : "写真で質問"}・${fmtDate(current.startedAt)}）`),
    h("button", { class: "btn small", onclick: () => go("#chat") }, "つづける"),
    h("button", { class: "btn small plain", onclick: async () => {
      if (await confirmDialog("とちゅうの学習をおわりにする？", "おわりにする", "そこまでの記録は「ふりかえり」に残るよ")) { await closeCurrentSession(); onDiscard(); }
    } }, "おわりにする"));
}

async function viewHome() {
  const seq = nav.seq;
  const current = await idb.get("current");
  if (isStale(seq)) return;
  const n = reviewTotal();
  const card = (hash, cls, emoji, title, desc, extra = null) => h("button", { class: `home-card ${cls}`, onclick: () => go(hash) },
    h("span", { class: "emoji" }, emoji),
    h("span", { class: "home-card-main" }, h("b", {}, title), h("span", { class: "desc" }, desc)),
    extra, h("span", { class: "chev" }, "›"));
  $app.replaceChildren(h("div", { class: "page home" },
    h("div", { class: "version-tag" }, `ver. ${APP_VERSION}`),
    h("div", { class: "home-head" },
      h("div", { class: "logo-wrap" }, papaImg(), h("div", { class: "logo" }, "かてきょ")),
      h("button", { class: "btn small plain", onclick: pickTheme }, themeSetting() === "off" ? "🎨 テーマ：オフ" : "🎨 テーマ")),
    resumeBanner(current, viewHome),
    h("div", { class: "home-cards" },
      card("#schools", "kakomon", "🎯", "過去問", "志望校の傾向にあわせて練習"),
      card("#soudan", "soudan", "💬", "よろず相談", "勉強のことも、それ以外のことも"),
      card("#study", "study", "✏️", "問題を解く", "写真で聞く・すぐできる練習・ふりかえり",
        n ? h("span", { class: "count-pill", title: "まちがえた問題" }, String(n)) : null)),
    h("div", { class: "home-foot" },
      h("button", { class: "link-small", onclick: () => go("#records") },
        overBudget() ? "⚠️ おうちの人（AIの使用量が目安をこえました）" : "📒 おうちの人"))));
}

// ============ 画面：よろず相談 ============

function viewSoudan() {
  $app.replaceChildren(topbar("💬 よろず相談"), h("div", { class: "page" },
    h("p", { class: "muted" }, "わからない問題、勉強の進め方、気持ちのことも。なんでも書いてね。"),
    soudanBox()));
}

// ============ 画面：問題を解く ============

async function viewStudy() {
  const seq = nav.seq;
  const current = await idb.get("current");
  if (isStale(seq)) return;
  const records = getRecords();
  const unsorted = records.filter((r) => !subjectOf(r));
  const n = reviewTotal();
  $app.replaceChildren(topbar("✏️ 問題を解く"), h("div", { class: "page" },
    resumeBanner(current, viewStudy),
    h("div", { class: "photo-card" },
      h("div", { class: "photo-card-head" },
        h("span", { class: "emoji" }, "📷"),
        h("span", {}, h("b", {}, "写真で問題を聞く"), h("span", { class: "desc" }, "教科を選んでスタート。わからなければ「おまかせ」"))),
      h("div", { class: "photo-card-buttons" },
        SUBJECT_KEYS.map((k) => h("button", { class: "photo-subject-btn", onclick: () => startPhoto(k) },
          h("span", { class: "emoji" }, SUBJECTS[k].emoji), SUBJECTS[k].label)),
        h("button", { class: "photo-subject-btn omakase", onclick: () => startPhoto() }, h("span", { class: "emoji" }, "🤖"), "おまかせ"))),
    h("button", { class: `review-entry ${n ? "" : "empty"}`, onclick: () => go("#review") },
      h("span", { class: "emoji" }, "🔁"),
      h("span", {}, h("b", {}, "まちがえた問題をもう一度"), h("span", { class: "desc" }, n ? `国語・算数・理科・社会あわせて ${n}問` : "今はないよ。まちがえた問題がここにたまるよ")),
      n ? h("span", { class: "count-pill" }, String(n)) : null),
    h("h2", { class: "section-title" }, "すぐできる（写真なし）"),
    h("div", { class: "tool-grid" }, TOOLS.map(toolTile)),
    h("h2", { class: "section-title" }, "ふりかえり（教科ごと）"),
    h("div", { class: "subject-grid" },
      SUBJECT_KEYS.map((k) => {
        const c = records.filter((r) => subjectOf(r) === k).length;
        return h("button", { class: `subject-card ${SUBJECTS[k].cls}`, onclick: () => go(`#subject/${k}`) },
          h("span", { class: "emoji" }, SUBJECTS[k].emoji), h("b", {}, SUBJECTS[k].label), h("span", { class: "desc" }, c ? `${c}回分` : "まだなし"));
      })),
    unsorted.length ? h("button", { class: "link-row", style: "margin-top:10px", onclick: () => go("#subject/other") },
      h("span", { class: "emoji" }, "💬"), h("span", {}, h("b", {}, `相談・その他（${unsorted.length}）`))) : null));
}

// ============ 階層（パンくず） ============

const HOME = ["ホーム", "#"], KAKOMON = ["過去問", "#schools"], STUDY = ["問題を解く", "#study"], SOUDAN = ["よろず相談", "#soudan"];
setPageNames({
  "#schools": "過去問", "#soudan": "よろず相談", "#study": "問題を解く", "#review": "まちがえた問題", "#records": "おうちの人",
  "#tool/kotoba": "ことばクイズ", "#tool/sansu": "算数れんしゅう", "#tool/rika": "理科", "#tool/shakai": "社会クイズ", "#sims": "理科",
  "#quiz": "地理クイズ", "#quizmake": "クイズを作る", "#setup": "写真で聞く", "#subject": "ふりかえり",
  ...Object.fromEntries(Object.entries(SCHOOLS).map(([k, v]) => [`#school/${k}`, v.name])),
});
let chatTrail = [HOME]; // チャットは、始めた場所によって親が変わる（viewChat が決める）
setCrumbs((hash) => {
  if (hash === "#" || hash === "") return [];
  if (["#schools", "#soudan", "#study", "#records"].includes(hash)) return [HOME];
  if (hash === "#trends" || hash === "#profile") return [HOME, ["おうちの人", "#records"]];
  if (hash.startsWith("#school/")) return [HOME, KAKOMON];
  if (hash.startsWith("#guide/")) { const k = hash.slice(7); return [HOME, KAKOMON, [SCHOOLS[k]?.name ?? "学校", `#school/${k}`]]; }
  if (hash.startsWith("#setup/kakomon/")) { const k = hash.slice(15); return [HOME, KAKOMON, [SCHOOLS[k]?.name ?? "学校", `#school/${k}`]]; }
  if (hash === "#quiz" || hash === "#quizmake") return [HOME, STUDY, ["社会クイズ", "#tool/shakai"]];
  if (hash.startsWith("#history/")) {
    const k = subjectOf(findRecord(decodeURIComponent(hash.slice(9))) || {});
    return [HOME, STUDY, [k ? `${SUBJECTS[k].label}のふりかえり` : "ふりかえり", k ? `#subject/${k}` : "#subject/other"]];
  }
  if (hash === "#chat") return chatTrail;
  return [HOME, STUDY]; // #setup・#review・#tool/…・#sims・#subject/…
});

// subject：ホームで教科を選んだとき（選ばなければ写真の画面で選ぶか、AIにおまかせ）
async function startPhoto(subject = null) {
  const current = await idb.get("current");
  if (current && !(await confirmDialog("とちゅうの学習があるよ。新しく始める？", "新しく始める", "とちゅうの学習は、そこまで「ふりかえり」に記録されるよ"))) return;
  await closeCurrentSession();
  go(subject ? `#setup/${subject}` : "#setup");
}

// ============ 応援テーマ ============

function pickTheme() {
  const current = themeSetting();
  const choose = (v) => { setThemeSetting(v); closeOverlay(); viewHome(); };
  $overlay.replaceChildren(h("div", { class: "sheet" },
    h("div", { class: "topbar" }, h("h1", {}, "🎨 応援テーマを選ぼう"), h("button", { class: "btn small", onclick: closeOverlay }, "とじる")),
    h("div", { class: "body theme-picker" },
      h("button", { class: `theme-option ${current === "off" ? "on" : ""}`, onclick: () => choose("off") },
        h("span", { class: "daily-icon" }, "🚫"), h("b", {}, "オフ（テーマなし）"), h("span", { class: "muted" }, "励ましの言葉やイラストを出さない")),
      h("button", { class: `theme-option ${current === "daily" ? "on" : ""}`, onclick: () => choose("daily") },
        h("span", { class: "daily-icon" }, "🔀"), h("b", {}, "日がわり"), h("span", { class: "muted" }, "毎日ちがうテーマ")),
      THEME_KEYS.map((k) => h("button", { class: `theme-option ${current === k ? "on" : ""}`, onclick: () => choose(k) },
        themeArt(k, "theme-thumb"), h("b", {}, `${THEMES[k].emoji} ${THEMES[k].label}`), h("span", { class: "muted" }, THEMES[k].sub))))));
  $overlay.hidden = false;
}

// ============ 画面：教科のページ（ふりかえり） ============

async function viewSubject(key) {
  const seq = nav.seq;
  const isOther = key === "other";
  if (!isOther && !SUBJECTS[key]) return go("#");
  const current = await idb.get("current");
  if (isStale(seq)) return;
  const records = getRecords().filter((r) => (isOther ? !subjectOf(r) : subjectOf(r) === key));
  const title = isOther ? "💬 相談・その他のふりかえり" : `${SUBJECTS[key].emoji} ${SUBJECTS[key].label}のふりかえり`;

  // ふりかえりは「これまでの履歴を見る」だけの画面（問題を解く・写真を撮るのはホームから）
  $app.replaceChildren(
    topbar(title, "#"),
    h("div", { class: "page" },
      records.length
        ? h("div", { class: "history-list" }, records.map((r) => historyRow(r, current?.id)))
        : h("p", { class: "muted" }, "まだ記録はありません。写真で聞いた学習も、すぐできるのクイズ・れんしゅうも、ここに残るよ。")),
  );
}

// ============ 画面：写真の準備 ============

// school：志望校対策の過去問（#setup/kakomon/<学校>）のとき、その学校のキー
function viewSetup(initialSubject = null, school = null) {
  const photos = { problem: [], answer: [] };
  let subject = SUBJECTS[initialSubject] ? initialSubject : null; // null＝AIにおまかせ
  let busy = 0;
  const startBtn = h("button", { class: "btn wide", disabled: true, onclick: start }, "はじめる");
  const onChange = (d) => {
    busy += d;
    startBtn.disabled = busy > 0 || photos.problem.length === 0;
    startBtn.textContent = busy > 0 ? "写真を準備中…" : "はじめる";
  };

  const picker = h("div", { class: "seg subject-seg" });
  const hint = h("div", { class: "muted" });
  const drawPicker = () => {
    picker.replaceChildren(
      ...SUBJECT_KEYS.map((k) => h("button", { class: subject === k ? "on" : "", onclick: () => { subject = subject === k ? null : k; drawPicker(); } }, `${SUBJECTS[k].emoji} ${SUBJECTS[k].label}`)),
      h("button", { class: subject === null ? "on" : "", onclick: () => { subject = null; drawPicker(); } }, "🤖 おまかせ"));
    hint.textContent = subject ? `${SUBJECTS[subject].label}の問題として教えるよ。` : "選ばなければ、写真を見て先生が教科を判断するよ。";
  };
  drawPicker();

  async function start() {
    startBtn.disabled = true;
    await startSession({ subject, apiMode: school ? `kakomon-${school}` : "photo", problem: photos.problem, answer: photos.answer });
    go("#chat");
  }

  $app.replaceChildren(
    topbar(school ? `📷 ${SCHOOLS[school].name}の過去問を聞く` : "📷 写真で問題を聞く", school ? `#school/${school}` : "#"),
    h("div", { class: "page" },
      h("div", { class: "photo-section" }, h("h3", {}, "教科"), picker, hint),
      photoSection(photos.problem, "① 問題の写真", school ? "過去問の、わからなかった問題を撮ってね（何まいでもOK）。最後に似た問題（類題）も出るよ" : "問題文・図・表がわかるように撮ってね（何まいでもOK）", onChange),
      photoSection(photos.answer, "② 答えの写真（あれば）", school ? "過去問集の解答。きみには見せずに、先生が答え合わせに使うよ" : "塾の模範解答。きみには見せずに、先生が答え合わせに使うよ", onChange),
      h("div", { class: "start-area" }, startBtn)),
  );
}

// ============ 画面：チャット ============

async function viewChat() {
  const seq = nav.seq;
  const session = await idb.get("current");
  if (isStale(seq)) return;
  if (!session) return go("#");
  session.messages = normalizeMessages(session.messages);
  const titleOf = () => {
    const k = subjectOf(session);
    if (apiModeOf(session) === "soudan") return k ? `💬 ${SUBJECTS[k].label}の相談` : "💬 よろず相談";
    const sc = schoolOfMode(apiModeOf(session));
    if (sc) return `🎯 ${sc.name}${k ? `・${SUBJECTS[k].label}` : ""}`;
    return k ? `${SUBJECTS[k].emoji} ${SUBJECTS[k].label}` : "📷 写真で質問";
  };
  const mode = apiModeOf(session);
  chatTrail = mode.startsWith("kakomon-") ? [HOME, KAKOMON, [SCHOOLS[mode.slice(8)]?.name ?? "学校", `#school/${mode.slice(8)}`]]
    : mode === "soudan" ? [HOME, SOUDAN] : [HOME, STUDY];
  const backOf = () => chatTrail[chatTrail.length - 1][1];
  let pendingImage = null;
  let sending = false;

  const log = h("div", { class: "log" });
  const textarea = h("textarea", { rows: 1, placeholder: "ここに書いてね", oninput: autosize });
  const pendingBar = h("div", { class: "pending-img", hidden: true });
  const sendBtn = h("button", { class: "btn", onclick: () => send() }, "送る");
  const camInput = h("input", { type: "file", accept: "image/*", onchange: async (e) => {
    const f = e.target.files[0]; e.target.value = "";
    if (!f) return;
    pendingImage = await shrinkImage(f);
    pendingBar.replaceChildren(h("img", { src: `data:image/jpeg;base64,${pendingImage.data}` }), h("span", {}, "この写真をいっしょに送るよ"),
      h("button", { class: "btn small plain", onclick: () => { pendingImage = null; pendingBar.hidden = true; } }, "けす"));
    pendingBar.hidden = false;
  } });

  function autosize() { textarea.style.height = "auto"; textarea.style.height = Math.min(textarea.scrollHeight, 160) + "px"; }
  const scrollDown = () => requestAnimationFrame(() => { log.scrollTop = log.scrollHeight; window.scrollTo(0, document.body.scrollHeight); });

  function bubbleFor(msg, idx, isLast) {
    if (msg.role === "user") {
      if (idx === 0) {
        if (session.firstText) return h("div", { class: "msg me" }, h("div", { html: renderText(session.firstText) }));
        if (session.seedLabel) return h("div", { class: "msg setup" }, session.seedLabel);
        const imgs = msg.content.filter((b) => b.type === "image").slice(0, session.setup.problem);
        return h("div", { class: "msg setup" },
          `問題の写真を${session.setup.problem}まい${session.setup.answer ? `、答えの写真を${session.setup.answer}まい` : ""}送ったよ`,
          h("div", { class: "imgs" }, imgs.map((b) => h("img", { src: imgSrc(b), alt: "" }))));
      }
      const blocks = typeof msg.content === "string" ? [{ type: "text", text: msg.content }] : msg.content;
      return h("div", { class: "msg me" }, blocks.map((b) =>
        b.type === "text" ? h("div", { html: renderText(b.text) }) : h("img", { src: imgSrc(b), alt: "" })));
    }
    return aiBubble(msg.content, isLast);
  }

  function aiBubble(raw, isLast, streaming = false) {
    const { text, choices, sims, tools, graphs, figs } = parseReply(raw, streaming);
    const el = h("div", { class: "msg ai" });
    el.append(h("div", { html: text ? renderText(text) : '<span class="typing">・・・</span>' }));
    for (const f of figs) { const img = figureEl(f, h); if (img) el.append(img); }
    for (const g of graphs) { const img = graphEl(g, h); if (img) el.append(img); }
    for (const key of sims) el.append(h("button", { class: "sim-open", onclick: () => openSim(key) }, `${SIMS[key].emoji} ${SIMS[key].title}をひらく`));
    for (const key of tools) {
      const t = TOOLS.find((x) => x.hash === `#tool/${key}`);
      if (t) el.append(h("button", { class: "sim-open", onclick: () => go(t.hash) }, `${t.emoji} ${t.name}をひらく`));
    }
    if (isLast && !streaming && choices.length) {
      const chips = h("div", { class: "chips" }, choices.map((c) => h("button", { class: "chip", onclick: () => {
        if (sending) return;
        chips.querySelectorAll("button").forEach((b) => (b.disabled = true)); // 1つ押したら、ほかは押せなくする
        send(c);
      } }, c)));
      el.append(chips);
    }
    return h("div", { class: "ai-row" }, papaImg("papa-icon tiny"), el);
  }

  // テーマ：学習を始めたときのもの（オフで始めた学習は "" なのでオフのまま）
  const themeKey = THEMES[session.theme] ? session.theme : session.theme === "" ? null : currentThemeKey();
  const startBanner = themeKey ? h("div", { class: "msg theme-banner" }, `${THEMES[themeKey].emoji} ${cheer("start", themeKey)}`) : null;

  function renderLog() {
    log.replaceChildren(...(startBanner ? [startBanner] : []), ...session.messages.map((msg, i) => bubbleFor(msg, i, i === session.messages.length - 1)));
    scrollDown();
  }

  function setSending(v) {
    sending = v;
    sendBtn.disabled = v;
    sendBtn.textContent = v ? "…" : "送る";
  }

  async function send(presetText) {
    if (sending) return;
    // すぐに「送信中」にする（選択肢ボタンの連打で、同じ質問が2回送られるのを防ぐ）
    setSending(true);
    try {
      // 前のバージョンの不具合で、同じ役が続いてしまった会話を直す
      session.messages = normalizeMessages(session.messages);
      const text = (presetText ?? textarea.value).trim();
      const last = session.messages[session.messages.length - 1];
      const needsRetry = last.role === "user";
      if (!text && !pendingImage && !needsRetry) return;

      if (text || pendingImage) {
        const blocks = [];
        if (pendingImage) blocks.push({ type: "image", source: { type: "base64", ...pendingImage } });
        blocks.push({ type: "text", text: text || "（写真を送ります）" });
        if (needsRetry) {
          // 前の送信が失敗して user が続く場合は、1つのメッセージにまとめる
          const prev = typeof last.content === "string" ? [{ type: "text", text: last.content }] : last.content;
          last.content = [...prev, ...blocks];
        } else {
          session.messages.push({ role: "user", content: blocks });
        }
        textarea.value = ""; autosize();
        pendingImage = null; pendingBar.hidden = true;
        await idb.set("current", session);
        saveSessionProgress(session);
      }
      renderLog();
      let live = aiBubble("", false, true);
      log.append(live);
      scrollDown();
      try {
        const reply = await streamChat(apiModeOf(session), session.messages, (full) => {
          const next = aiBubble(full, false, true);
          live.replaceWith(next);
          live = next;
          scrollDown();
        }, subjectOf(session) || "photo", session.theme || "");
        session.messages.push({ role: "assistant", content: reply });
        session.messages = normalizeMessages(session.messages);
        // 写真で質問：AIが返事に付けた教科タグで、教科を決める
        const tagged = parseReply(reply).subject;
        if (tagged && !subjectOf(session)) { session.subject = tagged; titleEl.textContent = titleOf(); updateSimBtn(); }
        await idb.set("current", session);
        saveSessionProgress(session);
        renderLog();
      } catch (e) {
        renderLog();
        log.append(h("div", { class: "msg err" }, e.message, h("div", {},
          h("button", { class: "btn small", style: "margin-top:8px", onclick: () => send() }, "もう一度送る"))));
        scrollDown();
      }
    } finally {
      setSending(false);
    }
  }

  async function finish() {
    const turns = session.messages.filter((x) => x.role === "user").length;
    if (!(await confirmDialog("今日はここまでにする？", "おわる", turns <= 1 ? "まだほとんど話していないけど、おわりにしてもいい？" : "がんばったことを記録するよ"))) return;
    busyDialog("記録をつくっています…");
    let record = null, error = null;
    try { record = await summarizeSession(session); } catch (e) { error = e.message; }
    saveSessionProgress(session); // 会話の中身（返事がまだない場合も含めて）を保存
    const saved = upsertRecord({
      id: session.id, kind: "chat", mode: apiModeOf(session), subject: record?.subject ?? subjectOf(session), startedAt: session.startedAt, endedAt: new Date().toISOString(),
      turns, hasPhotos: session.setup.problem + session.setup.answer > 0, seedLabel: session.seedLabel || null,
      inProgress: false, stoppedEarly: false,
      ...(record ?? { unit: "（記録の自動作成に失敗）", problem: "", questionType: "", stuckStage: "", nextFocus: "", stumbles: [], achieved: "", hintLevel: null, finalState: "未完成", parentAttention: "high", parentNote: `会話の記録を直接見てください（${error}）`, aiConcerns: "" }),
    });
    // 「もう一度やる」で自力で解けたら、もとの問題を「もう一度」リストから外す
    if (session.retryOf && record?.finalState === "自力で完成") upsertRecord({ id: session.retryOf, cleared: true });
    await idb.del("current");
    $overlay.replaceChildren(h("div", { class: "dialog" },
      themeArt(themeKey, "theme-art small"),
      h("h3", {}, cheer("finish", themeKey) || "おつかれさま！"),
      h("p", {}, saved ? "今日の学習を記録したよ。「ふりかえり」でいつでも見られるよ。" : "記録の保存に失敗しました。おうちの人に伝えてね。"),
      h("button", { class: "btn wide", onclick: () => { const k = record?.subject ?? subjectOf(session); closeOverlay(); go(k ? `#subject/${k}` : "#"); } }, "OK")));
  }

  const simBtn = h("button", { class: "btn small plain", onclick: () => pickSim(subjectOf(session)), title: "動かせる図" }, "🔭 図");
  const updateSimBtn = () => { const k = subjectOf(session); simBtn.hidden = !!k && k !== "rika" && k !== "sansu"; };
  updateSimBtn();
  const bar = topbar(titleOf(), () => go(backOf()),
    simBtn,
    h("button", { class: "btn small", onclick: finish }, "おわる"));
  const titleEl = bar.querySelector("h1");
  $app.replaceChildren(h("div", { class: "chat" },
    bar,
    log,
    pendingBar,
    h("div", { class: "composer" },
      h("label", { class: "icon-btn", title: "写真を送る" }, "📷", camInput),
      textarea,
      sendBtn),
  ));
  renderLog();
  // 最後が user（はじめて開いた／前回の送信が失敗）なら、自動で送る
  if (session.messages[session.messages.length - 1].role === "user") send();
}

// subject がわかっていれば、その教科の図だけ出す
function pickSim(subject = null) {
  const list = Object.entries(SIMS).filter(([key]) => !subject || SIM_SUBJECT[key] === subject);
  $overlay.replaceChildren(h("div", { class: "dialog" },
    h("h3", {}, "どの図をひらく？"),
    h("div", { class: "sim-list" }, list.map(([key, s]) =>
      h("button", { class: "link-row", onclick: () => openSim(key) }, h("span", { class: "emoji" }, s.emoji), h("b", {}, s.title)))),
    h("button", { class: "btn plain wide", style: "margin-top:12px", onclick: closeOverlay }, "とじる")));
  $overlay.hidden = false;
}

// ============ ルーター ============

function route() {
  nav.seq++;
  closeOverlay();
  window.scrollTo(0, 0);
  const hash = location.hash || "#";
  if (hash.startsWith("#subject/")) return viewSubject(hash.slice(9));
  if (hash.startsWith("#setup/kakomon/")) return SCHOOLS[hash.slice(15)] ? viewSetup(null, hash.slice(15)) : go("#schools");
  if (hash === "#setup" || hash.startsWith("#setup/")) return viewSetup(hash.slice(7) || null);
  if (hash === "#schools") return viewSchools();
  if (hash === "#soudan") return viewSoudan();
  if (hash === "#study") return viewStudy();
  if (hash.startsWith("#school/")) return viewSchool(hash.slice(8));
  if (hash.startsWith("#guide/")) return viewSchoolGuide(hash.slice(7));
  if (hash.startsWith("#history/")) return viewHistory(decodeURIComponent(hash.slice(9)));
  if (hash === "#chat") return viewChat();
  if (hash === "#records") return viewRecords();
  if (hash === "#trends") return viewTrends();
  if (hash === "#profile") return viewProfile();
  if (hash === "#review") return viewReview();
  if (hash === "#quiz") return viewQuiz();
  if (hash === "#quizmake") return viewQuizMake();
  if (hash === "#sims") return viewRika();
  if (hash === "#tool/kotoba") return viewKotoba();
  if (hash === "#tool/shakai") return viewShakaiQuiz();
  if (hash === "#tool/sansu" || hash === "#tool/tokushu") return viewSansu();
  if (hash === "#tool/rika") return viewRika();
  if (hash.startsWith("#sim/")) { viewRika(); return openSim(hash.slice(5)); }
  return viewHome();
}

setRouter(route);
window.addEventListener("hashchange", route);
route();

// ============ 更新の確認 ============
// iPhoneのホーム画面アプリは、開き直しても前の画面のまま再開することが多い。
// アプリが前面に戻るたびにサーバーのバージョンを確かめ、新しければ「更新」ボタンを出す。

async function checkUpdate() {
  try {
    const res = await fetch(`version.json?t=${Date.now()}`, { cache: "no-store" });
    const { version } = await res.json();
    if (version && version !== APP_VERSION) showUpdateBar();
  } catch {}
}

function showUpdateBar() {
  if (document.querySelector(".update-bar")) return;
  document.body.append(h("div", { class: "update-bar" },
    h("span", {}, "新しいバージョンがあります"),
    h("button", { class: "btn small", onclick: updateNow }, "更新する")));
}

async function updateNow() {
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    await reg?.update();
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => caches.delete(k)));
  } catch {}
  location.reload();
}

if ("serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch(() => {});
}
checkUpdate();
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") checkUpdate(); });
