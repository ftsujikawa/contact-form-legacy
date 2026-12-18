import { useState } from 'react';
import CompleteView from './components/CompleteView';
import ConfirmView from './components/ConfirmView';
import ContactForm from './components/ContactForm';
import { EMPTY_CONTACT, trimContact, validateContact } from './lib/contact';
import { submitContact } from './lib/submitContact';
import './App.css';

function App() {
  const [values, setValues] = useState(EMPTY_CONTACT);
  const [errors, setErrors] = useState({});
  const [isConfirm, setIsConfirm] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // 確認画面の表示と送信には、前後の空白を取り除いた値を使う
  const contact = trimContact(values);

  const handleChange = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleConfirm = () => {
    const newErrors = validateContact(values);
    setErrors(newErrors);
    if (Object.keys(newErrors).length === 0) {
      setIsConfirm(true);
    }
  };

  const handleBack = () => {
    setIsConfirm(false);
  };

  const handleSubmit = () => {
    submitContact(contact);
    setIsSubmitted(true);
  };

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
