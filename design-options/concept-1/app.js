(function () {
  var canvas = document.getElementById("field");
  var cursor = document.getElementById("cursor");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mobile = window.matchMedia("(max-width: 720px)").matches;
  var mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
  var scrollN = 0;
  var running = true;

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.75);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
  }

  var gl = canvas.getContext("webgl", { antialias: false, alpha: false });
  var program, uTime, uRes, uMouse, uScroll;

  function compile(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  }

  if (gl && !reduce) {
    var vs = "attribute vec2 p;void main(){gl_Position=vec4(p,0.0,1.0);}";
    var fs = [
      "precision mediump float;",
      "uniform vec2 uRes;uniform vec2 uMouse;uniform float uTime;uniform float uScroll;",
      "float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}",
      "float noise(vec2 p){vec2 i=floor(p);vec2 f=fract(p);float a=hash(i);float b=hash(i+vec2(1.0,0.0));float c=hash(i+vec2(0.0,1.0));float d=hash(i+vec2(1.0,1.0));vec2 u=f*f*(3.0-2.0*f);return mix(a,b,u.x)+(c-a)*u.y*(1.0-u.x)+(d-b)*u.x*u.y;}",
      "void main(){",
      "vec2 uv=gl_FragCoord.xy/uRes.xy;",
      "vec2 p=uv*vec2(uRes.x/uRes.y,1.0);",
      "vec2 m=uMouse*vec2(uRes.x/uRes.y,1.0);",
      "float d=distance(p,m);",
      "float ripple=sin(18.0*d-uTime*2.4)*exp(-3.2*d);",
      "float n=noise(p*3.0+uTime*0.05)+0.5*noise(p*7.0-uTime*0.08);",
      "float grid=smoothstep(0.96,1.0,abs(sin((p.x+ripple*0.04)*28.0)))+smoothstep(0.96,1.0,abs(sin((p.y+ripple*0.04)*28.0)));",
      "vec3 infra=vec3(0.05,0.09,0.16);",
      "vec3 ai=vec3(0.04,0.16,0.18);",
      "vec3 col=mix(infra,ai,uScroll);",
      "col+=grid*0.22;",
      "col+=vec3(0.35,0.95,0.82)*ripple*0.42;",
      "col+=n*0.08;",
      "gl_FragColor=vec4(col,1.0);",
      "}"
    ].join("");
    program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(program);
    gl.useProgram(program);
    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    uTime = gl.getUniformLocation(program, "uTime");
    uRes = gl.getUniformLocation(program, "uRes");
    uMouse = gl.getUniformLocation(program, "uMouse");
    uScroll = gl.getUniformLocation(program, "uScroll");
  } else if (canvas) {
    canvas.style.background = "radial-gradient(circle at 30% 20%, #12343a, #05070c 55%)";
  }

  function onScroll() {
    var max = Math.max(1, document.body.scrollHeight - window.innerHeight);
    scrollN = Math.min(1, window.scrollY / max);
    var journey = document.getElementById("journey");
    if (!journey || reduce || mobile) return;
    var start = journey.offsetTop;
    var total = Math.max(1, journey.offsetHeight - window.innerHeight);
    var local = Math.min(1, Math.max(0, (window.scrollY - start) / total));
    var idx = Math.min(4, Math.floor(local * 4.999));
    var items = document.querySelectorAll(".phases li");
    items.forEach(function (el, i) {
      el.classList.toggle("is-active", i === idx);
    });
    var labels = ["Systems", "Cloud & DevOps", "Scale at Hulu", "Federal cloud", "AI-native compliance"];
    var label = document.getElementById("phase-label");
    if (label) label.textContent = labels[idx];
  }

  function frame(t) {
    if (!running) return;
    mouse.x += (mouse.tx - mouse.x) * 0.08;
    mouse.y += (mouse.ty - mouse.y) * 0.08;
    if (gl && program && !reduce) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uMouse, mouse.x, 1.0 - mouse.y);
      gl.uniform1f(uTime, t * 0.001);
      gl.uniform1f(uScroll, scrollN);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    if (cursor && !reduce && !mobile) {
      cursor.style.left = mouse.x * window.innerWidth + "px";
      cursor.style.top = mouse.y * window.innerHeight + "px";
    }
    requestAnimationFrame(frame);
  }

  window.addEventListener("pointermove", function (e) {
    mouse.tx = e.clientX / window.innerWidth;
    mouse.ty = e.clientY / window.innerHeight;
  });
  window.addEventListener("resize", resize);
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", function () {
    running = document.visibilityState === "visible";
    if (running) requestAnimationFrame(frame);
  });

  document.querySelectorAll(".magnet").forEach(function (el) {
    if (reduce || mobile) return;
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      var x = e.clientX - (r.left + r.width / 2);
      var y = e.clientY - (r.top + r.height / 2);
      el.style.transform = "translate(" + x * 0.18 + "px," + y * 0.18 + "px)";
    });
    el.addEventListener("pointerleave", function () {
      el.style.transform = "";
    });
  });

  resize();
  onScroll();
  if (!reduce) requestAnimationFrame(frame);
})();
