document.querySelector("#year").textContent = new Date().getFullYear();

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Play the iSensei demo only when it is on screen, and never for visitors who ask for reduced motion.
const demo = document.querySelector("video[data-autoplay]");
if (demo) {
  if (reduceMotion || !("IntersectionObserver" in window)) {
    demo.controls = true;
  } else {
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) demo.play().catch(() => { demo.controls = true; });
      else demo.pause();
    }, { threshold: 0.25 }).observe(demo);
  }
}

// Live dot beside "Now" in the hero strip.
const nowLabel = document.querySelector(".signal-strip .signal-label");
if (nowLabel) nowLabel.insertAdjacentHTML("afterbegin", '<i class="live-dot" aria-hidden="true"></i>');

// Header: tighten on scroll and mark the section in view.
const header = document.querySelector(".site-header");
const navLinks = [...document.querySelectorAll("nav a[href^='#']")];
const sections = navLinks.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
let progress = null;

if (!reduceMotion && "IntersectionObserver" in window) {
  const root = document.documentElement;
  root.classList.add("motion");

  // Split the headline into words so they can rise one after another.
  const h1 = document.querySelector(".hero-intro h1");
  if (h1) {
    h1.setAttribute("aria-label", h1.textContent);
    h1.innerHTML = h1.textContent.trim().split(/\s+/)
      .map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`).join(" ");
  }

  progress = document.createElement("div");
  progress.className = "scroll-progress";
  progress.setAttribute("aria-hidden", "true");
  document.body.prepend(progress);

  // Things that rise into view, numbered within their group for the stagger.
  const groups = [
    ...document.querySelectorAll(".section-rule"),
  ].map((s) => [
    s.querySelector(".section-kicker"),
    s.querySelector("h2"),
    ...s.querySelectorAll(":scope > div > p, .case-divider, .build-grid article, .enterprise-case, .practice-grid article, .timeline li, .profile-languages"),
  ].filter(Boolean));
  const revealer = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add("is-in"); revealer.unobserve(e.target); }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  for (const items of groups) {
    let n = 0;
    for (const el of items) {
      el.dataset.reveal = "";
      // Cards in a row stagger; long lists restart the count so nothing waits too long.
      el.style.setProperty("--d", String(n++ % 4));
      revealer.observe(el);
    }
  }

  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add("is-loaded")));
}

const spy = sections.length && "IntersectionObserver" in window
  ? new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) {
        navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id));
      }
    }, { rootMargin: "-45% 0px -50% 0px" })
  : null;
sections.forEach((s) => spy && spy.observe(s));

let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 40);
    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    }
    ticking = false;
  });
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();
