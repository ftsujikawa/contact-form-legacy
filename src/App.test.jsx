import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, test, vi } from 'vitest'
import App from './App'

const VALID_INPUT = Object.freeze({
  name: '山田 太郎',
  email: 'taro@example.com',
  message: 'サービスの料金について教えてください。',
})

const nameField = () => screen.getByLabelText(/お名前/)
const emailField = () => screen.getByLabelText(/メールアドレス/)
const messageField = () => screen.getByLabelText(/お問い合わせ内容/)

// 前後に空白や改行を付けた入力。取り除くと VALID_INPUT と同じ値になる
const PADDED_INPUT = Object.freeze({
  name: ` ${VALID_INPUT.name}\u3000`,
  email: ` ${VALID_INPUT.email} `,
  message: `\n${VALID_INPUT.message}\n`,
})

// getByText は既定で前後の空白を無視するため、空白も含めて完全一致で取得する
const getByExactText = (text) => screen.getByText(text, { normalizer: (value) => value })

const heading = (name) => screen.getByRole('heading', { name })
const clickButton = (name) => fireEvent.click(screen.getByRole('button', { name }))

// 指定した項目だけを有効な値から差し替えて入力する
const fillForm = (overrides = {}) => {
  const input = { ...VALID_INPUT, ...overrides }
  fireEvent.change(nameField(), { target: { value: input.name } })
  fireEvent.change(emailField(), { target: { value: input.email } })
  fireEvent.change(messageField(), { target: { value: input.message } })
}

const goToConfirm = (overrides) => {
  fillForm(overrides)
  clickButton('確認画面へ')
}

const goToComplete = (overrides) => {
  goToConfirm(overrides)
  clickButton('送信する')
}

const mockConsoleLog = () => vi.spyOn(console, 'log').mockImplementation(() => {})

