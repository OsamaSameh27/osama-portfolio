import {
  Injectable,
  signal,
  afterNextRender,
  inject,
  DOCUMENT,
} from "@angular/core";
import { settings } from "./runtime-config";
import { projects } from "./data";
export const defaults = {
  intro:
    "I build Angular applications for teams that need bookings, live dashboards and bilingual customer experiences.|أطوّر تطبيقات Angular لأنظمة الحجز ولوحات المتابعة اللحظية وخدمة العملاء بالعربية والإنجليزية.",
  accent: "#ff741d",
  radius: 18,
  portrait: "",
  items: projects.map((p) => ({
    slug: p.slug,
    sub: p.sub,
    lead: p.lead,
    role: p.role,
    cover: "",
  })),
};
export type Content = typeof defaults;
const localKey = "osama.preview.v1";
const paired = (s: string) =>
  typeof s === "string" &&
  s.length < 4000 &&
  s.split("|").length === 2 &&
  s.split("|").every((v) => v.trim().length);
export function check(c: Content, local: boolean) {
  const image = (s: string) =>
    typeof s === "string" &&
    (!s ||
      (local && /^data:image\/(png|jpeg|webp);base64,/.test(s)) ||
      (settings.cloud &&
        s.startsWith(
          "https://res.cloudinary.com/" + settings.cloud + "/image/upload/",
        )));
  if (
    !paired(c.intro) ||
    !/^#[a-fA-F0-9]{6}$/.test(c.accent) ||
    !Number.isInteger(c.radius) ||
    c.radius < 0 ||
    c.radius > 34 ||
    !image(c.portrait) ||
    c.items.length !== projects.length ||
    !projects.every((p, i) => {
      const v = c.items[i];
      return (
        v.slug === p.slug &&
        paired(v.sub) &&
        paired(v.role) &&
        paired(v.lead) &&
        image(v.cover)
      );
    })
  )
    throw Error("Invalid content");
  return c;
}
@Injectable({ providedIn: "root" })
export class Portfolio {
  doc = inject(DOCUMENT);
  content = signal(defaults);
  ready = signal(false);
  failed = signal(false);
  cloud = !!settings.firebase.projectId;
  local =
    !this.cloud &&
    typeof window !== "undefined" &&
    ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
  constructor() {
    afterNextRender(() => {
      if (this.local)
        window.addEventListener("storage", (event) => {
          if (event.key === localKey) void this.load();
        });
      void this.load();
    });
  }
  async load() {
    this.failed.set(false);
    try {
      const saved = this.cloud
        ? await (await import("./cloud")).read()
        : this.local
          ? JSON.parse(localStorage.getItem(localKey) || "null")
          : null;
      this.apply(saved ? check(saved, this.local) : defaults);
    } catch {
      this.failed.set(true);
    } finally {
      this.ready.set(true);
    }
  }
  apply(c: Content) {
    this.content.set(c);
    const css = this.doc.documentElement.style;
    css.setProperty("--a", c.accent);
    css.setProperty("--corner", c.radius + "px");
  }
  saveLocal(c: Content) {
    if (!this.local) throw Error();
    localStorage.setItem(localKey, JSON.stringify(check(c, true)));
    this.apply(c);
  }
}
