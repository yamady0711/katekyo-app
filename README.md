# かてきょ（家庭教師アプリ）

中学受験の苦手分野を、対話形式で教えるPWA。ホームは3つに分かれている。

**📷 写真で問題を聞く（入り口は1つ）** — 国語・算数・理科・社会のどの問題でも撮影 → 読み取り確認 → 自分の答え → 質問とヒントで誘導 → 書き直し → 記録。教科はホームのボタンか写真の画面で選べ、選ばなければ（おまかせ）AIが写真から判断する（返事の `[[subject:…]]` タグ）。選んだ教科は最初のメッセージに「【教科：〇〇】」として渡す。、次の分野は専用ガイドの進め方を使う（`prompts/photo.md` にまとめて渡す）：

- 国語の記述（`kokugo-kijutsu.md`）／算数の場合の数・規則性（`sansu-baai.md`）／理科の天体＋シミュレーター（`rika-tentai.md`）／社会の地理（`chiri.md`）
- それ以外の分野は、教科ごとの基本（線分図・面積図、実験の条件、理由と流れ など）で進める

**すぐできる（写真なし）** — 教科ごとに1つ：

- 🔤 **国語 ことばクイズ**：漢字（使い分け・読み）・慣用句・ことわざ・四字熟語の4択（`web/data/kokugo.js`）
- 🧮 **算数れんしゅう**：特殊算（つるかめ算・和差算・旅人算・植木算・年齢算・過不足算）、場合の数（並べ方・選び方・数字カード・道順）、規則性（周期算・等差数列・マッチぼう／ご石・群数列）。数字は毎回ランダムで、答えはプログラムが計算する。ヒント3段階＋解き方（`web/data/tokushu.js`）
- 🔬 **理科**：天体の図（月・太陽・星のシミュレーター）と、物理・化学・生物・地学の4択（`web/data/rika.js`）
- 🗺️ **社会クイズ**：地理・歴史・公民の4択（年によって変わる統計は入れない、`web/data/shakai.js`）と、塾テキストの写真から作る地理カード（間隔反復：まちがえたカードは翌日、正解するごとに1→3→7→14→30日後）

クイズでまちがえた問題は次から出やすくなり、「まちがえた問題だけ」も選べる。まちがえた問題は「なぜ？を先生に聞く」でAIと話せる（`prompts/tool-help.md`）。

**ふりかえり（教科ごと）** — 写真で聞いた学習も、すぐできるの結果も、国語・算数・理科・社会ごとにまとめて見られる（要約・会話・問題の写真）。「この問題をもう一度やる」で同じ写真から解き直せる。履歴は途中から残る：対話はやりとりのたびに保存され（続きからもできる）、途中でやめても「とちゅうでやめた」として要約付きで残る。クイズ・れんしゅうも1問ごとに保存される。新しく写真で聞くときは、直近3回の「つまずき」と「次回の重点」がAIに渡される。

```
prompts/   システムプロンプト（アプリの中核。ここを直して Worker を再デプロイすれば反映される）
  common.md          全モード共通ルール（答えを言わない・短く・模範解答の扱い など）
  photo.md           写真で質問（教科の判断・教科別の基本）。下の4つのガイドと一緒に渡す
  kokugo-kijutsu.md  国語記述の診断チェックリストとヒントの段階
  rika-tentai.md     天体のつまずきどころ・シミュレーターの使い方
  sansu-baai.md      算数（場合の数・規則性）の進め方
  chiri.md           地理の「なぜ」の対話
  chiri-quiz.md      テキストの写真からクイズカードを作るときの指示
  tool-help.md       すぐできるツールでまちがえた問題のふりかえり
  themes/*.md        応援テーマごとの、AIのたとえの言葉
  summary.md         学習記録（保護者メモ）の作り方
worker/    Cloudflare Worker（Claude API の中継。APIキーはここだけ）
web/       PWA 本体（GitHub Pages で公開）
  app.js   画面の切りかえ・ホーム・教科のふりかえり・写真の入り口・チャット
  lib.js   共通部品（保存・API・ダイアログ）
  history.js  ふりかえり・保護者向け記録
  quiz.js  4択クイズの共通部分・地理クイズ（カード作成・間隔反復）
  tools.js すぐできるツール（ことばクイズ・算数れんしゅう・理科・社会クイズ）
  usage.js AIの使用量（トークン・概算料金）の表示
  themes.js 応援テーマ（イラスト・応援の言葉）
  data/    ツールの問題集と特殊算の問題生成
  sims/    天体シミュレーター（AIを使わず、計算で正確に描く）
```

