#!/usr/bin/env node
// Local look at the README before pushing: renders README.md with GitHub's
// markdown stylesheet inside a box the width of the profile README column
// (846px), on GitHub's light or dark page colour per prefers-color-scheme.
// Re-renders .preview/index.html on each page load; serves on http://localhost:4178/

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, join, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { marked } from "marked";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
function render() {
  const body = marked.parse(readFileSync(join(ROOT, "README.md"), "utf8"));
  mkdirSync(join(ROOT, ".preview"), { recursive: true });
  writeFileSync(
  join(ROOT, ".preview/index.html"),
  `<!doctype html><meta charset="utf-8"><title>Profile preview</title>
<link rel="stylesheet" href="/node_modules/github-markdown-css/github-markdown.css">
<style>
  body{margin:0;background:#fff;font-family:-apple-system,"Segoe UI",sans-serif}
  @media (prefers-color-scheme:dark){body{background:#0d1117}.box{border-color:#3d444d!important}}
  .wrap{max-width:896px;margin:32px auto}
  .box{border:1px solid #d1d9e0;border-radius:6px;padding:24px}
  .markdown-body{width:846px}
  .markdown-body img{background:transparent!important}
</style>
<div class="wrap"><div class="box"><article class="markdown-body">${body.replace(/src="assets\//g, 'src="/assets/').replace(/srcset="assets\//g, 'srcset="/assets/')}</article></div></div>`,
  );
}
render();

// Serves only the page, the generated SVGs and the markdown stylesheet, and
// only to this machine.
const types = { ".html": "text/html", ".css": "text/css", ".svg": "image/svg+xml" };
const ALLOWED = /^\/(assets\/[\w-]+\.svg|node_modules\/github-markdown-css\/github-markdown\.css)?$/;
createServer((req, res) => {
  const host = (req.headers.host ?? "").replace(/:\d+$/, "");
  if (host !== "localhost" && host !== "127.0.0.1") return res.writeHead(403).end();
  const path = req.url.split("?")[0];
  if (!ALLOWED.test(path)) return res.writeHead(404).end();
  if (path === "/") render();
  const file = join(ROOT, path === "/" ? ".preview/index.html" : path);
  let data;
  try {
    data = readFileSync(file);
  } catch {
    return res.writeHead(404).end();
  }
  res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" }).end(data);
}).listen(4178, "127.0.0.1", () => console.log("preview on http://localhost:4178/"));
