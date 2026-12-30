(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;
  var cursor = document.getElementById("cursor");
  var bar = document.getElementById("bar");
  var mouse = { x: 0, y: 0, tx: 0, ty: 0 };

  function onScroll() {
    if (!bar) return;
    var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    bar.style.width = (window.scrollY / max) * 100 + "%";
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (!reduce && finePointer && cursor) {
    document.body.classList.add("has-cursor");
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
    if (reduce || !finePointer) return;
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      el.style.transform = "translate(" + (e.clientX - r.left - r.width / 2) * 0.18 + "px," + (e.clientY - r.top - r.height / 2) * 0.18 + "px)";
    });
    el.addEventListener("pointerleave", function () {
      el.style.transform = "";
    });
  });

  if (reduce || !window.gsap || !window.ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);

  gsap.from(".hero h1 span", {
    yPercent: 110,
    duration: 0.9,
    stagger: 0.12,
    ease: "power3.out"
  });

  gsap.utils.toArray(".chapter, .record, .close").forEach(function (section) {
    var heading = section.querySelector("h2, h1");
    var copy = section.querySelectorAll(".copy p, .roles li, .log li, .magnet, .contact-lead, .edu");
    if (heading) {
      gsap.from(heading, {
        y: 64,
        opacity: 0,
        duration: 0.75,
        ease: "power3.out",
        scrollTrigger: { trigger: section, start: "top 72%" }
      });
    }
    if (copy.length) {
      gsap.from(copy, {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.06,
        ease: "power2.out",
        scrollTrigger: { trigger: section, start: "top 68%" }
      });
    }
  });
})();
