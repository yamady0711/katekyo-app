// 共通部品：保存・API・画面部品
import { WORKER_URL } from "./config.js";
import { SIMS } from "./sims/index.js";
import { currentThemeKey } from "./themes.js";

// アプリのバージョン。更新したら sw.js の VERSION と version.json も同じ値にする
export const APP_VERSION = "2026-12-09h";

// ============ 設定・保存 ============

// 教科（履歴は教科ごとに分ける）
export const SUBJECTS = {
  kokugo: { label: "国語", emoji: "📖", cls: "kokugo" },
  sansu: { label: "算数", emoji: "🔢", cls: "sansu" },
  rika: { label: "理科", emoji: "🔬", cls: "tentai" },
  shakai: { label: "社会", emoji: "🗾", cls: "chiri" },
};
export const SUBJECT_KEYS = Object.keys(SUBJECTS);

// 前のバージョン（教科別の入り口）で作った記録・セッションの mode → 教科
const LEGACY_SUBJECT = { "kokugo-kijutsu": "kokugo", "sansu-baai": "sansu", "rika-tentai": "rika", chiri: "shakai" };
export const subjectOf = (x) => (x && (SUBJECTS[x.subject] ? x.subject : LEGACY_SUBJECT[x.mode])) || null;
export const subjectLabel = (key) => SUBJECTS[key]?.label ?? "教科未定";
// AIに使うプロンプトの種類（photo / chiri / tool-help、古いセッションは mode）
export const apiModeOf = (session) => session.apiMode || session.mode || "photo";

export const LS = { records: "katekyo.records", pass: "katekyo.pass", worker: "katekyo.worker", deck: "katekyo.deck", bank: "katekyo.bank", usage: "katekyo.usage" };

export function lsGet(key, fallback) {
  try { const v = localStorage.getItem(key); return v == null ? fallback : JSON.parse(v); } catch { return fallback; }
}
export function lsSet(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
}
export const workerUrl = () => (lsGet(LS.worker, "") || WORKER_URL || "").replace(/\/+$/, "");

// 学習中のセッション（写真入り）は IndexedDB に置き、ページが閉じても続きから再開できるようにする
export const idb = {
  db: null,
  async open() {
    if (this.db) return this.db;
    this.db = await new Promise((res, rej) => {
      const r = indexedDB.open("katekyo", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("kv");
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    return this.db;
  },
  async run(mode, fn) {
    try {
      const db = await this.open();
      return await new Promise((res, rej) => {
        const tx = db.transaction("kv", mode);
        const req = fn(tx.objectStore("kv"));
        tx.oncomplete = () => res(req?.result);
        tx.onerror = () => rej(tx.error);
      });
    } catch (e) { console.warn("IndexedDB", e); return undefined; }
  },
  get(k) { return this.run("readonly", (s) => s.get(k)); },
  set(k, v) { return this.run("readwrite", (s) => s.put(v, k)); },
  del(k) { return this.run("readwrite", (s) => s.delete(k)); },
};

// ============ ユーティリティ ============

export const $app = document.getElementById("app");
export const $overlay = document.getElementById("overlay");

export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "class") el.className = v;
    else if (k === "html") el.innerHTML = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const c of children.flat()) if (c != null && c !== false) el.append(c.nodeType ? c : String(c));
  return el;
}

export function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// AIの返事からタグ（[[choices:...]] [[sim:...]] [[subject:...]] [[tool:...]] [[graph:...]] [[fig:...]]）を取り出し、本文を表示用にする
export function parseReply(raw, streaming = false) {
  const choices = [];
  const sims = [];
  let subject = null;
  const tools = [];
  const graphs = []; // グラフのタグの中身（web/graph.js で描く）
  const figs = []; // 図形のタグの中身（web/figure.js で描く）
  let text = raw.replace(/\[\[(choices|sim|subject|tool|graph|fig):([^\]]*)\]\]/g, (_, kind, body) => {
    if (kind === "graph") { if (graphs.length < 3) graphs.push(body); }
    else if (kind === "fig") { if (figs.length < 3) figs.push(body); }
    else if (kind === "choices") choices.push(...body.split("|").map((s) => s.trim()).filter(Boolean));
    else if (kind === "subject") { if (SUBJECTS[body.trim()]) subject = body.trim(); }
    else if (kind === "tool") { if (["kotoba", "sansu", "rika", "shakai"].includes(body.trim())) tools.push(body.trim()); }
    else if (SIMS[body.trim()]) sims.push(body.trim());
    return "";
  });
  if (streaming) text = text.replace(/\[\[[^\]]*$/, ""); // 書きかけのタグは隠す
  return { text: text.trim(), choices: choices.slice(0, 4), sims: [...new Set(sims)], subject, tools: [...new Set(tools)].slice(0, 2), graphs, figs };
}

