import { createUserWithEmailAndPassword, EmailAuthProvider, GoogleAuthProvider, linkWithCredential, linkWithPopup, onAuthStateChanged, sendPasswordResetEmail, signInAnonymously, signInWithEmailAndPassword, signInWithPopup, signOut as firebaseSignOut } from "firebase/auth";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { auth } from "../config/auth";
import AuthModal from "./AuthModal";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authModal, setAuthModal] = useState(null);

  useEffect(() => onAuthStateChanged(auth, (nextUser) => {
    setUser(nextUser);
    setLoading(false);
  }, (error) => {
    console.error("Unable to read authentication state", error);
    setUser(null);
    setLoading(false);
  }), []);

  const value = useMemo(() => ({
    user,
    loading,
    signIn: (email, password) => signInWithEmailAndPassword(auth, email.trim(), password),
    signUp: (email, password) => createUserWithEmailAndPassword(auth, email.trim(), password),
    signInGoogle: () => {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      return auth.currentUser?.isAnonymous
        ? linkWithPopup(auth.currentUser, provider)
        : signInWithPopup(auth, provider);
    },
    signInGuest: () => signInAnonymously(auth),
    upgradeGuest: (email, password) => linkWithCredential(auth.currentUser, EmailAuthProvider.credential(email.trim(), password)),
    signOut: () => firebaseSignOut(auth),
    resetPassword: (email) => sendPasswordResetEmail(auth, email.trim()),
    openAuth: (mode = "signin") => setAuthModal({ mode }),
    closeAuth: () => setAuthModal(null),
  }), [loading, user]);

  return (
    <AuthContext.Provider value={value}>
      {children}
      <AuthModal
        visible={Boolean(authModal)}
        mode={authModal?.mode || "signin"}
        user={user}
        onClose={() => setAuthModal(null)}
        signIn={value.signIn}
        signUp={value.signUp}
        signInGoogle={value.signInGoogle}
        upgradeGuest={value.upgradeGuest}
        resetPassword={value.resetPassword}
      />
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
