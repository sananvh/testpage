// Serves the single notice page for every path.
const http = require("http");
const fs = require("fs");
const page = fs.readFileSync(__dirname + "/index.html");
http
  .createServer((req, res) => {
    res.writeHead(200, {
      "Content-Type": "text/html; charset=utf-8",
      "X-Robots-Tag": "noindex, nofollow",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'",
    });
    res.end(req.method === "HEAD" ? undefined : page);
  })
  .listen(process.env.PORT || 10000, "0.0.0.0");
