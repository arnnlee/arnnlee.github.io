(function () {
  var canvas = document.getElementById("hero-field");
  if (!canvas) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;

  var ctx = canvas.getContext("2d", { alpha: true });
  var mobile = window.matchMedia("(max-width: 900px)").matches;
  var fine = window.matchMedia("(pointer: fine)").matches;
  var particles = [];
  var mouse = { x: -9999, y: -9999 };
  var running = false;
  var width = 0;
  var height = 0;
  var dpr = 1;
  var morph = 0;
  var morphDir = 1;
  var hold = 180;

  function sample(label) {
    var off = document.createElement("canvas");
    var ow = mobile ? 360 : 900;
    var oh = mobile ? 200 : 520;
    off.width = ow;
    off.height = oh;
    var octx = off.getContext("2d");
    octx.fillStyle = "#fff";
    octx.textAlign = "center";
    octx.textBaseline = "middle";
    octx.font = (mobile ? "800 78px" : "800 168px") + " 'Bricolage Grotesque', sans-serif";
    octx.fillText(label, ow / 2, oh / 2);
    var data = octx.getImageData(0, 0, ow, oh).data;
    var raw = [];
    var step = mobile ? 3 : 4;
    var minX = ow, maxX = 0, minY = oh, maxY = 0;
    for (var y = 0; y < oh; y += step) {
      for (var x = 0; x < ow; x += step) {
        if (data[(y * ow + x) * 4 + 3] > 140) {
          raw.push({ x: x, y: y });
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    var spanX = Math.max(1, maxX - minX);
    var spanY = Math.max(1, maxY - minY);
    return raw.map(function (p) {
      return {
        x: 0.08 + ((p.x - minX) / spanX) * 0.84,
        y: 0.28 + ((p.y - minY) / spanY) * 0.44
      };
    });
  }

  function resize() {
    var rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, Math.floor(rect.width));
    height = Math.max(1, Math.floor(rect.height));
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function build() {
    var from = sample("INFRA");
    var to = sample("AI");
    var count = Math.max(from.length, to.length);
    particles = [];
    for (var i = 0; i < count; i++) {
      var a = from[i % from.length];
      var b = to[i % to.length];
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        ax: a.x,
        ay: a.y,
        bx: b.x,
        by: b.y,
        vx: 0,
        vy: 0
      });
    }
  }

  function frame() {
    if (!running) return;
    ctx.clearRect(0, 0, width, height);
    if (hold > 0) {
      hold -= 1;
    } else {
      morph += 0.012 * morphDir;
      if (morph >= 1) { morph = 1; morphDir = -1; hold = 140; }
      if (morph <= 0) { morph = 0; morphDir = 1; hold = 160; }
    }
    var ease = morph * morph * (3 - 2 * morph);

    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      var tx = (p.ax + (p.bx - p.ax) * ease) * width;
      var ty = (p.ay + (p.by - p.ay) * ease) * height;
      var dx = tx - p.x;
      var dy = ty - p.y;
      p.vx += dx * 0.045;
      p.vy += dy * 0.045;
      if (fine) {
        var mx = p.x - mouse.x;
        var my = p.y - mouse.y;
        var dist = Math.sqrt(mx * mx + my * my) || 1;
        if (dist < 90) {
          var force = (90 - dist) / 90;
          p.vx += (mx / dist) * force * 1.8;
          p.vy += (my / dist) * force * 1.8;
        }
      }
      p.vx *= 0.82;
      p.vy *= 0.82;
      p.x += p.vx;
      p.y += p.vy;
      ctx.fillStyle = i % 6 === 0 ? "rgba(61,255,224,1)" : "rgba(236,244,247,0.92)";
      ctx.fillRect(p.x, p.y, mobile ? 1.8 : 2.3, mobile ? 1.8 : 2.3);
    }
    requestAnimationFrame(frame);
  }

  function start() {
    if (running) return;
    running = true;
    requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
  }

  function boot() {
    resize();
    build();
    start();
  }

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(boot);
  else boot();

  window.addEventListener("resize", function () {
    resize();
  });

  if (fine) {
    canvas.addEventListener("pointermove", function (e) {
      var r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    });
    canvas.addEventListener("pointerleave", function () {
      mouse.x = -9999;
      mouse.y = -9999;
    });
  }

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) start();
        else stop();
      });
    }, { threshold: 0.05 });
    io.observe(canvas);
  }
})();
