import {computed,effect} from "@angular/core";
import { Metrics } from "./metrics";
import { ViewportScroller } from "@angular/common";
import { Portfolio,toProject } from "./content";

import {
  DestroyRef,
  ChangeDetectorRef,
  Component,
  inject,
  signal,
  Injectable,
  Directive,
  ElementRef,
  Input,
  HostListener,
  afterNextRender,
  ViewChild,
  DOCUMENT,
} from "@angular/core";
import {
  RouterLink,
  RouterOutlet,
  provideRouter,
  withInMemoryScrolling,
  ActivatedRoute,
  Router,
  NavigationEnd,
} from "@angular/router";
import { Meta, Title } from "@angular/platform-browser";
import { projects, services } from "./data";
import { demo } from "./samples.js";

@Injectable({ providedIn: "root" })
export class Locale {
  doc = inject(DOCUMENT);
  arabic = signal(false);
  constructor() {
    const win = this.doc.defaultView;
    if (
      win &&
      typeof navigator !== "undefined" &&
      typeof window !== "undefined"
    ) {
      let lang = navigator.language;
      try {
        lang = localStorage.getItem("os_lang") || lang;
      } catch {}
      this.set(/^ar/i.test(lang));
    }
  }
  set(ar: boolean) {
    this.arabic.set(ar);
    this.doc.documentElement.lang = ar ? "ar" : "en";
    this.doc.documentElement.dir = ar ? "rtl" : "ltr";
  }
  toggle() {
    this.set(!this.arabic());
    try {
      localStorage.setItem("os_lang", this.doc.documentElement.lang);
    } catch {}
  }
  text(s: string) {
    const [en, ar] = s.split("|");
    return this.arabic() && ar ? ar : en;
  }
}
class Page {
  metrics = inject(Metrics);
  site = inject(Portfolio);
  l = inject(Locale);
  tr = (s: string) => this.l.text(s);
  get gh(){return this.site.content().links.gh}
  get li(){return this.site.content().links.li}
  get mail(){return this.site.content().links.mail}
  private visible=computed(()=>{
    const c=this.site.content();
    return c.order.map(slug=>{
      const index=c.items.findIndex(p=>p.slug===slug);
      return {index,project:toProject(c.items[index])};
    }).filter(entry=>!c.items[entry.index].hidden)
  })
  get work(){return this.visible()}
  image(key: string) {
    if (/^(https:|data:)/.test(key))return key;
    if (key === "daw-en.png" && this.l.arabic()) key = "daw-ar.png";
    if (key.endsWith(".png")) return "/images/" + key;
    return (
      "/images/" +
      key +
      (["dashboard", "herfa", "herfaHome", "osama"].includes(key)
        ? ".webp"
        : ".jpg")
    );
  }
  title = inject(Title);
  meta = inject(Meta);
}
@Directive({ selector: "[sample]" })
class Sample {
  el = inject(ElementRef);
  @Input() sample = 0;
  @Input() arabic = false;
  ngOnChanges() {
    if (typeof window !== "undefined")
      demo(this.el.nativeElement, this.sample, this.arabic);
  }
}
@Component({
  selector: "app-home",
  imports: [RouterLink, Sample],
  templateUrl: "./home.html",
})
class Home extends Page {

  get services(){return this.site.content().services.map((row,i)=>[services[i][0],...row])}
  selectedService = signal(1);
  chooseService(i: number) {
    const collapse = this.selectedService() === i && matchMedia("(max-width: 800px)").matches;
    this.selectedService.set(collapse ? -1 : i);
  }
  get jobs(){return this.site.content().jobs}
  get experience(){return this.site.content().career.map((e,i)=>({...e,job:this.jobs[i],projects:this.work.map(w=>w.project).filter(p=>e.related.includes(p.slug))}))}
  get education(){return [this.jobs[3],this.jobs[2]]}
  labels = [
    "Start a project|ابدأ مشروع",
    "Message me|ابعت رسالة",
    "Request a call|اطلب مكالمة",
  ];
  @ViewChild("modal") modal!: ElementRef<HTMLDialogElement>;
  activeWork = signal(0);
  @ViewChild("workList") workList!: ElementRef<HTMLElement>;

