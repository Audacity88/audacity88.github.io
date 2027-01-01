// London navy hero: the ground behind the bridge, and lighter inks for the marks while they are over it. Load after the marks scripts.
(() => {
  const hero = document.querySelector(".bridge-hero");
  if (!hero) return;
  const NAVY = "#17264d", RED = "#c8202f", BLUE = "#1f4fc4";
  const LIGHT = { [NAVY]: "#fff3d0", [RED]: "#ff8272", [BLUE]: "#86bdf5" };

  const ground = document.createElement("div");
  ground.id = "hero-ground";
  ground.setAttribute("aria-hidden", "true");
  document.body.append(ground);
  document.documentElement.classList.add("has-navy-hero");

  const edge = () => hero.getBoundingClientRect().bottom;
  function follow() {
    ground.style.height = edge() + scrollY + "px";
    const pause = hero.querySelector(".motion");
    if (!pause) return;
    const box = pause.getBoundingClientRect();
    pause.classList.toggle("is-over-hero", (box.top + box.bottom) / 2 < edge());
  }
  new ResizeObserver(follow).observe(hero);
  addEventListener("resize", follow);
  addEventListener("scroll", follow, { passive: true });

  // Each mark is one flat colour: match its most solid pixel to the nearest of the page's three inks.
  function inkOf(sprite) {
    const px = sprite.getContext("2d").getImageData(0, 0, sprite.width, sprite.height).data;
    let at = 0;
    for (let i = 0; i < px.length; i += 4) if (px[i + 3] > px[at + 3]) at = i;
    const far = hex => [1, 3, 5].reduce((sum, c, k) => sum + (parseInt(hex.slice(c, c + 2), 16) - px[at + k]) ** 2, 0);
    return [NAVY, RED, BLUE].sort((a, b) => far(a) - far(b))[0];
  }
  const light = new WeakMap();
  function lit(sprite) {
    if (!light.has(sprite)) {
      const copy = document.createElement("canvas"), g = copy.getContext("2d");
      copy.width = sprite.width; copy.height = sprite.height;
      g.drawImage(sprite, 0, 0);
      g.globalCompositeOperation = "source-in";
      g.fillStyle = LIGHT[inkOf(sprite)];
      g.fillRect(0, 0, copy.width, copy.height);
      light.set(sprite, copy);
    }
    return light.get(sprite);
  }

  // Marks fly out of the hero into the page, so each is light only above the hero's lower edge and is split where it crosses.
  function reink(canvas) {
    const ctx = canvas && canvas.getContext("2d");
    if (!ctx) return;
    const base = CanvasRenderingContext2D.prototype;
    let y = 0, line = 0;
    ctx.clearRect = (...box) => { line = edge() * canvas.height / innerHeight; base.clearRect.apply(ctx, box); };
    ctx.setTransform = (...m) => { y = m[5]; base.setTransform.apply(ctx, m); };
    ctx.drawImage = (sprite, ...at) => {
      const put = image => base.drawImage.call(ctx, image, ...at);
      const reach = sprite.width / 2;
      if (y - reach >= line) return put(sprite);
      if (y + reach <= line) return put(lit(sprite));
      const keep = ctx.getTransform();
      for (const [image, top, height] of [[lit(sprite), 0, line], [sprite, line, canvas.height - line]]) {
        ctx.save();
        base.setTransform.call(ctx, 1, 0, 0, 1, 0, 0);
        ctx.beginPath(); ctx.rect(0, top, canvas.width, height); ctx.clip();
        base.setTransform.call(ctx, keep);
        put(image);
        ctx.restore();
      }
    };
  }
  reink(document.getElementById("marks"));
  reink(document.getElementById("inline-marks"));

  follow();
  dispatchEvent(new Event("scroll")); // Redraws the bridge even while its motion is paused.
})();
