import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyBC6ubjt4ah-gxahgnVpNHGBzxCkZjtjJI",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "benimyaverim-tr.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "benimyaverim-tr",
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "benimyaverim-tr.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "765673947042",
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID ||
    "1:765673947042:web:26a5e8991f5837bb67bcfb",
  measurementId: import.meta.env.VITE_GA_MEASUREMENT_ID || "",
};

/**
 * Isolated named Firestore database (`stilasansor`) prevents any overlap with the
 * project's `(default)` Firestore database.
 */
export const firebaseDatabaseId =
  import.meta.env.VITE_FIREBASE_DATABASE_ID || "stilasansor";

export const TENANT_ID = "stilasansor";

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId
);

export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const db =
  firebaseDatabaseId && firebaseDatabaseId !== "(default)"
    ? getFirestore(app, firebaseDatabaseId)
    : getFirestore(app);
export const auth = getAuth(app);

let gmailOAuthApp: ReturnType<typeof initializeApp> | null = null;

export async function connectGmailPopup(): Promise<{
  email: string;
  displayName: string;
  oauthAccessToken: string;
}> {
  if (!gmailOAuthApp) {
    gmailOAuthApp = initializeApp(firebaseConfig, "stilasansor-gmail-oauth");
  }
  const oauthAuth = getAuth(gmailOAuthApp);
  const provider = new GoogleAuthProvider();
  provider.addScope("https://mail.google.com/");
  provider.setCustomParameters({ prompt: "select_account consent" });
  try {
    const result = await signInWithPopup(oauthAuth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    const oauthAccessToken = credential?.accessToken || "";
    const email = result.user.email || "";
    const displayName = result.user.displayName || email.split("@")[0] || "Gmail";
    if (!email || !oauthAccessToken) {
      throw new Error("Google hesabından e-posta veya erişim izni alınamadı.");
    }
    return { email, displayName, oauthAccessToken };
  } finally {
    try {
      await signOut(oauthAuth);
    } catch {
      /* ikincil oturumu temizle */
    }
  }
}
