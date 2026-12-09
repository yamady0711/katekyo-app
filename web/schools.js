// 志望校対策：学校ごとの試験の形・よく出る分野、類題、過去問の写真、過去問の得点記録、入試までの日数
// 出題傾向は塾・家庭教師会社などの公開分析にもとづく目安（手元の過去問の形を正とする）。
// AIに渡す詳しいプロフィールは prompts/schools/*.md（キーはここと同じ。モード名は kakomon-<キー>）
import { SUBJECTS, h, $app, $overlay, closeOverlay, topbar, go, lsGet, lsSet, newId, confirmDialog, startSession, closeCurrentSession, idb, toast } from "./lib.js";
import { startSchoolDrill } from "./tools.js";
import { weakTopicIndex } from "./profile.js";

// 入試日（受ける順）
export const SCHOOLS = {
  toho: {
    name: "桐朋中", date: [2027, 2, 1], round: "第1回", role: "第一志望", emoji: "🌳",
    // 子ども向けの「ざっくりガイド」（過去問集と塾の見解をまとめたもの。短く）
    guide: { intro: "国語・算数が100点、理科・社会が60点。算数で差がつきやすい学校だよ。", subjects: {
      sansu: ["前半は計算と小問。あわてず正確に", "「考え方」を書く問題が1問。式と「何を求めたか」を書けば部分点", "図形（面積・長さ）と数の性質がよく出る"],
      kokugo: ["物語と随筆の2つ。記述はぜんぶ字数制限なし", "気持ちや、そのわけを自分のことばで書く問題が中心", "漢字の書き取りも6問くらい"],
      rika: ["4分野から1題ずつ。実験や観察の話が多い", "表やグラフを読んで計算する問題が出る", "1〜2行で理由を書く問題も少し"],
      shakai: ["歴史・地理・政治から1題ずつ。基本の知識が中心", "地図やグラフを読む問題がよく出る", "記述は字数自由で1〜3行"],
    }, senpai: ["むずかしい問題は少なめ。みんなが解ける問題を落とさないのが大事", "国語の記述と算数の説明問題は、空らんにしないで何か書こう（部分点がある）", "社会の語句は漢字で書く。世界地理も出るよ", "理科は物理→化学→生物→地学の順。てこ・中和や気体・地震がよく出る"] },
    format: [["国語", "50分・100点"], ["算数", "50分・100点"], ["理科", "30分・60点"], ["社会", "30分・60点"]], max: 320,
    passNote: "合格最低点（第1回）：188〜201点",
    source: "過去問集（2021〜2026年度）の分析表・入試結果より",
    tips: ["算数で差がつく（合格者と受験者の差が毎年いちばん大きい）。前半の計算・小問をすばやく確実に", "国語の記述はすべて字数制限なし。7〜10点の記述が5問くらい"],
    // 入試結果（学校公表）：合格者平均・受験者平均・合格最低点。キーは「年度-回」
    results: {
      "2026-1": { pass: 200, gokaku: { kokugo: 59.2, sansu: 72.8, shakai: 41.7, rika: 41.8 }, juken: { kokugo: 52.6, sansu: 58.6, shakai: 38.2, rika: 38.1 } },
      "2026-2": { pass: 211, gokaku: { kokugo: 56.3, sansu: 73.6, shakai: 52.5, rika: 45.1 }, juken: { kokugo: 49.8, sansu: 60.2, shakai: 49.2, rika: 40.2 } },
      "2025-1": { pass: 198, gokaku: { kokugo: 59.3, sansu: 71.2, shakai: 43.7, rika: 40.1 }, juken: { kokugo: 54.4, sansu: 59.5, shakai: 39.0, rika: 34.4 } },
      "2025-2": { pass: 214, gokaku: { kokugo: 64.6, sansu: 73.0, shakai: 49.0, rika: 46.9 }, juken: { kokugo: 57.3, sansu: 62.3, shakai: 45.8, rika: 41.3 } },
      "2024-1": { pass: 188, gokaku: { kokugo: 56.8, sansu: 65.1, shakai: 46.9, rika: 35.1 }, juken: { kokugo: 49.6, sansu: 55.1, shakai: 42.7, rika: 30.7 } },
      "2024-2": { pass: 217, gokaku: { kokugo: 70.8, sansu: 73.4, shakai: 48.3, rika: 44.9 }, juken: { kokugo: 64.2, sansu: 59.4, shakai: 44.0, rika: 39.9 } },
      "2023-1": { pass: 193, gokaku: { kokugo: 57.6, sansu: 68.3, shakai: 44.3, rika: 38.8 }, juken: { kokugo: 51.2, sansu: 56.4, shakai: 39.9, rika: 33.9 } },
      "2023-2": { pass: 216, gokaku: { kokugo: 67.3, sansu: 78.6, shakai: 41.5, rika: 46.6 }, juken: { kokugo: 61.9, sansu: 69.6, shakai: 36.4, rika: 41.7 } },
      "2022-1": { pass: 201, gokaku: { kokugo: 68.7, sansu: 65.6, shakai: 46.5, rika: 37.2 }, juken: { kokugo: 63.5, sansu: 57.5, shakai: 41.9, rika: 33.7 } },
      "2022-2": { pass: 206, gokaku: { kokugo: 72.0, sansu: 69.4, shakai: 47.0, rika: 44.2 }, juken: { kokugo: 66.6, sansu: 59.4, shakai: 42.8, rika: 40.8 } },
      "2021-1": { pass: 200, gokaku: { kokugo: 59.5, sansu: 71.8, shakai: 42.4, rika: 43.4 }, juken: { kokugo: 57.6, sansu: 62.1, shakai: 38.5, rika: 38.2 } },
    },
    subjects: {
      sansu: {
        points: ["大問7題：1 計算 → 2 小問集合 → 3〜7 応用。「考え方」を書く問題が1問（8点）、作図もある",
          "よく出る順：図形（角度・面積・長さ。ほぼ毎回）／整数の性質・約数と倍数／つるかめ算・和差算／速さと比・旅人算／割合と比・濃度・仕事算／表とグラフ"],
        // 同じ種類を何回も入れると、その分出やすくなる（過去問集の出題回数をもとにした重み）
        drill: ["menseki", "menseki", "menseki", "kakudo", "amari", "amari", "baisuu", "tsurukame", "tsurukame", "wasa", "kabusoku",
          "tabibito", "tabibito", "shokuen", "shokuen", "shigoto", "ryusui", "nenrei"],
        ai: [["「考え方」を書く問題", "速さと比・割合と比・特殊算の文章題で、答えだけでなく考え方（式と、何を求めた式か）を書く形式。桐朋の大問3(2)と同じ形（考え方4点＋答え4点）"],
          ["図形（面積・長さ・周の長さ）", "長方形や正方形を組み合わせた図形の面積・長さ・周の長さ、図形の構成・分割。(1)(2)(3)と段階のある大問"],
          ["グラフを読む問題", "水の量や濃度、2人の動きなどの変化を表したグラフ（文で説明したもの）を読み取って答える大問"],
          ["整数の性質・調べる問題", "条件に合う整数を調べる・約数と倍数・規則を見つける問題。(1)(2)(3)と段階のある大問"]],
      },
      kokugo: {
        points: ["読解2題：小説・物語文と随筆がほとんど（説明文は少ない）。1題3000〜4700字",
          "記述はすべて字数制限なし（2行くらいの解答らん）。気持ち・情景・理由を自分のことばで。7〜10点の記述が5問くらい",
          "漢字の書き取りが6問くらい。配点が高いので落とさない"],
        ai: [["物語：気持ちを説明する記述", "物語文で、登場人物の気持ち（きっかけ・気持ち・その理由）を自分のことばで説明する記述。字数指定なし・解答らん2行"],
          ["随筆：筆者の思いを説明する記述", "随筆で、筆者の思いや考え、「どういうことか」を自分のことばで説明する記述。字数指定なし・解答らん2行"],
          ["「なぜ〜なのですか」の記述", "物語文または随筆で、人物の行動や様子の理由を説明する記述。字数指定なし・解答らん2行"]],
        tool: ["kotoba", "漢字・慣用句（ことばクイズ）"],
      },
      rika: {
        points: ["大問4題（生命・物質・エネルギー・地球から1題ずつ）。実験・観察・観測をもとにした問題がほとんど",
          "記号選択と数値の記入が中心。1〜2行の記述もある。地球・月・太陽系、動物、水溶液、てこ・つり合いがよく出る"],
        ai: [["実験の表・グラフと計算", "水溶液・中和・もののとけ方・気体の発生、てこ・ばね・つり合いの実験結果の表やグラフから計算する問題"],
          ["地球・月・太陽の動き", "月の満ち欠け・日食・季節と星座・太陽の動きの観測をもとにした問題（天体シミュレーターを使ってよい）"],
          ["生き物のしくみと記述", "動物のからだのしくみや植物のはたらきの説明文と実験から答え、理由を1〜2行で書く問題"]],
      },
      shakai: {
        points: ["大問3題（歴史・地理・政治）。基礎知識が中心。記述は字数制限なし（1〜3行）",
          "地理は地図・グラフの読み取り、歴史は年代順の並べかえ・史料、政治は憲法・選挙・社会保障・国際連合と時事"],
        ai: [["歴史：並べかえと記述", "各時代のできごとを年代順に並べかえる問題と、できごとの理由を1〜2行で説明する記述"],
          ["地理：地図・グラフの読み取り", "日本の地方の特色・河川と流域の産業・工業について、グラフの傾向（数字は作らない）を読み取って理由を説明する問題"],
          ["政治：文章を読んで記述", "憲法や民主政治について書いた短い文章を読み、大切なことや問題点を1〜3行で説明する記述"]],
      },
    },
  },
  gakushuin: {
    name: "学習院中等科", date: [2027, 2, 2], round: "第1回", role: "併願", emoji: "🌸",
    // 子ども向けの「ざっくりガイド」（過去問集と塾の見解をまとめたもの。短く）
    guide: { intro: "国語・算数が100点、理科・社会が80点。理科・社会の点が大きめの学校だよ。", subjects: {
      sansu: ["大問3〜5は「式や考え方」を必ず書く（部分点あり）", "図形（相似・面積の比）とグラフの問題がよく出る", "計算は少し複雑。ていねいに"],
      kokugo: ["最初に漢字の書き取り10問（20点）", "物語と説明文。文章は長め", "「〜が…する物語。」とまとめる記述や、2つの考えをくらべる記述が出る"],
      rika: ["大問1は毎年「最近の科学の話題」", "記号と用語で答える問題が中心", "地層・天体・力のつり合いがよく出る"],
      shakai: ["用語を書く問題がとても多い（漢字で書くものも）", "地理は「各地方の特色」、政治は「国会・内閣・裁判所」がよく出る", "30字くらいの記述が少し"],
    }, senpai: ["計算と一行題はミスに注意。大問3からは途中式をきれいに書こう", "社会の人名・地名などは漢字で書く", "国語は友だち関係を描いた物語がよく出る。人間関係を整理して読もう", "第1回と第2回は似た問題が出る。解き直しがそのまま力になる"] },
    format: [["国語", "50分・100点"], ["算数", "50分・100点"], ["理科", "40分・80点"], ["社会", "40分・80点"]], max: 360,
    passNote: "合格最低点（第1回）：240〜254点（約69%。基本の取りこぼしが命取り）",
    source: "過去問集（2022〜2026年度）の分析表・入試結果より",
    tips: ["算数の大問3〜5は「式や考え方を必ず書く」（45点分）。算数で差がつく",
      "国語の漢字10問（20点）と、社会の用語記入（漢字指定あり）を確実に。理科は大問1が毎年「最近の科学の話題」"],
    results: {
      "2026-1": { pass: 251, gokaku: { kokugo: 77.2, sansu: 69.4, shakai: 66.0, rika: 58.0 }, juken: { kokugo: 71.9, sansu: 57.8, shakai: 58.9, rika: 53.0 } },
      "2026-2": { pass: 264, gokaku: { kokugo: 68.6, sansu: 81.9, shakai: 62.7, rika: 62.1 }, juken: { kokugo: 61.2, sansu: 63.2, shakai: 54.5, rika: 54.9 } },
      "2025-1": { pass: 254, gokaku: { kokugo: 77.5, sansu: 80.7, shakai: 61.7, rika: 55.5 }, juken: { kokugo: 70.1, sansu: 68.8, shakai: 54.5, rika: 49.6 } },
      "2025-2": { pass: 264, gokaku: { kokugo: 72.1, sansu: 80.2, shakai: 67.0, rika: 62.1 }, juken: { kokugo: 61.9, sansu: 68.4, shakai: 59.6, rika: 53.2 } },
      "2024-1": { pass: 240, gokaku: { kokugo: 70.7, sansu: 74.5, shakai: 62.3, rika: 50.2 }, juken: { kokugo: 64.4, sansu: 63.8, shakai: 56.5, rika: 44.1 } },
      "2024-2": { pass: 255, gokaku: { kokugo: 76.7, sansu: 76.5, shakai: 61.5, rika: 54.8 }, juken: { kokugo: 69.8, sansu: 65.7, shakai: 55.5, rika: 47.1 } },
      "2023-1": { pass: 249, gokaku: { kokugo: 68.9, sansu: 76.5, shakai: 59.4, rika: 64.6 }, juken: { kokugo: 63.8, sansu: 63.3, shakai: 53.9, rika: 60.7 } },
      "2023-2": { pass: 262, gokaku: { kokugo: 67.7, sansu: 90.0, shakai: 65.6, rika: 55.0 }, juken: { kokugo: 61.1, sansu: 77.0, shakai: 58.6, rika: 44.2 } },
      "2022-1": { pass: 241, gokaku: { kokugo: 71.5, sansu: 79.8, shakai: 62.2, rika: 47.5 }, juken: { kokugo: 65.0, sansu: 66.4, shakai: 54.8, rika: 40.2 } },
    },
    subjects: {
      sansu: {
        points: ["大問6題（全問5点）：1 計算 → 2 小問集合 → 3〜6 応用。大問3〜5は「式や考え方」を必ず書く",
          "よく出る：図形（角度・面積・長さは毎回、相似・面積比が最近ふえた）／グラフと速さ（旅人算・通過算・時計算）／規則性（植木算・数列・周期算）／比・相当算／場合の数"],
        drill: ["menseki", "menseki", "menseki", "kakudo", "tabibito", "tabibito", "tsuuka", "ryusui", "ueki", "ueki", "tousa", "tousa", "shuki",
          "narabi", "erabi", "shoukyo", "tsurukame", "nenrei", "shigoto", "baisuu"],
        ai: [["「式や考え方」を書く大問", "特殊算・速さ・割合と比の文章題で、(1)(2)(3)と段階のある大問。毎問「式や考え方」の欄に、何を求めた式かがわかるように書く形式（学習院の大問3〜5と同じ）"],
          ["相似と面積比", "平面図形で、辺の比と面積の比・相似を使って面積や長さの比を求める大問（答えは比で答えるものもある）"],
          ["グラフと速さ", "2人の動きや水の量の変化を表したグラフ（文で説明したもの）を読み取る旅人算・速さの大問"],
          ["規則性・場合の数", "数列・植木算・周期算などの規則性と、並べ方・選び方の場合の数（答えだけ書く形式）"]],
      },
      kokugo: {
        points: ["大問3題：漢字の書き取り10問（20点）＋小説（物語文）＋説明文。本文は1題3300〜5300字",
          "記述は自分のことばでまとめるものがほとんど。40字・60字の字数指定ありと、指定なしがある（7〜10点）",
          "小説は「〜が…する物語。」と物語をまとめる記述、説明文は筆者の意見と対照的な主張をくらべる記述が出る"],
        ai: [["説明文：2つの考えをくらべる記述", "説明文で、筆者の意見と、それと対照的な主張をくらべてまとめる記述（60字以内）"],
          ["小説：物語をまとめる記述", "物語文を読んで、「〜が、…する物語。」の形で物語全体をまとめる記述（40字以内）"],
          ["小説：気持ちの記述", "物語文で、登場人物の心情とそのわけを自分のことばで説明する記述（字数指定なし・2行くらい）"]],
        tool: ["kotoba", "漢字・ことわざ・慣用句（ことばクイズ）"],
      },
      rika: {
        points: ["大問5題。大問1は毎年「最近の科学の話題」（時事）。記号選択と用語の記入が大半で、記述・作図はない",
          "よく出る：地層・流水・化石、太陽・月・星、ふりこ・物体の運動、力のつり合い（てこ・ばね・浮力）、もののとけ方、こん虫・人体"],
        ai: [["科学の話題（時事）の基本", "最近よく話題になる科学のテーマ（宇宙・地震や火山・気候・生き物など）の基本の知識を問う記号選択・用語の問題（ニュースの具体的な数字は作らない）"],
          ["力と運動の計算", "てこ・ばね・浮力の力のつり合い、ふりこや落下運動の実験結果の表から計算する問題（記号・数値で答える）"],
          ["地層・流水・天体", "地層と化石・流水のはたらき、太陽の動きや昼の長さ・月の満ち欠けの問題（記号・用語で答える）"]],
      },
      shakai: {
        points: ["大問3題（地理・歴史・政治／総合）。1点の用語・記号が40問以上と多い。漢字指定の用語記入もある",
          "記述は2問くらい（30字の字数指定つきなど）。地理は各地方の特色が毎回、政治は国会・内閣・裁判所が毎回。時事も多い"],
        ai: [["地理：各地方の特色", "ある地方の地勢・気候・産業・資源について、用語記入（漢字）と記号選択、理由を30字以内で書く問題"],
          ["歴史：テーマ史", "中国との関係・選挙制度の歴史・幕末〜戦後などのテーマで、人物とできごとの用語記入（漢字）と並べかえ"],
          ["政治：国会・内閣・裁判所", "三権のしくみ・憲法・地方自治・国際連合の用語記入（漢字）と、しくみの理由を30字以内で書く問題"]],
      },
    },
  },
  seikei: {
    name: "成蹊中", date: [2027, 2, 4], round: "第2回", role: "併願", emoji: "🍑",
    // 子ども向けの「ざっくりガイド」（過去問集と塾の見解をまとめたもの。短く）
    guide: { intro: "国語・算数が100点、理科・社会が50点。算数で大きく差がつく学校だよ。", subjects: {
      sansu: ["答えだけ書く形式。最初の計算と小問だけで50点", "濃度とつるかめ算はほぼ毎回", "点の移動・水の深さのグラフもよく出る"],
      kokugo: ["物語と説明文。ほとんどが記述", "説明文は大人向けで、少し難しいことばも出る", "書いたら、漢字と文の終わり方を見直そう"],
      rika: ["生き物の問題がやや多い", "問題文が長め。実験の結果から考える", "1〜3行の記述が少し"],
      shakai: ["大問2つ：明治からあとの歴史と、政治（地理や時事もまざる）", "資料を読んで1〜2行で書く問題が数問"],
    }, senpai: ["国語の漢字は最後の大問。わりとかんたんなので、先に解くと落ち着ける", "理科・社会も記述が多くて問題文が長い。要点をつかむ練習を", "SDGs・選挙・憲法など、ニュースの話題を知っておくと強い", "国語だけで勝負せず、4教科で平均的に点を取る作戦で"] },
    format: [["国語", "50分・100点"], ["算数", "50分・100点"], ["理科", "30分・50点"], ["社会", "30分・50点"]], max: 300,
    passNote: "合格最低点（第2回・男子）：191〜220点",
    source: "過去問集（2022〜2026年度）の分析表・入試結果（男子）より。2022・2023年度は合格最低点のみ",
    tips: ["算数で大きく差がつく（第2回・男子で合格者と受験者の差が平均18点）。1 計算と2 小問集合だけで50点。答えだけの形式なので、すばやく正確に",
      "国語は記述が大半（13点の長い記述も）。社会は記述と資料の読み取りが多い"],
    // 男子の結果（合格者平均・受験者平均・合格最低点）。2022・2023年度は合格最低点だけ
    results: {
      "2026-1": { pass: 199, gokaku: { kokugo: 70.5, sansu: 70.5, shakai: 39.8, rika: 36.5 }, juken: { kokugo: 62.6, sansu: 57.7, shakai: 36.9, rika: 33.6 } },
      "2026-2": { pass: 220, gokaku: { kokugo: 78.3, sansu: 76.3, shakai: 39.7, rika: 39.2 }, juken: { kokugo: 68.3, sansu: 53.8, shakai: 34.8, rika: 33.3 } },
      "2025-1": { pass: 187, gokaku: { kokugo: 69.4, sansu: 69.7, shakai: 33.0, rika: 35.8 }, juken: { kokugo: 63.5, sansu: 57.0, shakai: 29.5, rika: 32.2 } },
      "2025-2": { pass: 195, gokaku: { kokugo: 68.0, sansu: 69.5, shakai: 41.7, rika: 33.4 }, juken: { kokugo: 59.9, sansu: 52.6, shakai: 36.8, rika: 29.8 } },
      "2024-1": { pass: 180, gokaku: { kokugo: 65.6, sansu: 64.0, shakai: 35.9, rika: 36.4 }, juken: { kokugo: 58.7, sansu: 51.2, shakai: 32.0, rika: 31.8 } },
      "2024-2": { pass: 206, gokaku: { kokugo: 67.9, sansu: 78.8, shakai: 38.7, rika: 37.5 }, juken: { kokugo: 61.0, sansu: 64.7, shakai: 34.2, rika: 33.5 } },
      "2023-1": { pass: 199 }, "2023-2": { pass: 211 },
      "2022-1": { pass: 185 }, "2022-2": { pass: 191 },
    },
    subjects: {
      sansu: {
        points: ["大問6題・答えだけ書く形式：1 計算（2問・各7点）→ 2 小問集合（6問・各6点）→ 3〜6 応用。作図もある",
          "よく出る：図形（角度・面積・長さはほぼ毎回、水の深さと体積・点の移動もよく出る）／濃度・つるかめ算（ほぼ毎回）／仕事算・相当算／グラフ（速さ・水の深さ・動点）"],
        drill: ["shokuen", "shokuen", "shokuen", "tsurukame", "tsurukame", "tsurukame", "menseki", "menseki", "menseki", "kakudo", "kakudo",
          "shigoto", "shigoto", "tabibito", "tabibito", "taiseki", "taiseki", "hyomen", "ougi", "shuki"],
        ai: [["点の移動とグラフ", "長方形などの辺の上を点が動き、三角形の面積の変化をグラフと対応させる大問（(1)(2)(3)と段階のある形・答えだけ書く）"],
          ["水の深さとグラフ", "仕切りのある水そうや、立体を入れた容器に水を入れるときの水の深さの変化をグラフから読み取る大問"],
          ["小問集合のスピード練習", "濃度・つるかめ算・仕事算・相当算・角度・面積の小問を、1問ずつテンポよく出す（答えだけ・時間を意識）"],
          ["立体の切断・体積", "立方体や直方体の切断・展開図・体積の大問"]],
      },
      kokugo: {
        points: ["大問3題：小説＋説明文（毎回この組み合わせ）＋漢字5問。説明文は大人向けで難しいことばも出る",
          "記述で答える問いが大半（字数指定のマス目ありと、指定なし）。13点の長い記述も。描写から気持ちや筆者の主張を読み取る"],
        ai: [["描写から気持ちを読み取る記述", "物語文で、行動描写や情景描写から登場人物の気持ちを読み取り、自分のことばで説明する記述（字数指定なし・2行くらい）"],
          ["説明文の要旨をまとめる記述", "大人向けの少し難しいことばをふくむ説明文で、筆者の考えを60〜80字でまとめる記述"],
          ["長い記述（13点クラス）", "物語文または説明文の全体をふまえて、理由やテーマを80〜100字でまとめる長い記述（マス目）"]],
        tool: ["kotoba", "漢字・語句（ことばクイズ）"],
      },
      rika: {
        points: ["大問4題（4分野から1題ずつ、生命がやや多め）。記号選択・数値・記述（1〜3行）",
          "よく出る：生物と自然環境、ふりこ・物体の運動、気象観測・天気、気体・水溶液。天気のことわざを科学で考える問題も"],
        ai: [["生物と自然環境の考察", "生き物と環境（外来種・食物連鎖・季節など）の観察データから考察し、理由を1〜3行で書く問題"],
          ["ふりこ・物体の運動", "ふりこや斜面を転がる物体の実験結果の表から、きまりを見つけて計算する問題"],
          ["天気・気象観測", "気温・湿度・雲・風の観測データや、天気のことわざを科学的に説明する問題"]],
      },
      shakai: {
        points: ["大問2題：歴史（明治以降が中心）＋政治（地理・時事をふくむ総合）。地理だけの大問はない",
          "問題数は少ないが、記述（1〜2行・4〜5点）が数問。資料の読み取りが複雑"],
        ai: [["明治以降の歴史と記述", "明治から現代までのテーマ（外交・戦争と平和・選挙・土地制度など）の資料を読んで、用語と1〜2行の記述に答える問題"],
          ["政治・時事の総合問題", "環境問題・選挙・人権・国際関係などのテーマで、資料の読み取りと記述（利点と弱点をくらべる など）に答える問題（数字は作らない）"]],
      },
    },
  },
  seijo: {
    name: "成城中", date: [2027, 2, 5], round: "第3回", role: "併願", emoji: "⭐",
    // 子ども向けの「ざっくりガイド」（過去問集と塾の見解をまとめたもの。短く）
    guide: { intro: "国語・算数が100点、理科・社会が60点。基本をしっかり取れば届く学校だよ。", subjects: {
      sansu: ["答えだけ書く形式。問題が多めなので、わかるものから", "計算と「表とグラフ」は毎回", "図形（相似・体積）と数列もよく出る"],
      kokugo: ["最初に知識の大問（漢字・熟語・慣用句・文法）", "選択肢がまぎらわしい。文章全体で確かめよう", "記述は「〜から。」など形が決まったものが少し"],
      rika: ["記号・用語・計算で答える（記述はほとんどない）", "化学の計算（中和・とけ方）と電気がよく出る"],
      shakai: ["各大問が「4択5問＋20字の記述1問」", "地形図の読み取りがよく出る"],
    }, senpai: ["スタンダードな問題が多い。基礎をていねいに", "算数は計算を全部正解に。算数は平均点が高めなので、ほかの教科も大事", "国語は語句（漢字・慣用句）で確実に点を取ろう", "理科はグラフを読み取る実験の問題が多い"] },
    // 第3回の結果は過去問集にないので、第1回・第2回を目安にする
    targetRounds: [1, 2],
    format: [["国語", "50分・100点"], ["算数", "50分・100点"], ["理科", "30分・60点"], ["社会", "30分・60点"]], max: 320,
    passNote: "合格最低点（第1回・第2回）：173〜198点。第3回は非公表",
    source: "過去問集（2022〜2026年度の第1回・第2回）の分析表・入試結果より。新宿区の男子校（成城学園とは別）",
    tips: ["算数で差がつく（合格者と受験者の差が毎回いちばん大きい）。問題量が多いので、すぐ解き始める。答えだけの形式",
      "国語は大問一が知識（漢字・熟語・慣用句・文法）。記号選択はまぎらわしい選択肢に注意。社会は地形図がよく出る"],
    results: {
      "2026-1": { pass: 190, gokaku: { kokugo: 68.1, sansu: 78.6, shakai: 28.9, rika: 31.5 }, juken: { kokugo: 61.6, sansu: 66.0, shakai: 24.6, rika: 25.8 } },
      "2026-2": { pass: 182, gokaku: { kokugo: 63.2, sansu: 70.7, shakai: 36.6, rika: 31.8 }, juken: { kokugo: 55.9, sansu: 57.5, shakai: 33.1, rika: 25.5 } },
      "2025-1": { pass: 180, gokaku: { kokugo: 48.8, sansu: 73.0, shakai: 43.5, rika: 33.9 }, juken: { kokugo: 41.5, sansu: 58.6, shakai: 38.2, rika: 28.5 } },
      "2025-2": { pass: 198, gokaku: { kokugo: 61.0, sansu: 81.7, shakai: 38.9, rika: 33.7 }, juken: { kokugo: 51.9, sansu: 67.2, shakai: 33.6, rika: 27.1 } },
      "2024-1": { pass: 188, gokaku: { kokugo: 70.6, sansu: 52.4, shakai: 38.5, rika: 43.9 }, juken: { kokugo: 62.7, sansu: 41.5, shakai: 32.9, rika: 38.3 } },
      "2024-2": { pass: 173, gokaku: { kokugo: 62.0, sansu: 58.0, shakai: 33.0, rika: 37.2 }, juken: { kokugo: 53.2, sansu: 47.2, shakai: 27.2, rika: 29.1 } },
      "2023-1": { pass: 187, gokaku: { kokugo: 69.7, sansu: 57.9, shakai: 43.6, rika: 30.9 }, juken: { kokugo: 63.3, sansu: 46.5, shakai: 39.7, rika: 25.3 } },
      "2023-2": { pass: 177, gokaku: { kokugo: 54.6, sansu: 58.5, shakai: 40.3, rika: 40.8 }, juken: { kokugo: 45.0, sansu: 45.7, shakai: 35.4, rika: 35.5 } },
      "2022-1": { pass: 195, gokaku: { kokugo: 65.8, sansu: 69.5, shakai: 37.3, rika: 39.3 }, juken: { kokugo: 57.7, sansu: 56.6, shakai: 32.9, rika: 34.2 } },
    },
    subjects: {
      sansu: {
        points: ["大問6題・答えだけ書く形式：1 計算・小問 → 2〜6 応用。問題量が多めで、すばやく題意をつかむ力が必要",
          "よく出る：計算（毎回）／表とグラフ（毎回。速さ・水の深さ・点の移動）／角度・面積・長さ・相似・体積と表面積／数列・図形と規則・場合の数"],
        drill: ["menseki", "menseki", "menseki", "kakudo", "kakudo", "tabibito", "tabibito", "taiseki", "taiseki", "hyomen", "hyomen",
          "tousa", "tousa", "gun", "narabi", "michi", "erabi", "baisuu", "tsurukame", "shigoto"],
        ai: [["グラフの読み取り（速さ・水の深さ）", "2人の動きや水の深さの変化を表したグラフ（文で説明したもの）を読み取る大問。(1)(2)(3)と段階があり、答えだけ書く"],
          ["相似と面積比", "平面図形で、辺の比と面積の比・相似を使って長さや面積の比を求める大問"],
          ["立体の体積と表面積", "立体を切ったり組み合わせたりしたときの体積・表面積（何倍になるか）を求める大問"],
          ["数列・図形と規則", "数列や図形の並びのきまりを見つけて、何番目・いくつかを求める大問"]],
      },
      kokugo: {
        points: ["大問3題：知識（漢字の読み書き・熟語・慣用句・文法。やや難しめ）＋小説＋説明文",
          "記号選択と書きぬきが多い。まぎらわしい選択肢に注意（傍線部の前後だけで答えない）。記述は「〜から。」など形が決まったものが数問"],
        ai: [["まぎらわしい選択肢の見分け方", "物語文または説明文で、まぎらわしい4択の問題。まちがいの選択肢の「どこがちがうか」を本文全体と照らして言わせる"],
          ["形が決まった記述（〜から。）", "物語文または説明文で、書き出しや文末（「〜から。」など）が決まっている40字くらいの記述"],
          ["知識（熟語・慣用句・文法）", "熟語の組み立て・慣用句やことわざの意味・文の組み立て（主語と述語・修飾）・品詞の問題を、1問ずつ出す"]],
        tool: ["kotoba", "漢字・慣用句・四字熟語（ことばクイズ）"],
      },
      rika: {
        points: ["大問3題。記号選択と用語・数値の記入が中心（記述は出ていない）。グラフの完成もある",
          "よく出る：化学の計算（溶解度・中和・水素と酸素・濃さ）、電気回路・電磁石、生物と環境（食物連鎖・個体数）、地層の順序・湿度"],
        ai: [["化学の計算", "溶解度・中和・水素と酸素の反応・塩酸と金属の反応の実験結果の表から、gやmL・%を計算する問題"],
          ["電気回路・電磁石", "豆電球の明るさ・電熱線の発熱・電磁石の強さを、つなぎ方の表から考える問題（記号・数値）"],
          ["生物と環境・地層", "食物連鎖・個体数の推定、地層のできた順序や湿度の計算の問題（記号・用語・数値・並べかえ）"]],
      },
      shakai: {
        points: ["大問3題（地理・歴史・政治）。各大問が記号5問＋20字の記述1問。標準的で難問はない",
          "地理は地形図の読み取り（地図記号・方位・標高）が毎回。歴史はテーマ史（教育・建築・貨幣・交通など）"],
        ai: [["地形図の読み取り", "文で説明した地形図（等高線・地図記号・方位・縮尺から実際のきょり）の読み取り問題"],
          ["テーマ史と20字記述", "教育・建築・貨幣・衣服・交通などのテーマで、古代から現代までの4択と、20字以内の記述"],
          ["政治と20字記述", "憲法・三権・選挙・地方自治の4択と、しくみの理由を20字以内で書く記述"]],
      },
    },
  },
};
export const SCHOOL_KEYS = Object.keys(SCHOOLS);
const SUBJECT_ORDER = ["sansu", "kokugo", "rika", "shakai"];

