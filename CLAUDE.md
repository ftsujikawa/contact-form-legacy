# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## コマンド

```bash
npm run dev      # 開発サーバー (Vite)
npm run build    # 本番ビルド (dist/)
npm run lint     # ESLint
npm test         # 全テストを1回実行 (vitest run、watch なし)

npx vitest run src/App.test.jsx       # ファイル単位で実行
npx vitest run -t "フォームのタイトル"  # テスト名で絞り込み
npx vitest                            # watch モード
```

カバレッジ用のパッケージ (`@vitest/coverage-v8` など) は未導入のため、`--coverage` はそのままでは使えない。

## アーキテクチャ

React 19 + Vite の単一ページのお問い合わせフォーム。TypeScript、ルーター、状態管理・フォームライブラリは使っていない。

| ファイル | 役割 |
|----------|------|
| `src/App.jsx` | state の管理と画面の切り替え |
| `src/components/ContactForm.jsx` | 入力画面 |
| `src/components/ConfirmView.jsx` | 確認画面 |
| `src/components/CompleteView.jsx` | 送信完了画面 |
| `src/lib/contact.js` | 初期値、前後の空白の除去、入力チェック(React に依存しない純粋関数) |
| `src/lib/submitContact.js` | 送信処理(モック) |

画面コンポーネントは state を持たず、値とイベントハンドラーを props で受け取る。スタイルはすべて `src/App.css` にある。

### 画面遷移

URL は変わらず、2つの真偽値 state による早期 return で3画面を切り替える。

| 画面 | 条件 |
|------|------|
| 送信完了 | `isSubmitted`(最優先で判定) |
| 確認 | `isConfirm` |
| 入力 | 上記以外 |

- 入力 → 確認: `handleConfirm` が `validateContact()` を呼び、エラーがない場合のみ進む。確認画面には前後の空白を取り除いた値を表示する。
- 確認 → 入力:「戻る」。入力値は state に残るため、前後の空白も含めて入力したまま保持される。
- 確認 → 完了: `handleSubmit` が `submitContact()` を呼ぶ。**送信はモック**で、前後の空白を取り除いた値を `console.log` に出力するだけ。API 通信はない。
- 完了 → 入力:「新しいお問い合わせ」で `handleReset` が全 state を初期化する。state を追加したらここにもリセットを足すこと。

### バリデーション

`validateContact()` は、エラーのある項目だけを持つオブジェクトを返す(エラーがなければ空)。`App` がそれを `errors` state に保存する。実行されるのは入力フォームの送信時(「確認画面へ」)のみで、入力中にはエラーは更新されない。名前とお問い合わせ内容は、前後の空白や改行を除いた文字数で判定する(state の値は変更しない)。メールアドレスも前後の空白を除き、`EMAIL_PATTERN` で形式を確認する。途中に空白を含む値はエラーにする。

## テストと Lint の注意点

- Vitest の設定は `vite.config.js` の `test` にある。`globals: true` だが、ESLint にはグローバルが定義されていないため、`describe` / `test` / `expect` / `vi` などは `vitest` から明示的に import する(しないと `no-undef` で `npm run lint` が失敗する)。jest-dom のマッチャーは `src/setupTests.js` で読み込む。
- `src/lib/contact.test.js` は入力チェックの境界値と形式、空白の除去をカバーしている。
- `src/App.test.jsx` は初期表示、エラー表示、画面遷移、送信処理を、画面の操作を通してカバーしている。入力や画面遷移の操作には、同ファイル冒頭のヘルパー関数(`fillForm`、`goToConfirm`、`goToComplete` など)を使う。
- UI 文言、コード内コメント、テスト名は日本語で書かれている。

## テストルール

### 網羅性

機能の追加・変更時は、正常系・異常系・境界値をそろえてテストする。

- **正常系**: 有効な入力で確認画面へ進み、入力値が表示される。
- **異常系**: 未入力や不正な形式で、該当するエラー文言が表示され、入力画面に留まる。
- **境界値**: 上限・下限の両側をテストする。

| 項目 | エラー | 通過 |
|------|--------|------|
| 名前(前後の空白を除く) | 0、1、51文字、空白のみ | 2、50文字 |
| メールアドレス(前後の空白を除く) | 空、空白のみ、`@` なし、`.` なし、`@.`、`.` の位置が不正、`@` が2つ、途中に空白を含む | `a@b.c`、記号やサブドメインを含む値 |
| お問い合わせ内容(前後の空白を除く) | 0、9、1001文字、空白のみ | 10、1000文字 |

境界値と形式は `src/lib/contact.test.js` で網羅し、`src/App.test.jsx` では項目ごとに代表的なエラーが画面に表示されることを確認する。`validateContact()` の条件を変えたら、この表とテストも更新する。

### 可読性

- テスト名は日本語で「条件」と「期待結果」を書く(例: `名前が1文字のとき、文字数エラーが表示される`)。
- 準備・操作・検証 (Arrange / Act / Assert) の順に書き、空行で区切る。
- 1つのテストで検証する振る舞いは1つにする。
- 境界値のように入力と期待値だけが違うケースは `test.each` でまとめる。
- 長い文字列は `'あ'.repeat(50)` のように、文字数が読み取れる形で書く。

### 独立性

- 画面のテストでは、各テストで `render(<App />)` を呼び、実行順序や他のテストの結果に依存させない。
- 可変の値をテスト間で共有しない。
- `vi.spyOn` のスパイは `afterEach` の `vi.restoreAllMocks()` で元に戻す。`vi.fn()` は対象外のため、テストごとに作り直すか `vi.resetAllMocks()` でリセットする。
- DOM は Testing Library が自動でクリーンアップする。

### 保守性

- 画面のテストでは、state や内部関数ではなく、ユーザーから見える表示と操作を検証する。`src/lib/` の純粋関数は、入力と戻り値を直接検証する。
- 要素は `getByRole`、`getByLabelText`、`getByText` の順に優先して取得する。クラス名や DOM 構造には依存しない。
- 入力欄のラベルには必須マーク `*` が含まれるため、`getByLabelText(/お名前/)` のように正規表現で取得する。
- 存在しないことの検証には `queryBy*` を使う。
- 「有効な値を入力して確認画面へ進む」など繰り返す操作は、ヘルパー関数にまとめる。
- `@testing-library/user-event` は未導入のため、操作には `fireEvent` を使う。

### 状態遷移

画面は見出し(`お問い合わせフォーム` / `入力内容の確認` / `送信完了`)で判別し、次の遷移をカバーする。

| 遷移 | 確認すること |
|------|--------------|
| 入力 → 確認 | 入力値が確認画面に表示される |
| 入力 → 入力(検証エラー) | エラーが表示され、入力値が残る |
| エラー修正 → 確認 | 修正後に再送信すると進める |
| 確認 → 入力(戻る) | 入力値が保持される |
| 確認 → 完了 | 完了メッセージが表示される |
| 完了 → 入力 | 全項目が空で、エラーも表示されない |

### モックの方針

- モックは外部との境界(API 通信、時刻、`console` など)に限る。`App`、`validateContact()`、React の state はモックしない。
- 現在の送信処理は `console.log` のみなので、`vi.spyOn(console, 'log').mockImplementation(() => {})` で出力を抑え、送信データを検証する。
- API 通信を導入したら通信部分だけをモックし、成功と失敗の両方をテストする。
