import { initializeApp, getApps, getApp } from "firebase/app";
import {
  EmailAuthProvider,
  getAuth,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  updatePassword,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

let app = null;
let auth = null;

if (typeof window !== "undefined" && firebaseConfig.apiKey) {
  app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  auth = getAuth(app);
}

export { auth };

export const resetPassword = async (email) => {
  if (!auth) {
    throw new Error("Authentication is not configured. Check Firebase environment variables.");
  }
  return await sendPasswordResetEmail(auth, email);
};

const PASSWORD_ERRORS = {
  "auth/invalid-credential": "Your current password is incorrect.",
  "auth/wrong-password": "Your current password is incorrect.",
  "auth/weak-password": "Please choose a stronger new password.",
  "auth/too-many-requests": "Too many attempts. Please wait a few minutes and try again.",
  "auth/network-request-failed": "Could not reach the sign-in service. Check your connection and try again.",
};

// Firebase checks the current password itself; our servers never see either password.
export const changePassword = async (currentPassword, newPassword) => {
  const user = auth?.currentUser;
  if (!user?.email) throw new Error("Please sign in again to change your password.");
  if (newPassword.length < 8) throw new Error("New password must be at least 8 characters.");
  try {
    await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, currentPassword));
    await updatePassword(user, newPassword);
  } catch (err) {
    throw new Error(PASSWORD_ERRORS[err.code] || "Could not change your password. Please try again.");
  }
};

export default app;