// 本文を HTML にする（**太字**、改行、「|」で区切った表）
const inline = (s) => escapeHtml(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
const isTableLine = (l) => /^\s*\|.*\|\s*$/.test(l);
const isSepLine = (l) => /^\s*\|[\s:|-]+\|\s*$/.test(l) && l.includes("-");
const cells = (l) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
export function renderText(text) {
  // 文字で描いた図（``` で囲んだもの）は、記号だけの行を消して読みやすくする
  const lines = text.replace(/^```.*$/gm, "").split("\n");
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    if (isTableLine(lines[i]) && i + 1 < lines.length && (isTableLine(lines[i + 1]))) {
      const rows = [];
      while (i < lines.length && isTableLine(lines[i])) { if (!isSepLine(lines[i])) rows.push(cells(lines[i])); i++; }
      i--;
      const [head, ...body] = rows;
      out.push(`<table class="md-table"><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`);
    } else {
      out.push(inline(lines[i]) + (i < lines.length - 1 ? "<br>" : ""));
    }
  }
  return out.join("").replace(/(<br>)+(<table)/g, "<br>$2").replace(/(<\/table>)(<br>)+/g, "$1").replace(/(<br>){3,}/g, "<br><br>");
}

export const fmtDate = (iso) => {
  const d = new Date(iso);
  return `${d.getMonth() + 1}/${d.getDate()}(${"日月火水木金土"[d.getDay()]}) ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
};

// 写真を縮小して JPEG の base64 にする（細かい縦書きの文字も読めるよう、長辺 2000px）
export async function shrinkImage(file, maxSide = 2000, quality = 0.85) {
  let bmp;
  try { bmp = await createImageBitmap(file); } catch { bmp = await loadViaImg(file); }
  const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale), hgt = Math.round(bmp.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = hgt;
  canvas.getContext("2d").drawImage(bmp, 0, 0, w, hgt);
  const dataUrl = canvas.toDataURL("image/jpeg", quality);
  return { media_type: "image/jpeg", data: dataUrl.split(",")[1] };
}
function loadViaImg(file) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = URL.createObjectURL(file);
  });
}
export const imgSrc = (b) => `data:${b.source.media_type};base64,${b.source.data}`;

// ============ API ============

export class ApiError extends Error { constructor(msg, status) { super(msg); this.status = status; } }

export async function api(path, body, signal) {
  const base = workerUrl();
  if (!base) throw new ApiError("サーバーのURLが設定されていません。おうちの人ページの「設定」で入れてね", 0);
  let pass = lsGet(LS.pass, "");
  if (!pass) {
    pass = await askPasscode();
    if (!pass) throw new ApiError("合言葉が入っていません", 401);
  }
  let res;
  try {
    res = await fetch(base + path, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-App-Pass": pass },
      body: JSON.stringify(body),
      signal,
    });
  } catch (e) {
    throw new ApiError("インターネットにつながりませんでした。もう一度送ってね", 0);
  }
  if (res.status === 401) {
    lsSet(LS.pass, "");
    throw new ApiError("合言葉がちがいます。もう一度送ると、入れ直せます", 401);
  }
  if (!res.ok) {
    let msg = "エラーが起きました";
    try { msg = (await res.json()).error || msg; } catch {}
    throw new ApiError(msg, res.status);
  }
  return res;
}

// ============ AIの使用量（トークン）の記録 ============
// 日付×科目ごとに合計する。この端末で使った分だけ（請求の正確な額は Anthropic Console で確認）

const localDate = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function logUsage(mode, usage) {
  if (!usage) return;
  const ledger = lsGet(LS.usage, []);
  const date = localDate();
  let e = ledger.find((x) => x.date === date && x.mode === mode);
  if (!e) { e = { date, mode, calls: 0, input: 0, output: 0, cacheRead: 0, cacheWrite: 0 }; ledger.push(e); }
  e.calls += 1;
  e.input += usage.input_tokens ?? 0;
  e.output += usage.output_tokens ?? 0;
  e.cacheRead += usage.cache_read_input_tokens ?? 0;
  e.cacheWrite += usage.cache_creation_input_tokens ?? 0;
  const cutoff = localDate(new Date(Date.now() - 400 * 86400000));
  lsSet(LS.usage, ledger.filter((x) => x.date >= cutoff));
}

