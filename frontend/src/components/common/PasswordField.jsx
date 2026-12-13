import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import Field from './Field.jsx';

export default function PasswordField(props) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Field {...props} type={visible ? 'text' : 'password'} maxLength={72} />
      <button
        type="button"
        className="absolute right-1 top-[23px] flex h-11 w-11 items-center justify-center text-white/60"
        onClick={() => setVisible(!visible)}
        aria-label={visible ? 'Hide password' : 'Show password'}
      >
        {visible ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}
