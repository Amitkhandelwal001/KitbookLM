import { GoogleLogin } from '../../auth/components/GoogleLogin';
import { LoginForm } from '../../auth/components/LoginForm';
import { SignupForm } from '../../auth/components/SignupForm';

export type AuthMode = 'signup' | 'login';

const TABS: { mode: AuthMode; label: string }[] = [
  { mode: 'signup', label: 'Sign up' },
  { mode: 'login', label: 'Log in' },
];

export const AuthCard = ({ mode, onModeChange }: { mode: AuthMode; onModeChange: (mode: AuthMode) => void }) => (
  <div className="rounded-2xl border border-white/10 bg-zinc-900 p-5 sm:p-6 shadow-2xl shadow-black/40">
    <div className="grid grid-cols-2 gap-1 p-1 mb-5 rounded-xl bg-zinc-950 border border-white/5">
      {TABS.map((tab) => (
        <button
          key={tab.mode}
          type="button"
          aria-pressed={mode === tab.mode}
          onClick={() => onModeChange(tab.mode)}
          className={`py-2.5 rounded-lg text-sm font-medium transition-colors ${
            mode === tab.mode ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
    <GoogleLogin />
    {mode === 'signup' ? <SignupForm /> : <LoginForm />}
  </div>
);