export async function streamChat(mode, messages, onText, logMode = mode, theme = "") {
  const res = await api("/api/chat", { mode, messages, theme });
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "", full = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i;
    while ((i = buf.indexOf("\n\n")) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 2);
      if (!line.startsWith("data:")) continue;
      const ev = JSON.parse(line.slice(5));
      if (ev.t === "text") { full += ev.v; onText(full); }
      else if (ev.t === "done") logUsage(logMode, ev.usage);
      else if (ev.t === "error") { logUsage(logMode, ev.usage); throw new ApiError(ev.v, 500); }
    }
  }
  if (!full.trim()) throw new ApiError("返事がうまく届きませんでした。もう一度送ってね", 500);
  return full;
}

// ============ ダイアログ ============

export function closeOverlay() { $overlay.hidden = true; $overlay.replaceChildren(); }

export function askPasscode() {
  return new Promise((resolve) => {
    const input = h("input", { type: "password", autocomplete: "off", placeholder: "合言葉" });
    const done = (v) => { closeOverlay(); if (v) lsSet(LS.pass, v); resolve(v); };
    $overlay.replaceChildren(h("div", { class: "dialog" },
      h("h3", {}, "合言葉を入れてね"),
      h("p", { class: "muted" }, "おうちの人に聞いてね。この端末に保存されます。"),
      input,
      h("div", { class: "row" },
        h("button", { class: "btn plain", onclick: () => done("") }, "やめる"),
        h("button", { class: "btn", onclick: () => done(input.value.trim()) }, "OK")),
    ));
    $overlay.hidden = false;
    input.focus();
  });
}

export function confirmDialog(title, okLabel = "OK", body = "") {
  return new Promise((resolve) => {
    const done = (v) => { closeOverlay(); resolve(v); };
    $overlay.replaceChildren(h("div", { class: "dialog" },
      h("h3", {}, title),
      body ? h("p", { class: "muted" }, body) : null,
      h("div", { class: "row" },
        h("button", { class: "btn plain", onclick: () => done(false) }, "もどる"),
        h("button", { class: "btn", onclick: () => done(true) }, okLabel)),
    ));
    $overlay.hidden = false;
  });
}

export function openSim(key) {
  const sim = SIMS[key];
  if (!sim) return;
  const body = h("div", { class: "body sim" });
  let cleanup = null;
  const close = () => { cleanup?.(); closeOverlay(); };
  $overlay.replaceChildren(h("div", { class: "sheet" },
    h("div", { class: "topbar" },
      h("h1", {}, `${sim.emoji} ${sim.title}`),
      h("button", { class: "btn small", onclick: close }, "とじる")),
    body));
  $overlay.hidden = false;
  cleanup = sim.mount(body);
}

// ============ ルーター・共通の画面部品 ============

let router = () => {};
// 画面の切りかえ番号。非同期の画面は、待っているあいだに別の画面に移ったら描画しない
export const nav = { seq: 0 };
export const isStale = (seq) => seq !== nav.seq;
export function setRouter(fn) { router = fn; }
export function go(hash) { if (location.hash === hash) router(); else location.hash = hash; }

// 階層（パンくず）：いまの画面の親たち [[名前, hash], …]。app.js が setCrumbs で教える
let crumbFn = () => [];
export function setCrumbs(fn) { crumbFn = fn; }
const trailOf = (hash) => { try { return crumbFn(hash) || []; } catch { return []; } };

