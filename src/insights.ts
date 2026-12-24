import { Component, inject, Input, signal, computed } from "@angular/core";
import { Portfolio,toProject } from "./content";

import {
  type Filter,
  type Report,
  type Row,
  dates,
  empty,
  csv,
  actions,
} from "./report";

function day(offset = 0) {
  const now = new Date();
  now.setDate(now.getDate() + offset);
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}
const labels: Record<string, string> = {
  resume_view: "فتح السيرة الذاتية",
  contact_open: "فتح نموذج التواصل",
  email_draft: "بدء رسالة بريد",
  project_live: "فتح الموقع",
  project_code: "فتح الكود",
  file_download: "تحميل ملف",
};
const scale = (rows: Row[]) => Math.max(1, ...rows.map((r) => r.views));
@Component({
  selector: "app-insights",
  templateUrl: "./insights.html",
  styleUrl: "./insights.css",
})
export class Insights {
  @Input() readReport?: (
    filter: Filter,
  ) => Promise<{ report: Report; property: string }>;
  ngOnInit() {
    if (this.readReport) void this.refresh();
  }
  site=inject(Portfolio);
  get projects(){return this.site.content().items.map(toProject)}
  today = day();
  filter: Filter = { start: day(-29), end: this.today, slug: "" };
  busy = signal(false);
  error = signal("");

