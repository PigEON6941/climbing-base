(() => {
  const story = document.querySelector(".story");
  const cover = document.querySelector(".cover");
  const about = document.querySelector("#about");
  const start = document.querySelector(".cover-target");
  const end = document.querySelector(".about-target");
  const title = document.querySelector(".moving-title");
  const quickLinks = document.querySelector(".quick-links");
  const bio = document.querySelector(".bio-lines");
  const bird = document.querySelector(".bird-figure");
  const header = document.querySelector("header");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = n => Math.max(0,Math.min(1,n));
  let geometry, pending = false;

  function measure() {
    const a = start.getBoundingClientRect(), b = end.getBoundingClientRect();
    const coverRect = cover.getBoundingClientRect(), aboutRect = about.getBoundingClientRect();
    geometry = {
      origin: coverRect.top + scrollY - header.offsetHeight,
      distance: aboutRect.top - coverRect.top,
      left: a.left, top: a.top - coverRect.top,
      dx: b.left - a.left, dy: (b.top - aboutRect.top) - (a.top - coverRect.top),
      scale: b.width / a.width, header: header.offsetHeight
    };
    update();
  }
  function update() {
    pending = false;
    if (!geometry) return;
    const g = geometry;
    const progress = clamp((scrollY-g.origin)/g.distance);
    const ease = progress * progress * (3 - 2 * progress);
    // Once the title lands, it scrolls away with the rest of the second screen.
    const exit = Math.min(0,about.getBoundingClientRect().top - g.header);
    const x = g.left + g.dx * ease, y = g.top + g.dy * ease + exit;
    title.style.transform = `translate3d(${x}px,${y}px,0) scale(${1 + (g.scale-1)*ease})`;
    // Hold the links under the title until they fade out.
    if (quickLinks) {
      const fade = reduced.matches ? 1 : clamp((.25 - progress) / .2);
      const shift = progress * g.distance + g.dy * ease;
      quickLinks.style.transform = reduced.matches || !fade ? "" : "translateY(" + shift + "px)";
      quickLinks.style.opacity = fade;
      quickLinks.style.pointerEvents = fade > .2 ? "" : "none";
    }
    const reveal = reduced.matches ? 1 : clamp((progress - .25) / .62);
    bio.style.opacity = bird.style.opacity = reveal;
    title.style.opacity = String(clamp((about.getBoundingClientRect().bottom-g.header)/64));
    story.classList.add("is-ready");
  }
  function requestUpdate() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(update);
  }
  quickLinks?.addEventListener("focusin", event => {
    if (geometry && event.target.matches(":focus-visible") && scrollY > geometry.origin + 1) {
      window.scrollTo({top:geometry.origin,behavior:"instant"});
      update();
    }
  });
  new ResizeObserver(measure).observe(story);
  window.addEventListener("resize",measure);
  window.addEventListener("scroll",requestUpdate,{passive:true});
  reduced.addEventListener("change",update);
  document.fonts.ready.then(measure);
  window.addEventListener("pageshow",measure);
  measure();
})();