// 画面の上の帯：「← もどる」・題名・右のボタン・🏠、その下にパンくず
// back：もどる先。"#"（ふつう）なら、パンくずのすぐ上の画面にもどる。関数なら、同じ画面の中の一つ前（クイズのとちゅう など）
export function topbar(title, back = "#", ...right) {
  const hash = location.hash || "#";
  let trail = trailOf(hash);
  // 同じ hash のまま中身が変わる画面（れんしゅうのとちゅう など）は、元の画面もパンくずに入れる
  if (typeof back === "function" && pageNames[hash]) trail = [...trail, [pageNames[hash], hash]];
  const backTo = back === "#" && trail.length ? trail[trail.length - 1][1] : back;
  const bar = h("div", { class: "topbar" },
    h("button", { class: "btn small plain", onclick: () => (typeof backTo === "function" ? backTo() : go(backTo)) }, "← もどる"),
    h("h1", {}, title), ...right,
    hash !== "#" ? h("button", { class: "btn small plain home-btn", title: "ホームへ", "aria-label": "ホームへ", onclick: () => go("#") }, "🏠") : null);
  if (!trail.length) return h("div", { class: "topwrap" }, bar);
  const crumbs = h("nav", { class: "crumbs", "aria-label": "いまいる場所" },
    trail.flatMap(([name, to], i) => [i ? h("span", { class: "sep" }, "›") : null, h("button", { onclick: () => go(to) }, name)]),
    h("span", { class: "sep" }, "›"), h("span", { class: "here" }, String(title).replace(/^\S+\s/, "")));
  return h("div", { class: "topwrap" }, bar, crumbs);
}
// 画面の名前（パンくず用）。app.js が setPageNames で教える
let pageNames = {};
export function setPageNames(map) { pageNames = map; }
export const pageName = (hash) => pageNames[hash] || pageNames[hash.replace(/\/[^/]*$/, "")] || "もどる";

export function toast(msg) {
  const t = h("div", { class: "toast" }, msg);
  document.body.append(t);
  setTimeout(() => t.remove(), 2200);
}

export function busyDialog(title, body = "少し待ってね") {
  $overlay.replaceChildren(h("div", { class: "dialog" }, h("h3", {}, title), h("p", { class: "muted" }, body)));
  $overlay.hidden = false;
}

export function showImage(src) {
  $overlay.replaceChildren(h("div", { class: "sheet" },
    h("div", { class: "topbar" }, h("h1", {}, "写真"), h("button", { class: "btn small", onclick: closeOverlay }, "とじる")),
    h("div", { class: "body" }, h("img", { src, style: "width:100%;border-radius:12px" }))));
  $overlay.hidden = false;
}

// ============ 記録 ============

export const getRecords = () => lsGet(LS.records, []);
export function addRecord(rec) {
  const records = getRecords();
  records.unshift(rec);
  return lsSet(LS.records, records);
}
// 同じ id の記録があれば上書き（中身はまぜる）、なければ先頭に追加
export function upsertRecord(rec) {
  const records = getRecords();
  const i = records.findIndex((r) => r.id === rec.id);
  if (i >= 0) records[i] = { ...records[i], ...rec };
  else records.unshift(rec);
  return lsSet(LS.records, records);
}
export const findRecord = (id) => getRecords().find((r) => r.id === id);
export function deleteRecord(id) {
  lsSet(LS.records, getRecords().filter((r) => r.id !== id));
  idb.del(`photos:${id}`);
}
export const newId = () => crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;

// 新しい学習の最初に添える「これまでの記録」（教科がわかっていればその教科、わからなければ全体の直近3回）
export function historyContext(subject = null) {
  const recent = getRecords().filter((r) => r.kind !== "quiz" && !r.inProgress && (!subject || subjectOf(r) === subject)).slice(0, 3);
  if (!recent.length) return "";
  const lines = recent.map((r) => {
    const d = new Date(r.startedAt);
    const parts = [`${d.getMonth() + 1}/${d.getDate()} ${subject ? "" : `【${subjectLabel(subjectOf(r))}】`}${r.unit || ""}（${r.finalState || ""}）`];
    if (r.stumbles?.length) parts.push(`つまずき：${r.stumbles.slice(0, 2).join("／")}`);
    if (r.nextFocus) parts.push(`次回の重点：${r.nextFocus}`);
    return "- " + parts.join("。");
  });
  return `【これまでの記録（参考）】\n${lines.join("\n")}`.slice(0, 1500);
}

// 会話は「子ども→先生→子ども…」と交互でないとAIに送れない。同じ役が続いていたら1つにまとめる
export function normalizeMessages(msgs) {
  const toBlocks = (c) => (typeof c === "string" ? [{ type: "text", text: c }] : c);
  const out = [];
  for (const m of msgs) {
    const prev = out[out.length - 1];
    if (prev && prev.role === m.role) {
      if (m.role === "assistant") prev.content = `${typeof prev.content === "string" ? prev.content : toBlocks(prev.content).map((b) => b.text).join("\n")}\n\n${typeof m.content === "string" ? m.content : toBlocks(m.content).map((b) => b.text).join("\n")}`;
      else prev.content = [...toBlocks(prev.content), ...toBlocks(m.content)];
    } else {
      out.push({ ...m });
    }
  }
  return out;
}