// ============ 入試までの日数 ============

const dayStart = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export function daysUntil(key, now = new Date()) {
  const [y, m, d] = SCHOOLS[key].date;
  return Math.round((new Date(y, m - 1, d) - dayStart(now)) / 86400000);
}
const dateLabel = (key) => { const [y, m, d] = SCHOOLS[key].date; return `${m}/${d}(${"日月火水木金土"[new Date(y, m - 1, d).getDay()]})`; };
// まだ終わっていない、いちばん近い入試（当日もふくむ）
export const nextSchool = (now = new Date()) => SCHOOL_KEYS.find((k) => daysUntil(k, now) >= 0) || null;

// ============ 過去問の得点記録 ============

const SCORE_KEY = "katekyo.kakomon";
export const getScores = () => lsGet(SCORE_KEY, []);
const saveScores = (list) => lsSet(SCORE_KEY, list);

// 「第1回」「1」「１回」→ 1。回がなければ 1
const roundNo = (r) => Number(String(r || "").replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).match(/\d+/)?.[0] || 1);
// その年度・回の入試結果（過去問集の入試結果表）
export const resultFor = (key, year, round) => SCHOOLS[key].results?.[`${year}-${roundNo(round)}`] ?? null;
const sum4 = (o) => SUBJECT_ORDER.reduce((a, k) => a + (o?.[k] ?? 0), 0);
const r1 = (v) => Math.round(v * 10) / 10;
const signed = (v) => (v >= 0 ? `+${r1(v)}` : `${r1(v)}`);

