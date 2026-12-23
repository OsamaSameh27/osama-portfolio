import { Component, inject, signal, effect } from "@angular/core";
import { RouterLink } from "@angular/router";
import { Meta, Title } from "@angular/platform-browser";
import { Portfolio, defaults, check } from "./content";
import { projects } from "./data";
import { settings } from "./runtime-config";
type Account = Awaited<ReturnType<typeof import("./cloud").login>>;
@Component({
  selector: "app-admin",
  imports: [RouterLink],
  templateUrl: "./admin.html",
  styleUrl: "./admin.css",
})
export class Admin {
  site = inject(Portfolio);
  meta = inject(Meta);
  session = signal<Account | null>(null);
  busy = signal(false);
  notice = signal("");
  panel = signal(0);
  selected = signal(0);
  draft = signal(structuredClone(defaults));
  names = ["Overview", "Profile", "Projects", "Appearance"];
  projects = projects;
  cloudName = settings.cloud;
  constructor() {
    inject(Title).setTitle("Portfolio studio · Osama Sameh");
    this.meta.updateTag({ name: "robots", content: "noindex,nofollow" });
    effect(() => this.draft.set(structuredClone(this.site.content())));
  }
  ngOnDestroy() {
    this.meta.removeTag('name="robots"');
    void this.session()?.logout();
  }
  async enter(e: Event, email: string, pw: HTMLInputElement) {
    e.preventDefault();
    this.busy.set(true);
    this.notice.set("");
    try {
      const account = await (
        await import("./cloud")
      ).login(email.trim(), pw.value);
      this.session.set(account);
      await this.site.load();
    } catch {
      this.notice.set(
        "Sign-in failed. Check the account and admin permissions.",
      );
    } finally {
      pw.value = "";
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
      this.notice.set("Image ready. Save to apply.");
    } catch {
      this.notice.set("Image failed. Check the file and upload service.");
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
