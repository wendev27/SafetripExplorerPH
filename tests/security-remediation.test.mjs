import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

import { refreshTokenRole } from "../src/lib/auth-session.ts";
import { serializePublicReview } from "../src/lib/review-serialization.ts";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("JWT authorization role is refreshed from the current user record", async () => {
  const token = { id: "user-1", role: "admin", userRole: "admin" };

  await refreshTokenRole(token, async () => "user");

  assert.deepEqual(token, {
    id: "user-1",
    role: "user",
    userRole: "user",
  });
});

test("missing users lose privileged JWT role claims", async () => {
  const token = { id: "deleted-user", role: "superadmin", userRole: "superadmin" };

  await refreshTokenRole(token, async () => null);

  assert.deepEqual(token, { id: "deleted-user" });
});

test("tokens without a user ID cannot retain role claims", async () => {
  const token = { role: "admin", userRole: "admin" };

  await refreshTokenRole(token, async () => "admin");

  assert.deepEqual(token, {});
});

test("anonymous public reviews do not serialize reviewer identity", () => {
  const result = serializePublicReview({
    _id: "review-1",
    isAnonymous: true,
    userId: { _id: "user-1", name: "Private User" },
  });

  assert.equal(result.userId, null);
});

test("non-anonymous public reviews retain their reviewer display data", () => {
  const result = serializePublicReview({
    _id: "review-2",
    isAnonymous: false,
    userId: { _id: "user-2", name: "Public User" },
  });

  assert.deepEqual(result.userId, { _id: "user-2", name: "Public User" });
});

test("signup does not log request bodies or credentials", () => {
  const source = read("src/app/api/auth/signup/route.ts");

  assert.doesNotMatch(source, /Received request data/);
  assert.doesNotMatch(source, /console\.(log|error|warn)\([^\n]*(json|password)/i);
});

test("diagnostic routes are removed and loyalty cannot be client-incremented", () => {
  assert.equal(existsSync(new URL("../src/app/api/simple-test/route.ts", import.meta.url)), false);
  assert.equal(existsSync(new URL("../src/app/api/test-signup/route.ts", import.meta.url)), false);
  assert.equal(existsSync(new URL("../src/app/api/test-validation/route.ts", import.meta.url)), false);

  const loyaltyRoute = read("src/app/api/user/loyalty/route.ts");
  assert.doesNotMatch(loyaltyRoute, /export async function PUT/);
});

test("review creation awards points only in the trusted server workflow", () => {
  const reviewRoute = read("src/app/api/reviews/route.ts");

  assert.match(reviewRoute, /LoyaltyPoints\.findOneAndUpdate/);
  assert.match(reviewRoute, /\$inc: \{ points: 1 \}/);
  assert.doesNotMatch(reviewRoute, /increment/);
});

test("signup does not enable wildcard cross-origin access", () => {
  const signupRoute = read("src/app/api/auth/signup/route.ts");

  assert.doesNotMatch(signupRoute, /Access-Control-Allow-Origin/);
  assert.match(signupRoute, /status: 204/);
});

test("security headers use nonce CSP and protect private responses from caching", () => {
  const middleware = read("middleware.ts");

  assert.match(middleware, /nonce = Buffer\.from\(crypto\.randomUUID\(\)\)/);
  assert.match(middleware, /Content-Security-Policy/);
  assert.doesNotMatch(middleware, /unsafe-inline|unsafe-eval/);
  assert.match(middleware, /Cache-Control/);
  assert.match(middleware, /private, no-store/);
});
