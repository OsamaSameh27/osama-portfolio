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
export async function login(email: string, password: string) {
  const {
    initializeAuth,
    inMemoryPersistence,
    signInWithEmailAndPassword,
    signOut,
  } = await import("firebase/auth");
  const auth = initializeAuth(app, { persistence: inMemoryPersistence });
  const { user } = await signInWithEmailAndPassword(auth, email, password);
  try {
    if (!(await getDoc(doc(db, "admins", user.uid))).exists())
      throw Error("No access");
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
      if (!result.ok) throw Error("Upload failed");
      return (await result.json()).url;
    },
  };
}