  private startWorkRotation(destroy: DestroyRef) {
    const list = this.workList.nativeElement;
    const desktop = matchMedia("(min-width: 801px) and (prefers-reduced-motion: no-preference)");
    let visible = false;
    let timer: number | undefined;
    const schedule = () => {
      window.clearTimeout(timer);
      if (!visible || !desktop.matches || document.hidden ||
          list.matches(":hover, :focus-within")) return;
      timer = window.setTimeout(() => {
        this.activeWork.update(index => (index + 1) % this.work.length);
        schedule();
      }, 5000);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    observer.observe(list);
    const events = ["mouseenter", "mouseleave", "focusin", "focusout"];
    events.forEach(event => list.addEventListener(event, schedule));
    desktop.addEventListener("change", schedule);
    document.addEventListener("visibilitychange", schedule);
    destroy.onDestroy(() => {
      window.clearTimeout(timer);
      observer.disconnect();
      events.forEach(event => list.removeEventListener(event, schedule));
      desktop.removeEventListener("change", schedule);
      document.removeEventListener("visibilitychange", schedule);
    });
  }
  mode = -1;
  prefill = "";
  constructor() {
    super();

    const destroy = inject(DestroyRef);
    afterNextRender(() => this.startWorkRotation(destroy));
    this.title.setTitle("Osama Sameh — Frontend Developer");
    this.meta.updateTag({
      name: "description",
      content:
        "Osama Sameh, Angular developer based in Port Said. Explore bilingual booking applications, student dashboards and frontend services.",
    });
  }
  open(mode: number, service?: string) {
    this.metrics.track(mode === -1 ? "resume_view" : "contact_open");
    this.mode = mode;
    this.prefill = service ? this.tr(service) + " — " : "";
    this.modal.nativeElement.showModal();
  }
  draft(event: Event, name: string, message: string) {
    event.preventDefault();
    this.metrics.track("email_draft");
    location.href =
      "mailto:" +
      this.mail +
      "?subject=" +
      encodeURIComponent(this.tr(this.labels[this.mode])) +
      "&body=" +
      encodeURIComponent(message + "\n" + name);
  }
}
@Component({
  selector: "app-study",
  imports: [RouterLink],
  templateUrl: "./study.html",
  styleUrl: "./study.css",
})
class Study extends Page {
  activeRole = 0;
  route = inject(ActivatedRoute);
  slug=signal("");
  get position(){return this.work.findIndex(w=>w.project.slug===this.slug())}
  get i(){return this.work[this.position]?.index??0}
  get p(){return this.work[this.position]?.project??projects[0]}
  step = 0;
  paused = false;
  private changeDetector = inject(ChangeDetectorRef);
  private ready = false;
  private timer?: number;
  @ViewChild("zoom") zoom?: ElementRef<HTMLDialogElement>;

  toggleSlides() {
    this.paused = !this.paused;
    this.schedule();
  }

  schedule() {
    if (!this.ready) return;
    window.clearTimeout(this.timer);
    if (this.paused || this.p.shots.length < 2) return;
    this.timer = window.setTimeout(() => {
      if (this.zoom?.nativeElement.open) return;
      this.select(this.step + 1);
      this.changeDetector.markForCheck();
    }, 5000);
  }

