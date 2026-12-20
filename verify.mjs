import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
import { stories } from "./content/stories.mjs";
const base = (process.env.BASE_PATH || "/").replace(/\/?$/, "/");
const routes = ["", "sources/", ...stories.map((s) => s.slug + "/")];
const pages = Object.fromEntries(
  routes.map((r) => [r, readFileSync("dist/" + r + "index.html", "utf8")]),
);
let links = 0;
for (const [page, html] of Object.entries(pages)) {
  assert.equal(html.match(/<h1>/g)?.length, 1, page);
  assert(!html.includes("undefined"), page);
  if (page && page !== "sources/") {
    assert(html.match(/<video /g)?.length >= 2, page);
    assert(html.match(/<figure /g)?.length >= 8, page);
  }
  for (const [, url] of html.matchAll(/(?:src|href|poster)="([^"]+)"/g)) {
    if (url.startsWith("https://")) continue;
    assert(url.startsWith(base) || url.startsWith("#"), url);
    const [route, hash] = url.startsWith("#")
      ? [page, url.slice(1)]
      : url.slice(base.length).split("#");
    assert(Object.hasOwn(pages, route) || existsSync("dist/" + route), url);
    if (hash) assert(pages[route]?.includes('id="' + hash + '"'), url);
    links++;
  }
}
console.log(
  routes.length + " страниц, " + links + " внутренних адресов проверено",
);
