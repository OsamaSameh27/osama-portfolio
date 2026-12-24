import studio from "../api/studio.mjs";
import { createServer } from "node:http";
import analytics from "../api/analytics.mjs";
import upload from "../api/upload.mjs";

// Keep the same authenticated handler in Angular development and on Vercel.
export function uploadServer() {
  return createServer(async (req, res) => {
    res.status = (code) => {
      res.statusCode = code;
      return res;
    };
    res.json = (data) => {
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify(data));
    };
    const fail = (code) => res.status(code).json({ error: true });
    const handler =
      req.url === "/api/studio"
        ? studio
        : req.url === "/api/analytics"
          ? analytics
          : req.url === "/api/upload"
            ? upload
            : null;
    if (!handler) return fail(404);
    if (req.method !== "POST") return fail(405);
    if (req.headers["content-type"]?.split(";")[0] !== "application/json")
      return fail(415);
    const chunks = [];
    let total = 0;
    try {
      for await (const chunk of req) {
        total += chunk.length;
        if (total > 3000000) return fail(413);
        chunks.push(chunk);
      }
      req.body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    } catch {
      return fail(400);
    }
    try {
      await handler(req, res);
    } catch {
      if (!res.headersSent) fail(500);
    }
  });
}
