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
    browserSessionPersistence,
    GoogleAuthProvider,
    signInWithPopup,

    browserPopupRedirectResolver,
    signOut,
  } = await import("firebase/auth");
  const auth = initializeAuth(app, { persistence: browserSessionPersistence });
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  await auth.authStateReady();
  return async (restore = false) => {
    const user = restore
      ? auth.currentUser
      : (await signInWithPopup(auth, provider, browserPopupRedirectResolver))
          .user;
    if (!user) return null;
    try {
      const access = await fetch("/api/studio", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + (await user.getIdToken()),
        },
        body: "{}",
      });
      if (!access.ok || (await access.json()).authorized !== true)
        throw Object.assign(Error("Studio access denied"), {
          code:
            access.status === 403 ? "studio/not-admin" : "studio/unavailable",
        });
      if (!(await getDoc(doc(db, "admins", user.uid))).exists())
        throw Object.assign(Error("No access"), { code: "studio/not-admin" });
    } catch (e) {
      const code = (e as { code?: string }).code;
      if (
        auth.currentUser === user &&
        (code === "studio/not-admin" || code === "permission-denied")
      ) {
        await signOut(auth);
      }
      throw e;
    }
    if (auth.currentUser !== user) return null;
    return {
      logout: () => signOut(auth),
      async report(
        filter: import("./report").Filter,
      ): Promise<{ report: import("./report").Report; property: string }> {
        const response = await fetch("/api/analytics", {
          method: "POST",
          cache: "no-store",
          headers: {
            Authorization: "Bearer " + (await user.getIdToken()),
            "Content-Type": "application/json",
          },
          body: JSON.stringify(filter),
        });
        const data = await response.json().catch(() => null);
        if (!response.ok || !data?.report)
          throw Error(data?.code || String(response.status));
        return data;
      },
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
