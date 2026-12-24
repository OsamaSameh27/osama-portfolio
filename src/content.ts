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
// Saved CMS snapshots also include the original default copy.
const previousEtqanCopy = {
  "sub": "Course enrollment & student dashboards|اشتراكات الكورسات ولوحات الطلاب",
  "lead": "I built an enrollment platform where students compare class times and teachers review requests without losing track of group capacity.|طوّرت منصة تتيح للطالب مقارنة مواعيد المجموعات، وتساعد المدرّس على مراجعة طلبات الاشتراك ومتابعة الأماكن المتاحة.",
  "role": "I built both sides of the enrollment process, from course search and receipt upload to the teacher’s approval screen. I configured authentication, structured the Firestore data and deployed the application on Vercel.|نفّذت رحلة الاشتراك بالكامل، من البحث عن الكورس ورفع إيصال التحويل إلى مراجعة الطلب في لوحة المدرّس. جهّزت تسجيل الدخول وبنية البيانات في Firestore ونشرت التطبيق على Vercel."
};
const previousDawrakCopy = {
  "sub": "Bilingual queue booking|حجز الأدوار بالعربية والإنجليزية",
  "lead": "Dawrak helps visitors check a queue before leaving home. The booking demo uses sample data and does not reserve a real appointment.|يساعد دورك الزائر على معرفة وضع الطابور قبل مغادرة المنزل. النسخة التجريبية تستخدم بيانات توضيحية ولا تحجز موعدًا فعليًا.",
  "role": "I developed the four-step flow for choosing a branch, selecting a service, reviewing details and confirming a booking. I also built the sign-in and ticket interfaces in Arabic and English.|نفّذت خطوات اختيار الفرع والخدمة ومراجعة البيانات وتأكيد الحجز، وبنيت شاشات الدخول والتذاكر بالعربية والإنجليزية."
};
function refreshProjectCopy(content: Content): Content {
  const items = content.items.map((item, index) => {
    const previous = item.slug === "etqan" ? previousEtqanCopy : item.slug === "dawrak" ? previousDawrakCopy : null;
    if (!previous) return item;
    const updated = { ...item };
    for (const key of ["sub", "lead", "role"] as const) {
      if (item[key] === previous[key]) updated[key] = defaults.items[index][key];
    }
    return updated;
  });
  return { ...content, items };
}
const localKey = "osama.preview.v1";
const paired = (s: string) =>
  typeof s === "string" &&
  s.length < 4000 &&
  s.split("|").length === 2 &&
  s.split("|").every((v) => v.trim().length);
export function check(c: Content, local: boolean) {
  // Preserve edits in snapshots saved before SummariIQ was added.
  if (c.items.length === 4 && projects[4]?.slug === "summariiq" &&
      c.items.every((item, i) => item.slug === projects[i].slug)) {
    c = { ...c, items: [...c.items, { ...defaults.items[4] }] };
  }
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
  cloud = !!settings.firebase.apiKey;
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
      this.apply(saved ? refreshProjectCopy(check(saved, this.local)) : defaults);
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