// 本番で受ける回の、合格者平均（年度の平均）と合格最低点の範囲
function targetOf(key) {
  const s = SCHOOLS[key];
  const all = Object.entries(s.results || {}).filter(([k]) => (s.targetRounds ?? [roundNo(s.round)]).includes(Number(k.split("-")[1]))).map(([, v]) => v);
  const rows = all.filter((r) => r.gokaku); // 平均点がある年度（最低点だけの年度は最低点の範囲にだけ使う）
  if (!rows.length) return null;
  const avg = (list, f) => list.reduce((a, r) => a + f(r), 0) / list.length;
  return {
    years: rows.length, passYears: all.length,
    gokaku: Object.fromEntries(SUBJECT_ORDER.map((k) => [k, avg(rows, (r) => r.gokaku[k])])),
    gap: Object.fromEntries(SUBJECT_ORDER.map((k) => [k, avg(rows, (r) => r.gokaku[k] - r.juken[k])])),
    passMin: Math.min(...all.map((r) => r.pass)), passMax: Math.max(...all.map((r) => r.pass)), passAvg: avg(all, (r) => r.pass),
  };
}

// 学校ページの「この学校のポイント」：合格のめやす・本番のコツ・日能研の先輩より を1つの枠に。
// ふだんは1行ずつの要約だけ。タップすると、その項目のくわしい内容が開く
const clauses = (t) => String(t).split("。").map((c) => c.replace(/（[^）]*）/g, "").trim()).filter(Boolean);
// 本番のコツの要約：「差がつく」は合格のめやすの行と重なるので、それ以外の部分を出す
const tipShort = (tips) => tips.flatMap(clauses).find((c) => !c.includes("差がつく")) ?? clauses(tips[0])[0];
function pointRow(icon, title, short, detail) {
  return h("details", { class: "pt-row" },
    h("summary", {}, h("span", { class: "pt-head" }, `${icon} ${title}`), h("span", { class: "pt-short" }, short), h("span", { class: "pt-more" }, "くわしく")),
    h("div", { class: "pt-detail" }, detail));
}
function pointsBox(key) {
  const s = SCHOOLS[key], t = targetOf(key);
  const rows = [];
  if (t) {
    const order = [...SUBJECT_ORDER].sort((a, b) => t.gap[b] - t.gap[a]);
    const pct = Math.round((t.passAvg / s.max) * 100);
    rows.push(pointRow("🎯", "合格のめやす", `最低点 ${t.passMin}〜${t.passMax}点（約${pct}%）・${SUBJECTS[order[0]].label}で差がつく`, [
      h("div", { class: "muted small" }, `合格者の平均点（${s.targetRounds ? s.targetRounds.map((n) => `第${n}回`).join("・") : s.round}・${t.years}${s.targetRounds ? "回" : "年"}分）`),
      h("div", { class: "target-grid" }, SUBJECT_ORDER.map((k) => h("div", {},
        h("span", { class: "muted small" }, SUBJECTS[k].label), h("b", {}, `${Math.round(t.gokaku[k])}点`)))),
      h("div", { class: "muted small" },
        `合格最低点は ${t.passMin}〜${t.passMax}点（${t.passYears > t.years ? `${t.passYears}年分の` : ""}平均${Math.round(t.passAvg)}点・${pct}%）。`,
        `合格者と受験者の差がいちばん大きいのは${SUBJECTS[order[0]].label}（平均${r1(t.gap[order[0]])}点）。`),
      s.source ? h("div", { class: "muted small" }, `※ ${s.source}`) : null]));
  }
  if (s.tips?.length) rows.push(pointRow("💡", "本番のコツ", tipShort(s.tips), h("ul", {}, s.tips.map((x) => h("li", {}, x)))));
  if (s.guide?.senpai?.length) rows.push(pointRow("🎓", "日能研の先輩より", s.guide.senpai[0], [
    h("ul", {}, s.guide.senpai.map((x) => h("li", {}, x))),
    h("div", { class: "muted small" }, "この学校に合格した日能研の先輩（とおうちの人）のアドバイスだよ")]));
  return h("div", { class: "points-box" },
    h("div", { class: "points-title" }, "📌 この学校のポイント"),
    rows,
    s.guide ? h("button", { class: "pt-guide", onclick: () => go(`#guide/${key}`) }, "📖 教科ごとのざっくりガイド", h("span", {}, "›")) : null);
}

