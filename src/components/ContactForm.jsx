/** @typedef {import('../lib/contact').Contact} Contact */
/** @typedef {import('../lib/contact').ContactErrors} ContactErrors */

/**
 * 入力画面。入力値もエラーも自身では保持せず、props で受け取ったものを表示する。
 *
 * @param {object} props
 * @param {Contact} props.values 入力欄に表示する値(前後の空白も含む、入力されたままの値)
 * @param {ContactErrors} props.errors 項目ごとのエラー文言。エラーのない項目は含まない
 * @param {(field: keyof Contact, value: string) => void} props.onChange 入力値が変わるたびに呼ばれる
 * @param {() => void} props.onSubmit 「確認画面へ」で呼ばれる。入力チェックは呼び出し側で行う
 */
function ContactForm({ values, errors, onChange, onSubmit }) {
  /**
   * ページの再読み込みを防ぎ、送信されたことを親に伝える。
   * @param {import('react').FormEvent<HTMLFormElement>} e
   */
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <div className="container">
      <h1>お問い合わせフォーム</h1>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">お名前 <span className="required">*</span></label>
          <input
            type="text"
            id="name"
            value={values.name}
            onChange={(e) => onChange('name', e.target.value)}
            placeholder="山田 太郎"
          />
          {errors.name && <span className="error">{errors.name}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="email">メールアドレス <span className="required">*</span></label>
          <input
            type="text"
            id="email"
            value={values.email}
            onChange={(e) => onChange('email', e.target.value)}
            placeholder="example@example.com"
          />
          {errors.email && <span className="error">{errors.email}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="message">お問い合わせ内容 <span className="required">*</span></label>
          <textarea
            id="message"
            value={values.message}
            onChange={(e) => onChange('message', e.target.value)}
            rows="5"
            placeholder="お問い合わせ内容を入力してください"
          />
          {errors.message && <span className="error">{errors.message}</span>}
        </div>

        <button type="submit" className="confirm-button">確認画面へ</button>
      </form>
    </div>
  );
}

export default ContactForm;