// ============ 対話の学習を「とちゅう」でも記録する ============

const isContextBlock = (b) => b.type === "text" && (b.text.startsWith("【これまでの記録") || b.text.startsWith("【今日】"));
const toText = (c) => (typeof c === "string" ? c : c.map((b) => b.text).join("\n"));

// 記録用：写真は「［写真］」に置きかえ、これまでの記録（参考）は除く
export function textOnlyMessages(session) {
  return session.messages.map((x, i) => ({
    role: x.role,
    content: typeof x.content === "string" ? x.content
      : x.content.filter((b) => !(i === 0 && isContextBlock(b))).map((b) => (b.type === "text" ? b : { type: "text", text: "［写真］" })),
  }));
}

const hasReply = (session) => session.messages.some((x) => x.role === "assistant");

// 会話の中身（要約なし）を記録に保存する。返事が1回もなければ何もしない
export function saveSessionProgress(session, extra = {}) {
  if (!hasReply(session)) return;
  // 最初のメッセージ（写真や「これまでの記録」）は記録に入れない。自由相談だけは、子どもの最初の相談を入れる
  const chatLog = [
    ...(session.firstText ? [{ role: "user", text: session.firstText }] : []),
    ...textOnlyMessages(session).slice(1).map((x) => ({
      role: x.role,
      text: x.role === "assistant" ? parseReply(toText(x.content)).text : toText(x.content),
      ...(x.role === "assistant" ? (({ graphs, figs }) => ({ ...(graphs.length ? { graphs } : {}), ...(figs.length ? { figs } : {}) }))(parseReply(toText(x.content))) : {}),
    })),
  ];
  const existing = findRecord(session.id);
  upsertRecord({
    id: session.id, kind: "chat", mode: apiModeOf(session), subject: subjectOf(session), startedAt: session.startedAt, updatedAt: new Date().toISOString(),
    turns: session.messages.filter((x) => x.role === "user").length,
    hasPhotos: session.setup.problem + session.setup.answer > 0, seedLabel: session.seedLabel || null,
    log: chatLog, transcript: chatLog.map((x) => `${x.role === "user" ? "子ども" : "先生"}: ${x.text}`).join("\n\n"),
    ...(existing ? {} : { unit: session.firstText ? `相談：${session.firstText.slice(0, 30)}` : session.seedLabel ? session.seedLabel.replace(/^.*?：/, "") : "（とちゅうの学習）", finalState: "とちゅう", parentAttention: "medium" }),
    inProgress: true,
    ...extra,
  });
}

// 会話を要約して、記録に「つまずき」などを書きこむ
export async function summarizeSession(session, { stoppedEarly = false } = {}) {
  const msgs = textOnlyMessages(session);
  if (msgs[msgs.length - 1].role === "user" && msgs.length > 1) msgs.push({ role: "assistant", content: "（返事なし）" });
  if (stoppedEarly) msgs.push({ role: "user", content: "（ここで子どもは「おわる」を押さずに学習をやめました）" });
  const res = await api("/api/summary", { mode: apiModeOf(session), messages: msgs });
  const data = await res.json();
  logUsage(subjectOf(session) || data.record?.subject || "photo", data.usage);
  const rec = data.record;
  // 教科：会話の中で決まっていればそれを優先（tool-help などは最初から決まっている）
  if (rec) rec.subject = subjectOf(session) || (SUBJECTS[rec.subject] ? rec.subject : null);
  return rec;
}

// とちゅうの学習を閉じる（記録は残す）。要約はうしろで作る
export async function closeCurrentSession() {
  const session = await idb.get("current");
  if (!session) return;
  await idb.del("current");
  if (!hasReply(session)) return;
  saveSessionProgress(session, { inProgress: false, stoppedEarly: true, endedAt: new Date().toISOString() });
  const userTurns = session.messages.filter((x) => x.role === "user").length;
  if (userTurns < 2) return; // 写真を送っただけなら要約しない
  summarizeSession(session, { stoppedEarly: true })
    .then((rec) => upsertRecord({ id: session.id, ...rec, subject: rec?.subject ?? subjectOf(session), stoppedEarly: true, inProgress: false }))
    .catch(() => {});
}

