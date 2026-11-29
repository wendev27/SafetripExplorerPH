import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("shared design-system primitives exist", () => {
  for (const file of [
    "src/components/ui/button.tsx",
    "src/components/ui/badge.tsx",
    "src/components/ui/card.tsx",
    "src/components/ui/field.tsx",
    "src/components/ui/empty-state.tsx",
    "src/components/ui/skeleton.tsx",
    "src/components/ui/image-with-fallback.tsx",
    "src/components/ui/confirm-dialog.tsx",
  ]) {
    assert.equal(existsSync(new URL(`../${file}`, import.meta.url)), true, `${file} should exist`);
  }
});

test("public discovery keeps reliable media fallbacks and search states", () => {
  const homepage = read("src/app/page.tsx");

  assert.match(homepage, /src="\/welcome\.mp4"/);
  assert.match(homepage, /poster="\/as\.jpg"/);
  assert.match(homepage, /ImageWithFallback/);
  assert.match(homepage, /Search destinations/);
  assert.match(homepage, /No destinations found/);
});

test("navigation exposes an accessible responsive menu", () => {
  const navbar = read("src/components/common/Navbar/Navbar.tsx");

  assert.match(navbar, /aria-expanded=\{mobileOpen\}/);
  assert.match(navbar, /aria-haspopup="menu"/);
  assert.match(navbar, /md:hidden/);
  assert.match(navbar, /aria-label=\{mobileOpen/);
});

test("active frontend pages do not call removed endpoint contracts", () => {
  const activeFiles = [
    "src/app/page.tsx",
    "src/app/features/dashboard/admin/page.tsx",
    "src/app/features/dashboard/user/page.tsx",
    "src/app/features/spots/user/page.tsx",
    "src/app/features/spots/user/check-spot/[id]/page.tsx",
    "src/app/features/spots/admin/page.tsx",
  ];
  const source = activeFiles.map(read).join("\n");

  assert.doesNotMatch(source, /\/api\/shared\/apply-spot/);
  assert.doesNotMatch(source, /\/api\/admin\/loyalty/);
  assert.doesNotMatch(source, /\/api\/admin\/spots\/\"/);
  assert.match(source, /\/api\/user\/apply-spot/);
  assert.match(source, /\/api\/admin\/spots\/create/);
});

test("anonymous pages can load public media assets", () => {
  const middleware = read("middleware.ts");

  assert.match(middleware, /function isPublicAsset/);
  assert.match(middleware, /mp4\|png/);
  assert.match(middleware, /!isPublicAsset\(pathname\)/);
});
