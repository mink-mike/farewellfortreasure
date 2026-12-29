import { randomUUID } from "node:crypto";

const pageSize = 12;
const maxRequestBytes = 8192;

function reply(body, status = 200, headers = {}) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...headers }
  });
}

async function readJson(request) {
  const reader = request.body?.getReader();
  if (!reader) return null;

  let size = 0;
  let text = "";
  const decoder = new TextDecoder();
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxRequestBytes) {
      await reader.cancel();
      throw new RangeError("Request too large");
    }
    text += decoder.decode(value, { stream: true });
  }
  return JSON.parse(text + decoder.decode());
}

export function createWishesHandler(store) {
  return async function handleWishes(request) {
    if (request.method !== "GET" && request.method !== "POST") {
      return reply({ error: "Method not allowed." }, 405, { Allow: "GET, POST" });
    }
    if (!store) return reply({ error: "The wish board is unavailable right now." }, 503);

    try {
      if (request.method === "GET") {
        const offset = Number(new URL(request.url).searchParams.get("offset") ?? "0");
        if (!Number.isSafeInteger(offset) || offset < 0 || offset > Number.MAX_SAFE_INTEGER - pageSize) {
          return reply({ error: "Invalid page." }, 400);
        }
        const rows = await store.list(offset, pageSize + 1);
        return reply({
          wishes: rows.slice(0, pageSize),
          nextOffset: rows.length > pageSize ? offset + pageSize : null
        });
      }

      if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
        return reply({ error: "Send the wish as JSON." }, 415);
      }

      let input;
      try {
        input = await readJson(request);
      } catch (error) {
        if (error instanceof RangeError) return reply({ error: "The wish is too large." }, 413);
        return reply({ error: "The wish could not be read." }, 400);
      }
      const name = typeof input?.name === "string" ? input.name.trim() : "";
      const message = typeof input?.message === "string" ? input.message.trim() : "";
      if (!name || name.length > 60 || !message || message.length > 500) {
        return reply({ error: "Enter a name and a wish within the character limits." }, 400);
      }
      const wish = { id: randomUUID(), name, message, createdAt: new Date().toISOString() };
      await store.add(wish);
      return reply({ wish }, 201);
    } catch (error) {
      console.error("Wish storage request failed:", error.name);
      return reply({ error: "The wish board is unavailable right now. Please try again." }, 503);
    }
  };
}

export function createRedisStore(env = process.env) {
  const url = env.UPSTASH_REDIS_REST_URL;
  const token = env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  const key = env.WISHES_KEY || "farewell:postcard:wishes";
  async function command(args) {
    const response = await fetch(url, {
      method: "POST",
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify(args),
      signal: AbortSignal.timeout(7000)
    });
    if (!response.ok) throw new Error("Redis request failed");
    const data = await response.json();
    if (data.error) throw new Error("Redis command failed");
    return data.result;
  }

  return {
    async list(offset, count) {
      const rows = await command(["LRANGE", key, offset, offset + count - 1]);
      return rows.map((row) => JSON.parse(row));
    },
    async add(wish) {
      await command(["LPUSH", key, JSON.stringify(wish)]);
    }
  };
}

export default { fetch: createWishesHandler(createRedisStore()) };
