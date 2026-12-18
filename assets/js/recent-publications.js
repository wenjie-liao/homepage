(() => {
  const carousel = document.querySelector(".recent-publication");
  const track = carousel.querySelector(".recent-track");
  const slides = [...track.querySelectorAll(".recent-slide")];
  const controls = carousel.querySelector(".recent-controls");
  const dots = [...controls.querySelectorAll(".recent-dot")];
  const toggle = controls.querySelector(".recent-toggle");
  const count = controls.querySelector(".recent-count");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let playing = !reducedMotion.matches;
  let visible = false;
  let hovering = false;
  let timer;
  let index = 0;

  function updatePosition() {
    const width = track.scrollWidth / slides.length;
    index = Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / width)));
    if (dots[index].hasAttribute("aria-current")) return;
    dots.forEach((dot, i) => {
      if (i === index) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
      slides[i].tabIndex = i === index ? 0 : -1;
    });
    count.textContent = `${index + 1} / ${slides.length}`;
  }

  function show(next) {
    const target = (next + slides.length) % slides.length;
    const smooth = !reducedMotion.matches && Math.abs(target - index) === 1;
    track.scrollTo({ left: target * track.scrollWidth / slides.length, behavior: smooth ? "smooth" : "instant" });
    if (track.contains(document.activeElement)) slides[target].focus({ preventScroll: true });
  }

  function schedule() {
    clearInterval(timer);
    if (playing && visible && !hovering && !document.hidden) {
      timer = setInterval(() => show(index + 1), 8000);
    }
  }

  function setPlaying(value) {
    playing = value;
    toggle.classList.toggle("is-playing", playing);
    toggle.textContent = playing ? toggle.dataset.pause : toggle.dataset.play;
    count.setAttribute("aria-live", playing ? "off" : "polite");
    schedule();
  }

  function select(next) {
    setPlaying(false);
    show(next);
  }

  toggle.addEventListener("click", () => setPlaying(!playing));
  controls.querySelector(".recent-prev").addEventListener("click", () => select(index - 1));
  controls.querySelector(".recent-next").addEventListener("click", () => select(index + 1));
  dots.forEach((dot, i) => dot.addEventListener("click", () => select(i)));
  carousel.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    select(index + (event.key === "ArrowRight" ? 1 : -1));
  });
  carousel.addEventListener("focusin", (event) => {
    if (event.target !== toggle) setPlaying(false);
  });
  track.addEventListener("scroll", updatePosition, { passive: true });
  track.addEventListener("pointerdown", () => setPlaying(false));
  track.addEventListener("wheel", (event) => {
    if (event.deltaX) setPlaying(false);
  }, { passive: true });
  track.addEventListener("mouseenter", () => { hovering = true; schedule(); });
  track.addEventListener("mouseleave", () => { hovering = false; schedule(); });
  document.addEventListener("visibilitychange", schedule);
  reducedMotion.addEventListener("change", () => setPlaying(!reducedMotion.matches));
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= 0.35;
    schedule();
  }, { threshold: 0.35 }).observe(track);

  track.classList.add("is-ready");
  controls.hidden = false;
  updatePosition();
  setPlaying(playing);
})();
