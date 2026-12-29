import { createReadStream } from "node:fs";
import { appendFile, mkdir, readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { Readable } from "node:stream";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { createRedisStore, createWishesHandler } from "./api/wishes.js";

const publicDir = fileURLToPath(new URL("./public", import.meta.url));
const dataDir = new URL("./.local/", import.meta.url);
const dataFile = new URL("wishes.jsonl", dataDir);
const port = Number(process.env.PORT || 3000);
const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".mp4": "video/mp4",
  ".webm": "video/webm"
};

let writes = Promise.resolve();
const localStore = {
  async list(offset, count) {
    await writes;
    let rows;
    try {
      rows = await readFile(dataFile, "utf8");
    } catch (error) {
      if (error.code === "ENOENT") return [];
      throw error;
    }
    return rows.trim().split("\n").filter(Boolean).reverse()
      .slice(offset, offset + count).map((row) => JSON.parse(row));
  },
  async add(wish) {
    const write = writes.then(async () => {
      await mkdir(dataDir, { recursive: true });
      await appendFile(dataFile, JSON.stringify(wish) + "\n", "utf8");
    });
    writes = write.catch(() => {});
    await write;
  }
};

const redisStore = createRedisStore();
const handleWishes = createWishesHandler(redisStore || localStore);

async function sendVideo(req, res, file, type) {
  const info = await stat(file);
  if (!info.isFile()) {
    res.writeHead(404).end("Not found");
    return;
  }

  const size = info.size;
  const headers = { "Content-Type": type, "Accept-Ranges": "bytes", "Content-Length": size };
  const range = req.method === "GET" && /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? "");
  let chunk;
  if (range && (range[1] || range[2])) {
    const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(size - 1, Number(range[2])) : size - 1;
    if (start >= size || end < start) {
      res.writeHead(416, { "Content-Range": "bytes */" + size }).end();
      return;
    }
    chunk = { start, end };
    headers["Content-Range"] = "bytes " + start + "-" + end + "/" + size;
    headers["Content-Length"] = end - start + 1;
  }

  res.writeHead(chunk ? 206 : 200, headers);
  if (req.method === "HEAD") {
    res.end();
    return;
  }

  const stream = createReadStream(file, chunk);
  res.once("close", () => stream.destroy());
  stream.on("error", (error) => res.destroy(error));
  stream.pipe(res);
}

createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    if (path === "/api/wishes") {
      const method = req.method;
      const init = { method, headers: req.headers };
      if (method !== "GET" && method !== "HEAD") {
        init.body = Readable.toWeb(req);
        init.duplex = "half";
      }
      const response = await handleWishes(new Request("http://localhost" + req.url, init));
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(Buffer.from(await response.arrayBuffer()));
      return;
    }
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { Allow: "GET, HEAD" }).end();
      return;
    }
    const file = resolve(publicDir, path === "/" ? "index.html" : "." + path);
    if (!file.startsWith(publicDir + sep)) {
      res.writeHead(404).end("Not found");
      return;
    }
    const type = mime[extname(file).toLowerCase()];
    if (type?.startsWith("video/")) {
      await sendVideo(req, res, file, type);
      return;
    }
    const contents = await readFile(file);
    res.writeHead(200, { "Content-Type": type || "application/octet-stream" });
    res.end(req.method === "HEAD" ? undefined : contents);
  } catch (error) {
    if (["ENOENT", "EISDIR", "ENOTDIR"].includes(error.code)) {
      res.writeHead(404).end("Not found");
    } else if (error instanceof URIError) {
      res.writeHead(400).end("Bad request");
    } else {
      console.error(error);
      if (res.headersSent) res.destroy();
      else res.writeHead(500).end("Server error");
    }
  }
}).listen(port, "127.0.0.1", () => {
  console.log("Farewell postcard running at http://127.0.0.1:" + port);
  console.log(redisStore ? "Wishes are stored in Upstash Redis." : "Wishes are stored in .local/wishes.jsonl.");
});
