(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;
  var cursor = document.getElementById("cursor");
  var bar = document.getElementById("bar");
  var hero = document.querySelector(".hero h1");
  var glow = document.querySelector(".hero-glow");
  var mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  var lenis = null;

  function onScroll() {
    var y = lenis ? lenis.scroll : window.scrollY;
    if (bar) {
      var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      bar.style.width = (y / max) * 100 + "%";
    }
    if (!reduce && hero) {
      var progress = Math.min(1, Math.max(0, y / Math.max(1, window.innerHeight)));
      hero.style.setProperty("--hero-wght", String(Math.round(620 + progress * 180)));
      hero.style.setProperty("--hero-wdth", String(Math.round(100 - progress * 18)));
    }
  }

  function tickClock() {
    var el = document.getElementById("ashburn-time");
    if (!el) return;
    var now = new Date();
    var text = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      hour: "numeric",
      minute: "2-digit"
    }).format(now);
    el.textContent = text;
    el.dateTime = now.toISOString();
  }

  tickClock();
  setInterval(tickClock, 30000);

  if (!reduce) document.documentElement.classList.add("motion");

  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
    lenis.on("scroll", onScroll);
    if (window.ScrollTrigger) {
      lenis.on("scroll", ScrollTrigger.update);
    }
  } else {
    window.addEventListener("scroll", onScroll, { passive: true });
  }
  onScroll();

  if (!reduce && finePointer && cursor) {
    document.body.classList.add("has-cursor");
    window.addEventListener("pointermove", function (e) {
      mouse.tx = e.clientX;
      mouse.ty = e.clientY;
      if (glow) {
        glow.style.setProperty("--gx", (e.clientX / window.innerWidth) * 100 + "%");
        glow.style.setProperty("--gy", (e.clientY / window.innerHeight) * 100 + "%");
      }
    });
    (function loop() {
      mouse.x += (mouse.tx - mouse.x) * 0.2;
      mouse.y += (mouse.ty - mouse.y) * 0.2;
      cursor.style.left = mouse.x + "px";
      cursor.style.top = mouse.y + "px";
      requestAnimationFrame(loop);
    })();

    document.querySelectorAll("a").forEach(function (el) {
      el.addEventListener("pointerenter", function () { cursor.classList.add("is-hot"); });
      el.addEventListener("pointerleave", function () { cursor.classList.remove("is-hot"); });
    });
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

  function scrollToTarget(target) {
    if (lenis) lenis.scrollTo(target, { offset: -12 });
    else target.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (e) {
      var id = link.getAttribute("href");
      var target = id && document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var run = function () { scrollToTarget(target); };
      if (!reduce && document.startViewTransition) document.startViewTransition(run);
      else run();
    });
  });

  function loadHero() {
    if (reduce || !document.getElementById("hero-field")) return;
    var script = document.createElement("script");
    script.src = "/js/hero.js";
    script.defer = true;
    document.body.appendChild(script);
  }

  if ("requestIdleCallback" in window) requestIdleCallback(loadHero, { timeout: 1400 });
  else window.addEventListener("load", function () { setTimeout(loadHero, 250); });

  if (reduce || !window.gsap || !window.ScrollTrigger) {
    document.documentElement.classList.remove("motion");
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  if (lenis) {
    ScrollTrigger.scrollerProxy(document.documentElement, {
      scrollTop: function (value) {
        if (arguments.length) lenis.scrollTo(value, { immediate: true });
        return lenis.scroll;
      },
      getBoundingClientRect: function () {
        return { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight };
      }
    });
  }

  gsap.set(".hero .mask-inner", { yPercent: 110 });
  gsap.to(".hero .mask-inner", {
    yPercent: 0,
    duration: 0.95,
    stagger: 0.12,
    ease: "power3.out"
  });

  gsap.utils.toArray(".chapter h2, .record h2, .close h2, .close h1").forEach(function (heading) {
    var mask = document.createElement("span");
    mask.className = "mask";
    var inner = document.createElement("span");
    inner.className = "mask-inner";
    inner.textContent = heading.textContent;
    mask.appendChild(inner);
    heading.textContent = "";
    heading.appendChild(mask);
    gsap.set(inner, { yPercent: 110 });
    gsap.to(inner, {
      yPercent: 0,
      duration: 0.85,
      ease: "power3.out",
      scrollTrigger: { trigger: heading, start: "top 82%" }
    });
  });

  gsap.utils.toArray(".chapter, .record, .close").forEach(function (section) {
    var copy = section.querySelectorAll(".copy p, .roles li, .log li, .magnet, .contact-lead, .edu");
    if (!copy.length) return;
    gsap.from(copy, {
      y: 28,
      opacity: 0,
      duration: 0.7,
      stagger: 0.05,
      ease: "power2.out",
      scrollTrigger: { trigger: section, start: "top 70%" }
    });
  });
})();
