// 算数：特殊算・場合の数・規則性・図形の練習問題を、数字を変えて自動でつくる
// 答えはプログラムで計算する（AIは計算をまちがえることがあるため）
// 解き方は中学受験の方法（面積図・線分図・表）。方程式は使わない

const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export const TOKUSHU_TYPES = [
  ["tsurukame", "つるかめ算"],
  ["wasa", "和差算"],
  ["tabibito", "旅人算"],
  ["ueki", "植木算"],
  ["nenrei", "年齢算"],
  ["kabusoku", "過不足算"],
];

const GEN = {
  tsurukame() {
    const v = pick([
      { a: "つる", b: "かめ", ua: "羽", ub: "匹", pa: 2, pb: 4, what: "足", unitT: "本", head: "頭の数" },
      { a: "10円玉", b: "50円玉", ua: "枚", ub: "枚", pa: 10, pb: 50, what: "金額", unitT: "円", head: "枚数" },
      { a: "1個80円のりんご", b: "1個120円のなし", ua: "個", ub: "個", pa: 80, pb: 120, what: "代金", unitT: "円", head: "個数" },
    ]);
    const nb = ri(3, 12), na = ri(3, 12), N = na + nb;
    const T = v.pa * na + v.pb * nb;
    const short = (s) => s.replace(/^1個\d+円の/, "");
    const A = short(v.a), B = short(v.b);
    const q = v.a === "つる"
      ? `つるとかめが合わせて${N}${"匹"}います。足の数は合わせて${T}本です。かめは何匹いますか。`
      : `${v.a}と${v.b}を合わせて${N}${v.ua}${v.a.includes("円玉") ? "持っていて" : "買うと"}、${v.what}は合わせて${T}円${v.a.includes("円玉") ? "です" : "でした"}。${B}は何${v.ub}ですか。`;
    const allA = v.pa * N;
    return {
      q, answer: nb, unit: v.ub,
      hints: [
        `ぜんぶ${A}だったとしたら、${v.what}はいくつになる？`,
        `本当の${v.what}（${T}${v.unitT}）と、ぜんぶ${A}のとき（${allA}${v.unitT}）の差は？`,
        `${A}を${B}に1つかえると、${v.what}は${v.pb - v.pa}${v.unitT}ふえるよ。差を何回ふやせばいい？`,
      ],
      solution: [
        `ぜんぶ${A}だとすると：${v.pa}×${N}＝${allA}（${v.unitT}）`,
        `本当との差：${T}−${allA}＝${T - allA}（${v.unitT}）`,
        `${A}1つを${B}1つにかえると ${v.pb}−${v.pa}＝${v.pb - v.pa}（${v.unitT}）ふえる`,
        `${B}の数：${T - allA}÷${v.pb - v.pa}＝${nb}（${v.ub}）`,
        `面積図でかくと、たて＝1つあたり、横＝数、面積＝合計。へこんだ部分を考えるのと同じだよ。`,
      ],
    };
  },

  wasa() {
    const v = pick([
      { big: "兄", small: "弟", thing: "持っているお金", u: "円", step: 10, lo: 30, hi: 150 },
      { big: "長いテープ", small: "短いテープ", thing: "長さ", u: "cm", step: 1, lo: 8, hi: 60 },
      { big: "姉", small: "妹", thing: "持っているカード", u: "枚", step: 1, lo: 5, hi: 40 },
    ]);
    const s = ri(v.lo, v.hi) * v.step;
    const d = ri(1, Math.max(2, Math.floor(v.hi / 3))) * v.step;
    const b = s + d, sum = b + s;
    const askBig = Math.random() < 0.5;
    const target = askBig ? v.big : v.small;
    return {
      q: `${v.big}と${v.small}の${v.thing}は、合わせて${sum}${v.u}です。${v.big}は${v.small}より${d}${v.u}多いです。${target}は何${v.u}ですか。`,
      answer: askBig ? b : s, unit: v.u,
      hints: [
        "線分図をかいてみよう。2本の線を上下にならべて、長いほうと短いほうの差をかきこむよ。",
        askBig ? `${v.small}にも${d}${v.u}たして、${v.big}と同じにすると、合計はいくつになる？` : `${v.big}から${d}${v.u}ひいて、${v.small}と同じにすると、合計はいくつになる？`,
        askBig ? "その合計は、何人（何本）分になっている？" : "その合計は、何人（何本）分になっている？",
      ],
      solution: askBig
        ? [`${v.small}に差の${d}${v.u}をたすと、2つとも${v.big}と同じ：${sum}＋${d}＝${sum + d}`, `${v.big}は：${sum + d}÷2＝${b}（${v.u}）`, `「（和＋差）÷2＝大きいほう」`]
        : [`${v.big}から差の${d}${v.u}をひくと、2つとも${v.small}と同じ：${sum}−${d}＝${sum - d}`, `${v.small}は：${sum - d}÷2＝${s}（${v.u}）`, `「（和−差）÷2＝小さいほう」`],
    };
  },

  tabibito() {
    if (Math.random() < 0.5) {
      // 出会い
      const a = ri(4, 8) * 10, b = ri(4, 9) * 10, t = ri(5, 20), D = (a + b) * t;
      return {
        q: `${D}mはなれたところにいるAさんとBさんが、向かい合って同時に歩き始めました。Aさんは分速${a}m、Bさんは分速${b}mで歩きます。2人が出会うのは歩き始めてから何分後ですか。`,
        answer: t, unit: "分後",
        hints: [
          "線分図をかいて、2人が1分間に動くようすを考えよう。",
          "向かい合って進むとき、2人の間のきょりは1分間にどれだけちぢまる？",
          `1分間に ${a}＋${b}m ずつちぢまるよ。${D}mがなくなるのは何分後？`,
        ],
        solution: [`1分間に2人の間は ${a}＋${b}＝${a + b}（m）ちぢまる`, `${D}÷${a + b}＝${t}（分後）`, `「出会い＝速さの和」`],
      };
    }
    // 追いかけ
    let a, d, k, t;
    do {
      a = ri(5, 8) * 10; d = ri(1, 4) * 10; k = ri(3, 15);
      t = (a * k) / d;
    } while (!Number.isInteger(t) || t > 40 || t < 3);
    const b = a + d;
    return {
      q: `弟が家を出て分速${a}mで歩き始めました。その${k}分後に、兄が分速${b}mで同じ道を追いかけました。兄が弟に追いつくのは、兄が出発してから何分後ですか。`,
      answer: t, unit: "分後",
      hints: [
        `兄が出発するとき、弟はもう何m先にいる？`,
        "同じ向きに進むとき、2人の間のきょりは1分間にどれだけちぢまる？",
        `1分間に ${b}−${a}m ずつちぢまるよ。はじめの差がなくなるのは何分後？`,
      ],
      solution: [`兄が出発するとき弟は ${a}×${k}＝${a * k}（m）先にいる`, `1分間に ${b}−${a}＝${d}（m）ずつちぢまる`, `${a * k}÷${d}＝${t}（分後）`, `「追いかけ＝速さの差」`],
    };
  },

  ueki() {
    const kind = pick(["both", "none", "circle"]);
    const g = pick([2, 3, 4, 5, 6, 8, 10]);
    const n = ri(5, 25);
    const L = g * n;
    const texts = {
      both: [`長さ${L}mのまっすぐな道の片側に、はしからはしまで${g}mおきに木を植えます。両はしにも植えるとき、木は何本いりますか。`, n + 1, "両はしに植えるとき、木の数＝間の数＋1"],
      none: [`長さ${L}mのまっすぐな道の片側に、${g}mおきに木を植えます。両はしには植えないとき、木は何本いりますか。`, n - 1, "両はしに植えないとき、木の数＝間の数−1"],
      circle: [`まわりの長さが${L}mの池のまわりに、${g}mおきに木を植えます。木は何本いりますか。`, n, "池のまわり（円の形）では、木の数＝間の数"],
    };
    const [q, ans, rule] = texts[kind];
    return {
      q, answer: ans, unit: "本",
      hints: [
        "まず、木と木の「間」がいくつあるかを考えよう。",
        `間の数は ${L}÷${g} で求められるね。`,
        "短い道（たとえば間が2つ）で図をかいて、木の数と間の数をくらべてみよう。",
      ],
      solution: [`間の数：${L}÷${g}＝${n}`, rule, `${ans}（本）`],
    };
  },

  nenrei() {
    let y, c, k, f;
    do {
      y = ri(1, 12); c = ri(2, 12); k = pick([2, 3, 4]);
      f = k * (c + y) - y;
    } while (f < 28 || f > 52 || f - c < 22);
    return {
      q: `今、父は${f}才、子どもは${c}才です。父の年れいが子どもの年れいの${k}倍になるのは、今から何年後ですか。`,
      answer: y, unit: "年後",
      hints: [
        "何年たっても、父と子どもの年れいの差は変わらないよ。差はいくつ？",
        `父が子どもの${k}倍になるとき、線分図で表すと、差は子どもの年れいの何こ分？`,
        `差が「子ども${k - 1}こ分」だから、そのときの子どもの年れいがわかるね。`,
      ],
      solution: [
        `年れいの差：${f}−${c}＝${f - c}（才）（何年たっても同じ）`,
        `${k}倍のとき、差は子どもの年れいの ${k}−1＝${k - 1}（こ分）`,
        `そのときの子ども：${f - c}÷${k - 1}＝${c + y}（才）`,
        `${c + y}−${c}＝${y}（年後）`,
      ],
    };
  },

  kabusoku() {
    const n = ri(4, 15), a = ri(2, 6), diff = ri(1, 3), b = a + diff;
    let r, s;
    do { r = ri(1, 12); s = diff * n - r; } while (s <= 0);
    const total = a * n + r;
    const askPeople = Math.random() < 0.6;
    return {
      q: `子どもたちにあめを配ります。1人に${a}個ずつ配ると${r}個あまり、1人に${b}個ずつ配ると${s}個たりません。${askPeople ? "子どもは何人いますか。" : "あめは全部で何個ありますか。"}`,
      answer: askPeople ? n : total, unit: askPeople ? "人" : "個",
      hints: [
        `${a}個ずつのときと${b}個ずつのときで、必要なあめの数は全体でいくつちがう？（あまりとたりないを合わせて考えよう）`,
        `全体の差は ${r}＋${s} 個。1人あたりでは何個ちがう？`,
        `全体の差 ÷ 1人あたりの差 ＝ 人数 だよ。`,
      ],
      solution: [
        `全体の差：あまり${r}個＋たりない${s}個＝${r + s}（個）`,
        `1人あたりの差：${b}−${a}＝${diff}（個）`,
        `人数：${r + s}÷${diff}＝${n}（人）`,
        ...(askPeople ? [] : [`あめ：${a}×${n}＋${r}＝${total}（個）`]),
      ],
    };
  },
};

