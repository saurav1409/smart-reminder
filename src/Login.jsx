import { useEffect, useState } from 'react';
import { auth, googleProvider } from './firebase';
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInAnonymously,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import { formatAuthError, validateEmailPasswordInput } from './utils/authUtils';
import { loadSkyPreferences } from './utils/skyUtils';
import SkyBackdrop from './components/SkyBackdrop';

export default function Login() {
  const [skyPrefs] = useState(loadSkyPreferences);
  const [now, setNow] = useState(() => new Date());
  const [authMode, setAuthMode] = useState('signin'); // 'signin' | 'signup'

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(id);
  }, []);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busyMode, setBusyMode] = useState(null); // 'email' | 'reset' | 'google' | 'guest' | null
  const [errorMessage, setErrorMessage] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const isSignUp = authMode === 'signup';

  const switchMode = (nextMode) => {
    setAuthMode(nextMode);
    setErrorMessage('');
    setStatusMessage('');
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setStatusMessage('');

    const validationError = validateEmailPasswordInput({ email, password, isSignUp });
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    const trimmedEmail = email.trim();
    setBusyMode('email');
    try {
      if (isSignUp) {
        const credential = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
        const trimmedName = name.trim();
        if (trimmedName) {
          await updateProfile(credential.user, { displayName: trimmedName }).catch(() => {});
        }
      } else {
        await signInWithEmailAndPassword(auth, trimmedEmail, password);
      }
    } catch (error) {
      console.error('Email auth error:', error);
      setErrorMessage(formatAuthError(error));
    } finally {
      setBusyMode(null);
    }
  };

  const handlePasswordReset = async () => {
    setErrorMessage('');
    setStatusMessage('');
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage('Enter your email address above first, then click Forgot password.');
      return;
    }

    setBusyMode('reset');
    try {
      await sendPasswordResetEmail(auth, trimmedEmail);
      setStatusMessage(`Password reset link sent to ${trimmedEmail}. Check your inbox (and spam folder).`);
    } catch (error) {
      console.error('Password reset error:', error);
      setErrorMessage(formatAuthError(error));
    } finally {
      setBusyMode(null);
    }
  };

  const handleGoogleSignIn = async () => {
    setBusyMode('google');
    setErrorMessage('');
    setStatusMessage('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Error signing in with Google:', error);
      const friendly = formatAuthError(error);
      if (friendly) setErrorMessage(friendly);
    } finally {
      setBusyMode(null);
    }
  };

  const handleGuestSignIn = async () => {
    setBusyMode('guest');
    setErrorMessage('');
    setStatusMessage('');
    try {
      await signInAnonymously(auth);
    } catch (error) {
      console.error('Unable to start a guest session:', error);
      setErrorMessage('Guest access is not enabled for this project. Please sign in with email or Google.');
    } finally {
      setBusyMode(null);
    }
  };

  return (
    <div className="min-h-screen bg-mist flex items-center justify-center p-4 font-body text-ink antialiased relative overflow-hidden isolate">
      <SkyBackdrop now={now} skyPrefs={skyPrefs} fullWidth />
      {!skyPrefs.enabled && (
        <>
          <div className="absolute top-0 right-0 w-[48vw] h-[72vh] bg-gradient-to-br from-violet/15 to-teal/10 pointer-events-none -z-10 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-[44vw] h-[48vh] bg-gradient-to-tr from-violet/10 to-transparent pointer-events-none -z-10 blur-3xl" />
        </>
      )}

      <div className="bg-paper/95 backdrop-blur-xs border border-line rounded-[28px] sm:rounded-[32px] p-6 sm:p-10 max-w-md w-full shadow-[0_20px_50px_rgba(0,0,0,0.10)] relative z-10">
        <div className="text-center">
          <div className="w-14 h-14 rounded-2xl bg-violet text-white font-display font-black text-2xl flex items-center justify-center mx-auto mb-4 shadow-md shadow-violet/20">
            ☀️
          </div>

          <h1 className="font-display font-extrabold text-2xl sm:text-[26px] text-ink tracking-tight mb-1.5">
            Welcome to Dayboard
          </h1>
          <p className="text-xs sm:text-sm text-ink-soft mb-6 leading-relaxed">
            Your private workspace for daily tasks, work priorities, workouts, and habits.
          </p>
        </div>

        {/* Sign In / Create Account toggle */}
        <div className="grid grid-cols-2 gap-1 rounded-2xl bg-mist p-1 border border-line/80 mb-5" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={!isSignUp}
            onClick={() => switchMode('signin')}
            className={`py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              !isSignUp
                ? 'bg-paper text-ink shadow-2xs border border-line/70'
                : 'text-ink-soft hover:text-ink border border-transparent'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isSignUp}
            onClick={() => switchMode('signup')}
            className={`py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              isSignUp
                ? 'bg-paper text-ink shadow-2xs border border-line/70'
                : 'text-ink-soft hover:text-ink border border-transparent'
            }`}
          >
            Create Account
          </button>
        </div>

        {errorMessage && (
          <p className="mb-4 rounded-xl bg-coral-soft border border-coral/20 px-3.5 py-2.5 text-xs text-coral font-medium" role="alert">
            {errorMessage}
          </p>
        )}

        {statusMessage && (
          <p className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs text-emerald-700 font-medium" role="status">
            {statusMessage}
          </p>
        )}

        <form onSubmit={handleEmailSubmit} className="flex flex-col gap-3.5 text-left" noValidate>
          {isSignUp && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-semibold text-ink-soft mb-1.5">
                Name <span className="text-ink-faint font-normal">(optional)</span>
              </label>
              <input
                id="auth-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl border border-line bg-mist/40 px-3.5 py-2.5 text-base sm:text-sm text-ink placeholder:text-ink-faint outline-none focus:border-violet focus:bg-paper transition"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-semibold text-ink-soft mb-1.5">
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-line bg-mist/40 px-3.5 py-2.5 text-base sm:text-sm text-ink placeholder:text-ink-faint outline-none focus:border-violet focus:bg-paper transition"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="auth-password" className="block text-xs font-semibold text-ink-soft">
                Password
              </label>
              {!isSignUp && (
                <button
                  type="button"
                  onClick={handlePasswordReset}
                  disabled={busyMode !== null}
                  className="text-[11.5px] font-semibold text-violet hover:underline disabled:opacity-50 cursor-pointer"
                >
                  {busyMode === 'reset' ? 'Sending...' : 'Forgot password?'}
                </button>
              )}
            </div>
            <div className="relative">
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isSignUp ? 'At least 6 characters' : 'Enter your password'}
                className="w-full rounded-xl border border-line bg-mist/40 px-3.5 py-2.5 pr-14 text-base sm:text-sm text-ink placeholder:text-ink-faint outline-none focus:border-violet focus:bg-paper transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-[11px] font-semibold text-ink-faint hover:text-ink transition cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={busyMode !== null}
            className="mt-1 w-full py-3 px-6 rounded-2xl bg-violet text-white font-semibold text-sm hover:opacity-95 transition shadow-sm active:scale-95 disabled:opacity-60 cursor-pointer"
          >
            {busyMode === 'email'
              ? isSignUp
                ? 'Creating account...'
                : 'Signing in...'
              : isSignUp
                ? 'Create Account'
                : 'Sign In'}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-line" />
          <span className="font-mono text-[11px] uppercase tracking-wider text-ink-faint">or</span>
          <div className="h-px flex-1 bg-line" />
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={busyMode !== null}
            className="w-full py-2.5 px-5 rounded-2xl bg-paper border border-line text-ink font-semibold text-sm hover:bg-mist transition shadow-2xs active:scale-95 disabled:opacity-60 flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <svg className="w-4 h-4 fill-current text-violet" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12.24 10.285V14h6.806c-.275 1.765-2.056 5.174-6.806 5.174-4.095 0-7.439-3.389-7.439-7.584s3.344-7.584 7.439-7.584c2.333 0 3.894.99 4.786 1.842l3.251-3.142C18.17 1.157 15.479 0 12.24 0 5.48 0 0 5.48 0 12.24s5.48 12.24 12.24 12.24c7.058 0 11.74-4.965 11.74-11.96 0-.828-.088-1.458-.196-2.035H12.24z" />
            </svg>
            {busyMode === 'google' ? 'Signing in...' : 'Continue with Google'}
          </button>

          <button
            type="button"
            onClick={handleGuestSignIn}
            disabled={busyMode !== null}
            className="w-full py-2.5 px-5 rounded-2xl bg-mist text-ink-soft font-semibold text-xs sm:text-sm hover:text-ink hover:bg-line/50 transition active:scale-95 disabled:opacity-60 cursor-pointer"
          >
            {busyMode === 'guest' ? 'Starting guest session...' : 'Continue as Guest'}
          </button>
        </div>

        <p className="text-center font-mono text-[10.5px] text-ink-faint uppercase tracking-widest mt-6">
          Private per-user workspace · Firebase Auth
        </p>
      </div>
    </div>
  );
}
