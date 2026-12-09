import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  authBusy: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  logOut: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue | undefined>(undefined);

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (nextUser) => {
        setUser(nextUser);
        setAuthReady(true);
      },
      (error) => {
        console.error('Auth listener error:', error);
        setAuthError('Oturum durumu doğrulanamadı.');
        setAuthReady(true);
      }
    );
    return unsubscribe;
  }, []);

  const signInWithGoogle = async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      let message = 'Google ile oturum açılırken bir sorun oluştu.';
      if (err instanceof Error) {
        if (err.message.includes('popup-closed-by-user')) {
          message = 'Giriş penceresi kapatıldı. Tekrar deneyebilirsiniz.';
        } else if (err.message.includes('unauthorized-domain')) {
          const host = typeof window !== 'undefined' ? window.location.hostname : '';
          message = `Bu alan adı (${host}) Firebase Authentication > Settings > Authorized domains listesine eklenmelidir.`;
        }
      }
      setAuthError(message);
    } finally {
      setAuthBusy(false);
    }
  };

  const logOut = async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signOut(auth);
    } catch {
      setAuthError('Çıkış yapılırken bir sorun oluştu.');
    } finally {
      setAuthBusy(false);
    }
  };

  return (
    <FirebaseContext.Provider
      value={{ user, authReady, authBusy, authError, signInWithGoogle, logOut }}
    >
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebaseAuth() {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebaseAuth must be used inside FirebaseProvider');
  }
  return ctx;
}