// ============ 画面：志望校の一覧 ============

// 残りの日数や「この時期にやること」は出さない（不安をあおる・おせっかいになるため。息子の希望）
export function viewSchools() {
  $app.replaceChildren(
    topbar("🎯 過去問（志望校対策）", "#"),
    h("div", { class: "page" },
      h("div", { class: "school-list" }, SCHOOL_KEYS.map((k) => {
        const s = SCHOOLS[k], d = daysUntil(k), n = getScores().filter((x) => x.school === k).length;
        return h("button", { class: `school-row ${d < 0 ? "done" : ""}`, onclick: () => go(`#school/${k}`) },
          h("span", { class: "emoji" }, s.emoji),
          h("span", { class: "school-row-main" },
            h("b", {}, `${s.name}`, h("span", { class: "role" }, s.role)),
            h("span", { class: "muted" }, `${dateLabel(k)} ${s.round}　過去問の記録 ${n}回分`)),
          h("span", { class: "chev" }, "›"));
      })),
      h("p", { class: "muted small", style: "margin-top:14px" }, "出題の特徴と点数のめやすは、過去問集の分析表と入試結果をもとにしています。")),
  );
}

// ============ 画面：学校のページ ============

export function viewSchool(key) {
  const s = SCHOOLS[key];
  if (!s) return go("#schools");

  const subjectBlock = (sub) => {
    const info = s.subjects[sub];
    const S = SUBJECTS[sub];
    return h("details", { class: `school-subject ${S.cls}`, open: sub === "sansu" },
      h("summary", {}, h("span", { class: "emoji" }, S.emoji), h("b", {}, S.label), h("span", { class: "muted" }, s.format.find((f) => f[0] === S.label)?.[1] ?? "")),
      h("ul", { class: "points" }, info.points.map((t) => h("li", {}, t))),
      h("div", { class: "school-actions" },
        info.drill ? h("button", { class: "btn wide", onclick: () => startSchoolDrill(info.drill, `${s.name}の頻出分野`, `#school/${key}`) },
          "🧮 頻出分野のれんしゅう（5問・苦手な分野を多めに）") : null,
        ((wi) => info.ai.map(([label, desc], i) => h("button", { class: "btn ghost wide", onclick: () => startRuidai(key, sub, label, desc, i === wi) },
          `✏️ 類題：${label}`, i === wi ? h("span", { class: "weak-badge" }, "🔥 苦手克服") : null)))(weakTopicIndex(sub, info.ai)),
        info.tool ? h("button", { class: "btn plain wide", onclick: () => go(`#tool/${info.tool[0]}`) }, `🔤 ${info.tool[1]}`) : null));
  };

  $app.replaceChildren(
    topbar(`${s.emoji} ${s.name}`, "#schools"),
    h("div", { class: "page" },
      h("div", { class: "school-head" },
        h("div", {}, h("b", { class: "school-date" }, `${dateLabel(key)} ${s.round}`), h("span", { class: "role" }, s.role)),
      ),
      h("div", { class: "format-grid" }, s.format.map(([sub, f]) => h("div", {}, h("span", { class: "muted" }, sub), h("b", {}, f)))),
      h("div", { class: "muted small" }, `合計${s.max}点`),
      pointsBox(key),

      h("h2", { class: "section-title" }, "教科ごとの特徴と類題"),
      ...SUBJECT_ORDER.map(subjectBlock),

      h("button", { class: "big-action kakomon-photo", onclick: () => startKakomonPhoto(key) },
        h("span", { class: "emoji" }, "📷"),
        h("span", {}, h("b", {}, "過去問を写真で聞く"), h("span", { class: "desc" }, "解いた過去問のわからなかった問題を撮ろう。最後に似た問題（類題）も出るよ"))),
      h("h2", { class: "section-title" }, "過去問の記録（点数）"),
      scoreSection(key)),
  );
}

