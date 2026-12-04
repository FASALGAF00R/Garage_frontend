import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { Input } from './ui/input.jsx';

export default function PasswordField(props) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;

  return (
    <div className="relative">
      <Input {...props} type={visible ? 'text' : 'password'} className="h-10 pr-11" />
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted-foreground hover:text-primary"
      >
        <Icon className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
