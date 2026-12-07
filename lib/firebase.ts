"use client";

/**
 * Firebase is loaded lazily so the public landing page ships without the SDK.
 * The SDK chunk is only fetched when a submission is stored, a reviewer opens the
 * dashboard, or a private file is opened. Env-only configuration keeps the
 * "is Firebase configured?" check free of any imports.
 */

import type { FirebaseApp } from "firebase/app";
import type { Auth } from "firebase/auth";
import type { Firestore } from "firebase/firestore";
import type { FirebaseStorage } from "firebase/storage";
import type { Functions } from "firebase/functions";

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(
  config.apiKey && config.projectId && config.storageBucket && config.appId,
);

export interface FirebaseHandles {
  app: FirebaseApp;
  db: Firestore;
  storage: FirebaseStorage;
  auth: Auth;
  functions: Functions;
}

let handles: Promise<FirebaseHandles | null> | null = null;

async function init(): Promise<FirebaseHandles | null> {
  if (!isFirebaseConfigured) return null;
  const [
    { getApps, getApp, initializeApp },
    { getFirestore },
    { getStorage },
    { getAuth },
    { getFunctions },
  ] = await Promise.all([
    import("firebase/app"),
    import("firebase/firestore"),
    import("firebase/storage"),
    import("firebase/auth"),
    import("firebase/functions"),
  ]);
  const app = getApps().length ? getApp() : initializeApp(config as Required<typeof config>);

  // App Check (reCAPTCHA v3) — protects Firestore, Storage and Functions from
  // abuse. Enforce it in the Firebase console for each service in production.
  const recaptchaKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
  if (recaptchaKey) {
    try {
      const { initializeAppCheck, ReCaptchaV3Provider } = await import("firebase/app-check");
      initializeAppCheck(app, {
        provider: new ReCaptchaV3Provider(recaptchaKey),
        isTokenAutoRefreshEnabled: true,
      });
    } catch {
      /* App Check is best-effort on the client; server enforcement still applies */
    }
  }

  return {
    app,
    db: getFirestore(app),
    storage: getStorage(app),
    auth: getAuth(app),
    functions: getFunctions(app, "europe-west1"),
  };
}

export function loadFirebase(): Promise<FirebaseHandles | null> {
  if (!handles) handles = init().catch(() => null);
  return handles;
}
