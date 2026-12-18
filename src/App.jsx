import { useState } from 'react';
import CompleteView from './components/CompleteView';
import ConfirmView from './components/ConfirmView';
import ContactForm from './components/ContactForm';
import { EMPTY_CONTACT, trimContact, validateContact } from './lib/contact';
import { submitContact } from './lib/submitContact';
import './App.css';

/** @typedef {import('./lib/contact').Contact} Contact */
/** @typedef {import('./lib/contact').ContactErrors} ContactErrors */

/**
 * お問い合わせフォーム全体の state を管理し、入力・確認・送信完了の3画面を切り替える。
 *
 * 表示する画面は `isSubmitted`(送信完了)、`isConfirm`(確認)の順に判定し、
 * どちらも false なら入力画面になる。
 */
function App() {
  const [values, setValues] = useState(EMPTY_CONTACT);
  const [errors, setErrors] = useState(/** @type {ContactErrors} */ ({}));
  const [isConfirm, setIsConfirm] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // 確認画面の表示と送信には、前後の空白を取り除いた値を使う
  const contact = trimContact(values);

  /**
   * 指定した項目の入力値を更新する。エラー表示は更新しない。
   * @param {keyof Contact} field 更新する項目
   * @param {string} value 入力された値(前後の空白も含めてそのまま保持する)
   */
  const handleChange = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  /** 入力チェックの結果を画面に反映し、エラーがなければ確認画面へ進む。 */
  const handleConfirm = () => {
    const newErrors = validateContact(values);
    setErrors(newErrors);
    if (Object.keys(newErrors).length === 0) {
      setIsConfirm(true);
    }
  };

  /** 入力値を保持したまま、入力画面へ戻る。 */
  const handleBack = () => {
    setIsConfirm(false);
  };

  /** 前後の空白を取り除いた値を送信し、送信完了画面へ進む。 */
  const handleSubmit = () => {
    submitContact(contact);
    setIsSubmitted(true);
  };

  /** すべての state を初期値に戻し、空の入力画面を表示する。state を追加したらここにも追加する。 */
  const handleReset = () => {
    setValues(EMPTY_CONTACT);
    setErrors({});
    setIsConfirm(false);
    setIsSubmitted(false);
  };

  if (isSubmitted) {
    return <CompleteView onReset={handleReset} />;
  }

  if (isConfirm) {
    return <ConfirmView contact={contact} onBack={handleBack} onSubmit={handleSubmit} />;
  }

  return (
    <ContactForm
      values={values}
      errors={errors}
      onChange={handleChange}
      onSubmit={handleConfirm}
    />
  );
}

export default App;
