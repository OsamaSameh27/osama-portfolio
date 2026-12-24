import {
  Injectable,
  signal,
  afterNextRender,
  inject,
  DOCUMENT,
} from "@angular/core";
import { settings } from "./runtime-config";
import { projects, services, experience, jobs, type Project } from "./data";
export const defaults = {
  intro:
    "I build Angular applications for teams that need bookings, live dashboards and bilingual customer experiences.|أطوّر تطبيقات Angular لأنظمة الحجز ولوحات المتابعة اللحظية وخدمة العملاء بالعربية والإنجليزية.",
  accent: "#ff741d",
  radius: 18,
  portrait: "",
  profile: {
    title: "Frontend Developer|مطوّر واجهات أمامية",
    first: "Osama|أسامة",
    last: "Sameh|سامح",
    aboutLabel: "Experience behind every interface|خبرة وراء كل واجهة",
    location: "Based in Port Said, Egypt|من بورسعيد، مصر",
    bio: "I’m Osama Sameh, a frontend developer building responsive Arabic and English web apps with Angular and TypeScript.|أنا أسامة سامح، مطوّر واجهات أمامية أبني تطبيقات ويب متجاوبة بالعربية والإنجليزية باستخدام Angular وTypeScript.",
    background:
      "I’ve built and deployed course enrollment platforms, booking systems and role-based dashboards. I integrate APIs and Firebase for authentication and real-time updates.|طوّرت منصات تعليمية وأنظمة حجز ولوحات تحكّم حسب الصلاحيات، وربطتها بخدمات API وFirebase لتسجيل الدخول والتحديثات اللحظية، وتولّيت نشرها.",
    career:
      "Independent projects and freelance work, from interface development to deployment.|مشاريع مستقلة وأعمال حرة، من تطوير الواجهات حتى النشر.",
    contact:
      "Have a project in mind or a frontend role on your team? Tell me what you’re building.|عندك مشروع أو فرصة عمل في فريقك؟ احكي لي عن المنتج اللي بتطوّره.",
  },
  links: {
    gh: "https://github.com/OsamaSameh27",
    li: "https://www.linkedin.com/in/osama-sameh-39819a363/",
    mail: "oo215881@gmail.com",
  },
  skills: [
    "Angular",
    "TypeScript",
    "RxJS",
    "Signals",
    "Firebase",
    "REST APIs",
    "Sass",
    "Git",
  ],
  services: services.map((s) => s.slice(1)),
  jobs: jobs.map((j) => [...j]),
  career: experience.map((e) => ({
    summary: e.summary,
    highlights: [...e.highlights],
    tools: [...e.tools],
    related: e.projects.map((p) => p.slug),
  })),
  items: projects.map((p) => ({
    slug: p.slug,
    name: p.name,
    sub: p.sub,
    lead: p.lead,
    role: p.role,
    cover: "",
    team: ["herfa", "summariiq"].includes(p.slug),
    hidden: false,
    url: p.url || "",
    repo: p.repo || "",
    challenge: p.challenge || "",
    stack: p.stack,
    shots: p.shots,
  })),
  order: ["etqan", "dawrak", "summariiq", "time-lens", "herfa"],
};
export type Item = (typeof defaults.items)[number];
export function toProject(v: Item): Project {
  const original = projects.find((p) => p.slug === v.slug);
  return {
    ...original,
    ...v,
    cover: v.cover || original?.cover || v.shots[0]?.[0] || "",
    why:
      original?.stack.join("|") === v.stack.join("|")
        ? original?.why
        : undefined,
  };
}
export function encode(c: Content) {
  const items = c.items.map((v, i) => {
    const base = defaults.items[i];
    if (!base) return v;
    return Object.fromEntries(
      Object.entries(v).filter(
        ([key, value]) =>
          key === "slug" ||
          JSON.stringify(value) !== JSON.stringify(base[key as keyof Item]),
      ),
    );
  });
  return JSON.stringify({ ...c, items });
}
export type Content = typeof defaults;
// Saved CMS snapshots also include the original default copy.
const previousEtqanCopy = {
  sub: "Course enrollment & student dashboards|اشتراكات الكورسات ولوحات الطلاب",
  lead: "I built an enrollment platform where students compare class times and teachers review requests without losing track of group capacity.|طوّرت منصة تتيح للطالب مقارنة مواعيد المجموعات، وتساعد المدرّس على مراجعة طلبات الاشتراك ومتابعة الأماكن المتاحة.",
  role: "I built both sides of the enrollment process, from course search and receipt upload to the teacher’s approval screen. I configured authentication, structured the Firestore data and deployed the application on Vercel.|نفّذت رحلة الاشتراك بالكامل، من البحث عن الكورس ورفع إيصال التحويل إلى مراجعة الطلب في لوحة المدرّس. جهّزت تسجيل الدخول وبنية البيانات في Firestore ونشرت التطبيق على Vercel.",
};
const previousDawrakCopy = {
  sub: "Bilingual queue booking|حجز الأدوار بالعربية والإنجليزية",
  lead: "Dawrak helps visitors check a queue before leaving home. The booking demo uses sample data and does not reserve a real appointment.|يساعد دورك الزائر على معرفة وضع الطابور قبل مغادرة المنزل. النسخة التجريبية تستخدم بيانات توضيحية ولا تحجز موعدًا فعليًا.",
  role: "I developed the four-step flow for choosing a branch, selecting a service, reviewing details and confirming a booking. I also built the sign-in and ticket interfaces in Arabic and English.|نفّذت خطوات اختيار الفرع والخدمة ومراجعة البيانات وتأكيد الحجز، وبنيت شاشات الدخول والتذاكر بالعربية والإنجليزية.",
};
function refreshProjectCopy(content: Content): Content {
  const items = content.items.map((item, index) => {
    const previous =
      item.slug === "etqan"
        ? previousEtqanCopy
        : item.slug === "dawrak"
          ? previousDawrakCopy
          : null;
    if (!previous) return item;
    const updated = { ...item };
    for (const key of ["sub", "lead", "role"] as const) {
      if (item[key] === previous[key])
        updated[key] = defaults.items[index][key];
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
  if (!Array.isArray(c.items)) throw Error("Invalid project list");
  if (!c.order && c.items.length === 4)
    c = { ...c, items: [...c.items, defaults.items[4]] };
  c = {
    ...defaults,
    ...c,
    items: c.items.map((v, i) => ({ ...defaults.items[i], ...v })),
  };
  const safeUrl = (s: string) =>
    !s || /^https:\/\/[^\s/]+(?:\/[^\s]*)?$/i.test(s);
  const slugs = c.items.map((p) => p.slug);
  if (
    new Set(slugs).size !== slugs.length ||
    c.order.length !== slugs.length ||
    new Set(c.order).size !== slugs.length ||
    !slugs.every((s) => c.order.includes(s)) ||
    !c.items.some((i) => !i.hidden)
  )
    throw Error("Keep at least one project visible.");
  if (
    !Object.keys(defaults.profile).every((k) =>
      paired(c.profile[k as keyof typeof c.profile]),
    ) ||
    !safeUrl(c.links.gh) ||
    !safeUrl(c.links.li) ||
    !/^\S+@[^\s?]+\.[^\s?]+$/.test(c.links.mail) ||
    !c.links.gh ||
    !c.links.li ||
    !c.skills.length ||
    c.services.length !== services.length ||
    !c.services.every((row) => row.length === 2 && row.every(paired)) ||
    c.jobs.length < jobs.length ||
    !c.jobs.every(
      (row) =>
        row.length === 4 && row.every((t) => typeof t === "string" && t.trim()),
    ) ||
    c.career.length !== experience.length ||
    !c.career.every(
      (e) =>
        paired(e.summary) &&
        Array.isArray(e.related) &&
        Array.isArray(e.highlights) &&
        e.highlights.every(paired) &&
        Array.isArray(e.tools),
    )
  )
    throw Error("Check profile, links and bilingual section fields.");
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
    !projects.every((p, i) => c.items[i]?.slug === p.slug)
  )
    throw Error("Check the introduction, portrait and site settings.");
  for (const [i, v] of c.items.entries()) {
    const base = projects[i];
    if (!v.shots.length)
      throw Error(
        "Add a gallery image to " +
          (v.name || "your new project") +
          " and fill in both captions.",
      );
    if (
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v.slug) ||
      v.slug.length > 80 ||
      !v.name.trim() ||
      ![v.sub, v.lead, v.role].every(paired) ||
      !image(v.cover) ||
      !safeUrl(v.url) ||
      !(safeUrl(v.repo) || /^[a-zA-Z0-9_.-]+$/.test(v.repo)) ||
      !Array.isArray(v.stack) ||
      !v.stack.every((t) => typeof t === "string") ||
      base?.shots.some(([key]) => !v.shots.some((row) => row[0] === key)) ||
      !v.shots.length ||
      !v.shots.every(
        ([key, title, desc]) =>
          key &&
          (image(key) || base?.shots.some((row) => row[0] === key)) &&
          paired(title) &&
          paired(desc),
      ) ||
      new Set(v.shots.map((r) => r[0])).size !== v.shots.length ||
      (v.challenge && !paired(v.challenge))
    )
      throw Error(
        "Check project " +
          (v.name || i + 1) +
          ": name, links, bilingual fields and unique gallery images.",
      );
  }
  if (!local && encode(c).length >= 80000)
    throw Error(
      "Content exceeds the Firestore rule limit. Shorten the text or remove unused slides.",
    );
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
      this.apply(
        saved ? refreshProjectCopy(check(saved, this.local)) : defaults,
      );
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
