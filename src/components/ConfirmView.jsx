/** @typedef {import('../lib/contact').Contact} Contact */

/**
 * 確認画面。渡された値をそのまま表示する。
 *
 * @param {object} props
 * @param {Contact} props.contact 送信する値。表示と送信内容を一致させるため、前後の空白を取り除いたものを渡す
 * @param {() => void} props.onBack 「戻る」で呼ばれる
 * @param {() => void} props.onSubmit 「送信する」で呼ばれる
 */
function ConfirmView({ contact, onBack, onSubmit }) {
  return (
    <div className="container">
      <h1>入力内容の確認</h1>
      <div className="confirm-item">
        <label>お名前</label>
        <p>{contact.name}</p>
      </div>
      <div className="confirm-item">
        <label>メールアドレス</label>
        <p>{contact.email}</p>
      </div>
      <div className="confirm-item">
        <label>お問い合わせ内容</label>
        <p>{contact.message}</p>
      </div>
      <div className="button-group">
        <button type="button" onClick={onBack} className="back-button">戻る</button>
        <button type="button" onClick={onSubmit} className="submit-button">送信する</button>
      </div>
    </div>
  );
}

export default ConfirmView;
