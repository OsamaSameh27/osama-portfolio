import { existsSync } from "node:fs";
import { once } from "node:events";
import { uploadServer } from "./dev-upload.mjs";
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const server = uploadServer();
server.listen(0, "127.0.0.1");
await once(server, "listening");
server.unref();
export default {
  "^/api/(upload|analytics|studio)$": {
    target: "http://127.0.0.1:" + server.address().port,
    changeOrigin: true,
  },
};
