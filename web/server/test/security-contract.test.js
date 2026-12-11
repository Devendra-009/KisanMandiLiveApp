import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = async (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("unsafe cookie requests have origin verification", async () => {
  const app = await source("src/app.js");
  const security = await source("src/middleware/requestSecurity.middleware.js");
  assert.match(app, /app\.use\(verifyRequestOrigin\)/);
  assert.match(security, /Request origin is not allowed/);
});

test("authentication and AI routes are throttled", async () => {
  const auth = await source("src/modules/auth/auth.routes.js");
  const ai = await source("src/modules/ai/ai.routes.js");
  assert.match(auth, /authLimiter/);
  assert.match(ai, /aiLimiter/);
});

test("browser client does not persist an auth token in localStorage", async () => {
  const client = await readFile(new URL("../../client/src/api/axios.js", import.meta.url), "utf8");
  const auth = await readFile(new URL("../../client/src/services/auth.service.js", import.meta.url), "utf8");
  assert.doesNotMatch(client, /localStorage\.getItem\(["']token/);
  assert.doesNotMatch(auth, /localStorage\.setItem\(["']token/);
});
