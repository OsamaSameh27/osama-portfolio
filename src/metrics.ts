import { Injectable, signal, inject, afterNextRender } from "@angular/core";
import { NavigationEnd, Router } from "@angular/router";
import { settings } from "./runtime-config";
const preference = "osama.analytics.v1";
type EventName =
  | "page_view"
  | "resume_view"
  | "contact_open"
  | "email_draft"
  | "project_live"
  | "project_code"
  | "file_download";
async function connect() {
  const sdk = await import("firebase/analytics");
  if (!(await sdk.isSupported())) return;
  const { app } = await import("./cloud");
  const analytics = sdk.initializeAnalytics(app, {
    config: { send_page_view: false },
  });
  return { sdk, analytics };
}
@Injectable({ providedIn: "root" })
export class Metrics {
  private router = inject(Router);
  visible = signal(false);
  choice = signal<string | null>(null);
  private connection?: ReturnType<typeof connect>;
  private page = "";
  constructor() {
    afterNextRender(() => {
      if (
        !settings.firebase.apiKey ||
        !settings.firebase.measurementId ||
        location.protocol !== "https:" ||
        ["127.0.0.1", "localhost", "[::1]"].includes(location.hostname)
      )
        return;
      try {
        this.choice.set(localStorage.getItem(preference));
      } catch {}
      this.visit(this.router.url);
      this.router.events.subscribe((event) => {
        if (event instanceof NavigationEnd) this.visit(event.urlAfterRedirects);
      });
    });
  }
  private visit(url: string) {
    const path = url.split(/[?#]/)[0].replace(/\/$/, "") || "/";
    if (path === this.page) return;
    this.page = path;
    this.visible.set(path === "/" || path.startsWith("/projects/"));
    if (this.visible()) this.track("page_view");
  }
  choose(allow: boolean) {
    this.choice.set(allow ? "yes" : "no");
    try {
      localStorage.setItem(preference, this.choice()!);
    } catch {}
    if (allow) this.track("page_view");
    else if (this.connection)
      void this.connection
        .then((client) =>
          client?.sdk.setAnalyticsCollectionEnabled(client.analytics, false),
        )
        .catch(() => {});
  }
  track(event: EventName) {
    if (!this.visible() || this.choice() !== "yes") return;
    const page = this.page;
    this.connection ??= connect();
    void this.connection
      .then((client) => {
        if (!client || this.choice() !== "yes" || !this.visible()) return;
        const { sdk, analytics } = client;
        sdk.setAnalyticsCollectionEnabled(analytics, true);
        sdk.logEvent<string>(analytics, event, {
          page_location: location.origin + page,
          page_path: page,
        });
      })
      .catch(() => {
        /* Tracking failures must not block navigation. */
      });
  }
}
