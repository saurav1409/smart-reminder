import { useEffect, useState } from 'react';
import { auth } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import Login from './Login';
import TaskBoard from './TaskBoard';
import ErrorBoundary from './components/ErrorBoundary';
import { clearAndroidWidgetSnapshot } from './utils/androidWidgetBridge';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
      if (!currentUser) {
        clearAndroidWidgetSnapshot();
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
      setShowInstallBanner(true);
    };
    const handleAppInstalled = () => {
      setInstallPrompt(null);
      setShowInstallBanner(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  useEffect(() => {
    if (!showInstallBanner) return;
    const timer = setTimeout(() => setShowInstallBanner(false), 10000);
    return () => clearTimeout(timer);
  }, [showInstallBanner]);

  const handleInstall = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
    setShowInstallBanner(false);
  };

  const handleDismiss = () => setShowInstallBanner(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-mist flex items-center justify-center font-body text-ink">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-violet text-white font-display font-black text-xl flex items-center justify-center shadow-md shadow-violet/20 animate-pulse">
            ☀️
          </div>
          <p className="font-mono text-xs uppercase tracking-widest text-ink-faint">Loading Dayboard...</p>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div>
        {user ? <TaskBoard user={user} /> : <Login />}
      {installPrompt && showInstallBanner && (
        <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto flex max-w-md items-center justify-between gap-4 rounded-2xl border border-violet/20 bg-paper p-4 shadow-xl animate-in fade-in slide-in-from-bottom-2">
          <div>
            <p className="font-display font-bold text-sm text-ink">Install Dayboard</p>
            <p className="text-xs text-ink-soft">Keep your tasks one tap away.</p>
          </div>
          <div className="flex flex-none items-center gap-2">
            <button
              type="button"
              onClick={handleInstall}
              className="rounded-xl bg-violet px-4 py-2 text-xs font-bold text-white transition hover:brightness-105 active:scale-95"
            >
              Install
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Dismiss"
              className="rounded-xl px-2 py-2 text-xs font-bold text-ink-soft transition hover:text-ink active:scale-95"
            >
              ✕
            </button>
          </div>
        </div>
      )}
      </div>
    </ErrorBoundary>
  );
}

export default App;