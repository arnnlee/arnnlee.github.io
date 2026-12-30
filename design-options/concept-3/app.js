(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mobile = window.matchMedia("(max-width: 720px)").matches;
  var cursor = document.getElementById("cursor");
  var bar = document.getElementById("bar");
  var mouse = { x: 0, y: 0, tx: 0, ty: 0 };

  function onScroll() {
    var max = Math.max(1, document.body.scrollHeight - window.innerHeight);
    bar.style.width = (window.scrollY / max) * 100 + "%";
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (!reduce && !mobile && cursor) {
    window.addEventListener("pointermove", function (e) {
      mouse.tx = e.clientX;
      mouse.ty = e.clientY;
    });
    (function loop() {
      mouse.x += (mouse.tx - mouse.x) * 0.18;
      mouse.y += (mouse.ty - mouse.y) * 0.18;
      cursor.style.left = mouse.x + "px";
      cursor.style.top = mouse.y + "px";
      requestAnimationFrame(loop);
    })();
  }

  document.querySelectorAll(".magnet").forEach(function (el) {
    if (reduce || mobile) return;
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      el.style.transform = "translate(" + (e.clientX - r.left - r.width / 2) * 0.2 + "px," + (e.clientY - r.top - r.height / 2) * 0.2 + "px)";
    });
    el.addEventListener("pointerleave", function () {
      el.style.transform = "";
    });
  });

  if (reduce || !window.gsap) return;

  gsap.registerPlugin(ScrollTrigger);

  gsap.from(".hero h1 span", {
    yPercent: 110,
    duration: 0.9,
    stagger: 0.12,
    ease: "power3.out"
  });

  gsap.utils.toArray(".chapter").forEach(function (section) {
    var word = section.querySelector("h2");
    var copy = section.querySelectorAll("p");
    gsap.from(word, {
      y: 80,
      opacity: 0,
      duration: 0.8,
      ease: "power3.out",
      scrollTrigger: { trigger: section, start: "top 70%" }
    });
    gsap.from(copy, {
      y: 24,
      opacity: 0,
      duration: 0.7,
      stagger: 0.08,
      scrollTrigger: { trigger: section, start: "top 65%" }
    });
    gsap.to(section, {
      backgroundPosition: "50% 20%",
      scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: true }
    });
  });
})();
