import { describe, expect, test } from 'vitest'
import { EMPTY_CONTACT, trimContact, validateContact } from './contact'

const VALID_CONTACT = Object.freeze({
  name: '山田 太郎',
  email: 'taro@example.com',
  message: 'サービスの料金について教えてください。',
})

describe('validateContact', () => {
  test('全項目が有効なとき、エラーなしになる', () => {
    expect(validateContact(VALID_CONTACT)).toEqual({})
  })

  test('全項目が未入力のとき、すべての未入力エラーになる', () => {
    expect(validateContact(EMPTY_CONTACT)).toEqual({
      name: '名前を入力してください',
      email: 'メールアドレスを入力してください',
      message: 'お問い合わせ内容を入力してください',
    })
  })

  test.each([
    ['名前が未入力', { name: '' }, { name: '名前を入力してください' }],
    ['名前が1文字', { name: 'あ' }, { name: '名前は2文字以上で入力してください' }],
    ['名前が51文字', { name: 'あ'.repeat(51) }, { name: '名前は50文字以内で入力してください' }],
    ['名前が半角スペースだけ', { name: '  ' }, { name: '名前を入力してください' }],
    ['名前が全角スペースだけ', { name: '\u3000\u3000' }, { name: '名前を入力してください' }],
    ['名前が前後の空白を除いて1文字', { name: ' あ ' }, { name: '名前は2文字以上で入力してください' }],
    ['メールアドレスが未入力', { email: '' }, { email: 'メールアドレスを入力してください' }],
    ['メールアドレスが@なし', { email: 'taro.example.com' }, { email: '正しいメールアドレスを入力してください' }],
    ['メールアドレスが.なし', { email: 'taro@example' }, { email: '正しいメールアドレスを入力してください' }],
    ['メールアドレスが空白だけ', { email: '  ' }, { email: 'メールアドレスを入力してください' }],
    ['メールアドレスが@と.だけ', { email: '@.' }, { email: '正しいメールアドレスを入力してください' }],
    ['メールアドレスが@より前が空', { email: '@example.com' }, { email: '正しいメールアドレスを入力してください' }],
    ['メールアドレスが@の直後が.', { email: 'taro@.com' }, { email: '正しいメールアドレスを入力してください' }],
    ['メールアドレスが末尾が.', { email: 'taro@example.' }, { email: '正しいメールアドレスを入力してください' }],
    ['メールアドレスが.が@より前だけ', { email: 'taro.yamada@example' }, { email: '正しいメールアドレスを入力してください' }],
    ['メールアドレスがドメインの.が連続', { email: 'taro@example..com' }, { email: '正しいメールアドレスを入力してください' }],
    ['メールアドレスが@が2つ', { email: 'taro@@example.com' }, { email: '正しいメールアドレスを入力してください' }],
    ['メールアドレスが途中に空白を含む値', { email: 'taro yamada@example.com' }, { email: '正しいメールアドレスを入力してください' }],
    ['お問い合わせ内容が未入力', { message: '' }, { message: 'お問い合わせ内容を入力してください' }],
    ['お問い合わせ内容が半角スペースだけ', { message: ' '.repeat(10) }, { message: 'お問い合わせ内容を入力してください' }],
    ['お問い合わせ内容が全角スペースだけ', { message: '\u3000'.repeat(10) }, { message: 'お問い合わせ内容を入力してください' }],
    ['お問い合わせ内容が改行だけ', { message: '\n'.repeat(10) }, { message: 'お問い合わせ内容を入力してください' }],
    ['お問い合わせ内容が前後の空白を除いて9文字', { message: ` ${'あ'.repeat(9)} ` }, { message: 'お問い合わせ内容は10文字以上で入力してください' }],
    ['お問い合わせ内容が9文字', { message: 'あ'.repeat(9) }, { message: 'お問い合わせ内容は10文字以上で入力してください' }],
    ['お問い合わせ内容が1001文字', { message: 'あ'.repeat(1001) }, { message: 'お問い合わせ内容は1000文字以内で入力してください' }],
  ])('%sのとき、その項目だけがエラーになる', (_condition, overrides, expectedErrors) => {
    const errors = validateContact({ ...VALID_CONTACT, ...overrides })

    expect(errors).toEqual(expectedErrors)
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
  ])('%sのとき、エラーなしになる', (_condition, overrides) => {
    const errors = validateContact({ ...VALID_CONTACT, ...overrides })

    expect(errors).toEqual({})
  })
})

describe('trimContact', () => {
  test('前後に空白や改行があるとき、全項目から取り除かれる', () => {
    const contact = trimContact({
      name: ` ${VALID_CONTACT.name}\u3000`,
      email: ` ${VALID_CONTACT.email} `,
      message: `\n${VALID_CONTACT.message}\n`,
    })

    expect(contact).toEqual(VALID_CONTACT)
  })

  test('途中に空白や改行があるとき、そのまま残る', () => {
    const contact = { ...VALID_CONTACT, message: '料金について\n\n教えて ください。' }

    expect(trimContact(contact)).toEqual(contact)
  })
})
