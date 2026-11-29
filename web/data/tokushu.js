// 算数：特殊算・場合の数・規則性の練習問題を、数字を変えて自動でつくる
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

// ============ 問題をつくる ============

export const SANSU_GROUPS = [
  ["tokushu", "特殊算", TOKUSHU_TYPES, GEN],
  ["baai", "場合の数", BAAI_TYPES, BAAI],
  ["kisoku", "規則性", KISOKU_TYPES, KISOKU],
];

// type："tsurukame" などの種類、または "mix:tokushu" のようにグループ内でまぜる
export function makeProblem(type) {
  let t = type;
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
