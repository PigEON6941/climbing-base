// Run with Node.js. No packages or web server are required.
const fs = require("node:fs");
const path = require("node:path");
const {createHash} = require("node:crypto");
const root = path.resolve(__dirname, "..");
const dir = fs.existsSync(path.join(root, "dist/content.js")) ? path.join(root, "dist") : root;
require(path.join(dir, "content.js"));
require(path.join(dir, "art.js"));
const { renderPage, contentKey } = require(path.join(dir, "site.js"));
const data = globalThis.workbench;
const key = contentKey(data);
const esc = value => value.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");

function asset(file) {
  const text = fs.readFileSync(path.join(dir, file), "utf8").replaceAll("\r\n","\n");
  return file + "?v=" + createHash("sha256").update(text).digest("hex").slice(0,10);
}

function documentFor(page) {
  const home = page === "home";
  const prefix = home ? "" : "../";
  const { title, html, description } = renderPage(page, data, globalThis.illustrations);
  const canonical = new URL(home ? "." : page + "/", data.siteUrl);
  const preview = new URL("assets/share-" + page + ".jpg", data.siteUrl);
  const css = home ? ["style", "home"] : ["style"];
  const scripts = ["content", "art", "site", "pointer-effects"];
  if (home) scripts.push("pigeon", "home");
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#272a27">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${canonical.href}">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="zh_CN">
  <meta property="og:site_name" content="${esc(data.profile.headline.join(""))}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${canonical.href}">
  <meta property="og:image" content="${preview.href}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(title)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${preview.href}">
  <link rel="icon" type="image/svg+xml" href="${prefix}assets/pigeon.svg">
  ${css.map(name => `<link rel="stylesheet" href="${prefix}${asset(name + ".css")}">`).join("\n  ")}
  ${scripts.map(name => `<script defer src="${prefix}${asset(name + ".js")}"></script>`).join("\n  ")}
</head>
<body data-page="${page}">
  <a class="skip" href="#content">跳到主要内容</a>
  <!-- Generated from content.js and site.js. Run node scripts/render.cjs to refresh. -->
  <div id="site" data-content="${key}">${html}</div>
</body>
</html>
`;
}

for (const page of ["home", "tools", "games"]) {
  const file = path.join(dir, page === "home" ? "" : page, "index.html");
  const html = documentFor(page);
  if (process.argv.includes("--check")) {
    if (fs.readFileSync(file,"utf8").replaceAll("\r\n","\n") !== html) {
      console.error("Outdated HTML: " + file);
      process.exitCode = 1;
    }
  } else {
    fs.writeFileSync(file, html);
    console.log("Updated " + file);
  }
}
