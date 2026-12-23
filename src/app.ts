import { Metrics } from "./metrics";
import { Portfolio } from "./content";
import {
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
import { DomSanitizer, Meta, Title } from "@angular/platform-browser";
import { projects, services, jobs } from "./data";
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
  gh = "https://github.com/OsamaSameh27";
  li = "https://www.linkedin.com/in/osama-sameh-39819a363/";
  mail = "oo215881@gmail.com";
  image(key: string) {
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
  projects = projects;
  services = services;
  jobs = jobs;
  labels = [
    "Start a project|ابدأ مشروع",
    "Message me|ابعت رسالة",
    "Request a call|اطلب مكالمة",
  ];
  @ViewChild("modal") modal!: ElementRef<HTMLDialogElement>;
  mode = -1;
  prefill = "";
  constructor() {
    super();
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
})
class Study extends Page {
  route = inject(ActivatedRoute);
  sanitizer = inject(DomSanitizer);
  i = 0;
  p = projects[0];
  step = 0;
  mobile = false;
  get shot() {
    return this.p.shots[this.step];
  }
  get next() {
    return projects[(this.i + 1) % projects.length];
  }
  live = this.sanitizer.bypassSecurityTrustResourceUrl("about:blank");
  select(n: number) {
    this.step = (n + this.p.shots.length) % this.p.shots.length;
    this.mobile = false;
    if (this.p.url && this.shot[3] !== null)
      this.live = this.sanitizer.bypassSecurityTrustResourceUrl(
        this.p.url + this.shot[3],
      );
  }
  constructor() {
    super();
    this.route.data.subscribe((data) => {
      this.i = data["index"];
      this.p = projects[this.i];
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
    inject(Router).events.subscribe((e) => {
      if (e instanceof NavigationEnd) {
        this.admin.set(e.urlAfterRedirects.split(/[?#]/)[0] === "/admin");
        this.menu = false;
        this.active.set(e.url.includes("projects/") ? 1 : 0);
      }
    });
    afterNextRender(() => this.spy());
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
      { path: "**", redirectTo: "" },
    ],
    withInMemoryScrolling({
      anchorScrolling: "enabled",
      scrollPositionRestoration: "enabled",
    }),
  ),
];
