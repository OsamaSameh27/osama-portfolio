import { Insights } from "./insights";
import {
  Component,
  inject,
  signal,
  effect,
  afterNextRender,
  DestroyRef,
} from "@angular/core";
import { RouterLink } from "@angular/router";
import { Meta, Title } from "@angular/platform-browser";
import { Portfolio, defaults, check } from "./content";
import { projects } from "./data";
import { settings } from "./runtime-config";
type Login = Awaited<ReturnType<typeof import("./cloud").prepareLogin>>;
type Account = NonNullable<Awaited<ReturnType<Login>>>;
const messages: Record<string, string> = {
  "auth/popup-closed-by-user":
    "Sign-in cancelled. Select your Google account to continue.",
  "auth/popup-blocked": "Allow pop-ups for this site and try again.",
  "auth/unauthorized-domain":
    "Add this hostname to Firebase Authentication → Settings → Authorized domains.",
  "auth/operation-not-allowed":
    "Enable Google in Firebase Authentication → Sign-in method.",
  "studio/not-admin":
    "Signed in with Google, but this account has no studio access.",
  "permission-denied":
    "Google sign-in succeeded. Check the Firestore rules and owner permissions.",
};
@Component({
  selector: "app-admin",
  imports: [RouterLink, Insights],
  templateUrl: "./admin.html",
  styleUrl: "./admin.css",
})
export class Admin {
  private readonly lifetime = inject(DestroyRef);
  login = signal<Login | null>(null);
  site = inject(Portfolio);
  meta = inject(Meta);
  session = signal<Account | null>(null);
  restoring = signal(this.site.cloud);
  busy = signal(false);
  notice = signal("");
  panel = signal(0);
  previewAnalytics = signal(false);
  localDemo = typeof window !== "undefined" && ["127.0.0.1","localhost","[::1]"].includes(location.hostname);
  selected = signal(0);
  draft = signal(structuredClone(defaults));
  names = ["Overview", "Profile", "Projects", "Appearance", "Analytics"];
  projects = projects;
  cloudName = settings.cloud;
  constructor() {
    afterNextRender(async () => {
      if (!this.site.cloud) return;
      try {
        const login = await (await import("./cloud")).prepareLogin();
        if (this.lifetime.destroyed) return;
        this.login.set(login);
        await this.enter(true);
      } catch {
        this.notice.set(
          "Could not load Google sign-in. Reload the page to retry.",
        );
      } finally {
        this.restoring.set(false);
      }
    });
    inject(Title).setTitle("Portfolio studio · Osama Sameh");
    this.meta.updateTag({ name: "robots", content: "noindex,nofollow" });
    effect(() => this.draft.set(structuredClone(this.site.content())));
  }
  ngOnDestroy() {
    this.meta.removeTag('name="robots"');
  }
  async enter(restore = false) {
    const login = this.login();
    if (!login || this.busy()) return;
    this.busy.set(true);
    this.notice.set("");
    try {
      const account = await login(restore);
      if (!account || this.lifetime.destroyed) return;
      this.session.set(account);
      if (!restore) await this.site.load();
    } catch (error) {
      const code = (error as { code?: string })?.code || "";
      this.notice.set(
        messages[code] ||
          "Could not open the studio. Check your connection and Firebase settings.",
      );
    } finally {
      this.busy.set(false);
    }
  }
  async exit() {
    await this.session()?.logout();
    this.session.set(null);
    this.panel.set(0);
    this.reset();
  }
  reset() {
    this.draft.set(structuredClone(this.site.content()));
    this.notice.set("");
  }
  patch(changes: Partial<typeof defaults>) {
    this.draft.update((v) => ({ ...v, ...changes }));
    this.notice.set("");
  }
  project(changes: Partial<(typeof defaults.items)[number]>) {
    this.patch({
      items: this.draft().items.map((v, i) =>
        i === this.selected() ? { ...v, ...changes } : v,
      ),
    });
  }
  edit(key: string, lang: number, text: string) {
    const field = key as "lead" | "role" | "sub";
    const value =
      key === "intro"
        ? this.draft().intro
        : this.draft().items[this.selected()][field];
    const parts = value.split("|");
    parts[lang] = text.replaceAll("|", "");
    if (key === "intro") this.patch({ intro: parts.join("|") });
    else this.project({ [key]: parts.join("|") });
  }
  async upload(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    if (
      file.size > 2097152 ||
      !["image/jpeg", "image/png", "image/webp"].includes(file.type)
    ) {
      this.notice.set("Choose a JPEG, PNG or WebP up to 2 MB.");
      return;
    }
    const portrait = this.panel() === 1,
      index = this.selected();
    this.busy.set(true);
    try {
      const data = await new Promise<string>((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result));
        r.onerror = reject;
        r.readAsDataURL(file);
      });
      const img = new Image();
      img.src = data;
      await img.decode();
      const url = this.site.local ? data : await this.session()!.upload(data);
      if (portrait) this.patch({ portrait: url });
      else
        this.patch({
          items: this.draft().items.map((v, i) =>
            i === index ? { ...v, cover: url } : v,
          ),
        });
      this.notice.set(
        this.site.local
          ? "Image ready. Save locally to apply."
          : "Uploaded to Cloudinary. Click Publish to show it on the site.",
      );
    } catch (error) {
      const feedback: Record<string, string> = {
        credentials:
          "Check the Cloudinary cloud name and portfolio key/secret pair.",
        folder: "Check Contributor access to the osama-portfolio folder.",
        rejected: "Cloudinary rejected this image. Check the image and folder.",
        login: "Sign out and sign in again to upload.",
        owner: "Check FIREBASE_ADMIN_UID against your signed-in user UID.",
        config:
          "Upload settings missing. Run npm run setup:cloudinary and restart npm start.",
        quota: "Cloudinary limit reached. Check usage before retrying.",
        size: "Choose an image up to 2 MB.",
      };
      this.notice.set(
        feedback[(error as { code?: string }).code || ""] ||
          "Image failed. Check the file and upload service.",
      );
    } finally {
      this.busy.set(false);
    }
  }
  async save() {
    this.busy.set(true);
    try {
      const c = check(this.draft(), this.site.local);
      if (this.site.local) this.site.saveLocal(c);
      else {
        const user = this.session();
        if (!user || this.site.failed()) throw Error();
        await user.save(JSON.stringify(c));
        this.site.apply(c);
      }
      this.notice.set(
        this.site.local
          ? "Saved in this browser only."
          : "Published to the portfolio.",
      );
    } catch {
      this.notice.set(
        "Unable to save. Check both languages, available storage and your connection.",
      );
    } finally {
      this.busy.set(false);
    }
  }
}