// ============ 画面：ざっくりガイド（子ども向け。見たいときだけ開く） ============

export function viewSchoolGuide(key) {
  const s = SCHOOLS[key];
  if (!s?.guide) return go("#schools");
  $app.replaceChildren(
    topbar(`📖 ${s.name}のざっくりガイド`),
    h("div", { class: "page guide" },
      h("p", { class: "guide-intro" }, s.guide.intro),
      SUBJECT_ORDER.filter((sub) => s.guide.subjects[sub]).map((sub) => h("div", { class: `guide-card ${SUBJECTS[sub].cls}` },
        h("b", {}, `${SUBJECTS[sub].emoji} ${SUBJECTS[sub].label}`, h("span", { class: "muted small" }, `　${s.format.find((f) => f[0] === SUBJECTS[sub].label)?.[1] ?? ""}`)),
        h("ul", {}, s.guide.subjects[sub].map((t) => h("li", {}, t))))),
      h("p", { class: "muted small" }, "過去問集・塾の分析・日能研の先輩の声をまとめたものだよ。くわしくは過去問そのものを見てね。"),
      h("button", { class: "btn wide", onclick: () => go(`#school/${key}`) }, `← ${s.name}のページにもどる`)));
}

async function startRuidai(key, subject, label, desc, weak = false) {
  const s = SCHOOLS[key];
  const current = await idb.get("current");
  if (current && !(await confirmDialog("とちゅうの学習があるよ。新しく始める？", "新しく始める", "とちゅうの学習は、そこまで「ふりかえり」に記録されるよ"))) return;
  await startSession({
    subject, apiMode: `kakomon-${key}`,
    seedText: `【類題れんしゅう】${weak ? "【苦手克服】" : ""}\n【志望校】${s.name}\n【教科】${SUBJECTS[subject].label}\n【分野・形式】${label}：${desc}\n\n${s.name}の入試に出そうな類題を1問出してください。`,
    seedLabel: `${s.name}の類題：${SUBJECTS[subject].label}・${label}`,
  });
  go("#chat");
}

