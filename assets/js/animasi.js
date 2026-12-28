var lenis;
function keKatalog() {
  const el = document.getElementById("katalog");
  lenis ? lenis.scrollTo(el, { offset: -jarakMenu() }) : el.scrollIntoView();
}
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const gs = window.gsap && window.ScrollTrigger;
  if (gs) gsap.registerPlugin(ScrollTrigger);

  // Lenis: smooth scroll
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.1 });
    if (gs) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else
      requestAnimationFrame(function r(t) {
        lenis.raf(t);
        requestAnimationFrame(r);
      });
    document.querySelectorAll('a[href^="#"]').forEach((a) =>
      a.addEventListener("click", (e) => {
        e.preventDefault();
        lenis.scrollTo(a.getAttribute("href"), { offset: -jarakMenu() });
      }),
    );
  }

  // GSAP: judul muncul per kata
  if (gs) {
    document.querySelectorAll("h1,h2").forEach((h) => {
      h.innerHTML = h.textContent
        .trim()
        .split(/\s+/)
        .map((w) => `<span class="kata">${w}</span>`)
        .join(" ");
      gsap.from(h.querySelectorAll(".kata"), {
        y: 30,
        opacity: 0,
        duration: 0.6,
        stagger: 0.12,
        ease: "back.out(1.7)",
        scrollTrigger: { trigger: h, start: "top 85%" },
      });
    });
    addEventListener("load", () => ScrollTrigger.refresh());
  }

  // Motion: card masuk dan hover
  if (window.Motion) {
    const { animate, inView, hover } = Motion;
    document.querySelectorAll(".item,.poster img").forEach((el, i) => {
      el.style.opacity = 0;
      inView(
        el,
        () => {
          animate(
            el,
            { opacity: [0, 1], y: [40, 0] },
            { duration: 0.6, delay: (i % 3) * 0.1, ease: "easeOut" },
          );
        },
        { amount: 0.2 },
      );
      hover(el, () => {
        animate(
          el,
          { scale: 1.04, rotate: i % 2 ? 1 : -1 },
          { type: "spring", stiffness: 300, damping: 18 },
        );
        return () =>
          animate(el, { scale: 1, rotate: 0 }, { type: "spring", stiffness: 300, damping: 22 });
      });
    });
  }
})();