  data = signal<Report | null>(null);
  demo = signal(false);
  applied: Filter = { ...this.filter };
  appliedProperty = "";
  updated = "";
  selected = signal(0);
  metric = signal<"visitors" | "visits" | "views">("views");
  metrics = [
    { key: "visitors", label: "الزوّار" },
    { key: "visits", label: "الجلسات" },
    { key: "views", label: "مشاهدات الصفحات" },
  ] as const;
  actionLabel = labels;
  maxDay = computed(() =>
    Math.max(1, ...(this.data()?.days.map((d) => d[this.metric()]) || [])),
  );
  projectRows = computed(() => {
    const rows = this.data()?.pages ?? [];
    return this.projects
      .filter((p) => !this.applied.slug || this.applied.slug === p.slug)
      .map((p) => {
        const path = "/projects/" + p.slug;
        return {
          ...(rows.find((r) => r.label === path) || empty(path)),
          slug: p.slug,
          label: p.name,
          cover: p.cover,
        };
      })
      .sort((a, b) => b.views - a.views);
  });
  groups = computed(() => {
    const d = this.data();
    return d
      ? [
          { name: "مصدر الزيارة والوسيط", rows: d.sources },
          { name: "الدول", rows: d.countries },
          { name: "الأجهزة", rows: d.devices },
        ].map((group) => ({ ...group, peak: scale(group.rows) }))
      : [];
  });
  num(n: number) {
    return n.toLocaleString("en-US");
  }
  preset(n: number) {
    this.filter = { ...this.filter, start: day(1 - n), end: day() };
  }
  private valid() {
    this.error.set("");
    if (
      !dates(this.filter.start, this.filter.end).length ||
      this.filter.end > this.today
    ) {
      this.error.set("اختَر فترة صحيحة تنتهي اليوم أو قبله، بحد أقصى ٣٦٦ يومًا.");
      return false;
    }
    return true;
  }
  async refresh() {
    if (!this.readReport || this.busy() || !this.valid()) return;
    this.busy.set(true);
    const filter = { ...this.filter, slugs:this.projects.map(p=>p.slug) };
    try {
      const { report, property } = await this.readReport(filter);
      this.set(report, filter, property);
    } catch (e) {
      const messages: Record<string, string> = {
        config: "يلزم إعداد حساب الخدمة على الخادم لقراءة تقارير الموقع.",
        credentials: "تعذّر توثيق حساب الخدمة. راجع إعدادات الخادم.",
        access:
          "تأكد من تفعيل Google Analytics Data API وإضافة حساب الخدمة كمشاهد على الموقع.",
        login: "أعد تسجيل الدخول للوحة الإدارة.",
        owner: "حسابك غير مخوّل لعرض تقارير الموقع.",
        quota: "بلغت حد الطلبات. حاول لاحقًا.",
        filter: "راجع الفترة والمشروع المختار.",
      };
      this.error.set(
        messages[(e as Error).message] ||
          "لم يتم تحديث التقرير. حاول مرة أخرى.",
      );
    } finally {
      this.busy.set(false);
    }
  }
  private set(report: Report, filter: Filter, id: string) {
    this.applied = filter;
    this.appliedProperty = id;
    this.updated = new Date().toLocaleTimeString("en-GB");
    this.demo.set(!id);
    this.selected.set(report.days.length - 1);
    this.data.set(report);
  }
  drill(slug: string) {
    this.filter = { ...this.applied, slug };

    if (this.demo()) this.example();
    else void this.refresh();
  }
  example() {
    if (!this.valid()) return;
    const filter = { ...this.filter };
    const datesInRange = dates(filter.start, filter.end);
    const projects=this.projects;
    function timeline(slug: string) {
      const weight =
        [5, 4, 2, 1, 3][projects.findIndex((p) => p.slug === slug)] ?? 1;
      return datesInRange.map((label) => {
        const seed = Math.floor(Date.parse(label) / 86400000);
        const base =
          12 +
          ((seed * 19 + 5) % 27) +
          Math.round(7 * Math.sin(seed)) +
          (seed % 5);
        const visits = slug
          ? Math.max(1, Math.round((base * weight) / 13))
          : base;
        return {
          label,
          visitors: Math.ceil(visits * 0.82),
          visits,
          views: Math.round(visits * (slug ? 1.3 : 2.4)),
        };
      });
    }
    function aggregate(rows: Row[], label: string) {
      const visits = rows.reduce((sum, r) => sum + r.visits, 0);
      return {
        label,
        views: rows.reduce((sum, r) => sum + r.views, 0),
        visits,
        visitors: Math.max(
          ...rows.map((r) => r.visitors),
          Math.ceil(visits * 0.71),
        ),
      };
    }
    const days = timeline(filter.slug);
    const totals = aggregate(days, "");
    function split(names: string[], weights: number[]) {
      return names
        .map((label, i) => {
          const fraction = weights[i] / weights.reduce((a, b) => a + b, 0);
          return {
            label,
            visitors: Math.round(totals.visitors * fraction),
            visits: Math.round(totals.visits * fraction),
            views: Math.round(totals.views * fraction),
          };
        })
        .sort((a, b) => b.views - a.views);
    }
    this.set(
      {
        totals,
        days,
        zone: "Africa/Cairo",
        limited: false,
        pages: filter.slug
          ? [{ ...totals, label: "/projects/" + filter.slug }]
          : projects.map((p) =>
              aggregate(timeline(p.slug), "/projects/" + p.slug),
            ),
        sources: split(
          [
            "google / organic",
            "(direct) / (none)",
            "linkedin.com / referral",
            "github.com / referral",
          ],
          [45, 30, 15, 10],
        ),
        countries: split(
          ["Egypt", "Saudi Arabia", "United Arab Emirates", "Germany"],
          [68, 17, 9, 6],
        ),
        devices: split(["mobile", "desktop", "tablet"], [57, 40, 3]),
        actions: actions.map((label, i) => ({
          label,
          count:
            filter.slug && i < 3
              ? 0
              : Math.floor(totals.visits / [6, 11, 20, 4, 12, 33][i]),
        })),
      },
      filter,
      "",
    );
  }
  download() {
    const report = this.data();
    if (!report || this.demo()) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([csv(report, this.applied)], { type: "text/csv;charset=utf-8" }),
    );
    a.download =
      "portfolio-" +
      (this.applied.slug || "all") +
      "-" +
      this.applied.start +
      "-" +
      this.applied.end +
      ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
}
