/* Inline prototype marks for the combined yellow page.
   Track B keeps #marks, the hero bridge, and the office cutaway.
   This file adds only in-page scene slots and a second marks canvas.
   Load after marks.js and sprint-marks.js. */
(function () {
  "use strict";

  if (!globalThis.Marks || document.getElementById("inline-marks")) return;

  const hero = document.querySelector(".bridge-hero");
  const heroSlot = hero && hero.querySelector(".hero-bridge");
  const heroCanvas = document.getElementById("marks");
  if (!hero || !heroSlot || !heroCanvas) return;

  const PLAN_MARKS = { starter: "one", month: "set", care: "ongoing" };
  const ROW_MARKS = [
    [/lead intake/i, "notes"],
    [/scheduling|matching/i, "cover"],
    [/client updates|reports/i, "notes"],
    [/back-office|invoic/i, "reports"],
    [/knowledge/i, "support"],
    [/dashboard|weekly/i, "reports"],
  ];

  const canvas = document.createElement("canvas");
  canvas.id = "inline-marks";
  canvas.setAttribute("aria-hidden", "true");
  heroCanvas.before(canvas);

  const slot = (name, kind) => {
    const el = document.createElement("div");
    el.className = "inline-mark " + kind;
    el.dataset.marks = name;
    el.setAttribute("aria-hidden", "true");
    return el;
  };

  const placeAfter = (node, after) => {
    if (!after || !after.parentNode) return null;
    after.after(node);
    return node;
  };

  const sprint = document.getElementById("sprint") || document.getElementById("offer");
  const workflows = document.getElementById("workflows");
  const eve = document.getElementById("eve");
  const proof = document.getElementById("proof");
  const decisions = document.getElementById("decisions");

  const planSlot = sprint && slot("set", "inline-mark-plan");
  if (planSlot) {
    const grid = sprint.querySelector(".offer-grid");
    if (grid) grid.after(planSlot);
    else sprint.append(planSlot);
  }
  const jobsSlot = workflows && placeAfter(slot("reports", "inline-mark-jobs"), workflows.querySelector(".inline-stage") || workflows.querySelector("p") || workflows.querySelector("h2"));
  const eveSlot = eve && placeAfter(slot("voice", "inline-mark-voice"), eve.querySelector("p") || eve.querySelector("h2"));
  const proofSlot = proof && placeAfter(slot("tick", "inline-mark-tick"), proof.querySelector("h2"));
  const endSlot = decisions && placeAfter(slot("tick", "inline-mark-tick"), decisions.querySelector("h2"));

  const owned = [planSlot, jobsSlot, eveSlot, proofSlot, endSlot].filter(Boolean);
  if (!owned.length) {
    canvas.remove();
    return;
  }

  /* B already snapshotted the hero. Hide it only for this synchronous start. */
  const held = [...document.querySelectorAll("[data-marks]")].filter((el) => !el.classList.contains("inline-mark"));
  const saved = held.map((el) => [el, el.getAttribute("data-marks")]);
  saved.forEach(([el]) => el.removeAttribute("data-marks"));
  const marks = globalThis.Marks.start(canvas, { total: 900, small: 480 });
  saved.forEach(([el, name]) => {
    if (name != null) el.setAttribute("data-marks", name);
  });
  if (!marks) {
    canvas.remove();
    owned.forEach((el) => el.remove());
    return;
  }

  const keepInline = (el, name) => {
    if (!el) return;
    const next = name === "bridge" ? "tick" : name;
    if (el.dataset.marks !== next) marks.show(el, next);
  };

  const selectedPlan = () => {
    const tab = document.querySelector('.offer.pick[aria-selected="true"], [data-plan][aria-selected="true"]');
    return (tab && tab.getAttribute("data-plan")) || "month";
  };
  const syncPlan = () => keepInline(planSlot, PLAN_MARKS[selectedPlan()] || "set");

  document.querySelectorAll("[data-plan]").forEach((tab) => {
    tab.addEventListener("click", syncPlan);
    tab.addEventListener("keydown", () => setTimeout(syncPlan, 0));
  });
  syncPlan();

  const rowScene = (row) => {
    const text = (row && row.textContent) || "";
    const hit = ROW_MARKS.find(([pattern]) => pattern.test(text));
    return hit ? hit[1] : "reports";
  };
  const syncJobs = () => {
    if (!jobsSlot || !workflows) return;
    const rows = [...workflows.querySelectorAll("tbody tr")];
    if (!rows.length) return;
    const line = innerHeight * 0.45;
    const now = rows.find((row) => {
      const box = row.getBoundingClientRect();
      return box.top <= line && box.bottom >= line;
    }) || [...rows].reverse().find((row) => row.getBoundingClientRect().top <= line) || rows[0];
    keepInline(jobsSlot, rowScene(now));
  };

  const syncPause = () => {
    const button = document.querySelector("[data-pause-motion]");
    marks.pause(!!(button && /resume/i.test(button.textContent || "")));
  };

  const ink = canvas.getContext("2d");
  const wipe = () => {
    if (!ink) return;
    ink.setTransform(1, 0, 0, 1, 0, 0);
    ink.clearRect(0, 0, canvas.width, canvas.height);
  };
  const heroIsFull = () => {
    const box = hero.getBoundingClientRect();
    return box.top >= -2 && box.bottom >= innerHeight - 2;
  };
  const slotInView = () => {
    let best = null, near = Infinity;
    for (const el of owned) {
      const box = el.getBoundingClientRect();
      const shown = Math.min(box.bottom, innerHeight) - Math.max(box.top, 0);
      if (shown < Math.min(40, box.height * 0.5)) continue;
      const distance = Math.abs((box.top + box.bottom) / 2 - innerHeight / 2);
      if (distance < near) { near = distance; best = el; }
    }
    return best;
  };
  const clipTo = (el) => {
    if (!el) {
      canvas.style.clipPath = "inset(100%)";
      wipe();
      return;
    }
    const box = el.getBoundingClientRect();
    const pad = 6;
    const top = Math.max(0, box.top - pad);
    const right = Math.max(0, innerWidth - box.right - pad);
    const bottom = Math.max(0, innerHeight - box.bottom - pad);
    const left = Math.max(0, box.left - pad);
    canvas.style.clipPath = `inset(${top}px ${right}px ${bottom}px ${left}px)`;
  };
  let clipping = false;
  const syncClip = () => {
    const slot = heroIsFull() ? null : slotInView();
    clipTo(slot);
    if (slot && !clipping) {
      clipping = true;
      const follow = () => {
        const next = heroIsFull() ? null : slotInView();
        clipTo(next);
        if (next) requestAnimationFrame(follow);
        else clipping = false;
      };
      requestAnimationFrame(follow);
    }
  };

  document.addEventListener("click", (event) => {
    if (event.target.closest("[data-pause-motion]")) syncPause();
  });
  addEventListener("scroll", () => { syncJobs(); syncClip(); }, { passive: true });
  addEventListener("resize", () => { syncJobs(); syncClip(); });
  addEventListener("hashchange", () => { syncPlan(); syncJobs(); syncClip(); });
  syncJobs();
  syncPause();
  syncClip();
})();
