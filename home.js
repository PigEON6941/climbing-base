(() => {
  const story = document.querySelector(".story");
  const cover = document.querySelector(".cover");
  const start = document.querySelector(".cover-target");
  const end = document.querySelector(".about-target");
  const header = document.querySelector("header");
  const clamp = n => Math.max(0,Math.min(1,n));
  let geometry, pending = false;

  function measure() {
    const a = start.getBoundingClientRect(), b = end.getBoundingClientRect();
    const coverRect = cover.getBoundingClientRect();
    geometry = {
      origin: coverRect.top + scrollY - header.offsetHeight,
      distance: coverRect.height,
      titleExit: a.bottom - coverRect.top,
      dx: b.left - a.left,
      scale: b.width / a.width
    };
    update();
  }
  function update() {
    pending = false;
    if (!geometry) return;
    const g = geometry;
    const progress = clamp((scrollY-g.origin)/g.distance);
    const ease = progress * progress * (3 - 2 * progress);
    // Both headings scroll in normal flow. Only the lettering moves horizontally.
    start.style.setProperty("--title-x", g.dx * ease + "px");
    start.style.setProperty("--title-scale", 1 + (g.scale - 1) * ease);
    end.style.setProperty("--title-x", Math.min(-g.dx, 60) * (1 - ease) + "px");
    // Start the second title only once the first has passed behind the header.
    const afterTitle = scrollY - g.origin - g.titleExit;
    story.style.setProperty("--about-reveal", clamp(afterTitle / Math.min(160, g.distance * .24)));
  }
  function requestUpdate() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(update);
  }
  new ResizeObserver(measure).observe(story);
  window.addEventListener("resize",measure);
  window.addEventListener("scroll",requestUpdate,{passive:true});
  document.fonts.ready.then(measure);
  window.addEventListener("pageshow",measure);
  measure();
})();
