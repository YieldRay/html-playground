import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import type { Plugin } from "vite";

const require = createRequire(import.meta.url);

const MIME_TYPES: Record<string, string> = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".wasm": "application/wasm",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

function contentType(filePath: string): string {
  return MIME_TYPES[path.extname(filePath).toLowerCase()] ?? "application/octet-stream";
}

/**
 * Serves the chii debugger frontend from node_modules during dev and copies it into
 * the build output as `chii/`. Keeping it out of `public/` avoids committing/copying
 * generated assets and keeps publicDir clean.
 */
export function chiiAssets(): Plugin {
  let chiiRoot = "";
  let outDir = "";
  let devBase = "/";

  const resolveChiiRoot = () => {
    if (!chiiRoot) {
      const packageRoot = path.dirname(require.resolve("chii/package.json"));
      chiiRoot = path.join(packageRoot, "public");
    }
    return chiiRoot;
  };

  return {
    name: "html-playground:chii-assets",

    configResolved(config) {
      resolveChiiRoot();
      outDir = path.resolve(config.root, config.build.outDir);
      devBase = config.base === "./" || config.base === "" ? "/" : config.base;
      if (!devBase.endsWith("/")) devBase += "/";
    },

    configureServer(server) {
      const root = resolveChiiRoot();
      const mountPath = path.posix.join(devBase, "chii");

      server.middlewares.use((req, res, next) => {
        if (!req.url || (req.method !== "GET" && req.method !== "HEAD")) {
          next();
          return;
        }

        let pathname: string;
        try {
          pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
        } catch {
          next();
          return;
        }

        if (pathname !== mountPath && !pathname.startsWith(`${mountPath}/`)) {
          next();
          return;
        }

        let relative = pathname.slice(mountPath.length);
        if (!relative || relative === "/") relative = "/index.js";

        const filePath = path.resolve(root, `.${relative}`);
        if (filePath !== root && !filePath.startsWith(root + path.sep)) {
          res.statusCode = 403;
          res.end("Forbidden");
          return;
        }

        fs.stat(filePath, (error, stat) => {
          if (error || !stat.isFile()) {
            next();
            return;
          }

          res.statusCode = 200;
          res.setHeader("Content-Type", contentType(filePath));
          res.setHeader("Content-Length", stat.size);
          res.setHeader("Cache-Control", "no-cache");

          if (req.method === "HEAD") {
            res.end();
            return;
          }

          const stream = fs.createReadStream(filePath);
          stream.on("error", () => {
            if (!res.headersSent) res.statusCode = 500;
            res.end();
          });
          stream.pipe(res);
        });
      });
    },

    writeBundle() {
      const source = resolveChiiRoot();
      const target = path.join(outDir, "chii");
      fs.rmSync(target, { recursive: true, force: true });
      fs.mkdirSync(target, { recursive: true });
      fs.cpSync(source, target, { recursive: true });
    },
  };
}
