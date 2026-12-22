import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { parse } from "parse5";

const dist = new URL("../dist/", import.meta.url).pathname;
const mount = new URL("https://example.test/portfolio/");
const pages = ["index.html", "thesis/index.html", "chatbot/index.html", "IBM/index.html", "networking/main.html"];

function elements(node) {
  return [
    ...(node.tagName ? [node] : []),
    ...(node.childNodes ?? []).flatMap(elements),
  ];
}

function attribute(node, name) {
  return node.attrs.find((attribute) => attribute.name === name)?.value;
}

const docs = new Map(
  await Promise.all(pages.map(async (page) => {
    const markup = await readFile(join(dist, page), "utf8");
    return [page, elements(parse(markup))];
  })),
);

for (const [page, nodes] of docs) {
  test(`${page} has a single page heading and no duplicate IDs`, () => {
    assert.equal(nodes.filter((node) => node.tagName === "h1").length, 1);
    const ids = nodes.map((node) => attribute(node, "id")).filter(Boolean);
    assert.equal(new Set(ids).size, ids.length);
  });

  test(`${page} has working local links and media when mounted in a subdirectory`, async () => {
    assert.ok(nodes.some((node) => node.tagName === "link" && attribute(node, "rel") === "icon"));
    const localRefs = nodes.flatMap((node) =>
      ["href", "src"].map((name) => attribute(node, name)).filter(Boolean),
    );
    for (const ref of localRefs) {
      const target = new URL(ref, new URL(page, mount));
      if (target.origin !== mount.origin) continue;

      assert.ok(target.pathname.startsWith(mount.pathname), `${page}: ${ref} escapes the site`);
      let output = decodeURIComponent(target.pathname.slice(mount.pathname.length));
      if (!output || output.endsWith("/")) output += "index.html";

      const file = await stat(join(dist, output)).catch(() => null);
      assert.ok(file?.isFile() && file.size > 0, `${page}: ${ref} is missing from dist/`);
      if (target.hash && output.endsWith(".html")) {
        const id = decodeURIComponent(target.hash.slice(1));
        assert.ok(docs.get(output)?.some((node) => attribute(node, "id") === id), `${page}: ${ref} has no matching anchor`);
      }
    }
  });
}

test("the homepage and career profile list EQ Bank before TCS/CIBC", () => {
  for (const page of ["index.html", "networking/main.html"]) {
    const nodes = docs.get(page);
    const eq = nodes.findIndex((node) => attribute(node, "id") === "eq-bank");
    const cibc = nodes.findIndex((node) => attribute(node, "id") === "tcs-cibc");
    assert.ok(eq >= 0 && eq < cibc, `${page} should list the current role first`);
  }
});

test("quick answers and project demos use native controls", () => {
  const homepage = docs.get("index.html");
  const answers = homepage.filter((node) => node.tagName === "details");
  assert.equal(answers.length, 4);
  assert.ok(answers.some((answer) => elements(answer).some((node) => attribute(node, "href") === "#eq-bank")));
  assert.equal(homepage.some((node) => node.tagName === "script"), false);
  const videos = docs.get("chatbot/index.html").filter((node) => node.tagName === "video");
  assert.equal(videos.length, 2);
  assert.ok(videos.every((node) => attribute(node, "controls") !== undefined));
});
