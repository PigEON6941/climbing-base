const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { execFileSync } = require("node:child_process");
const root = path.join(__dirname, "..");
const dir = fs.existsSync(path.join(root, "dist/content.js")) ? path.join(root, "dist") : root;
require(path.join(dir, "content.js"));
require(path.join(dir, "art.js"));
const {renderPage} = require(path.join(dir, "site.js"));
const data = globalThis.workbench;
const render = (page, config = data) => renderPage(page, config, globalThis.illustrations).html;
const html = file => fs.readFileSync(path.join(dir, file), "utf8");
const anchors = (text, css) => [...text.matchAll(new RegExp('<a class="' + css + '" href="([^"]+)"', "g"))].map(m => m[1]);

test("All three HTML documents are current, with standalone navigation and unique previews", () => {
  execFileSync(process.execPath, [path.join(__dirname, "render.cjs"), "--check"]);
  const descriptions = new Set();
  const images = new Set();
  for (const file of ["index.html", "tools/index.html", "games/index.html"]) {
    const doc = html(file).replace(/<script[\s\S]*?<\/script>/g, "");
    assert.match(doc, /<nav aria-label="主导航">/);
    assert.equal(doc.match(/<h1\b/g).length, 1);
    assert.match(doc, /<main id="content"/);
    for (const [,ref] of doc.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (ref.startsWith("#") || /^https?:/.test(ref)) continue;
      assert.ok(fs.existsSync(path.resolve(dir, path.dirname(file), ref.split(/[?#]/)[0])), ref);
    }
    descriptions.add(doc.match(/<meta name="description" content="([^"]+)"/)[1]);
    const image = doc.match(/property="og:image" content="([^"]+)"/)[1];
    assert.ok(image.startsWith(data.siteUrl));
    assert.ok(fs.statSync(path.join(dir, image.slice(data.siteUrl.length))).size > 0);
    images.add(image);
  }
  assert.equal(descriptions.size, 3);
  assert.equal(images.size, 3);
});

test("Home links and tool cards point at the same destinations without JavaScript", () => {
  const home = html("index.html");
  const tools = html("tools/index.html");
  const cards = anchors(tools, "project-link");
  const quick = anchors(home, "quick-link");
  assert.deepEqual(quick, data.projects.tools.filter(p => p.shortcut && /^https?:\/\//.test(p.url)).map(p => new URL(p.url).href.replaceAll("&","&amp;")));
  for (const url of quick) assert.ok(cards.includes(url));
  for (const [,card] of tools.matchAll(/<a class="project-link"([\s\S]*?)<\/a>/g)) {
    assert.match(card, /class="project-figure/);
    assert.match(card, /<h2 id="project-/);
    assert.match(card, /<span class="launch"/);
    assert.doesNotMatch(card, /<(a|button)\b/);
  }
  for (const line of data.profile.intro) assert.ok(home.includes(line));
});

test("0, 1 and multiple live projects, inactive projects and draft shortcuts", () => {
  const config = structuredClone(data);
  const live = {name:"工具", description:"样例", url:data.siteUrl, shortcut:{task:"设计线路", label:"岩序"}};
  const draft = {...live, name:'<未上线>', url:"", status:"构思中"};
  config.projects.tools = [draft, {...draft, url:"javascript:alert(1)"}];
  config.projects.games = [];
  assert.match(render("home", config), /entrance tools upcoming/);
  assert.match(render("games", config), /class="empty games"/);
  assert.doesNotMatch(render("home", config), /quick-link/);
  assert.doesNotMatch(render("tools", config), /javascript:|<未上线>|project-link/);
  assert.match(render("tools", config), /&lt;未上线&gt;/);
  config.projects.games.push(live);
  assert.match(render("home", config), /entrance games available[\s\S]+1 个可用/);
  assert.doesNotMatch(render("games", config), /class="empty games"/);
  config.projects.tools.push(live, {...live, url:new URL('tools/',data.siteUrl).href});
  assert.match(render("home", config), /entrance tools available[\s\S]+2 个可用/);
  assert.equal(anchors(render("tools",config),"project-link").length, 2);
});

test("Scrolling and keyboard focus leave the home shortcuts in normal flow", () => {
  // Replay the two review positions against the real scroll handler without a DOM dependency.
  for (const [width, height, offset] of [[390, 844, 200], [568, 320, 80]]) {
    const listeners = {}, nodes = {};
    const on = (type, listener) => { listeners[type] = listener; };
    const querySelector = selector => nodes[selector] ??= {
      style: { setProperty(key, value) { this[key] = value; } },
      addEventListener: on,
      offsetHeight: 57,
      getBoundingClientRect: () => ({
        top: 57, bottom: selector === ".cover-target" ? height * .48 : height,
        left: 0, width, height: height - 57
      })
    };
    const context = {
      scrollY: 0, document: { querySelector, fonts: { ready: Promise.resolve() } },
      window: { addEventListener: on, scrollTo: () => assert.fail("Unexpected scroll on focus") },
      requestAnimationFrame: fn => fn(), ResizeObserver: class { observe() {} }
    };
    const links = querySelector(".quick-links");
    vm.runInNewContext(html("home.js"), context);
    for (const y of [offset, 0]) {
      context.scrollY = y;
      listeners.scroll();
      for (const selector of [".story", ".cover", ".cover-content", ".quick-links", ".quick-link"]) {
        const {style} = querySelector(selector);
        assert.equal(Number(style.opacity ?? 1), 1);
        assert.notEqual(style.pointerEvents, "none");
        assert.ok(!style.transform || style.transform === "none");
      }
      listeners.focusin?.({target: { matches: () => true }, currentTarget: links});
      assert.equal(context.scrollY, y);
    }
  }
});

test("Game availability switches across all three menus, the directory and the empty page", () => {
  const config = structuredClone(data);
  const game = {name:"游戏", description:"测试", url:"", status:"筹备中"};
  const tools = anchors(render("home", config), "quick-link");
  for (const [entries, count] of [
    [[], 0], [[game], 0], [[{...game, url:"javascript:alert(1)"}], 0],
    [[{...game, url:data.siteUrl}], 1],
    [[game, {...game, url:data.siteUrl}, {...game, url:data.siteUrl + "two/"}], 2]
  ]) {
    config.projects.games = entries;
    for (const page of ["home", "tools", "games"]) {
      const nav = render(page, config).match(/<nav[^>]*>(.*?)<\/nav>/s)[1];
      const link = nav.match(/<a href="[^"]*games\/index\.html"[^>]*>(.*?)<\/a>/)[1];
      assert.equal(link.replace(/<[^>]+>/g, "").trim(), count ? "小游戏" : "小游戏 筹备中");
    }
    const home = render("home", config);
    const card = home.match(/<a class="entrance games [\s\S]*?<\/a>/)[0];
    assert.ok(card.includes(count ? count + " 个可用" : "筹备中"));
    assert.equal(card.includes("筹备中"), !count);
    assert.deepEqual(anchors(render("games", config), "quick-link"), count ? [] : tools);
  }
});
