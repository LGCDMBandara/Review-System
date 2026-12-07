"use client";

import {
  browserSessionPersistence,
  onAuthStateChanged,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getDb, getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase";

type Status = "loading" | "signedOut" | "admin";

interface AuthContextValue {
  status: Status;
  email: string;
  error: string;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function loginErrorMessage(error: unknown): string {
  const code = (error as { code?: string }).code;
  switch (code) {
    case "auth/invalid-credential":
    case "auth/invalid-email":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "Incorrect email or password.";
    case "auth/user-disabled":
      return "This account has been disabled.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a few minutes and try again.";
    case "auth/network-request-failed":
      return "Network error. Check your internet connection.";
    default:
      return "Could not sign in. Please try again.";
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>(isFirebaseConfigured ? "loading" : "signedOut");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    const auth = getFirebaseAuth();
    return onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setEmail("");
        setStatus("signedOut");
        return;
      }
      setStatus("loading");
      try {
        const adminDoc = await getDoc(doc(getDb(), "admins", user.uid));
        // The user may have signed out while we were waiting.
        if (auth.currentUser?.uid !== user.uid) return;
        if (adminDoc.exists()) {
          setEmail(user.email ?? "");
          setError("");
          setStatus("admin");
          return;
        }
        setError("This account does not have admin access.");
      } catch {
        setError("Could not verify admin access. Check your connection and security rules.");
      }
      await signOut(auth);
      setStatus("signedOut");
    });
  }, []);

  async function login(emailInput: string, password: string) {
    setError("");
    try {
      const auth = getFirebaseAuth();
      // Sign-in ends when the browser tab closes (safer on shared computers).
      await setPersistence(auth, browserSessionPersistence);
      await signInWithEmailAndPassword(auth, emailInput.trim(), password);
    } catch (err) {
      setError(loginErrorMessage(err));
    }
  }

  async function logout() {
    setError("");
    await signOut(getFirebaseAuth());
  }

  return (
    <AuthContext.Provider value={{ status, email, error, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
