/* NovaOS site — small progressive enhancements, no framework. */

const nav = document.querySelector(".nav");

const onScroll = () => {
  if (!nav) return;
  nav.dataset.elevated = String(window.scrollY > 12);
};
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

// Reveal sections as they come into view.
const targets = document.querySelectorAll(
  ".section-head, .feature, .dl-card, .limits-card, .hero-shot, .desktop-shot, .cta-inner > *",
);
targets.forEach((el) => el.classList.add("reveal"));

if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
  );
  targets.forEach((el) => io.observe(el));
} else {
  targets.forEach((el) => el.classList.add("in"));
}

// Make the download link show a short confirmation instead of navigating away.
document.querySelectorAll('a[download]').forEach((link) => {
  link.addEventListener("click", () => {
    const label = link.textContent;
    link.dataset.label = label.trim();
    link.textContent = "Starting download…";
    window.setTimeout(() => {
      if (link.dataset.label) link.textContent = link.dataset.label;
    }, 2400);
  });
});
