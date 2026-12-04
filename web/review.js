// まちがえた問題をもう一度：全教科の「まちがえた問題」をまとめて、解き直せるようにする
import { SUBJECTS, SUBJECT_KEYS, h, $app, topbar, fmtDate, upsertRecord, confirmDialog } from "./lib.js";
import { weakCountOf, startWeakQuiz, sansuRetryCount, startSansuRetry } from "./tools.js";
import { deckWrongCount, startDeckWrong } from "./quiz.js";
import { photoRetryList, retry } from "./history.js";

const BACK = "#review";

// 教科ごとの「写真なし」の解き直し
function toolItems(subject) {
  const items = [];
  const add = (count, emoji, name, start) => { if (count) items.push({ count, emoji, name, start }); };
  if (subject === "kokugo") add(weakCountOf("kotoba"), "🔤", "ことばクイズ", () => startWeakQuiz("kotoba", BACK));
  if (subject === "sansu") add(sansuRetryCount(), "🧮", "算数れんしゅう", () => startSansuRetry(BACK));
  if (subject === "rika") add(weakCountOf("rika"), "🔬", "理科クイズ", () => startWeakQuiz("rika", BACK));
  if (subject === "shakai") {
    add(weakCountOf("shakai"), "🗺️", "社会クイズ", () => startWeakQuiz("shakai", BACK));
    add(deckWrongCount(), "🃏", "地理カード", () => startDeckWrong(BACK));
  }
  return items;
}

// ホームに出す合計の数
export function reviewTotal() {
  return SUBJECT_KEYS.reduce((n, k) => n + toolItems(k).reduce((m, x) => m + x.count, 0) + photoRetryList(k).length, 0);
}

export function viewReview() {
  const body = h("div", { class: "page" });
  $app.replaceChildren(topbar("🔁 まちがえた問題をもう一度", "#"), body);

  const draw = () => {
    const sections = SUBJECT_KEYS.map((k) => {
      const tools = toolItems(k), photos = photoRetryList(k);
      const s = SUBJECTS[k];
      return h("div", { class: `review-section ${s.cls}` },
        h("h2", {}, `${s.emoji} ${s.label}`),
        !tools.length && !photos.length ? h("p", { class: "muted" }, "まちがえた問題はないよ 🌟") : null,
        ...tools.map((t) => h("button", { class: "big-action weak-action", onclick: t.start },
          h("span", { class: "emoji" }, t.emoji), h("span", {}, h("b", {}, `${t.name}：まちがえた問題（${t.count}問）`)))),
        photos.length ? h("div", { class: "muted", style: "margin:10px 0 4px" }, `写真で聞いた問題（自力で解けなかったもの ${photos.length}問）`) : null,
        ...photos.map((r) => h("div", { class: "review-photo" },
          h("div", { class: "main" }, h("span", { class: "date" }, fmtDate(r.startedAt)), h("b", {}, r.unit || "写真の問題"),
            r.nextFocus ? h("span", { class: "muted" }, `つぎ：${r.nextFocus}`) : null),
          h("div", { class: "row", style: "margin-top:0" },
            h("button", { class: "btn small", onclick: () => retry(r) }, "📷 もう一度やる"),
            h("button", { class: "btn small plain", onclick: async () => {
              if (!(await confirmDialog("この問題をリストから外す？", "外す", "記録は「ふりかえり」に残るよ"))) return;
              upsertRecord({ id: r.id, cleared: true }); draw();
            } }, "外す")))));
    });
    body.replaceChildren(
      h("p", { class: "muted" }, "クイズ・れんしゅうは、もう一度で正解するとリストから消えるよ。写真の問題は、もう一度やって自力で解けたら消えるよ。"),
      ...sections);
  };
  draw();
}
