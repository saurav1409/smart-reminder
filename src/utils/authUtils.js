/**
 * Maps Firebase Auth error codes to concise, user-friendly messages.
 */
export function formatAuthError(error) {
  const code = error?.code || '';
  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password. Please check your details and try again.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment or reset your password.';
    case 'auth/operation-not-allowed':
      return 'Email & password sign-in is not enabled in Firebase Console yet.';
    case 'auth/popup-blocked':
      return 'Pop-up was blocked by your browser. Please allow pop-ups and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Check your connection and try again.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return '';
    default:
      return 'Something went wrong. Please try again.';
  }
}

/**
 * Validates email/password form inputs before calling Firebase Auth.
 */
export function validateEmailPasswordInput({ email, password, isSignUp }) {
  const trimmedEmail = String(email || '').trim();
  if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    return 'Please enter a valid email address.';
  }
  if (!password) {
    return 'Please enter your password.';
  }
  if (isSignUp && password.length < 6) {
    return 'Password must be at least 6 characters long.';
  }
  return '';
}
