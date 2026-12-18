# contact-form-legacy

React 19 と Vite で作った、単一ページのお問い合わせフォームです。入力 → 確認 → 送信完了の3画面を切り替えて表示します。

送信処理はモックで、入力内容をブラウザのコンソールに出力するだけです。実際の送信は行われません。

## このリポジトリについて

書籍「作って学ぶ Claude CodeによるAI駆動アプリ開発入門」第6章のハンズオン用サンプルコードをフォークし、改善を加えたものです。

元のサンプルは [tomada1114/contact-form-legacy](https://github.com/tomada1114/contact-form-legacy) にあります。「退職した先輩が作った社内用問い合わせフォームを引き継いだ」という想定で、意図的に改善の余地を残した状態で書かれています。ハンズオンを最初から進める場合は、元のリポジトリを使ってください。

このフォークでは、主に次の改善を行っています。

- テストの拡充
- 画面、入力チェック、送信処理のファイル分割
- 入力チェックの強化(空白だけの入力や、不正な形式のメールアドレスをエラーにする)
- 長い英数字が確認画面で横にはみ出す不具合の修正
- README と CLAUDE.md の作成

## セットアップ手順

### 必要なもの

- Node.js 20.19 以上の 20 系、22.12 以上の 22 系、または 24 以上
- npm(Node.js に付属)

### 手順

```bash
# リポジトリを取得
git clone https://github.com/ftsujikawa/contact-form-legacy.git
cd contact-form-legacy

# 依存パッケージをインストール
npm install

# 開発サーバーを起動
npm run dev
```

ブラウザで http://localhost:5173 を開くと、フォームが表示されます。ポートが使用中の場合は別の番号になるため、ターミナルに表示された URL を開いてください。停止するには `Ctrl + C` を押します。

### その他のコマンド

| コマンド | 内容 |
|----------|------|
| `npm run build` | 本番用にビルドし、`dist/` に出力する |
| `npm run preview` | ビルドした結果を手元で表示する(先に `npm run build` が必要) |
| `npm run lint` | ESLint でコードを検査する |

## ディレクトリ構成

```text
.
├── index.html                # HTML の雛形
├── public/                   # そのまま配信する静的ファイル
├── src/
│   ├── main.jsx              # エントリーポイント
│   ├── App.jsx               # state の管理と画面の切り替え
│   ├── App.css               # フォームのスタイル
│   ├── App.test.jsx          # 画面の表示と操作のテスト
│   ├── index.css             # ページ全体のスタイル
│   ├── setupTests.js         # テストの共通設定
│   ├── assets/               # 画像
│   ├── components/
│   │   ├── ContactForm.jsx   # 入力画面
│   │   ├── ConfirmView.jsx   # 確認画面
│   │   └── CompleteView.jsx  # 送信完了画面
│   └── lib/
│       ├── contact.js        # 初期値、前後の空白の除去、入力チェック
│       ├── contact.test.js   # 入力チェックと空白の除去のテスト
│       └── submitContact.js  # 送信処理(モック)
├── CLAUDE.md                 # Claude Code 向けの説明と、テスト・ドキュメントのルール
├── eslint.config.js          # ESLint の設定
├── vite.config.js            # Vite と Vitest の設定
└── package.json              # 依存パッケージとコマンドの定義
```

## テストの実行方法

テストには [Vitest](https://vitest.dev/) と [Testing Library](https://testing-library.com/) を使っています。

```bash
# すべてのテストを1回実行
npm test

# ファイルを変更するたびに自動で再実行(watch モード)
npx vitest

# ファイルを指定して実行
npx vitest run src/lib/contact.test.js

# テスト名で絞り込んで実行
npx vitest run -t "メールアドレス"
```

| ファイル | テストする内容 |
|----------|----------------|
| `src/lib/contact.test.js` | 入力チェックの境界値と形式、前後の空白の除去 |
| `src/App.test.jsx` | 初期表示、エラー表示、画面遷移、送信処理 |

テストを追加・変更するときのルールは [CLAUDE.md](./CLAUDE.md) の「テストルール」を参照してください。