describe('App', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('初期表示', () => {
    test('フォームのタイトルが表示される', () => {
      render(<App />)

      expect(heading('お問い合わせフォーム')).toBeInTheDocument()
    })

    test('全項目が空で表示される', () => {
      render(<App />)

      expect(nameField()).toHaveValue('')
      expect(emailField()).toHaveValue('')
      expect(messageField()).toHaveValue('')
    })
  })

  describe('バリデーション', () => {
    test('全項目が未入力のとき、すべての未入力エラーが表示される', () => {
      render(<App />)

      clickButton('確認画面へ')

      expect(screen.getByText('名前を入力してください')).toBeInTheDocument()
      expect(screen.getByText('メールアドレスを入力してください')).toBeInTheDocument()
      expect(screen.getByText('お問い合わせ内容を入力してください')).toBeInTheDocument()
    })

    test.each([
      ['名前が未入力', { name: '' }, '名前を入力してください'],
      ['名前が1文字', { name: 'あ' }, '名前は2文字以上で入力してください'],
      ['名前が51文字', { name: 'あ'.repeat(51) }, '名前は50文字以内で入力してください'],
      ['名前が半角スペースだけ', { name: '  ' }, '名前を入力してください'],
      ['名前が全角スペースだけ', { name: '\u3000\u3000' }, '名前を入力してください'],
      ['名前が前後の空白を除いて1文字', { name: ' あ ' }, '名前は2文字以上で入力してください'],
      ['メールアドレスが未入力', { email: '' }, 'メールアドレスを入力してください'],
      ['メールアドレスが@なし', { email: 'taro.example.com' }, '正しいメールアドレスを入力してください'],
      ['メールアドレスが.なし', { email: 'taro@example' }, '正しいメールアドレスを入力してください'],
      ['メールアドレスが空白だけ', { email: '  ' }, 'メールアドレスを入力してください'],
      ['メールアドレスが@と.だけ', { email: '@.' }, '正しいメールアドレスを入力してください'],
      ['メールアドレスが@より前が空', { email: '@example.com' }, '正しいメールアドレスを入力してください'],
      ['メールアドレスが@の直後が.', { email: 'taro@.com' }, '正しいメールアドレスを入力してください'],
      ['メールアドレスが末尾が.', { email: 'taro@example.' }, '正しいメールアドレスを入力してください'],
      ['メールアドレスが.が@より前だけ', { email: 'taro.yamada@example' }, '正しいメールアドレスを入力してください'],
      ['メールアドレスがドメインの.が連続', { email: 'taro@example..com' }, '正しいメールアドレスを入力してください'],
      ['メールアドレスが@が2つ', { email: 'taro@@example.com' }, '正しいメールアドレスを入力してください'],
      ['メールアドレスが途中に空白を含む値', { email: 'taro yamada@example.com' }, '正しいメールアドレスを入力してください'],
      ['お問い合わせ内容が未入力', { message: '' }, 'お問い合わせ内容を入力してください'],
      ['お問い合わせ内容が半角スペースだけ', { message: ' '.repeat(10) }, 'お問い合わせ内容を入力してください'],
      ['お問い合わせ内容が全角スペースだけ', { message: '\u3000'.repeat(10) }, 'お問い合わせ内容を入力してください'],
      ['お問い合わせ内容が改行だけ', { message: '\n'.repeat(10) }, 'お問い合わせ内容を入力してください'],
      ['お問い合わせ内容が前後の空白を除いて9文字', { message: ` ${'あ'.repeat(9)} ` }, 'お問い合わせ内容は10文字以上で入力してください'],
      ['お問い合わせ内容が9文字', { message: 'あ'.repeat(9) }, 'お問い合わせ内容は10文字以上で入力してください'],
      ['お問い合わせ内容が1001文字', { message: 'あ'.repeat(1001) }, 'お問い合わせ内容は1000文字以内で入力してください'],
    ])('%sのとき、エラーが表示され入力画面に留まる', (_condition, overrides, expectedError) => {
      render(<App />)

      goToConfirm(overrides)

      expect(screen.getByText(expectedError)).toBeInTheDocument()
      expect(heading('お問い合わせフォーム')).toBeInTheDocument()
    })

    test.each([
      ['名前が2文字', { name: 'あ'.repeat(2) }],
      ['名前が50文字', { name: 'あ'.repeat(50) }],
      ['名前が前後の空白を除いて50文字', { name: ` ${'あ'.repeat(50)} ` }],
      ['メールアドレスが最短の形式', { email: 'a@b.c' }],
      ['メールアドレスが記号とサブドメインを含む値', { email: 'taro.yamada+test@mail.example.co.jp' }],
      ['メールアドレスの前後に半角スペースが付いた値', { email: ' taro@example.com ' }],
      ['メールアドレスの前後に全角スペースが付いた値', { email: '\u3000taro@example.com\u3000' }],
      ['お問い合わせ内容が10文字', { message: 'あ'.repeat(10) }],
      ['お問い合わせ内容が1000文字', { message: 'あ'.repeat(1000) }],
      ['お問い合わせ内容が前後の空白を除いて1000文字', { message: ` ${'あ'.repeat(1000)} ` }],
    ])('%sのとき、確認画面へ進む', (_condition, overrides) => {
      render(<App />)

      goToConfirm(overrides)

      expect(heading('入力内容の確認')).toBeInTheDocument()
    })

    test('1項目だけが不正なとき、他の項目のエラーは表示されない', () => {
      render(<App />)

      goToConfirm({ name: '' })

      expect(screen.getByText('名前を入力してください')).toBeInTheDocument()
      expect(screen.queryByText(/メールアドレスを入力してください/)).not.toBeInTheDocument()
      expect(screen.queryByText(/お問い合わせ内容(を|は).*入力してください/)).not.toBeInTheDocument()
    })
  })

  describe('画面遷移', () => {
    test('有効な値で確認画面へ進むと、入力値が表示される', () => {
      render(<App />)

      goToConfirm()

      expect(heading('入力内容の確認')).toBeInTheDocument()
      expect(screen.getByText(VALID_INPUT.name)).toBeInTheDocument()
      expect(screen.getByText(VALID_INPUT.email)).toBeInTheDocument()
      expect(screen.getByText(VALID_INPUT.message)).toBeInTheDocument()
    })

    test('前後に空白や改行を付けて確認画面へ進むと、取り除いた値が表示される', () => {
      render(<App />)

      goToConfirm(PADDED_INPUT)

      expect(getByExactText(VALID_INPUT.name)).toBeInTheDocument()
      expect(getByExactText(VALID_INPUT.email)).toBeInTheDocument()
      expect(getByExactText(VALID_INPUT.message)).toBeInTheDocument()
    })

    test('前後に空白や改行を付けて確認画面から戻ると、入力したままの値が残る', () => {
      render(<App />)
      goToConfirm(PADDED_INPUT)

      clickButton('戻る')

      expect(nameField()).toHaveValue(PADDED_INPUT.name)
      expect(emailField()).toHaveValue(PADDED_INPUT.email)
      expect(messageField()).toHaveValue(PADDED_INPUT.message)
    })

    test('検証エラーのとき、入力値が残る', () => {
      render(<App />)

      goToConfirm({ name: 'あ' })

      expect(nameField()).toHaveValue('あ')
      expect(emailField()).toHaveValue(VALID_INPUT.email)
      expect(messageField()).toHaveValue(VALID_INPUT.message)
    })

    test('エラーを修正して再送信すると、確認画面へ進む', () => {
      render(<App />)
      goToConfirm({ name: '' })

      fireEvent.change(nameField(), { target: { value: VALID_INPUT.name } })
      clickButton('確認画面へ')

      expect(heading('入力内容の確認')).toBeInTheDocument()
    })

    test('エラー修正後に確認画面から戻ると、以前のエラーは表示されない', () => {
      render(<App />)
      goToConfirm({ name: '' })
      goToConfirm()

      clickButton('戻る')

      expect(heading('お問い合わせフォーム')).toBeInTheDocument()
      expect(screen.queryByText('名前を入力してください')).not.toBeInTheDocument()
    })

    test('確認画面から戻ると、入力値が保持される', () => {
      render(<App />)
      goToConfirm()

      clickButton('戻る')

      expect(heading('お問い合わせフォーム')).toBeInTheDocument()
      expect(nameField()).toHaveValue(VALID_INPUT.name)
      expect(emailField()).toHaveValue(VALID_INPUT.email)
      expect(messageField()).toHaveValue(VALID_INPUT.message)
    })

    test('送信すると、完了メッセージが表示される', () => {
      mockConsoleLog()
      render(<App />)

      goToComplete()

      expect(heading('送信完了')).toBeInTheDocument()
      expect(screen.getByText('お問い合わせありがとうございます。')).toBeInTheDocument()
      expect(screen.getByText('内容を確認の上、担当者よりご連絡いたします。')).toBeInTheDocument()
    })

    test('完了画面から新しいお問い合わせを始めると、全項目が空でエラーも表示されない', () => {
      mockConsoleLog()
      render(<App />)
      goToComplete()

      clickButton('新しいお問い合わせ')

      expect(heading('お問い合わせフォーム')).toBeInTheDocument()
      expect(nameField()).toHaveValue('')
      expect(emailField()).toHaveValue('')
      expect(messageField()).toHaveValue('')
      expect(screen.queryByText(/入力してください/)).not.toBeInTheDocument()
    })
  })

  describe('送信処理', () => {
    test('確認画面へ進んだだけでは、送信されない', () => {
      const logSpy = mockConsoleLog()
      render(<App />)

      goToConfirm()

      expect(logSpy).not.toHaveBeenCalled()
    })

    test('送信すると、入力値が1回だけ送信される', () => {
      const logSpy = mockConsoleLog()
      render(<App />)

      goToComplete()

      expect(logSpy).toHaveBeenCalledExactlyOnceWith('送信データ:', VALID_INPUT)
    })

    test('前後に空白や改行を付けて送信すると、取り除いた値が送信される', () => {
      const logSpy = mockConsoleLog()
      render(<App />)

      goToComplete(PADDED_INPUT)

      expect(logSpy).toHaveBeenCalledExactlyOnceWith('送信データ:', VALID_INPUT)
    })

    test('お問い合わせ内容の途中に空白や改行があるとき、そのまま送信される', () => {
      const logSpy = mockConsoleLog()
      const message = '料金について\n\n教えて ください。'
      render(<App />)

      goToComplete({ message })

      expect(logSpy).toHaveBeenCalledExactlyOnceWith('送信データ:', { ...VALID_INPUT, message })
    })
  })
})
