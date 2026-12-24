export const actions = [
  "resume_view",
  "contact_open",
  "email_draft",
  "project_live",
  "project_code",
  "file_download",
];
export function dates(start, end) {
  const from = Date.parse(start + "T00:00:00Z"),
    to = Date.parse(end + "T00:00:00Z");
  if (
    !Number.isFinite(from) ||
    !Number.isFinite(to) ||
    from > to ||
    to - from >= 366 * 86400000
  )
    return [];
  return Array.from({ length: (to - from) / 86400000 + 1 }, (_, i) =>
    new Date(from + 86400000 * i).toISOString().slice(0, 10),
  );
}
export const empty = (label) => ({
  label,
  visitors: 0,
  visits: 0,
  views: 0,
});
