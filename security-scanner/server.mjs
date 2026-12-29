import { createServer } from "node:http";
import { createConnection } from "node:net";
import { timingSafeEqual } from "node:crypto";

const PORT = Number(process.env.PORT || 8080);
const CLAMD_HOST = process.env.CLAMD_HOST || "clamav";
const CLAMD_PORT = Number(process.env.CLAMD_PORT || 3310);
const API_TOKEN = process.env.SCANNER_API_TOKEN || "";
const MAX_BYTES = 6 * 1024 * 1024;
const SOCKET_TIMEOUT_MS = 30_000;
const MAX_CONCURRENT_SCANS = 4;
let activeScans = 0;

if (API_TOKEN.length < 32) {
  throw new Error("SCANNER_API_TOKEN must contain at least 32 characters.");
}

function authorized(request) {
  const actual = Buffer.from(request.headers.authorization || "");
  const expected = Buffer.from(`Bearer ${API_TOKEN}`);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function writeSocket(socket, buffer) {
  return new Promise((resolve, reject) => {
    socket.write(buffer, (error) => (error ? reject(error) : resolve()));
  });
}

function clamdCommand(command) {
  return new Promise((resolve, reject) => {
    const socket = createConnection({ host: CLAMD_HOST, port: CLAMD_PORT });
    let result = Buffer.alloc(0);
    let settled = false;
    const finish = (error, value) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      error ? reject(error) : resolve(value);
    };
    socket.setTimeout(SOCKET_TIMEOUT_MS);
    socket.once("connect", () => socket.write(Buffer.from(command)));
    socket.on("data", (chunk) => {
      result = Buffer.concat([result, chunk]);
      const end = result.indexOf(0);
      if (end >= 0) finish(null, result.subarray(0, end).toString("utf8"));
      if (result.length > 4096) finish(new Error("Unexpected clamd response."));
    });
    socket.once("timeout", () => finish(new Error("clamd timeout.")));
    socket.once("error", (error) => finish(error));
    socket.once("close", () => {
      if (!settled) finish(new Error("clamd closed before replying."));
    });
  });
}

function scanRequest(request, expectedSize) {
  return new Promise((resolve, reject) => {
    const socket = createConnection({ host: CLAMD_HOST, port: CLAMD_PORT });
    let total = 0;
    let response = Buffer.alloc(0);
    let settled = false;

    const finish = (error, result) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      error ? reject(error) : resolve(result);
    };

    socket.setTimeout(SOCKET_TIMEOUT_MS);
    socket.on("data", (chunk) => {
      response = Buffer.concat([response, chunk]);
      const end = response.indexOf(0);
      if (end >= 0) {
        const message = response.subarray(0, end).toString("utf8");
        if (message.endsWith(": OK")) finish(null, { status: "clean" });
        else if (message.includes(" FOUND")) {
          finish(null, { status: "infected", signature: message.split(": ").slice(1).join(": ").replace(/ FOUND$/, "") });
        } else finish(new Error("clamd returned a non-verdict response."));
      }
      if (response.length > 4096) finish(new Error("Unexpected clamd response."));
    });
    socket.once("timeout", () => finish(new Error("clamd scan timed out.")));
    socket.once("error", (error) => finish(error));
    socket.once("close", () => {
      if (!settled) finish(new Error("clamd closed before returning a verdict."));
    });

    socket.once("connect", async () => {
      try {
        await writeSocket(socket, Buffer.from("zINSTREAM\0"));
        for await (const chunk of request) {
          total += chunk.length;
          if (total > MAX_BYTES) throw new Error("File exceeds scanner size limit.");
          const length = Buffer.alloc(4);
          length.writeUInt32BE(chunk.length, 0);
          await writeSocket(socket, length);
          await writeSocket(socket, chunk);
        }
        if (total < 1 || total !== expectedSize) throw new Error("Request body size did not match Content-Length.");
        await writeSocket(socket, Buffer.alloc(4));
        socket.end();
      } catch (error) {
        finish(error);
      }
    });
  });
}

function sendJson(response, status, body) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  response.end(JSON.stringify(body));
}

const server = createServer(async (request, response) => {
  if (request.method === "GET" && request.url === "/health") {
    try {
      const pong = await clamdCommand("zPING\0");
      if (pong !== "PONG") throw new Error("clamd health check failed.");
      return sendJson(response, 200, { status: "ok" });
    } catch {
      return sendJson(response, 503, { status: "unavailable" });
    }
  }

  if (request.method !== "POST" || request.url !== "/scan") {
    return sendJson(response, 404, { status: "not_found" });
  }
  if (!authorized(request)) return sendJson(response, 401, { status: "unauthorized" });
  if (request.headers["content-type"] !== "application/octet-stream") {
    return sendJson(response, 415, { status: "invalid_content_type" });
  }

  const declared = request.headers["content-length"];
  if (typeof declared !== "string" || !/^\d+$/.test(declared)) {
    return sendJson(response, 411, { status: "content_length_required" });
  }
  const size = Number(declared);
  if (!Number.isSafeInteger(size) || size < 1 || size > MAX_BYTES) {
    return sendJson(response, 413, { status: "file_too_large" });
  }

  if (activeScans >= MAX_CONCURRENT_SCANS) return sendJson(response, 503, { status: "busy" });
  activeScans += 1;
  try {
    const result = await scanRequest(request, size);
    if (result.status === "infected") return sendJson(response, 422, result);
    return sendJson(response, 200, result);
  } catch {
    return sendJson(response, 503, { status: "unavailable" });
  } finally {
    activeScans -= 1;
  }
});

server.listen(PORT, "0.0.0.0");
