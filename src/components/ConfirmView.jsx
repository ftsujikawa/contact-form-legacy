// 確認画面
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
