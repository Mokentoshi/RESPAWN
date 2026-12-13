import http from "node:http";
import fs from "node:fs";
import path from "node:path";
const root = path.resolve("out");
const types = {
  js: "text/javascript",
  txt: "text/plain",
  xml: "application/xml",
  avif: "image/avif",
  webm: "video/webm",
  css: "text/css",
  html: "text/html; charset=utf-8",
  woff2: "font/woff2",
  webmanifest: "application/manifest+json",
  svg: "image/svg+xml",
  webp: "image/webp",
  png: "image/png",
};
http
  .createServer((req, res) => {
    try {
      let url = decodeURIComponent(
        new URL(req.url, "http://localhost").pathname,
      );
      if (!url.endsWith("/") && !path.extname(url)) url += "/";
      const f = path.resolve(
        root,
        "." + url + (url.endsWith("/") ? "index.html" : ""),
      );
      if (!f.startsWith(root + path.sep) || !fs.statSync(f).isFile())
        throw Error();
      const size = fs.statSync(f).size;
      const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || "");
      const start = range ? Number(range[1]) : 0,
        end = range?.[2] ? Math.min(size - 1, Number(range[2])) : size - 1;
      if (start > end) {
        res.writeHead(416);
        return res.end();
      }
      res.writeHead(range ? 206 : 200, {
        "Accept-Ranges": "bytes",
        "Content-Length": end - start + 1,
        ...(range
          ? { "Content-Range": "bytes " + start + "-" + end + "/" + size }
          : {}),
        "Content-Type": types[f.split(".").pop()] || "text/plain",
        "Cache-Control": "no-cache",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy":
          "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; frame-ancestors 'none'; object-src 'none'; base-uri 'none'",
      });
      fs.createReadStream(f, { start, end }).pipe(res);
    } catch {
      res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
      return fs.createReadStream("out/404.html").pipe(res);
    }
  })
  .listen(3721, "127.0.0.1", () => console.log("http://127.0.0.1:3721/"));