// ============ 場合の数 ============

export const BAAI_TYPES = [
  ["narabi", "並べ方"],
  ["erabi", "選び方（組み合わせ）"],
  ["card", "数字カード"],
  ["michi", "道順"],
];

const NAMES = ["A", "B", "C", "D", "E", "F", "G"];
const perm = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r *= n - i; return r; };
const fact = (k) => perm(k, k);
const comb = (n, k) => perm(n, k) / fact(k);

// 碁盤の目の図（SVG）
function gridSvg(w, hgt) {
  const cell = 34, pad = 22, W = w * cell + pad * 2, H = hgt * cell + pad * 2;
  const lines = [];
  for (let i = 0; i <= w; i++) lines.push(`<line x1="${pad + i * cell}" y1="${pad}" x2="${pad + i * cell}" y2="${pad + hgt * cell}"/>`);
  for (let j = 0; j <= hgt; j++) lines.push(`<line x1="${pad}" y1="${pad + j * cell}" x2="${pad + w * cell}" y2="${pad + j * cell}"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#fff"/>
    <g stroke="#555" stroke-width="2">${lines.join("")}</g>
    <circle cx="${pad}" cy="${pad + hgt * cell}" r="6" fill="#2f6fdf"/><text x="${pad - 4}" y="${pad + hgt * cell + 18}" font-size="13" fill="#2f6fdf">A</text>
    <circle cx="${pad + w * cell}" cy="${pad}" r="6" fill="#d9534f"/><text x="${pad + w * cell - 4}" y="${pad - 8}" font-size="13" fill="#d9534f">B</text></svg>`;
}

const BAAI = {
  narabi() {
    const n = ri(3, 6);
    const all = n <= 5 && Math.random() < 0.4;
    const k = all ? n : ri(2, Math.min(3, n - 1));
    const people = NAMES.slice(0, n).join("・");
    const ans = perm(n, k);
    const steps = Array.from({ length: k }, (_, i) => n - i);
    return {
      q: all ? `${people}の${n}人が、1列に並びます。並び方は全部で何通りありますか。`
        : `${people}の${n}人の中から${k}人を選んで、1列に並べます。並べ方は全部で何通りありますか。`,
      answer: ans, unit: "通り",
      hints: [
        "1番目（先頭）に並ぶ人は、何通りある？",
        "1番目が決まったら、2番目に並ぶ人は何通り残っている？",
        `樹形図をかくと、枝の数は「${steps.join("×")}」になっているよ。`,
      ],
      solution: [
        ...steps.map((v, i) => `${i + 1}番目：${v}通り`),
        `${steps.join("×")}＝${ans}（通り）`,
        "順番が関係あるときは、かけ算で数えられる（樹形図の枝の数）。",
      ],
    };
  },

  erabi() {
    const n = ri(4, 7), k = pick([2, 3]);
    const people = NAMES.slice(0, n).join("・");
    const p = perm(n, k), ans = comb(n, k);
    return {
      q: `${people}の${n}人の中から、${k}人の係を選びます。選び方は全部で何通りありますか。（係に役わりのちがいはありません）`,
      answer: ans, unit: "通り",
      hints: [
        `まず、${k}人を「1列に並べる」としたら何通りになるか考えよう。`,
        k === 2 ? "「AとB」と「BとA」は、選び方としては同じだね。同じ組を何回ずつ数えている？" : "「A・B・C」の3人の並び方は何通り？ 同じ組を何回ずつ数えている？",
        `並べ方の数を、同じ組を数えた回数（${fact(k)}回）で割ろう。`,
      ],
      solution: [
        `並べるとしたら：${Array.from({ length: k }, (_, i) => n - i).join("×")}＝${p}（通り）`,
        `同じ${k}人の組は、並べ方で${fact(k)}回ずつ数えている（${k}人の並び方＝${Array.from({ length: k }, (_, i) => k - i).join("×")}＝${fact(k)}）`,
        `${p}÷${fact(k)}＝${ans}（通り）`,
      ],
    };
  },

  card() {
    const withZero = Math.random() < 0.6;
    const m = ri(4, 5);
    const digits = withZero ? Array.from({ length: m }, (_, i) => i) : Array.from({ length: m }, (_, i) => i + 1);
    const even = Math.random() < 0.4;
    let count = 0;
    for (const a of digits) for (const b of digits) for (const c of digits) {
      if (a === b || b === c || a === c || a === 0) continue;
      if (even && c % 2) continue;
      count++;
    }
    return {
      q: `${digits.join("、")}の${m}まいのカードから3まいを選んで並べ、3けたの${even ? "偶数" : "整数"}をつくります。全部で何個できますか。`,
      answer: count, unit: "個",
      hints: [
        withZero ? "百の位に「0」は使えないね。百の位は何通り？" : "百の位は何通り？",
        even ? "偶数になるには、一の位が何の数字ならいい？ 一の位から先に決めてみよう。" : "百の位が決まったら、十の位は何通り残っている？",
        even && withZero ? "一の位が「0」のときと、「0以外の偶数」のときで分けて数えよう（0を使うかどうかで、百の位の数が変わる）。" : "最後に一の位は何通り？ かけ算しよう。",
      ],
      solution: even
        ? [`一の位が偶数（${digits.filter((d) => d % 2 === 0).join("・")}）になる場合を、一の位ごとに分けて数える`, withZero ? "一の位が0のときは、百の位・十の位は残りから自由に選べる。0以外の偶数のときは、百の位に0が使えないことに注意" : "一の位を決めたら、百の位・十の位を残りのカードから選ぶ", `合計：${count}（個）`]
        : withZero
          ? [`百の位：0以外の${m - 1}通り`, `十の位：のこり${m - 1}通り（0も使える）`, `一の位：のこり${m - 2}通り`, `${m - 1}×${m - 1}×${m - 2}＝${count}（個）`]
          : [`百の位：${m}通り`, `十の位：${m - 1}通り`, `一の位：${m - 2}通り`, `${m}×${m - 1}×${m - 2}＝${count}（個）`],
    };
  },

  michi() {
    const w = ri(2, 4), hgt = ri(2, 4);
    const ans = comb(w + hgt, w);
    return {
      q: `図のような、横${w}区画・たて${hgt}区画の碁盤の目の道があります。AからBまで、遠回りをしないで行く道順は何通りありますか。`,
      figure: gridSvg(w, hgt), answer: ans, unit: "通り",
      hints: [
        "遠回りしないので、進むのは「右」か「上」だけだね。",
        "Aのすぐ右やすぐ上の交差点には、何通りで行ける？ 交差点に数を書きこんでいこう。",
        "ある交差点への行き方は、「左の交差点の数」＋「下の交差点の数」になるよ。",
      ],
      solution: [
        "いちばん下の行と、いちばん左の列の交差点は、どれも1通り",
        "ほかの交差点は「左の数＋下の数」を書きこむ",
        `Bに書きこまれる数が答え：${ans}（通り）`,
      ],
    };
  },
};

// ============ 規則性 ============

export const KISOKU_TYPES = [
  ["shuki", "周期算"],
  ["tousa", "等差数列"],
  ["match", "マッチぼう・ご石"],
  ["gun", "群数列"],
];

const COLORS = ["赤", "白", "青", "黄", "黒"];

function matchSvg(n) {
  const s = 30, pad = 10, W = n * s + pad * 2, H = s + pad * 2;
  const L = [];
  for (let i = 0; i <= n; i++) L.push(`<line x1="${pad + i * s}" y1="${pad}" x2="${pad + i * s}" y2="${pad + s}"/>`);
  for (let i = 0; i < n; i++) L.push(`<line x1="${pad + i * s}" y1="${pad}" x2="${pad + (i + 1) * s}" y2="${pad}"/><line x1="${pad + i * s}" y1="${pad + s}" x2="${pad + (i + 1) * s}" y2="${pad + s}"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#fff"/><g stroke="#b86a12" stroke-width="4" stroke-linecap="round">${L.join("")}</g></svg>`;
}
function goishiSvg(n) {
  const s = 22, pad = 14, W = (n - 1) * s + pad * 2;
  const c = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    if (i === 0 || j === 0 || i === n - 1 || j === n - 1) c.push(`<circle cx="${pad + i * s}" cy="${pad + j * s}" r="8"/>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${W}"><rect width="${W}" height="${W}" fill="#fff"/><g fill="#333">${c.join("")}</g></svg>`;
}

const KISOKU = {
  shuki() {
    const len = ri(3, 5);
    let pat;
    do { pat = Array.from({ length: len }, () => pick(COLORS.slice(0, 3))); } while (new Set(pat).size < 2);
    const target = pick([...new Set(pat)]);
    const N = ri(30, 99);
    const per = pat.filter((c) => c === target).length;
    const q1 = Math.floor(N / len), r = N % len;
    const ans = per * q1 + pat.slice(0, r).filter((c) => c === target).length;
    const show = [...pat, ...pat, ...pat.slice(0, 2)].join("、");
    return {
      q: `玉が「${show}、…」と、同じ順番のくり返しで並んでいます。はじめから${N}番目までに、${target}の玉は何個ありますか。`,
      answer: ans, unit: "個",
      hints: [
        "何個で1つのまとまり（1周）になっている？",
        `1周の中に${target}は何個ある？ ${N}個の中に、1周は何回入っている？`,
        `${N}÷${len} のあまりの部分も、はじめから数えて${target}があるか確かめよう。`,
      ],
      solution: [
        `1周は「${pat.join("、")}」の${len}個。1周の中に${target}は${per}個`,
        `${N}÷${len}＝${q1}あまり${r}`,
        `${q1}周分で ${per}×${q1}＝${per * q1}（個）`,
        `あまりの${r}個（${pat.slice(0, r).join("、") || "なし"}）の中に${target}は${ans - per * q1}個`,
        `合計：${ans}（個）`,
      ],
    };
  },

  tousa() {
    const a = ri(1, 9), d = ri(2, 7);
    const terms = [0, 1, 2, 3].map((i) => a + d * i).join("、");
    if (Math.random() < 0.55) {
      const n = ri(15, 40), ans = a + d * (n - 1);
      return {
        q: `「${terms}、…」と、同じ数ずつ増えていく数の列があります。${n}番目の数はいくつですか。`,
        answer: ans, unit: "",
        hints: ["となりの数との差はいくつ？", `${n}番目までに、差は何回たされている？（植木算と同じ考え方）`, `はじめの数 ＋ 差 ×（${n}−1）だよ。`],
        solution: [`差は${d}`, `${n}番目までに差は ${n}−1＝${n - 1}（回）たされる`, `${a}＋${d}×${n - 1}＝${ans}`],
      };
    }
    const n = ri(10, 20), last = a + d * (n - 1), ans = ((a + last) * n) / 2;
    return {
      q: `「${terms}、…」と、同じ数ずつ増えていく数の列があります。はじめから${n}番目までの数をすべてたすと、いくつですか。`,
      answer: ans, unit: "",
      hints: [`まず${n}番目の数を求めよう。`, "はじめの数と最後の数をたすと、いくつ？ 2番目と最後から2番目をたすと？", "同じ列を逆向きにならべて、上下をたすと全部同じ数になるよ。"],
      solution: [`${n}番目の数：${a}＋${d}×${n - 1}＝${last}`, `（はじめ＋おわり）×個数÷2`, `（${a}＋${last}）×${n}÷2＝${ans}`],
    };
  },

  match() {
    if (Math.random() < 0.5) {
      const reverse = Math.random() < 0.5;
      const n = ri(8, 30), sticks = 3 * n + 1;
      return {
        q: reverse
          ? `図のように、マッチぼうで正方形を横一列につなげてつくります。マッチぼうを${sticks}本使うと、正方形は何個できますか。`
          : `図のように、マッチぼうで正方形を横一列につなげてつくります。正方形を${n}個つくるには、マッチぼうは何本いりますか。`,
        figure: matchSvg(3), answer: reverse ? n : sticks, unit: reverse ? "個" : "本",
        hints: ["正方形が1個、2個、3個…のとき、それぞれ何本か表にしてみよう。", "正方形が1個ふえるごとに、何本ふえている？", "はじめの1本を別にすると、正方形1個につき3本だね。"],
        solution: reverse
          ? ["はじめの1本＋正方形1個につき3本", `（${sticks}−1）÷3＝${n}（個）`]
          : ["はじめの1本＋正方形1個につき3本", `1＋3×${n}＝${sticks}（本）`],
      };
    }
    const n = ri(5, 20), total = 4 * (n - 1);
    return {
      q: `図のように、ご石を正方形の形に、まわりだけ並べます。1辺に${n}個ずつ並べると、ご石は全部で何個いりますか。`,
      figure: goishiSvg(4), answer: total, unit: "個",
      hints: ["図は1辺4個のとき。全部で何個？ 4×4にはならないね。", "かどのご石は、2つの辺で二重に数えていないかな？", `1辺から1個ずつへらした（${n}−1）個を、4辺分たそう。`],
      solution: [`かどの重なりをさけて、1辺を（${n}−1）個ずつに分ける`, `（${n}−1）×4＝${total}（個）`, `または ${n}×4−4（かどの4個の重なり）＝${total}`],
    };
  },

  gun() {
    const N = ri(20, 70);
    let k = 1, pos = 0, val = 0;
    while (true) { if (pos + k >= N) { val = N - pos; break; } pos += k; k++; }
    return {
      q: `「1、1、2、1、2、3、1、2、3、4、1、…」のように数が並んでいます。はじめから${N}番目の数はいくつですか。`,
      answer: val, unit: "",
      hints: ["「1」が出てくるところで区切って、グループに分けてみよう。", "1つめのグループは1個、2つめは2個、3つめは3個…。グループの最後までに、全部で何個ある？", `1＋2＋3＋…と足していって、${N}をこえないところで止めよう。`],
      solution: [`グループの個数をたしていくと、1＋2＋…＋${k - 1}＝${pos}（個）で${k - 1}グループ目が終わる`, `${N}番目は、${k}グループ目の ${N}−${pos}＝${val}番目`, `${k}グループ目は「1、2、3、…」なので、答えは${val}`],
    };
  },
};

// ============ 図形 ============

export const ZUKEI_TYPES = [
  ["menseki", "面積（三角形・台形など）"],
  ["ougi", "おうぎ形"],
  ["taiseki", "体積・容積"],
  ["hyomen", "表面積"],
  ["kakudo", "角度"],
];

const r2 = (v) => Math.round(v * 100) / 100;
const fmt2 = (v) => String(r2(v));

// 平面図形の図（SVG）。pts は cm 単位、labels は [x, y, 文字]
function planeSvg(pts, labels = [], extra = "") {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const k = Math.min(220 / Math.max(1, maxX - minX), 130 / Math.max(1, maxY - minY));
  const pad = 30, Wd = (maxX - minX) * k + pad * 2, Hd = (maxY - minY) * k + pad * 2;
  const X = (x) => pad + (x - minX) * k, Y = (y) => pad + (maxY - y) * k;
  const poly = pts.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(" ");
  const lab = labels.map(([x, y, t, c = "#1f2430"]) => `<text x="${X(x).toFixed(1)}" y="${Y(y).toFixed(1)}" font-size="13" font-weight="700" fill="${c}" text-anchor="middle" stroke="#fff" stroke-width="4" paint-order="stroke">${t}</text>`).join("");
  const ex = extra.replace(/\{X:([\d.-]+)\}/g, (_, v) => X(+v).toFixed(1)).replace(/\{Y:([\d.-]+)\}/g, (_, v) => Y(+v).toFixed(1));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Wd.toFixed(0)} ${Hd.toFixed(0)}"><rect width="100%" height="100%" fill="#fff"/><polygon points="${poly}" fill="#cfe8ff" stroke="#333" stroke-width="2" stroke-linejoin="round"/>${ex}${lab}</svg>`;
}

function sectorSvg(r, deg) {
  const R = 70, cx = 90, cy = 90, a = (deg * Math.PI) / 180;
  const x2 = cx + R * Math.cos(a), y2 = cy - R * Math.sin(a);
  const path = deg >= 360 ? `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#ffd59a" stroke="#333" stroke-width="2"/>`
    : `<path d="M ${cx} ${cy} L ${cx + R} ${cy} A ${R} ${R} 0 ${deg > 180 ? 1 : 0} 0 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="#ffd59a" stroke="#333" stroke-width="2"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 180"><rect width="100%" height="100%" fill="#fff"/>${path}
    <text x="${cx + R / 2}" y="${cy + 18}" font-size="13" font-weight="700" text-anchor="middle">${r}cm</text>
    <text x="${(cx + 30 * Math.cos(a / 2)).toFixed(1)}" y="${(cy - 30 * Math.sin(a / 2) + 5).toFixed(1)}" font-size="13" font-weight="700" fill="#2f6fdf" text-anchor="middle">${deg}°</text></svg>`;
}

// 直方体の見取図（斜めから見た図）
function boxSvg(a, b, c, labels = true) {
  const k = Math.min(150 / (b + a * 0.5), 110 / (c + a * 0.35)), dx = 0.5 * k, dy = 0.35 * k;
  const ox = 20, oy = 20 + a * dy + c * k;
  const P = (x, y, z) => [ox + x * k + y * dx, oy - z * k - y * dy];
  const L = (p, q, dash = false) => `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}" stroke="${dash ? "#999" : "#333"}" stroke-width="2" ${dash ? 'stroke-dasharray="4 4"' : ""}/>`;
  const v = (x, y, z) => P(x * b, y * a, z * c);
  const lines = [
    L(v(0, 1, 0), v(1, 1, 0), true), L(v(0, 1, 0), v(0, 0, 0), true), L(v(0, 1, 0), v(0, 1, 1), true),
    L(v(0, 0, 0), v(1, 0, 0)), L(v(1, 0, 0), v(1, 1, 0)), L(v(0, 0, 1), v(1, 0, 1)), L(v(1, 0, 1), v(1, 1, 1)), L(v(0, 1, 1), v(1, 1, 1)), L(v(0, 0, 1), v(0, 1, 1)),
    L(v(0, 0, 0), v(0, 0, 1)), L(v(1, 0, 0), v(1, 0, 1)), L(v(1, 1, 0), v(1, 1, 1)),
  ].join("");
  const W = ox * 2 + b * k + a * dx + 30, H = oy + 30;
  const T = (p, t, ddx = 0, ddy = 0) => `<text x="${(p[0] + ddx).toFixed(1)}" y="${(p[1] + ddy).toFixed(1)}" font-size="13" font-weight="700" text-anchor="middle" stroke="#fff" stroke-width="4" paint-order="stroke">${t}</text>`;
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const lab = labels ? T(mid(v(0, 0, 0), v(1, 0, 0)), `${b}cm`, 0, 18) + T(mid(v(1, 0, 0), v(1, 1, 0)), `${a}cm`, 22, 6) + T(mid(v(1, 0, 0), v(1, 0, 1)), `${c}cm`, -22, 4) : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}"><rect width="100%" height="100%" fill="#fff"/>
    <polygon points="${[v(0, 0, 0), v(1, 0, 0), v(1, 0, 1), v(0, 0, 1)].map((p) => p.join(",")).join(" ")}" fill="#9fd3ff" fill-opacity=".6"/>
    <polygon points="${[v(1, 0, 0), v(1, 1, 0), v(1, 1, 1), v(1, 0, 1)].map((p) => p.join(",")).join(" ")}" fill="#b8f0c0" fill-opacity=".6"/>
    <polygon points="${[v(0, 0, 1), v(1, 0, 1), v(1, 1, 1), v(0, 1, 1)].map((p) => p.join(",")).join(" ")}" fill="#ffd59a" fill-opacity=".6"/>${lines}${lab}</svg>`;
}

const ZUKEI = {
  menseki() {
    const kind = pick(["tri", "para", "trap", "rhombus"]);
    if (kind === "tri") {
      let b, hh; do { b = ri(3, 14); hh = ri(2, 10); } while ((b * hh) % 2);
      const s = ri(0, b);
      return {
        q: `図の三角形の面積は何cm²ですか。（底辺${b}cm、高さ${hh}cm）`, answer: (b * hh) / 2, unit: "cm²",
        figure: planeSvg([[0, 0], [b, 0], [s, hh]], [[b / 2, -0.9, `${b}cm`], [s + 0.9, hh / 2, `${hh}cm`, "#d9534f"]], `<line x1="{X:${s}}" y1="{Y:0}" x2="{X:${s}}" y2="{Y:${hh}}" stroke="#d9534f" stroke-width="2" stroke-dasharray="5 4"/>`),
        hints: ["三角形の面積は、何と何をかけて、いくつで割る？", "同じ三角形を2つ合わせると、どんな形になる？", `底辺×高さ÷2 だよ。`],
        solution: [`三角形の面積＝底辺×高さ÷2`, `${b}×${hh}÷2＝${(b * hh) / 2}（cm²）`, "同じ三角形を2つ合わせると平行四辺形になるので、その半分（「面積のしくみ」の図で確かめよう）"],
      };
    }
    if (kind === "para") {
      const b = ri(3, 12), hh = ri(2, 9), s = ri(1, 4);
      return {
        q: `図の平行四辺形の面積は何cm²ですか。（底辺${b}cm、高さ${hh}cm）`, answer: b * hh, unit: "cm²",
        figure: planeSvg([[0, 0], [b, 0], [b + s, hh], [s, hh]], [[b / 2, -0.9, `${b}cm`], [s + 0.9, hh / 2, `${hh}cm`, "#d9534f"]], `<line x1="{X:${s}}" y1="{Y:0}" x2="{X:${s}}" y2="{Y:${hh}}" stroke="#d9534f" stroke-width="2" stroke-dasharray="5 4"/>`),
        hints: ["高さは、底辺に垂直な長さだよ。ななめの辺の長さではない。", "左はしの三角形を切って右に動かすと、どんな形になる？", "底辺×高さ だよ。"],
        solution: [`平行四辺形の面積＝底辺×高さ`, `${b}×${hh}＝${b * hh}（cm²）`],
      };
    }
    if (kind === "trap") {
      let up, lo, hh; do { up = ri(2, 8); lo = ri(up + 1, 14); hh = ri(2, 9); } while (((up + lo) * hh) % 2);
      const s = ri(0, lo - up);
      return {
        q: `図の台形の面積は何cm²ですか。（上底${up}cm、下底${lo}cm、高さ${hh}cm）`, answer: ((up + lo) * hh) / 2, unit: "cm²",
        figure: planeSvg([[0, 0], [lo, 0], [s + up, hh], [s, hh]], [[lo / 2, -0.9, `${lo}cm`], [s + up / 2, hh + 0.6, `${up}cm`], [s + 0.9, hh / 2, `${hh}cm`, "#d9534f"]], `<line x1="{X:${s}}" y1="{Y:0}" x2="{X:${s}}" y2="{Y:${hh}}" stroke="#d9534f" stroke-width="2" stroke-dasharray="5 4"/>`),
        hints: ["台形の面積の公式は？", "同じ台形をさかさにしてくっつけると、平行四辺形になるよ。その底辺は？", "（上底＋下底）×高さ÷2 だよ。"],
        solution: [`台形の面積＝（上底＋下底）×高さ÷2`, `（${up}＋${lo}）×${hh}÷2＝${((up + lo) * hh) / 2}（cm²）`],
      };
    }
    let d1, d2; do { d1 = ri(4, 14); d2 = ri(4, 14); } while ((d1 * d2) % 2);
    return {
      q: `対角線の長さが${d1}cmと${d2}cmのひし形の面積は何cm²ですか。`, answer: (d1 * d2) / 2, unit: "cm²",
      figure: planeSvg([[d1 / 2, 0], [d1, d2 / 2], [d1 / 2, d2], [0, d2 / 2]], [[d1 / 2 + 1.4, d2 * 0.3, `${d2}cm`], [d1 * 0.3, d2 / 2 + 0.6, `${d1}cm`]], `<line x1="{X:0}" y1="{Y:${d2 / 2}}" x2="{X:${d1}}" y2="{Y:${d2 / 2}}" stroke="#d9534f" stroke-width="2" stroke-dasharray="5 4"/><line x1="{X:${d1 / 2}}" y1="{Y:0}" x2="{X:${d1 / 2}}" y2="{Y:${d2}}" stroke="#d9534f" stroke-width="2" stroke-dasharray="5 4"/>`),
      hints: ["ひし形のまわりに、対角線の長さをたて・横とする長方形をかいてみよう。", "ひし形は、その長方形の何分の1？", "対角線×対角線÷2 だよ。"],
      solution: ["ひし形の面積＝対角線×対角線÷2（まわりの長方形の半分）", `${d1}×${d2}÷2＝${(d1 * d2) / 2}（cm²）`],
    };
  },

  ougi() {
    const r = ri(2, 12), deg = pick([30, 45, 60, 90, 120, 135, 150, 180, 240, 270]);
    const ask = pick(["area", "arc", "around"]);
    const area = r2(r * r * 3.14 * deg / 360), arc = r2(r * 2 * 3.14 * deg / 360);
    const g = (x, y) => (y ? g(y, x % y) : x), gg = g(deg, 360), frac = `${deg / gg}/${360 / gg}`;
    const val = ask === "area" ? area : ask === "arc" ? arc : r2(arc + 2 * r);
    return {
      q: `半径${r}cm、中心角${deg}°のおうぎ形の${ask === "area" ? "面積は何cm²" : ask === "arc" ? "弧の長さは何cm" : "まわりの長さは何cm"}ですか。円周率は3.14とします。`,
      answer: val, unit: ask === "area" ? "cm²" : "cm", decimal: true, figure: sectorSvg(r, deg),
      hints: [
        `中心角${deg}°は、円全体（360°）の何分の1？`,
        ask === "area" ? `円全体の面積は 半径×半径×3.14。それの${frac}だね。` : `円全体の円周は 直径×3.14。それの${frac}だね。`,
        ask === "around" ? "まわりの長さは、弧の長さに半径2本分をたすのを忘れずに。" : "3.14のかけ算は最後にまとめると計算が楽だよ。",
      ],
      solution: [
        `${deg}/360＝${frac}（円の${frac}）`,
        ask === "area" ? `面積：${r}×${r}×3.14×${frac}＝${fmt2(area)}（cm²）` : `弧の長さ：${r * 2}×3.14×${frac}＝${fmt2(arc)}（cm）`,
        ...(ask === "around" ? [`まわりの長さ：${fmt2(arc)}＋${r}×2＝${fmt2(val)}（cm）`] : []),
      ],
    };
  },

  taiseki() {
    const kind = pick(["box", "cube", "yoseki"]);
    if (kind === "cube") {
      const a = ri(2, 9);
      return {
        q: `1辺が${a}cmの立方体の体積は何cm³ですか。`, answer: a ** 3, unit: "cm³", figure: boxSvg(a, a, a),
        hints: ["立方体は、たて・横・高さが全部同じ直方体だね。", "1cm³の積み木が、たて・横・高さに何個ずつ並ぶ？", "1辺×1辺×1辺 だよ。"],
        solution: [`立方体の体積＝1辺×1辺×1辺`, `${a}×${a}×${a}＝${a ** 3}（cm³）`],
      };
    }
    if (kind === "box") {
      const a = ri(2, 9), b = ri(2, 12), c = ri(2, 9);
      return {
        q: `たて${a}cm、横${b}cm、高さ${c}cmの直方体の体積は何cm³ですか。`, answer: a * b * c, unit: "cm³", figure: boxSvg(a, b, c),
        hints: ["1cm³の積み木で考えよう。1だん目には何個並ぶ？", `それが何だんある？`, "たて×横×高さ だよ。"],
        solution: [`直方体の体積＝たて×横×高さ`, `${a}×${b}×${c}＝${a * b * c}（cm³）`],
      };
    }
    const a = ri(6, 14), b = ri(6, 16), c = ri(5, 12);
    const ia = a - 2, ib = b - 2, ic = c - 1;
    return {
      q: `厚さ1cmの板で、外のりが たて${a}cm、横${b}cm、深さ${c}cmのふたのない箱を作りました。この箱の容積は何cm³ですか。`,
      answer: ia * ib * ic, unit: "cm³", figure: boxSvg(a, b, c),
      hints: ["容積は、入れ物の内側（内のり）で考えるよ。", "たてと横は、両側の板の厚さをひくから2cmずつ短くなる。深さは？", "ふたがないので、深さは底の板1枚分だけ短くなるよ。"],
      solution: [`内のりのたて：${a}−1×2＝${ia}（cm）`, `内のりの横：${b}−1×2＝${ib}（cm）`, `内のりの深さ：${c}−1＝${ic}（cm）（ふたがないので底だけ）`, `容積：${ia}×${ib}×${ic}＝${ia * ib * ic}（cm³）`],
    };
  },

  hyomen() {
    if (Math.random() < 0.3) {
      const a = ri(2, 9);
      return {
        q: `1辺が${a}cmの立方体の表面積は何cm²ですか。`, answer: 6 * a * a, unit: "cm²", figure: boxSvg(a, a, a),
        hints: ["表面積は、すべての面の面積の合計だよ。立方体の面はいくつある？", "1つの面は、1辺×1辺 の正方形。", "それが6面あるね。"],
        solution: [`1つの面：${a}×${a}＝${a * a}（cm²）`, `6面分：${a * a}×6＝${6 * a * a}（cm²）`],
      };
    }
    const a = ri(2, 9), b = ri(2, 12), c = ri(2, 9);
    const s1 = a * b, s2 = b * c, s3 = c * a;
    return {
      q: `たて${a}cm、横${b}cm、高さ${c}cmの直方体の表面積は何cm²ですか。`, answer: 2 * (s1 + s2 + s3), unit: "cm²", figure: boxSvg(a, b, c),
      hints: ["展開図をかいてみよう。同じ大きさの面が2つずつあるね。", "「たて×横」「横×高さ」「高さ×たて」の3種類の面がそれぞれ2つずつ。", "3種類の面積をたして、2倍しよう。"],
      solution: [`たて×横：${a}×${b}＝${s1}`, `横×高さ：${b}×${c}＝${s2}`, `高さ×たて：${c}×${a}＝${s3}`, `（${s1}＋${s2}＋${s3}）×2＝${2 * (s1 + s2 + s3)}（cm²）`],
    };
  },

  kakudo() {
    const kind = pick(["tri", "sum", "regular"]);
    if (kind === "tri") {
      const A = ri(25, 100), B = ri(20, 155 - A), C = 180 - A - B;
      return {
        q: `三角形の2つの角が${A}°と${B}°のとき、残りの角は何度ですか。`, answer: C, unit: "°",
        hints: ["三角形の3つの角をたすと、何度になる？", "180°から、わかっている2つの角をひこう。", `180−${A}−${B} を計算しよう。`],
        solution: ["三角形の3つの角の和は180°", `180−（${A}＋${B}）＝${C}（°）`],
      };
    }
    if (kind === "sum") {
      const n = ri(5, 12);
      return {
        q: `${n}角形の内角（内側の角）の和は何度ですか。`, answer: 180 * (n - 2), unit: "°",
        hints: ["1つの頂点から対角線を引くと、三角形がいくつできる？", `${n}角形なら、三角形は ${n}−2 個できるよ。`, "三角形1つの角の和は180°。"],
        solution: [`1つの頂点から対角線を引くと、三角形が ${n}−2＝${n - 2}（個）できる`, `180×${n - 2}＝${180 * (n - 2)}（°）`],
      };
    }
    const n = pick([5, 6, 8, 9, 10, 12]);
    return {
      q: `正${n}角形の1つの内角は何度ですか。`, answer: (180 * (n - 2)) / n, unit: "°",
      hints: [`まず、${n}角形の内角の和を求めよう。`, `内角の和は 180×（${n}−2）。`, `正${n}角形は角が全部同じ大きさだから、${n}で割ろう。`],
      solution: [`内角の和：180×（${n}−2）＝${180 * (n - 2)}（°）`, `1つの内角：${180 * (n - 2)}÷${n}＝${(180 * (n - 2)) / n}（°）`],
    };
  },
};


// ============ 速さ（志望校の頻出：通過算・流水算） ============

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const lcm = (a, b) => (a / gcd(a, b)) * b;

export const HAYASA_TYPES = [
  ["tabibito", "旅人算"],
  ["tsuuka", "通過算"],
  ["ryusui", "流水算"],
];

const HAYASA = {
  tabibito: () => GEN.tabibito(),

  tsuuka() {
    if (Math.random() < 0.5) {
      // 鉄橋をわたる時間
      let v, L, B, t;
      do { v = ri(10, 25); t = ri(20, 60); L = ri(5, 15) * 20; B = v * t - L; } while (B < 100 || B % 10 !== 0);
      return {
        q: `長さ${L}mの列車が、秒速${v}mで、長さ${B}mの鉄橋をわたります。列車が鉄橋をわたり始めてから、わたり終わるまでに何秒かかりますか。`,
        answer: t, unit: "秒",
        hints: [
          "列車の先頭が鉄橋に入ってから、最後尾が鉄橋を出るまでの図をかいてみよう。",
          "そのあいだに、列車の先頭（または最後尾）は何m進んだ？",
          `進んだきょりは「鉄橋の長さ＋列車の長さ」＝${B}＋${L}mだよ。`,
        ],
        solution: [`進むきょり＝鉄橋＋列車の長さ：${B}＋${L}＝${B + L}（m）`, `${B + L}÷${v}＝${t}（秒）`, `「通過算は、列車の長さも進むきょりに入れる」`],
      };
    }
    // 鉄橋と電柱の時間から、列車の長さを求める
    let v, t2, d, B, L;
    do { v = ri(10, 25); t2 = ri(6, 15); d = ri(10, 40); B = v * d; L = v * t2; } while (L > 400 || B < 150);
    const t1 = t2 + d;
    return {
      q: `ある列車が、電柱の前を通りすぎるのに${t2}秒かかり、長さ${B}mの鉄橋をわたり始めてからわたり終わるまでに${t1}秒かかりました。この列車の長さは何mですか。`,
      answer: L, unit: "m",
      hints: [
        "電柱を通りすぎるとき、列車が進むきょりは？（列車の長さだけ）",
        "鉄橋のときは「鉄橋＋列車の長さ」進むね。2つの時間の差は、何を進んだ時間？",
        `${t1}−${t2}秒で、鉄橋の${B}m分を進んだよ。そこから速さがわかる。`,
      ],
      solution: [
        `時間の差 ${t1}−${t2}＝${d}（秒）で、鉄橋の長さ${B}mを進んだ`,
        `速さ：${B}÷${d}＝秒速${v}（m）`,
        `電柱は列車の長さだけ進むので：${v}×${t2}＝${L}（m）`,
      ],
    };
  },

  ryusui() {
    let up, down, D;
    do { up = ri(4, 14); down = ri(up + 2, 22); D = lcm(up, down); } while ((down - up) % 2 !== 0 || D > 120);
    const tu = D / up, td = D / down, still = (up + down) / 2, flow = (down - up) / 2;
    const askFlow = Math.random() < 0.5;
    return {
      q: `ある船が、川の${D}kmはなれた2つの地点を往復します。上りには${tu}時間、下りには${td}時間かかりました。${askFlow ? "川の流れの速さ" : "静水時（流れのないとき）の船の速さ"}は時速何kmですか。`,
      answer: askFlow ? flow : still, unit: "km",
      hints: [
        "まず、上りの速さと下りの速さを、それぞれ求めよう。",
        "上り＝静水時の速さ−流れの速さ、下り＝静水時の速さ＋流れの速さ。線分図にかいてみよう。",
        askFlow ? "下りと上りの速さの差は、流れの速さの何こ分？" : "上りと下りの速さの和は、静水時の速さの何こ分？",
      ],
      solution: [
        `上りの速さ：${D}÷${tu}＝時速${up}km、下りの速さ：${D}÷${td}＝時速${down}km`,
        askFlow ? `流れの速さ＝（下り−上り）÷2：（${down}−${up}）÷2＝${flow}（km）` : `静水時の速さ＝（上り＋下り）÷2：（${up}＋${down}）÷2＝${still}（km）`,
        "和差算と同じ形だよ（下り＝大きいほう、上り＝小さいほう）。",
      ],
    };
  },
};

// ============ 割合と比（志望校の頻出：食塩水・仕事算・消去算） ============

export const WARIAI_TYPES = [
  ["shokuen", "食塩水（濃さ）"],
  ["shigoto", "仕事算"],
  ["shoukyo", "消去算"],
];

const WARIAI = {
  shokuen() {
    const kind = pick(["mix", "water", "tenbin"]);
    if (kind === "mix") {
      let A, B, a, b, c;
      do { A = ri(1, 6) * 100; B = ri(1, 6) * 100; a = ri(2, 15); b = ri(2, 15); c = (A * a + B * b) / (A + B); } while (a === b || !Number.isInteger(c));
      return {
        q: `${a}%の食塩水${A}gと、${b}%の食塩水${B}gをまぜると、何%の食塩水になりますか。`,
        answer: c, unit: "%",
        hints: [
          "濃さはそのままたせないよ。まず、それぞれにとけている食塩の重さを求めよう。",
          `食塩の重さ＝食塩水の重さ×濃さ。${A}gの${a}%は？`,
          "食塩の合計 ÷ 食塩水の合計 で濃さが出るよ。",
        ],
        solution: [
          `食塩：${A}×${a / 100}＝${(A * a) / 100}（g）、${B}×${b / 100}＝${(B * b) / 100}（g）`,
          `食塩の合計 ${(A * a + B * b) / 100}g、食塩水の合計 ${A + B}g`,
          `${(A * a + B * b) / 100}÷${A + B}＝${c / 100} → ${c}%`,
        ],
      };
    }
    if (kind === "water") {
      let A, a, W, c;
      do { A = ri(2, 8) * 50; a = ri(4, 20); W = ri(1, 8) * 50; c = (A * a) / (A + W); } while (!Number.isInteger(c));
      return {
        q: `${a}%の食塩水${A}gに、水を${W}g加えると、何%の食塩水になりますか。`,
        answer: c, unit: "%",
        hints: [
          "水を加えても、食塩の重さはかわらないよ。",
          `はじめの食塩は ${A}gの${a}% だね。`,
          `食塩水は全部で ${A}＋${W}g になる。濃さ＝食塩÷食塩水。`,
        ],
        solution: [`食塩：${A}×${a / 100}＝${(A * a) / 100}（g）（水を加えてもかわらない）`, `食塩水：${A}＋${W}＝${A + W}（g）`, `${(A * a) / 100}÷${A + W}＝${c / 100} → ${c}%`],
      };
    }
    // てんびん図：何gまぜればよいか
    let A, a, b, c, B;
    do { a = ri(2, 8); b = ri(a + 4, 18); c = ri(a + 1, b - 1); A = ri(1, 6) * 100; B = (A * (c - a)) / (b - c); } while (!Number.isInteger(B) || B > 900 || B < 50);
    return {
      q: `${a}%の食塩水${A}gに、${b}%の食塩水を何gかまぜて、${c}%の食塩水をつくります。${b}%の食塩水を何gまぜればよいですか。`,
      answer: B, unit: "g",
      hints: [
        "てんびん図をかいてみよう。左はしに" + a + "%、右はしに" + b + "%、支点が" + c + "%。",
        `うでの長さは ${c}−${a}＝${c - a} と ${b}−${c}＝${b - c}。うでの長さの比と、重さの比はどうなる？`,
        "うでの長さの比と、重さの比は「逆比」になるよ。",
      ],
      solution: [
        `てんびんのうで：${a}%側 ${c - a}、${b}%側 ${b - c} → 比は ${c - a}：${b - c}`,
        `重さの比はその逆比：${a}%：${b}%＝${b - c}：${c - a}`,
        `${A}g が ${b - c} にあたるので、${b}%の食塩水は ${A}÷${b - c}×${c - a}＝${B}（g）`,
      ],
    };
  },

  shigoto() {
    if (Math.random() < 0.5) {
      let a, b, t;
      do { a = ri(4, 30); b = ri(4, 30); t = (a * b) / (a + b); } while (a === b || !Number.isInteger(t));
      const L = lcm(a, b);
      return {
        q: `ある仕事を、Aさん1人でやると${a}日、Bさん1人でやると${b}日かかります。この仕事を2人でいっしょにやると、何日で終わりますか。`,
        answer: t, unit: "日",
        hints: [
          `仕事全体の量を、${a}と${b}の最小公倍数の「${L}」とおいてみよう。`,
          `Aさんは1日に ${L}÷${a}、Bさんは1日に ${L}÷${b} の仕事ができるね。`,
          "2人の1日分を合わせて、全体を割ろう。",
        ],
        solution: [`全体の仕事を${L}とする`, `1日分：Aさん ${L / a}、Bさん ${L / b} → 2人で ${L / a + L / b}`, `${L}÷${L / a + L / b}＝${t}（日）`],
      };
    }
    let a, t, b;
    do { a = ri(6, 30); t = ri(2, a - 1); b = (a * t) / (a - t); } while (!Number.isInteger(b) || b > 60);
    const L = lcm(a, t);
    return {
      q: `ある仕事を、Aさん1人でやると${a}日かかり、AさんとBさんの2人でやると${t}日かかります。Bさん1人でやると、何日かかりますか。`,
      answer: b, unit: "日",
      hints: [
        `仕事全体を、${a}と${t}の最小公倍数の「${L}」とおこう。`,
        `2人の1日分は ${L}÷${t}、Aさんの1日分は ${L}÷${a}。`,
        "その差が、Bさんの1日分だね。",
      ],
      solution: [`全体を${L}とする`, `2人の1日分 ${L / t}、Aさんの1日分 ${L / a}`, `Bさんの1日分：${L / t}−${L / a}＝${L / t - L / a}`, `${L}÷${L / t - L / a}＝${b}（日）`],
    };
  },

  shoukyo() {
    const items = pick([["りんご", "なし"], ["えんぴつ", "ノート"], ["ケーキ", "プリン"]]);
    let A, B, p, q, r, s, m1, m2, L, diffA;
    do {
      A = ri(5, 20) * 10; B = ri(5, 20) * 10;
      p = ri(1, 5); q = ri(1, 5); r = ri(1, 5); s = ri(1, 5);
      L = lcm(q, s); m1 = L / q; m2 = L / s;
      diffA = p * m1 - r * m2;
    } while (A === B || diffA === 0 || p * s === q * r || m1 > 4 || m2 > 4);
    const S1 = A * p + B * q, S2 = A * r + B * s;
    const [x, y] = items;
    const big = diffA > 0 ? [S1 * m1, S2 * m2] : [S2 * m2, S1 * m1];
    const line1 = m1 === 1 ? `①はそのまま：${x}${p}個＋${y}${q}個＝${S1}円` : `①を${m1}倍：${x}${p * m1}個＋${y}${L}個＝${S1 * m1}円`;
    const line2 = m2 === 1 ? `②はそのまま：${x}${r}個＋${y}${s}個＝${S2}円` : `②を${m2}倍：${x}${r * m2}個＋${y}${L}個＝${S2 * m2}円`;
    return {
      q: `${x}${p}個と${y}${q}個を買うと${S1}円です（①）。${x}${r}個と${y}${s}個を買うと${S2}円です（②）。${x}1個の値段は何円ですか。`,
      answer: A, unit: "円",
      hints: [
        "①と②を、たてにならべて書いてみよう。",
        `${y}の個数をそろえよう。${q}個と${s}個を、どちらも${L}個にするには、それぞれ何倍する？`,
        `${y}の数がそろったら、2つの式の差を考えると、${x}だけが残るよ。`,
      ],
      solution: [
        line1, line2,
        `差を考えると、${y}が消えて：${x}${Math.abs(diffA)}個＝${big[0]}−${big[1]}＝${big[0] - big[1]}円`,
        `${x}1個：${big[0] - big[1]}÷${Math.abs(diffA)}＝${A}（円）`,
      ],
    };
  },
};

// ============ 数の性質（志望校の頻出：あまり・倍数の個数） ============

export const SEISHITSU_TYPES = [
  ["amari", "あまりの問題"],
  ["baisuu", "倍数の個数"],
];

const SEISHITSU = {
  amari() {
    let a, b;
    do { a = ri(3, 12); b = ri(3, 12); } while (a === b || lcm(a, b) > 90 || lcm(a, b) === Math.max(a, b));
    const L = lcm(a, b);
    if (Math.random() < 0.5) {
      // 同じあまり
      const r = ri(1, Math.min(a, b) - 1);
      const n = Math.ceil((100 - r) / L), ans = L * n + r;
      return {
        q: `${a}でわっても${b}でわっても${r}あまる整数のうち、いちばん小さい3けたの数はいくつですか。`,
        answer: ans, unit: "",
        hints: [
          `${r}をひいた数は、${a}でも${b}でもわり切れるね。`,
          `${a}と${b}の公倍数は、最小公倍数の倍数。最小公倍数はいくつ？`,
          `「${L}の倍数＋${r}」の形の数で、100以上でいちばん小さいものを探そう。`,
        ],
        solution: [`${r}をひくと、${a}と${b}の公倍数 → ${L}の倍数`, `求める数は「${L}の倍数＋${r}」`, `${L}×${n}＋${r}＝${ans}（${L}×${n - 1}＋${r}＝${L * (n - 1) + r}は2けた）`],
      };
    }
    // 不足が同じ
    const d = ri(1, Math.min(a, b) - 1);
    const n = Math.floor((99 + d) / L), ans = L * n - d;
    return {
      q: `${a}でわると${a - d}あまり、${b}でわると${b - d}あまる整数のうち、いちばん大きい2けたの数はいくつですか。`,
      answer: ans, unit: "",
      hints: [
        `あまりではなく「あと何こあればわり切れるか（不足）」を考えよう。${a}でわって${a - d}あまる数は、あと何こでわり切れる？`,
        `どちらも、あと${d}こたすとわり切れるね。${d}をたした数は、${a}と${b}の何？`,
        `「${L}の倍数−${d}」の形の数で、99以下のいちばん大きいものを探そう。`,
      ],
      solution: [`どちらも、あと${d}あればわり切れる（不足が同じ）`, `求める数は「${L}の倍数−${d}」`, `${L}×${n}−${d}＝${ans}（${L}×${n + 1}−${d}＝${L * (n + 1) - d}は3けた）`],
    };
  },

  baisuu() {
    let a, b;
    do { a = ri(2, 9); b = ri(2, 9); } while (a === b || a % b === 0 || b % a === 0);
    const L = lcm(a, b);
    const N = ri(10, 30) * 10;
    const na = Math.floor(N / a), nb = Math.floor(N / b), nl = Math.floor(N / L);
    const kind = pick(["either", "neither"]);
    const ans = kind === "either" ? na + nb - nl : N - (na + nb - nl);
    return {
      q: `1から${N}までの整数のうち、${kind === "either" ? `${a}または${b}でわり切れる数` : `${a}でも${b}でもわり切れない数`}は何個ありますか。`,
      answer: ans, unit: "個",
      hints: [
        `${a}の倍数、${b}の倍数は、それぞれ何個ある？（${N}÷${a}の商）`,
        `${a}の倍数と${b}の倍数をたすと、両方の倍数（${L}の倍数）を2回数えているよ。ベン図をかいてみよう。`,
        kind === "either" ? `${a}の倍数＋${b}の倍数−${L}の倍数` : `まず「${a}または${b}でわり切れる数」を求めて、全体の${N}個からひこう。`,
      ],
      solution: [
        `${a}の倍数：${N}÷${a}＝${na}あまり… → ${na}個、${b}の倍数：${nb}個`,
        `両方（${L}の倍数）：${nl}個`,
        `${a}または${b}でわり切れる数：${na}＋${nb}−${nl}＝${na + nb - nl}（個）`,
        ...(kind === "neither" ? [`わり切れない数：${N}−${na + nb - nl}＝${ans}（個）`] : []),
      ],
    };
  },
};

// ============ 問題をつくる ============

export const SANSU_GROUPS = [
  ["tokushu", "特殊算", TOKUSHU_TYPES, GEN],
  ["baai", "場合の数", BAAI_TYPES, BAAI],
  ["kisoku", "規則性", KISOKU_TYPES, KISOKU],
  ["zukei", "図形", ZUKEI_TYPES, ZUKEI],
  ["hayasa", "速さ", HAYASA_TYPES, HAYASA],
  ["wariai", "割合と比", WARIAI_TYPES, WARIAI],
  ["seishitsu", "数の性質", SEISHITSU_TYPES, SEISHITSU],
];

// type："tsurukame" などの種類、または "mix:tokushu" のようにグループ内でまぜる、
// "list:tsuuka,shokuen" のように種類を並べると、その中からまぜる（志望校の頻出分野）
export function makeProblem(type) {
  let t = type;
  if (t.startsWith("list:")) t = pick(t.slice(5).split(","));
  if (type === "mix") t = "mix:tokushu";
  if (t.startsWith("mix:")) {
    const g = SANSU_GROUPS.find((x) => x[0] === t.slice(4));
    t = pick(g[2])[0];
  }
  for (const [, , types, gens] of SANSU_GROUPS) {
    const found = types.find((x) => x[0] === t);
    if (found) return { ...gens[t](), type: t, title: found[1] };
  }
  throw new Error(`unknown problem type: ${type}`);
}
