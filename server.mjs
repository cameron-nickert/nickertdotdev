import { createServer } from "node:http";
import { parseArgs } from "node:util";
import next from "next";
import { attachMarkupServer } from "./lib/markup/server.mjs";

const { values } = parseArgs({
  options: {
    dev: { type: "boolean" },
    port: { type: "string", short: "p" }
  }
});
const port = Number(values.port ?? process.env.PORT ?? 3000);
const hostname = process.env.HOSTNAME_OVERRIDE ?? "0.0.0.0";
const dev = values.dev ?? false;

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("Port must be an integer from 1 to 65535.");
}

const app = next({ dev, hostname, port });
await app.prepare();

// The Next request handler installs its own upgrade handler for HMR.
const server = createServer(app.getRequestHandler());
const closeMarkup = attachMarkupServer(server);
server.listen(port, hostname, () => console.log(`Portfolio listening on port ${port}`));

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => {
    closeMarkup();
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 8000).unref();
  });
}
