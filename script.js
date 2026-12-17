document.querySelector("#year").textContent = new Date().getFullYear();

// Play the iSensei demo only when it is on screen, and never for visitors who ask for reduced motion.
const demo = document.querySelector("video[data-autoplay]");
if (demo) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduce.matches || !("IntersectionObserver" in window)) {
    demo.controls = true;
  } else {
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) demo.play().catch(() => { demo.controls = true; });
      else demo.pause();
    }, { threshold: 0.25 }).observe(demo);
  }
}
