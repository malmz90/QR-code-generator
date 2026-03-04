const http = require("http");
const fs = require("fs");
const path = require("path");

const DEFAULT_PORT = Number(process.env.PORT) || 5500;
let currentPort = DEFAULT_PORT;
const ROOT = __dirname;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

function createServer() {
  return http.createServer((req, res) => {
    const urlPath = req.url === "/" ? "/index.html" : req.url;
    const safePath = path.normalize(urlPath).replace(/^(\.\.[\\/])+/, "");
    const filePath = path.join(ROOT, safePath);

    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Filen hittades inte.");
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      const mimeType = MIME_TYPES[ext] || "application/octet-stream";
      res.writeHead(200, { "Content-Type": mimeType });
      res.end(data);
    });
  });
}

function startServer(port) {
  currentPort = port;
  const server = createServer();

  server.once("error", (err) => {
    if (err.code === "EADDRINUSE") {
      const nextPort = port + 1;
      console.log(`Port upptagen, provar port ${nextPort}...`);
      startServer(nextPort);
      return;
    }

    console.error("Kunde inte starta servern:", err);
    process.exit(1);
  });

  server.listen(port, () => {
    console.log(`QR-generator kor lokalt pa http://localhost:${port}`);
  });
}

startServer(DEFAULT_PORT);
