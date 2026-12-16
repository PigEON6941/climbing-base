// Use the same templates for the published HTML and live content.js edits.
function renderPage(page, { profile, projects, empty, descriptions }, art) {
  const prefix = page === "home" ? "./" : "../";
  const path = key => key === "home" ? prefix + "index.html" : prefix + key + "/index.html";
  const available = key => projects[key].filter(project => liveUrl(project.url)).length;
  const categories = {
    tools: { label: "工具", english: "Tools", image: art.mechanism, count: available("tools") },
    games: { label: "小游戏", english: "Arcade", image: art.gamepad, count: available("games") }
  };
  const escape = value => String(value).replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';
  const external = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 19 18 6M7 6h11v11"/></svg>';
  const pin = '<svg viewBox="0 0 18 20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M15 8c0 4-6 10-6 10S3 12 3 8a6 6 0 1 1 12 0Z"/><circle cx="9" cy="8" r="2"/></svg>';
  const folder = '<svg viewBox="0 0 28 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M2 6h9l3 3h11v12H2z"/><path d="M3 6V3h9l3 3h9v3"/></svg>';
  const cross = '<i class="register" aria-hidden="true"></i>';
  const name = escape(profile.name);
  const siteTitle = profile.headline.join("");
  const title = page === "home" ? siteTitle : categories[page].label + " · " + siteTitle;
  function header() {
    const nav = ["home", "tools", "games"].map(key => {
      const label = key === "home" ? "首页" : categories[key].label;
      const status = key !== "home" && !categories[key].count
        ? ' <span class="nav-status">筹备中</span>' : "";
      return `<a href="${path(key)}"${page === key ? ' aria-current="page"' : ""}>${label}${status}</a>`;
    }).join("");
    return `<header><div class="wrap head-row">
      <a class="brand" href="${path("home")}" aria-label="${escape(siteTitle)}首页"><img src="${prefix}assets/pigeon.svg" width="37" height="37" alt="">
      <span>${name}</span></a><nav aria-label="主导航">${nav}</nav>
    </div></header>`;
  }
  function profileLinks() {
    const links = (profile.links || []).filter(link => liveUrl(link.url));
    if (!links.length) return "";
    return `<div class="profile-links" role="group" aria-label="外部主页">${links.map(link =>
      `<a href="${escape(liveUrl(link.url))}" lang="en">${escape(link.label)}${external}</a>`).join("")}</div>`;
  }
  function footer() {
    return `<footer class="wrap"><span class="signature"><img src="${prefix}assets/pigeon.svg" width="18" height="18" alt="">${name} <span>/</span> ${escape(siteTitle)}</span><div class="footer-meta">${profileLinks()}<span class="location">${pin} ${escape(profile.location)}</span></div></footer>`;
  }
  function shortcuts() {
    const entries = projects.tools.filter(item => item.shortcut && liveUrl(item.url));
    if (!entries.length) return "";
    const routeIcon = '<path d="M4 17 9 8l7 4 4-8" stroke-dasharray="2 3"/><circle cx="4" cy="18" r="2.2"/><circle cx="9" cy="7" r="2.2"/><circle cx="16" cy="12" r="2.2"/><path d="M18 2h4v4h-4z"/>';
    const videoIcon = '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m10 9 5 3-5 3z" fill="currentColor"/>';
    return `<div class="quick-links" role="group" aria-label="直接打开攀岩工具">${entries.map(({ shortcut, art, url }) =>
      `<a class="quick-link" href="${escape(liveUrl(url))}">
        <svg class="quick-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round">${art === "notebook" ? videoIcon : routeIcon}</svg>
        <span>${escape(shortcut.task)}</span>${arrow}<strong>${escape(shortcut.label)}</strong>
      </a>`).join("")}</div>`;
  }
  function entrance(key) {
    const item = categories[key];
    const count = item.count;
    return `<a class="entrance ${key} ${count ? "available" : "upcoming"}" href="${path(key)}">
      <div class="entrance-copy"><p class="code-label" lang="en">${item.english}<span aria-hidden="true"></span></p>
      <h3>${item.label}</h3><p class="entrance-desc">${count ? count + " 个可用" : "筹备中"}</p></div>
      ${item.image()}<span class="entry-arrow" aria-hidden="true">${arrow}</span>
    </a>`;
  }
  function home() {
    const headline = profile.headline.map(line => `<span>${escape(line)}</span>`).join("");
    const down = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 4v15m-6-6 6 6 6-6"/></svg>';
    return `<main id="content" tabindex="-1">
      <div class="story" id="cover">
        <section class="screen cover" aria-labelledby="cover-title">
          <div class="cover-map" aria-hidden="true"><i></i><i></i></div>
          <div class="map-edition wrap" aria-hidden="true"><span>PIGEON <b>/</b> CLIMBING BASE</span><span>01 <b>/</b> 03</span></div>
          <div class="cover-content">
            <h1 id="cover-title" class="headline cover-target">${headline}</h1>
            ${shortcuts()}
          </div>
          <a class="next-screen" href="#about">认识我 ${down}</a>
        </section>
        <section class="screen about wrap" id="about" aria-label="关于我" tabindex="-1">
          <div class="identity">
            <div class="headline about-target" aria-hidden="true">${headline}</div>
            <div class="bio-lines">${profile.intro.map(line => `<p>${escape(line)}</p>`).join("")}${profileLinks()}</div>
          </div>
          <figure class="bird-figure">
            <div class="bird-stage">
              <canvas id="pigeon-model" tabindex="0" role="img" aria-label="灰鸽会转头看向光标。聚焦后可用左右方向键旋转，也可拖动查看。" aria-keyshortcuts="ArrowLeft ArrowRight"></canvas>
              <img class="bird-fallback" src="${prefix}assets/pigeon.svg" alt="鸽子">
            </div>
          </figure>
          <a class="next-screen" href="#works">作品目录 ${down}</a>
        </section>
      </div>
      <section class="screen catalog" id="works" tabindex="-1" aria-labelledby="directory-title">
        <div class="wrap catalog-inner">
          <div class="section-head">${folder}<h2 id="directory-title">作品目录</h2><span class="line-through"></span>${cross}</div>
          <div class="entrances">${entrance("tools")}${entrance("games")}</div>
        </div>
      </section>
    </main>`;
  }
  function liveUrl(value) {
    try {
      const url = new URL(value);
      return ["http:", "https:"].includes(url.protocol) ? url.href : "";
    } catch { return ""; }
  }
  function projectCard(project, index) {
    const url = liveUrl(project.url);
    const illustration = project.art === "route"
      ? `<span class="plate-tag" aria-hidden="true">CRUX / JUG</span><img src="${prefix}assets/crux-jug.webp" width="820" height="546" alt="" decoding="async">`
      : project.art === "notebook" ? `<span class="plate-tag" aria-hidden="true">BETA / NOTEBOOK</span><img src="${prefix}assets/beta-wall.webp" width="960" height="667" alt="" decoding="async">`
      : project.art === "video" ? `<span class="plate-tag" aria-hidden="true">BETA / MOTION</span>${art.video()}` : categories[page].image();
    const id = "project-" + index;
    const action = url ? `<span class="launch" id="${id}-action">打开体验 ${external}</span>` :
      `<span class="project-status"><i></i>${escape(project.status || "尚未开放")}</span>`;
    const plate = {route: "specimen-plate", notebook: "notebook-plate", video: "muted-figure"}[project.art] || "";
    const body = `<div class="project-figure ${plate}">${illustration}</div>
      <div class="project-info"><h2 id="${id}">${escape(project.name)}</h2><p id="${id}-desc">${escape(project.description)}</p>${action}</div>`;
    const link = url ? `<a class="project-link" href="${escape(url)}" aria-labelledby="${id} ${id}-action" aria-describedby="${id}-desc">${body}</a>` : body;
    return `<article class="project">${link}</article>`;
  }
  function listing() {
    const section = categories[page];
    const entries = projects[page];
    const alternatives = page === "games" && !section.count ? shortcuts() : "";
    return `<main id="content" tabindex="-1" class="wrap listing ${page}-list">
      <a class="back" href="${path("home")}#works">${arrow} 返回作品目录</a>
      <div class="list-heading"><div><span class="list-code" lang="en">${section.english}</span><h1>${section.label}<i class="name-period" aria-hidden="true"></i></h1></div>${cross}</div>
      ${entries.length ? `<div class="projects">${entries.map(projectCard).join("")}</div>${alternatives}` :
        `<div class="empty ${page}">${section.image()}<p>${escape(empty[page])}</p>${alternatives}</div>`}
    </main>`;
  }
  const html = header() + (page === "home" ? home() : listing()) + footer();
  const description = page === "games"
    ? descriptions.games + (projects.games.length ? projects.games.map(p => p.name).join("、") : empty.games)
    : descriptions[page];
  return { title, description, html };
}

// Published documents are already usable. Preserve their links, focus and scroll
// position on load. Only re-render a local edit that hasn't been published yet.
function contentKey(data) {
  let hash = 2166136261;
  for (const char of JSON.stringify(data)) hash = Math.imul(hash ^ char.codePointAt(0), 16777619);
  return (hash >>> 0).toString(36);
}
if (typeof document === "undefined") {
  module.exports = {renderPage, contentKey};
} else if (window.workbench && window.illustrations) {
  const site = document.querySelector("#site");
  if (site.dataset.content !== contentKey(window.workbench)) {
    const result = renderPage(document.body.dataset.page, window.workbench, window.illustrations);
    document.title = result.title;
    document.querySelector('meta[name="description"]').content = result.description;
    site.innerHTML = result.html;
  }
}