## セットアップ（最初の1回）

### 1. Worker をデプロイする（Cloudflare）

Cloudflare のアカウント（無料プランでOK）と、Anthropic の API キーを用意する。

```bash
cd worker
```

```bash
npm install
```

```bash
npx wrangler login
```

```bash
npx wrangler secret put ANTHROPIC_API_KEY
```

```bash
npx wrangler secret put APP_PASSCODE
```

`APP_PASSCODE` は、アプリで最初に1回入力する合言葉（好きな文字列）。

```bash
npx wrangler deploy
```

表示された URL（`https://katekyo-worker.<アカウント名>.workers.dev`）を控える。

> Anthropic Console で、月の利用上限（Spend limit）を設定しておくと安心。

### 2. フロントの設定

`web/config.js` の `WORKER_URL` に、手順1の URL を書く。
（書かなくても、アプリの「記録（おうちの人）→ 設定」から端末ごとに入れられる）

### 3. GitHub Pages で公開する

1. GitHub のリポジトリ → Settings → Pages → Source を **GitHub Actions** にする
2. `main` に push すると `.github/workflows/pages.yml` が `web/` を公開する
3. `https://yamady0711.github.io/katekyo-app/` を iPad／スマホの Safari で開き、**共有 → ホーム画面に追加**

> ホーム画面に追加しておかないと、iOS の Safari はしばらく使わないサイトの保存データ（記録）を消すことがある。記録とクイズカードはときどき「書き出す（JSON）」でバックアップする（問題の写真はバックアップに含まれない）。

## 手元で動かす

```bash
cd web && python3 -m http.server 8000
```

```bash
cd worker && echo 'ANTHROPIC_API_KEY=sk-ant-...' > .dev.vars && echo 'APP_PASSCODE=test' >> .dev.vars && npx wrangler dev
```

ブラウザで `http://localhost:8000` を開き、設定で Worker の URL を `http://localhost:8787` にする。

## 応援テーマ

ホーム右上の「🎨 テーマ」で、息子の好きなもの（トップガン／マイケル・ジャクソン／ブルーロック／こち亀（中川）／アイルトン・セナ／ブガッティ シロン、または日がわり）を選べる。クイズの正解・不正解、結果画面、学習の終わりの言葉、AIのたとえ（ときどき1文だけ）に反映される。

- イラストはすべてオリジナルのSVG（映画・漫画の絵や写真、ロゴは使っていない）
- 応援するのは各テーマの世界のオリジナルの応援役（教官・レースエンジニアなど）。実在の人物や登場人物のセリフは作らない
- 言葉とイラストは `web/themes.js`、AIのたとえの指示は `prompts/themes/*.md`

## AIの使用量を確認する

- アプリの「記録（おうちの人）」→「AIの使用量」で、今月の概算料金・直近14日・科目別が見られる（この端末で使った分）。「月の目安」を入れておくと、こえたときにホームと記録ページに警告が出る
- 料金の単価は `web/usage.js` の `PRICE`（Claude Opus 5.5：入力$4・出力$20・キャッシュ書き$5・キャッシュ読み$0.20／100万トークン）
- 正確な請求額は Anthropic Console の Usage／Cost で確認する。Console の Limits で月の上限も設定しておく

## 調整のしかた

- **返事の中身・口調**：`prompts/*.md` を直して `cd worker && npx wrangler deploy`
- **返事の速さと質**：`worker/wrangler.toml` の `EFFORT`（`low` → 速い／`medium` → じっくり）
- **モデル**：`worker/src/index.ts` の `MODEL`（いまは `claude-opus-5-5`）
- **画面の更新が反映されないとき**：`web/sw.js` の `VERSION` を上げる

## AIへのタグ（プロンプトから使える）

- `[[choices:あってる|ちがう]]`：返事の下に選択ボタンを出す
- `[[sim:moon]]` `[[sim:sun]]` `[[sim:stars]]`：天体シミュレーターを開くボタンを出す
