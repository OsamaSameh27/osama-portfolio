import { initializeApp } from "firebase/app";
import { doc, getDoc, getFirestore, setDoc } from "firebase/firestore/lite";
import { settings } from "./runtime-config";
export const app = initializeApp(settings.firebase);
const db = getFirestore(app);
const page = doc(db, "portfolio/public");
export async function read() {
  const snap = await getDoc(page);
  return snap.exists() ? JSON.parse(snap.data()["content"]) : null;
}
export async function prepareLogin() {
  const {
    initializeAuth,
    inMemoryPersistence,
    GoogleAuthProvider,
    signInWithPopup,
    browserPopupRedirectResolver,
    signOut,
  } = await import("firebase/auth");
  const auth = initializeAuth(app, { persistence: inMemoryPersistence });
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  return async () => {
    const { user } = await signInWithPopup(
      auth,
      provider,
      browserPopupRedirectResolver,
    );
    try {
      if (!(await getDoc(doc(db, "admins", user.uid))).exists())
        throw Object.assign(Error("No access"), { code: "studio/not-admin" });
    } catch (e) {
      await signOut(auth);
      throw e;
    }
    return {
      logout: () => signOut(auth),
      save: (content: string) => setDoc(page, { content }),
      async upload(file: string): Promise<string> {
        const result = await fetch("/api/upload", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + (await user.getIdToken()),
          },
          body: JSON.stringify({ file }),
        });
        if (!result.ok) {
          const body = await result.json().catch(() => null);
          const code =
            (
              {
                401: "login",
                403: "owner",
                503: "config",
                413: "size",
              } as Record<number, string>
            )[result.status] ||
            body?.code ||
            "unknown";
          throw Object.assign(Error("Upload failed"), { code });
        }
        return (await result.json()).url;
      },
    };
  };
}
