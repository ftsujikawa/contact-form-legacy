/**
 * 送信完了画面。
 *
 * @param {object} props
 * @param {() => void} props.onReset 「新しいお問い合わせ」で呼ばれる
 */
function CompleteView({ onReset }) {
  return (
    <div className="container">
      <h1>送信完了</h1>
      <p>お問い合わせありがとうございます。</p>
      <p>内容を確認の上、担当者よりご連絡いたします。</p>
      <button className="confirm-button" style={{ marginTop: '20px' }} onClick={onReset}>新しいお問い合わせ</button>
    </div>
  );
}

export default CompleteView;