// 今日の日付と、入試本番（2027年2月1日）までの日数
export function todayLine() {
  const d = new Date();
  const today = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const days = Math.round((new Date(2027, 1, 1) - today) / 86400000);
  return `【今日】${d.getMonth() + 1}月${d.getDate()}日${days > 0 ? `（入試本番 2027年2月1日まで あと${days}日）` : ""}`;
}

// 学習セッションを作って保存する
// subject：教科（写真で質問のときは、まだ決まっていないので null）
// apiMode：photo（写真で質問）／chiri（地理クイズのなぜ）／tool-help（すぐできるの、まちがえた問題）
// firstText：自由相談で子どもが打ちこんだ（またはボタンで選んだ）最初の相談
// retryOf：「もう一度やる」のときの、もとの記録の id（自力で解けたら、もとの問題を「もう一度」リストから外す）
// 志望校対策の過去問（apiMode が kakomon-<学校>）のときは、写真を「過去問」として渡す
export async function startSession({ subject = null, apiMode = "photo", problem = [], answer = [], seedText = null, seedLabel = null, firstText = null, retryOf = null } = {}) {
  const isKakomon = apiMode.startsWith("kakomon-");
  await closeCurrentSession(); // とちゅうの学習があれば、記録を残して閉じる
  const content = [];
  const ctx = historyContext(subject);
  if (ctx) content.push({ type: "text", text: ctx });
  content.push({ type: "text", text: todayLine() });
  if (firstText) {
    content.push({ type: "text", text: firstText });
  } else if (seedText) {
    content.push({ type: "text", text: seedText });
  } else {
    if (subject) content.push({ type: "text", text: `【教科：${subjectLabel(subject)}】（子どもが選んだ教科）` });
    content.push({ type: "text", text: isKakomon ? "【過去問の写真】（志望校の入試問題）" : "【塾の問題の写真】" });
    for (const p of problem) content.push({ type: "image", source: { type: "base64", ...p } });
    if (answer.length) {
      content.push({ type: "text", text: isKakomon ? "【過去問の模範解答の写真】（子どもには見せないこと）" : "【塾の模範解答の写真】（子どもには見せないこと）" });
      for (const p of answer) content.push({ type: "image", source: { type: "base64", ...p } });
    } else {
      content.push({ type: "text", text: "（模範解答の写真はありません）" });
    }
    content.push({ type: "text", text: "この問題を教えてください。" });
  }
  const session = {
    id: newId(), subject, apiMode, startedAt: new Date().toISOString(),
    setup: { problem: problem.length, answer: answer.length },
    seedLabel,
    firstText,
    retryOf,
    theme: currentThemeKey() || "", // 応援テーマ（オフなら ""）（学習の途中では変えない＝キャッシュが効く）
    messages: [{ role: "user", content }],
  };
  await idb.set("current", session);
  // 問題の写真は最初に保存しておく（ふりかえりで見たり、もう一度やったりできるように）
  const images = content.filter((b) => b.type === "image").map((b) => b.source);
  if (images.length) await idb.set(`photos:${session.id}`, { setup: session.setup, images });
  return session;
}

// 写真を追加する欄（縮小して list に入れる）。onChange(+n) で準備中、(-1) で1枚完了、(0) で削除
export function photoSection(list, title, hint, onChange) {
  const thumbs = h("div", { class: "thumbs" });
  const redraw = () => {
    thumbs.replaceChildren(...list.map((p, i) => h("div", { class: "thumb" },
      h("img", { src: `data:${p.media_type};base64,${p.data}`, alt: "" }),
      h("button", { "aria-label": "けす", onclick: () => { list.splice(i, 1); redraw(); onChange(0); } }, "×"))));
  };
  const input = h("input", { type: "file", accept: "image/*", multiple: true, onchange: async (e) => {
    const files = [...e.target.files];
    e.target.value = "";
    onChange(files.length);
    for (const f of files) {
      try { list.push(await shrinkImage(f)); } catch { alert("この写真は読みこめませんでした"); }
      redraw(); onChange(-1);
    }
  } });
  return h("div", { class: "photo-section" },
    h("h3", {}, title), h("div", { class: "muted" }, hint), thumbs,
    h("label", { class: "btn ghost small file-btn" }, "📷 写真を追加", input));
}

