import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import { resolve, sep, extname } from "node:path";
const root = resolve("dist") + sep;
const base = (process.env.BASE_PATH || "/").replace(/\/?$/, "/");
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
};
http
  .createServer(async (req, res) => {
    try {
      let path = decodeURIComponent(
        new URL(req.url, "http://localhost").pathname,
      );
      if (!path.startsWith(base)) throw Error();
      let file = resolve(root, path.slice(base.length));
      if (file === resolve(root) || file.startsWith(root)) {
        if ((await stat(file)).isDirectory()) {
          if (!path.endsWith("/")) {
            res.writeHead(308, { Location: path + "/" });
            return res.end();
          }
          file += "/index.html";
        }
        const data = await readFile(file);
        res.setHeader("Content-Type", types[extname(file)] || "text/plain");
        const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || "");
        if (range) {
          const from = +range[1],
            to = Math.min(+range[2] || data.length - 1, data.length - 1);
          res.writeHead(206, {
            "Content-Range": `bytes ${from}-${to}/${data.length}`,
            "Content-Length": to - from + 1,
          });
          return res.end(data.subarray(from, to + 1));
        }
        return res.end(data);
      }
    } catch {}
    res.writeHead(404);
    res.end("404");
  })
  .listen(+process.env.PORT || 4173, "127.0.0.1");
