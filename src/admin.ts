import { Field } from "./editor";
import { Insights } from "./insights";
import {
  Component,
  inject,
  signal,
  effect,
  afterNextRender,
  DestroyRef,
  HostListener,
} from "@angular/core";
import { RouterLink } from "@angular/router";
import { Meta, Title } from "@angular/platform-browser";
import { Portfolio, defaults, check, encode, Item, toProject } from "./content";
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
  imports: [RouterLink, Insights, Field],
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
  localDemo =
    typeof window !== "undefined" &&
    ["127.0.0.1", "localhost", "[::1]"].includes(location.hostname);
  selected = signal(0);
  draft = signal(structuredClone(defaults));
  names = ["Overview", "Profile", "Projects", "Sections", "Analytics"];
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
  @HostListener("window:beforeunload", ["$event"])
  warn(event: BeforeUnloadEvent) {
    if (this.dirty) {
      event.preventDefault();
      event.returnValue = true;
    }
  }
  async exit() {
    if (this.dirty && !confirm("Discard your unpublished edits and sign out?"))
      return;
    await this.session()?.logout();
    this.session.set(null);
    this.panel.set(0);
    this.reset();
  }
  reset() {
    this.selected.set(0);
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
  profileKeys = Object.keys(
    defaults.profile,
  ) as (keyof typeof defaults.profile)[];
  fields = ["sub", "lead", "role", "challenge"] as const;
  labels = {
    sub: "Short description",
    lead: "Overview",
    role: "My contribution",
    challenge: "Challenge & solution (optional)",
  };
  list(text: string) {
    return text ? text.split(/[,،]/) : [];
  }
  get dirty() {
    return JSON.stringify(this.draft()) !== JSON.stringify(this.site.content());
  }
  get ordered() {
    return this.draft().order.map((slug) =>
      this.draft().items.find((v) => v.slug === slug)!,
    );
  }
  src(key: string) {
    if (!key || key.includes(":")) return key;
    return (
      "/images/" +
      key +
      (key.endsWith(".png")
        ? ""
        : ["dashboard", "herfa", "herfaHome", "osama"].includes(key)
          ? ".webp"
          : ".jpg")
    );
  }
  cover(p: Item) {
    return this.src(toProject(p).cover);
  }
  open(p: Item) {
    this.selected.set(this.draft().items.indexOf(p));
    this.panel.set(2);
    this.notice.set("");
    window.scrollTo(0, 0);
  }
  add() {
    let n = 1;
    while (this.draft().order.includes("project-" + n)) n++;
    const p: Item = {
      slug: "project-" + n,
      name: "",
      sub: "",
      lead: "",
      role: "",
      url: "",
      repo: "",
      cover: "",
      stack: [],
      team: false,
      hidden: false,
      challenge: "",
      shots: [],
    };
    this.draft().items.push(p);
    this.draft().order.unshift(p.slug);
    this.open(p);
  }
  rename(p: Item, text: string) {
    const slug = text.trim().toLowerCase();
    if (
      !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) ||
      slug.length > 80 ||
      this.draft().items.some((x) => x !== p && x.slug === slug)
    ) {
      this.notice.set(
        "Use a unique URL with lowercase letters, digits and hyphens.",
      );
      return;
    }
    const change = (v: string) => (v === p.slug ? slug : v);
    this.draft().order = this.draft().order.map(change);
    for (const e of this.draft().career) e.related = e.related.map(change);
    p.slug = slug;
    this.notice.set("");
  }
  remove(p: Item) {
    if (
      this.selected() < projects.length ||
      !confirm("Remove this project from the draft?")
    )
      return;
    const d = this.draft();
    d.items.splice(this.selected(), 1);
    d.order = d.order.filter((s) => s !== p.slug);
    for (const e of d.career) e.related = e.related.filter((s) => s !== p.slug);
    this.selected.set(0);
    this.panel.set(0);
  }
  move<T>(rows: T[], i: number, delta: number) {
    const j = i + delta;
    if (j < 0 || j >= rows.length) return;
    [rows[i], rows[j]] = [rows[j], rows[i]];
  }
  original(key: string) {
    return projects[this.selected()]?.shots.some((s) => s[0] === key);
  }
  async upload(input: HTMLInputElement, slide = false) {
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
            i === index
              ? slide
                ? {
                    ...v,
                    shots: [
                      ...v.shots,
                      [url, "", ""] as [string, string, string],
                    ],
                  }
                : { ...v, cover: url }
              : v,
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
      const copy = structuredClone(this.draft());
      const clean = (a: string[]) => [
        ...new Set(a.map((t) => t.trim()).filter(Boolean)),
      ];
      copy.skills = clean(copy.skills);
      for (const e of copy.career) e.tools = clean(e.tools);
      for (const p of copy.items) p.stack = clean(p.stack);
      let c;
      try {
        c = check(copy, this.site.local);
      } catch (e) {
        this.notice.set((e as Error).message);
        return;
      }
      if (this.site.local) this.site.saveLocal(c);
      else {
        const user = this.session();
        if (!user || this.site.failed()) throw Error();
        await user.save(encode(c));
        this.site.apply(c);
      }
      this.draft.set(structuredClone(c));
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
