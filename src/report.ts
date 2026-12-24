export type Filter = { start: string; end: string; slug: string };
export type Row = {
  label: string;
  visitors: number;
  visits: number;
  views: number;
};
export type Report = {
  totals: Row;
  days: Row[];
  pages: Row[];
  sources: Row[];
  countries: Row[];
  devices: Row[];
  actions: { label: string; count: number }[];
  zone: string;
  limited: boolean;
};
export { actions, dates, empty } from "../lib/report-fields.mjs";
export function csv(report: Report, filter: Filter) {
  const cells: (string | number)[][] = [
    [
      "Scope",
      filter.slug || "Portfolio",
      filter.start,
      filter.end,
      report.zone,
    ],
    ["Breakdown", "Name", "Visitors", "Sessions", "Views"],
  ];
  for (const [key, rows] of Object.entries({
    Total: [report.totals],
    Day: report.days,
    Page: report.pages,
    Source: report.sources,
    Country: report.countries,
    Device: report.devices,
  })) {
    for (const r of rows)
      cells.push([key, r.label, r.visitors, r.visits, r.views]);
  }
  cells.push(
    ["Action", "Count"],
    ...report.actions.map((a) => [a.label, a.count]),
  );
  return (
    "\uFEFF" +
    cells
      .map((row) =>
        row
          .map((cell) => {
            let s = String(cell);
            if (/^\s*[=+@-]/.test(s)) s = "'" + s;
            return '"' + s.replaceAll('"', '""') + '"';
          })
          .join(","),
      )
      .join("\r\n")
  );
}