async function startKakomonPhoto(key) {
  const current = await idb.get("current");
  if (current && !(await confirmDialog("とちゅうの学習があるよ。新しく始める？", "新しく始める", "とちゅうの学習は、そこまで「ふりかえり」に記録されるよ"))) return;
  await closeCurrentSession();
  go(`#setup/kakomon/${key}`);
}

// ---------- 過去問の得点記録 ----------

function scoreSection(key) {
  const s = SCHOOLS[key];
  const wrap = h("div", { class: "score-section" });
  const draw = () => {
    const list = getScores().filter((x) => x.school === key).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    // 教科ごとの平均得点率（どの教科をのばすと合格に近いか）
    const rates = s.format.map(([label, f]) => {
      const sub = SUBJECT_ORDER.find((k) => SUBJECTS[k].label === label);
      const full = Number((f.match(/(\d+)点/) || [])[1]) || null;
      const vals = list.map((x) => x.scores?.[sub]).filter((v) => typeof v === "number");
      return { label, sub, full, avg: vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null };
    });
    const weakest = rates.filter((r) => r.avg != null && r.full).sort((a, b) => a.avg / a.full - b.avg / b.full)[0];
    // 入試結果がある年度の記録では、合格者平均との差で比べる（配点がちがう教科も公平に比べられる）
    const gaps = SUBJECT_ORDER.map((k) => {
      const ds = list.map((x) => { const res = resultFor(key, x.year, x.round); const v = x.scores?.[k]; return res?.gokaku && typeof v === "number" ? v - res.gokaku[k] : null; }).filter((d) => d != null);
      return { k, avg: ds.length ? ds.reduce((a, b) => a + b, 0) / ds.length : null };
    }).filter((g) => g.avg != null).sort((a, b) => a.avg - b.avg);
    wrap.replaceChildren(...[
      list.length ? h("div", { class: "score-list" }, list.map((x) => {
        const total = SUBJECT_ORDER.reduce((a, k) => a + (x.scores?.[k] ?? 0), 0);
        const res0 = resultFor(key, x.year, x.round);
        const res = res0?.gokaku ? res0 : null; // 平均点がない年度は、合格最低点だけ使う
        const pass = typeof x.pass === "number" ? x.pass : res0?.pass;
        const diff = typeof pass === "number" ? total - pass : null;
        return h("div", { class: "score-row" },
          h("div", { class: "score-top" },
            h("b", {}, `${x.year}年度 ${x.round || ""}`),
            h("span", { class: "score-total" }, `${total}点`),
            diff != null ? h("span", { class: `score-diff ${diff >= 0 ? "ok" : "ng"}` }, diff >= 0 ? `合格最低点 +${diff}` : `あと${-diff}点`) : null,
            h("button", { class: "btn small plain", onclick: async () => {
              if (!(await confirmDialog("この記録を消す？", "消す"))) return;
              saveScores(getScores().filter((y) => y.id !== x.id)); draw();
            } }, "消す")),
          res
            ? h("div", { class: "score-subjects" }, SUBJECT_ORDER.map((k) => {
              const v = x.scores?.[k];
              const d = typeof v === "number" ? v - res.gokaku[k] : null;
              return h("span", {}, `${SUBJECTS[k].label} ${v ?? "－"}`, d != null ? h("small", { class: d >= 0 ? "ok" : "ng" }, `（${signed(d)}）`) : null);
            }))
            : h("div", { class: "muted small" }, SUBJECT_ORDER.map((k) => `${SUBJECTS[k].label} ${x.scores?.[k] ?? "－"}`).join("　")),
          h("div", { class: "muted small" },
            res ? `（ ）は合格者平均との差。合格者平均の合計 ${r1(sum4(res.gokaku))}点・` : "",
            typeof pass === "number" ? `合格最低点 ${pass}点` : "", x.memo ? `　メモ：${x.memo}` : ""));
      })) : h("p", { class: "muted" }, "まだ記録がありません。過去問を解いたら点数を入れよう（おうちの人と）。"),
      gaps.length
        ? h("div", { class: "tips" }, gaps[0].avg < 0
          ? `📈 合格者平均との差がいちばん大きいのは「${SUBJECTS[gaps[0].k].label}」（平均 ${signed(gaps[0].avg)}点）。ここをのばすと合格に近づくよ。`
          : "📈 どの教科も合格者平均をこえているよ。この調子！")
        : weakest && list.length >= 1 ? h("div", { class: "tips" }, `📈 平均の得点率がいちばん低いのは「${weakest.label}」（${Math.round((weakest.avg / weakest.full) * 100)}%）。ここをのばすと合格に近づくよ。`) : null,
      h("button", { class: "btn ghost wide", style: "margin-top:10px", onclick: () => scoreForm(key, draw) }, "＋ 点数を記録する"),
    ].filter(Boolean));
  };
  draw();
  return wrap;
}