  get shot() {
    return this.p.shots[this.step]??this.p.shots[0];
  }
  shotTitle(key: string) {
    return this.p.shots.find(([file]) => file === key)?.[1] ?? "";
  }
  showShot(key: string, enlarge = false) {
    const index = this.p.shots.findIndex(([file]) => file === key);
    if (index < 0) return;
    this.select(index);
    if (!enlarge) return;
    this.changeDetector.detectChanges();
    this.zoom?.nativeElement.showModal();
  }
  openShot(key: string) {
    this.showShot(key, true);
  }
  get nextWork() {
    const position = this.work.findIndex(entry => entry.index === this.i);
    return this.work[(position + 1) % this.work.length];
  }
  get next() {
    return this.nextWork.project;
  }
  get nextCover() {
    const item = this.site.content().items[this.nextWork.index];
    return item.cover || this.image(this.next.slug === "dawrak" && this.l.arabic() ? "daw-cover.png" : this.next.cover);
  }
  navigateShot(event: Event) {
    if (!(event instanceof KeyboardEvent)) return;
    event.preventDefault();
    const forward = (event.key === "ArrowRight") !== this.l.arabic();
    this.select(this.step + (forward ? 1 : -1));
  }
  @ViewChild("thumbs") thumbs?: ElementRef<HTMLElement>;
  private swipeStart?: Touch;
  startSwipe(event: TouchEvent) {
    this.swipeStart = event.touches.length === 1 ? event.touches[0] : undefined;
  }
  endSwipe(event: TouchEvent) {
    const from = this.swipeStart;
    this.swipeStart = undefined;
    const to = event.changedTouches[0];
    if (!from || !to || from.identifier !== to.identifier) return;
    const dx = to.clientX - from.clientX;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(to.clientY - from.clientY) * 1.5) return;
    this.select(this.step + ((dx < 0) !== this.l.arabic() ? 1 : -1));
  }
  select(n: number) {
    this.step = (n + this.p.shots.length) % this.p.shots.length;
    const rail = this.thumbs?.nativeElement;
    const thumb = rail?.children[this.step];
    if (rail && thumb && rail.scrollWidth > rail.clientWidth) {
      const item = thumb.getBoundingClientRect();
      const bounds = rail.getBoundingClientRect();
      rail.scrollBy({ left: item.left + item.width / 2 - bounds.left - bounds.width / 2 });
    }
    this.schedule();
  }
  constructor() {
    super();
    afterNextRender(() => {
      this.ready = true;
      this.paused = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      this.changeDetector.markForCheck();
      this.schedule();
    });
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
    this.route.url.subscribe(parts=>this.slug.set(parts.length===2&&parts[0].path==="projects"||parts.length===1?parts.at(-1)!.path:""));
    effect(()=>{
      this.activeRole=0;
      if(this.position<0){clearTimeout(this.timer);return}
      this.select(0);
      this.title.setTitle(
        this.p.name + " — " + this.p.sub.split("|")[0] + " | Osama Sameh",
      );
      this.meta.updateTag({
        name: "description",
        content: this.p.lead.split("|")[0],
      });
    });
  }
}
@Component({
  selector: "app-root",
  imports: [RouterOutlet, RouterLink],
  templateUrl: "./shell.html",
})
export class App extends Page {
  nav = ["home", "work", "about", "experience", "services", "contact"];
  labels = [
    "Home|الرئيسية",
    "Work|أعمالي",
    "About|عنّي",
    "Experience|الخبرة",
    "Services|الخدمات",
    "Contact|تواصل",
  ];
  admin = signal(false);
  active = signal(0);
  menu = false;
  scrolled = signal(false);
  @ViewChild("toggle") toggle?: ElementRef<HTMLButtonElement>;
  @HostListener("document:keydown.escape")
  dismissMenu() {
    if (this.menu) {
      this.menu = false;
      this.toggle?.nativeElement.focus();
    }
  }
  @HostListener("document:click", ["$event.target"])
  @HostListener("document:focusin", ["$event.target"])
  closeOutside(target: EventTarget | null) {
    if (this.menu && target instanceof Element && !target.closest(".site-head"))
      this.menu = false;
  }
  constructor() {
    super();
    const router = inject(Router);
    const doc = inject(DOCUMENT);
    inject(ViewportScroller).setOffset(() => {
      const id = router.parseUrl(router.url).fragment;
      const head = doc.querySelector<HTMLElement>(".site-head");
      const section = id && doc.getElementById(id);
      if (!head || !section) return [0, 0];
      const start = section.getBoundingClientRect().top;
      if (id === "home") return [0, start + window.scrollY];
      const title = section.querySelector(".eyebrow, h2");
      const inset = (title?.getBoundingClientRect().top ?? start) - start;
      const headerBottom = parseFloat(getComputedStyle(head).top) + head.getBoundingClientRect().height;
      return [0, headerBottom + 20 - inset];
    });
    router.events.subscribe((e) => {
      if (e instanceof NavigationEnd) {
        this.admin.set(e.urlAfterRedirects.split(/[?#]/)[0] === "/admin");
        this.menu = false;
        this.active.set(e.url.includes("projects/") ? 1 : 0);
      }
    });
    afterNextRender(() => {
      this.spy();
      if (doc.documentElement.classList.contains("opening")) {
        import("./intro").then(({ playIntro }) => playIntro(doc))
          .catch(() => doc.documentElement.classList.remove("opening"));
      }
    });
  }
  @HostListener("document:click", ["$event"])
  onDownload(event: MouseEvent) {
    if (event.target instanceof Element && event.target.closest("a[download]"))
      this.metrics.track("file_download");
  }
  @HostListener("window:scroll") @HostListener("window:resize") spy() {
    this.scrolled.set(scrollY > 24);
    if (innerWidth > 760) this.menu = false;
    if (!document.getElementById("home")) return this.active.set(1);
    let a = 0;
    this.nav.forEach((id, i) => {
      if (
        (document.getElementById(id)?.getBoundingClientRect().top ??
          Infinity) <=
        innerHeight * 0.34
      )
        a = i;
    });
    this.active.set(
      scrollY + innerHeight >= document.documentElement.scrollHeight - 5
        ? 5
        : a,
    );
  }
}
export const providers = [
  provideRouter(
    [
      { path: "", component: Home, pathMatch: "full" },
      {
        path: "admin",
        loadComponent: () => import("./admin").then((m) => m.Admin),
      },
      ...projects.map((p, index) => ({
        path: "projects/" + p.slug,
        component: Study,
        data: { index },
      })),
      {path:"projects",children:[{path:"**",component:Study}]},
      { path: "**", redirectTo: "" },
    ],
    withInMemoryScrolling({
      anchorScrolling: "enabled",
      scrollPositionRestoration: "enabled",
    }),
  ),
];
