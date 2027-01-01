// Arrows, keys and position for the product carousel. Scrolling itself is native, so it works without this file.
(() => {
  for (const root of document.querySelectorAll("[data-agent-carousel]")) {
    const track = root.querySelector(".ac-track");
    const slides = [...track.children];
    const dots = root.querySelector(".ac-pips");
    dots.replaceChildren(...slides.map(() => document.createElement("i")));
    const pips = [...dots.children];
    const [prev, next] = root.querySelectorAll(".ac-bar button");
    const say = root.querySelector("[data-ac-say]");
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let at = -1, goal = null, timer, wheelTimer = 0, aim = 0;

    const max = () => track.scrollWidth - track.clientWidth;
    const inset = () => parseFloat(getComputedStyle(track).scrollPaddingLeft) || 0;
    // The last slide stops at the end of the track, not at its own left edge.
    const stop = i => Math.min(max(), slides[i].offsetLeft - slides[0].offsetLeft + parseFloat(getComputedStyle(track).paddingLeft) - inset());

    function nearest() {
      let best = 0;
      slides.forEach((_, i) => { if (Math.abs(stop(i) - track.scrollLeft) < Math.abs(stop(best) - track.scrollLeft)) best = i; });
      return best;
    }
    function show(i) {
      if (i === at) return;
      at = i;
      pips.forEach((pip, n) => pip.classList.toggle("is-on", n === i));
      prev.setAttribute("aria-disabled", String(i === 0));
      next.setAttribute("aria-disabled", String(i === slides.length - 1));
    }
    function go(i) {
      i = Math.max(0, Math.min(slides.length - 1, i));
      if (i === (goal ?? at)) return;
      clearTimeout(wheelTimer);
      wheelTimer = 0;
      goal = i;
      show(i);
      say.textContent = `${slides[i].querySelector("h3").textContent}, ${i + 1} of ${slides.length}`;
      track.scrollTo({ left: stop(i), behavior: calm.matches ? "auto" : "smooth" });
      settle();
    }
    function settle() {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (wheelTimer) return;
        goal = null;
        show(nearest());
        track.classList.remove("is-wheeling");
      }, 160);
    }
    // Scroll snap drags small wheel steps back to where they began. So it is off while the
    // wheel turns, and the track then settles on the next slide in the direction of travel.
    function wheel(event) {
      const step = event.deltaX || (event.shiftKey ? event.deltaY : 0);
      if (event.ctrlKey || !step || (!event.shiftKey && Math.abs(event.deltaY) > Math.abs(step))) return;
      goal = null;
      if (!wheelTimer) aim = track.scrollLeft;
      aim = Math.max(0, Math.min(max(), aim + step * [1, 40, track.clientWidth][event.deltaMode]));
      track.classList.add("is-wheeling");
      clearTimeout(wheelTimer);
      wheelTimer = setTimeout(() => {
        wheelTimer = 0;
        const slack = slides[0].offsetWidth * .15;
        const order = slides.map((_, i) => i);
        goal = step > 0 ? order.find(i => stop(i) >= aim - slack) : order.reverse().find(i => stop(i) <= aim + slack);
        goal ??= nearest();
        show(goal);
        track.scrollTo({ left: stop(goal), behavior: calm.matches ? "auto" : "smooth" });
        settle();
      }, 140);
    }

    prev.addEventListener("click", () => go((goal ?? at) - 1));
    next.addEventListener("click", () => go((goal ?? at) + 1));
    track.addEventListener("keydown", event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const to = { ArrowLeft: (goal ?? at) - 1, ArrowRight: (goal ?? at) + 1, Home: 0, End: slides.length - 1 }[event.key];
      if (to === undefined) return;
      event.preventDefault();
      go(to);
    });
    track.addEventListener("scroll", () => { if (goal === null) show(nearest()); settle(); }, { passive: true });
    // A hand on the track always wins over an arrow press still in flight.
    track.addEventListener("wheel", wheel, { passive: true });
    for (const type of ["pointerdown", "touchstart"]) track.addEventListener(type, () => { goal = null; }, { passive: true });
    new ResizeObserver(() => show(nearest())).observe(track);

    const big = document.createElement("dialog");
    big.className = "ac-big";
    big.innerHTML = '<button type="button" class="ac-close" aria-label="Close">×</button><img alt="">';
    const picture = big.querySelector("img");
    big.addEventListener("click", event => { if (event.target !== picture) big.close(); });
    root.append(big);
    for (const shot of root.querySelectorAll(".ac-shot")) {
      const name = shot.closest(".ac-slide").querySelector("h3").textContent;
      const zoom = document.createElement("button");
      zoom.type = "button";
      zoom.className = "ac-zoom";
      shot.replaceWith(zoom);
      zoom.append(shot);
      const label = document.createElement("span");
      label.className = "ac-sr";
      label.textContent = " Enlarge";
      zoom.append(label);
      zoom.addEventListener("click", () => {
        picture.src = shot.currentSrc || shot.src;
        picture.alt = shot.alt;
        big.setAttribute("aria-label", `${name} screen, enlarged`);
        big.showModal();
        // On a phone, wide screens open at the conversation, not the menu.
        picture.decode().then(() => { big.scrollLeft = (big.scrollWidth - big.clientWidth) * .78; }, () => {});
      });
    }

    root.classList.add("is-ready");
    show(nearest());
  }
})();