function scoreForm(key, onSaved) {
  const s = SCHOOLS[key];
  const num = (ph) => h("input", { type: "text", inputmode: "numeric", class: "num-input", placeholder: ph, autocomplete: "off" });
  const year = num("年度（例 2025）");
  const round = h("input", { type: "text", placeholder: "回（例 第1回）", value: s.round, class: "text-input" });
  const inputs = Object.fromEntries(SUBJECT_ORDER.map((k) => [k, num(SUBJECTS[k].label)]));
  const pass = num(s.results ? "合格最低点（入れなくてOK・自動で入る）" : "合格最低点（過去問集にあれば）");
  const memo = h("input", { type: "text", placeholder: "メモ（時間が足りなかった など）", class: "text-input" });
  const toNum = (el) => { const v = String(el.value).replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/[^0-9]/g, ""); return v ? Number(v) : null; };
  const save = () => {
    const y = toNum(year);
    if (!y) { year.focus(); return; }
    const scores = Object.fromEntries(SUBJECT_ORDER.map((k) => [k, toNum(inputs[k])]).filter(([, v]) => v != null));
    if (!Object.keys(scores).length) { inputs.sansu.focus(); return; }
    const list = getScores();
    list.push({ id: newId(), school: key, year: y, round: round.value.trim(), scores, pass: toNum(pass), memo: memo.value.trim(), date: new Date().toISOString() });
    saveScores(list);
    closeOverlay();
    toast("記録したよ");
    onSaved();
  };
  $overlay.replaceChildren(h("div", { class: "dialog score-form" },
    h("h3", {}, `${s.name}の過去問の点数`),
    h("div", { class: "form-grid" }, year, round),
    h("div", { class: "form-grid" }, SUBJECT_ORDER.map((k) => h("label", {}, h("span", { class: "muted small" }, `${SUBJECTS[k].label}`), inputs[k]))),
    pass, memo,
    h("div", { class: "row" },
      h("button", { class: "btn plain", onclick: closeOverlay }, "やめる"),
      h("button", { class: "btn", onclick: save }, "記録する"))));
  $overlay.hidden = false;
  year.focus();
}

// チャットの見出しに使う（kakomon-<キー> → 学校名）
export const schoolOfMode = (mode) => (mode?.startsWith("kakomon-") ? SCHOOLS[mode.slice(8)] ?? null : null);
