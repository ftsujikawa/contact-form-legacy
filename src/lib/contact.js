const NAME_MIN_LENGTH = 2;
const NAME_MAX_LENGTH = 50;
const MESSAGE_MIN_LENGTH = 10;
const MESSAGE_MAX_LENGTH = 1000;

// 「ローカル部@ドメイン」の形式で、ドメインは . で区切られた2つ以上の部分からなること
const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

/**
 * @typedef {{ name: string, email: string, message: string }} Contact
 * @typedef {{ name?: string, email?: string, message?: string }} ContactErrors
 */

/** @type {Readonly<Contact>} */
export const EMPTY_CONTACT = Object.freeze({ name: '', email: '', message: '' });

/**
 * 全項目の前後の空白を取り除いた新しいオブジェクトを返す
 * @param {Contact} contact
 * @returns {Contact}
 */
export function trimContact({ name, email, message }) {
  return { name: name.trim(), email: email.trim(), message: message.trim() };
}

/**
 * 名前のエラー文言を返す。未入力と文字数を確認する。
 * @param {string} name 前後の空白を取り除いた値
 * @returns {string | null} エラー文言。問題がなければ null
 */
function getNameError(name) {
  if (!name) return '名前を入力してください';
  if (name.length < NAME_MIN_LENGTH) return `名前は${NAME_MIN_LENGTH}文字以上で入力してください`;
  if (name.length > NAME_MAX_LENGTH) return `名前は${NAME_MAX_LENGTH}文字以内で入力してください`;
  return null;
}

/**
 * メールアドレスのエラー文言を返す。未入力と形式を確認する。
 * @param {string} email 前後の空白を取り除いた値
 * @returns {string | null} エラー文言。問題がなければ null
 */
function getEmailError(email) {
  if (!email) return 'メールアドレスを入力してください';
  if (!EMAIL_PATTERN.test(email)) return '正しいメールアドレスを入力してください';
  return null;
}

/**
 * お問い合わせ内容のエラー文言を返す。未入力と文字数を確認する。
 * @param {string} message 前後の空白を取り除いた値
 * @returns {string | null} エラー文言。問題がなければ null
 */
function getMessageError(message) {
  if (!message) return 'お問い合わせ内容を入力してください';
  if (message.length < MESSAGE_MIN_LENGTH) return `お問い合わせ内容は${MESSAGE_MIN_LENGTH}文字以上で入力してください`;
  if (message.length > MESSAGE_MAX_LENGTH) return `お問い合わせ内容は${MESSAGE_MAX_LENGTH}文字以内で入力してください`;
  return null;
}

/**
 * 前後の空白を除いて判定し、エラーのある項目だけを持つオブジェクトを返す(エラーがなければ空)
 * @param {Contact} contact
 * @returns {ContactErrors}
 */
export function validateContact(contact) {
  const { name, email, message } = trimContact(contact);
  const errors = {
    name: getNameError(name),
    email: getEmailError(email),
    message: getMessageError(message),
  };
  return Object.fromEntries(Object.entries(errors).filter(([, error]) => error));
}
