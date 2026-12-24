import { actions, dates, empty } from "./report-fields.mjs";
export function requests(filter, slugs) {
  if (
    !dates(filter.start, filter.end).length ||
    (filter.slug && !slugs.includes(filter.slug))
  )
    throw Error("range");
  const dateRanges = [{ startDate: filter.start, endDate: filter.end }];
  // Metrics.visit normalizes trailing slashes before sending page_location.
  const paths = (filter.slug ? [filter.slug] : slugs).map(
    (id) => "/projects/" + id,
  );
  const page = {
    filter: {
      fieldName: "pagePath",
      inListFilter: {
        values: [...(filter.slug ? [] : ["/"]), ...paths],
        caseSensitive: true,
      },
    },
  };
  const events = (values) => ({
    filter: { fieldName: "eventName", inListFilter: { values } },
  });
  function query(dimension, click = false) {
    return {
      dateRanges,
      dimensions: dimension ? [{ name: dimension }] : [],
      metrics: (click
        ? ["eventCount"]
        : ["totalUsers", "sessions", "screenPageViews"]
      ).map((name) => ({ name })),
      dimensionFilter: {
        andGroup: {
          expressions: [page, events(click ? actions : ["page_view"])],
        },
      },
      orderBys: [
        {
          metric: { metricName: click ? "eventCount" : "screenPageViews" },
          desc: true,
        },
      ],
      limit: "10000",
    };
  }
  return [
    [query(""), query("date"), query("pagePath"), query("sessionSourceMedium")],
    [query("country"), query("deviceCategory"), query("eventName", true)],
  ];
}
export function normalize(raw, filter) {
  if (raw.length !== 7) throw Error("incomplete");
  const rows = raw.map((r) =>
    (r.rows ?? []).map((v) => ({
      label: v.dimensionValues?.[0]?.value ?? "",
      visitors: Number(v.metricValues[0].value),
      visits: Number(v.metricValues[1]?.value ?? 0),
      views: Number(v.metricValues[2]?.value ?? 0),
    })),
  );
  const [total, days, pages, sources, countries, devices, events] = rows;
  const daily = new Map(days.map((r) => [r.label, r]));
  return {
    totals: total[0] ?? empty(""),
    days: dates(filter.start, filter.end).map((label) => ({
      ...(daily.get(label.replaceAll("-", "")) ?? empty(label)),
      label,
    })),
    pages,
    sources,
    countries,
    devices,
    actions: actions.map((label) => ({
      label,
      count: events.find((r) => r.label === label)?.visitors ?? 0,
    })),
    zone: raw[0].metadata?.timeZone ?? "GA4",
    limited: raw.some(
      (r) =>
        !!(
          r.metadata?.subjectToThresholding ||
          r.metadata?.dataLossFromOtherRow ||
          r.metadata?.samplingMetadatas?.length
        ),
    ),
  };
}
export async function loadReport(property, filter, slugs, token) {
  if (!/^\d{1,16}$/.test(property)) throw Error("property");
  const reports = await Promise.all(
    requests(filter, slugs).map(async (batch) => {
      const response = await fetch(
        "https://analyticsdata.googleapis.com/v1beta/properties/" +
          property +
          ":batchRunReports",
        {
          method: "POST",
          cache: "no-store",
          signal: AbortSignal.timeout(12000),
          headers: {
            Authorization: "Bearer " + token,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ requests: batch }),
        },
      );
      if (!response.ok) throw Error(String(response.status));
      const { reports } = await response.json();
      if (!Array.isArray(reports) || reports.length !== batch.length)
        throw Error("incomplete");
      return reports;
    }),
  );
  return normalize(reports.flat(), filter);
}
