import test from "node:test";
import assert from "node:assert/strict";
import { createHmac, generateKeyPairSync } from "node:crypto";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../src/modules/user/user.model.js";
import Post from "../src/modules/post/post.model.js";
import auth from "../src/middleware/auth.middleware.js";
import roleMiddleware from "../src/middleware/role.middleware.js";
import { profileAccess } from "../src/modules/user/profileAccess.js";
import { createPostSchema } from "../src/modules/post/post.validation.js";
import { resetPassword } from "../src/modules/auth/passwordReset.js";
import { deletePostService } from "../src/modules/post/services/deletePost.service.js";
import { escapeRegex } from "../src/utils/literalRegex.js";
import { verifyGoogleIdentity } from "../src/modules/auth/googleIdentity.js";

const id = "507f1f77bcf86cd799439011";
const other = "507f1f77bcf86cd799439012";
const secret = "test-only-key-for-in-process-regression-checks";
const run = (handler, req) => new Promise((resolve, reject) => {
  handler(req, {
    set() { return this; },
    json: resolve,
  }, error => error ? reject(error) : resolve(req.user));
});

test("optional crop stays absent and operators fail validation", () => {
  const post = createPostSchema.parse({ mandi: id, price: "100", quality: "A" });
  assert.equal(post.crop, undefined);
  assert.equal(new Post({ ...post, farmer: id }).validateSync(), undefined);
  assert.equal(createPostSchema.safeParse({ ...post, crop: { $ne: null } }).success, false);
  assert.equal(new RegExp(escapeRegex("a.*b")).test("axxb"), false);
});

test("admin role, revoked JWT versions, and non-owner delete", async t => {
  const guard = roleMiddleware("admin");
  await assert.rejects(run(guard, {}), { statusCode: 401 });
  await assert.rejects(run(guard, { user: { role: "buyer" } }), { statusCode: 403 });
  await run(guard, { user: { role: "admin" } });
  const previous = process.env.JWT_SECRET;
  process.env.JWT_SECRET = secret;
  t.after(() => { if (previous === undefined) delete process.env.JWT_SECRET; else process.env.JWT_SECRET = previous; });
  t.mock.method(User, "findById", () => ({ select: async () => ({ _id: id, sessionVersion: 2 }) }));
  const authorize = (v, algorithm) => run(auth, {
    header: () => "Bearer " + jwt.sign({ id, v }, secret, { algorithm, expiresIn: 60 }),
  });
  await assert.rejects(authorize(1, "HS256"), { statusCode: 401 });
  await assert.rejects(authorize(2, "HS384"), { statusCode: 401 });
  assert.equal((await authorize(2, "HS256"))._id, id);
  t.mock.method(Post, "findById", async () => ({ farmer: id }));
  await assert.rejects(deletePostService(id, other), { statusCode: 403 });
});

test("private profile hides location for a non-follower", async t => {
  const { default: Follow } = await import("../src/modules/follow/follow.model.js");
  t.mock.method(User, "findById", () => ({ select: () => ({ lean: async () => ({
    _id: id, fullName: "Farmer", isPrivate: true, district: "Neemuch",
  }) }) }));
  t.mock.method(Follow, "exists", async () => null);
  const access = await profileAccess({ _id: other, role: "buyer" }, id);
  assert.equal(access.visible, false);
  assert.equal(access.profile.district, undefined);
  assert.equal((await profileAccess({ _id: id }, id)).profile.district, "Neemuch");
});

test("reset code is consumed atomically with password update and session invalidation", async t => {
  const previous = process.env.RESET_CODE_SECRET;
  process.env.RESET_CODE_SECRET = secret;
  t.after(() => { if (previous === undefined) delete process.env.RESET_CODE_SECRET; else process.env.RESET_CODE_SECRET = previous; });
  const email = "farmer@example.com", code = "01234567";
  let stored = createHmac("sha256", secret).update("password-reset:" + email + ":" + code).digest("hex");
  t.mock.method(User, "exists", async filter => filter.resetDigest === stored ? { _id: new mongoose.Types.ObjectId(id) } : null);
  t.mock.method(User, "updateOne", async (_filter, update) => assert.equal(update.$inc.resetAttempts, -1));
  t.mock.method(User, "findOneAndUpdate", async (filter, update) => {
    assert.equal(filter.resetDigest, stored);
    assert.equal(update.$inc.sessionVersion, 1);
    assert.equal(update.$unset.resetDigest, 1);
    assert.notEqual(update.$set.password, "example-password");
    stored = null;
    return { _id: id };
  });
  await assert.rejects(run(resetPassword, { body: { email, code: "12345678", password: "example-password" } }), { statusCode: 400 });
  await run(resetPassword, { body: { email, code, password: "example-password" } });
  await assert.rejects(run(resetPassword, { body: { email, code, password: "example-password" } }), { statusCode: 400 });
});

test("Google verifies signature, audience and nonce through the signing key", async t => {
  const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  t.mock.method(globalThis, "fetch", async () => new Response(JSON.stringify({
    keys: [{ ...publicKey.export({ format: "jwk" }), kid: "key-1" }],
  }), { headers: { "cache-control": "max-age=300" } }));
  const token = jwt.sign({ nonce: "nonce", email_verified: true, sub: "user" }, privateKey, {
    algorithm: "RS256", keyid: "key-1", issuer: "https://accounts.google.com", audience: "test-client", expiresIn: 60,
  });
  assert.equal((await verifyGoogleIdentity(token, "test-client", "nonce")).sub, "user");
  await assert.rejects(verifyGoogleIdentity(token, "different-client", "nonce"), { statusCode: 401 });
  await assert.rejects(verifyGoogleIdentity(token, "test-client", "different-nonce"), { statusCode: 401 });
});
