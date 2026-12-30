(function () {
  var term = document.getElementById("term");
  var form = document.getElementById("prompt-form");
  var input = document.getElementById("cmd");
  var palette = document.getElementById("palette");
  var paletteInput = document.getElementById("palette-input");
  var paletteList = document.getElementById("palette-list");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var history = [];
  var histIndex = -1;

  var commands = {
    help: "Commands: help, whoami, now, path, stack, contact, clear, open linkedin, open github",
    whoami: "Aaron Lee\nDirector of Engineering & Managed Services, EmagineIT\nAshburn, VA",
    now: "Building an AI-native platform for federal compliance (FedRAMP, CMMC).\nLeads AI product engineers. Automates control validation, evidence collection, and continuous monitoring in AWS GovCloud and Azure Government.\nAlso building a managed engineering services practice: DevSecOps, cloud infrastructure, compliance engineering.",
    path: [
      "2026-now  EmagineIT          Director of Engineering & Managed Services",
      "2025-26   Digital Science    Head of Infrastructure & Security Operations",
      "2024-25   Gemba DevOps LLC   Owner",
      "2022-24   Hulu               Software Engineering Manager, DevOps",
      "2020-22   Hulu               Lead Software Engineer, DevOps",
      "2020      FloQast            Senior DevOps Engineer",
      "2018-19   Wag Labs           Lead DevOps Engineer",
      "2018      Genius Sports      DevOps Engineer",
      "2017      SocialCode         DevOps Engineer",
      "2015-17   Videology          Tech Ops Engineer",
      "2015      Torrential Systems Jr. Systems Administrator",
      "2015      Towson University  B.S. Information Technology"
    ].join("\n"),
    stack: "Kubernetes · Terraform / IaC · AWS GovCloud · Azure Government · EKS · ECS · cloud security · FedRAMP · CMMC · AI-assisted compliance workflows",
    contact: "email    arnlee@pm.com\nlinkedin https://www.linkedin.com/in/arnnlee/\ngithub   https://github.com/arnnlee"
  };

  var paletteItems = ["help", "whoami", "now", "path", "stack", "contact", "clear"];

  function print(text, cls) {
    String(text).split("\n").forEach(function (row) {
      var div = document.createElement("div");
      div.className = "line" + (cls ? " " + cls : "");
      div.textContent = row;
      term.appendChild(div);
    });
    term.scrollTop = term.scrollHeight;
  }

  function run(raw) {
    var cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    print("aaron@emagineit ~ % " + raw, "muted");
    history.push(raw);
    histIndex = history.length;
    if (cmd === "clear") {
      term.innerHTML = "";
      return;
    }
    if (cmd === "open linkedin") {
      window.open("https://www.linkedin.com/in/arnnlee/", "_blank", "noopener");
      print("opening linkedin…", "accent");
      return;
    }
    if (cmd === "open github") {
      window.open("https://github.com/arnnlee", "_blank", "noopener");
      print("opening github…", "accent");
      return;
    }
    if (commands[cmd]) {
      print(commands[cmd]);
      return;
    }
    print("command not found: " + raw + "  — type help", "muted");
  }

  function boot() {
    var lines = [
      "booting arnnlee.sh",
      "identity ........ Aaron Lee",
      "role ............ Director of Engineering & Managed Services",
      "focus ........... AI-native federal compliance",
      "ready. type help or press Ctrl+K"
    ];
    if (reduce) {
      lines.forEach(function (line) { print(line, "accent"); });
      return;
    }
    var i = 0;
    (function next() {
      if (i >= lines.length) return;
      print(lines[i], "accent");
      i += 1;
      setTimeout(next, 180);
    })();
  }

  function renderPalette(filter) {
    var q = (filter || "").toLowerCase();
    paletteList.innerHTML = "";
    paletteItems.filter(function (item) { return item.indexOf(q) !== -1; }).forEach(function (item, idx) {
      var li = document.createElement("li");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = item;
      btn.setAttribute("aria-selected", idx === 0 ? "true" : "false");
      btn.addEventListener("click", function () {
        closePalette();
        run(item);
        input.focus();
      });
      li.appendChild(btn);
      paletteList.appendChild(li);
    });
  }

  function openPalette() {
    palette.hidden = false;
    paletteInput.value = "";
    renderPalette("");
    paletteInput.focus();
  }

  function closePalette() {
    palette.hidden = true;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    run(input.value);
    input.value = "";
  });

  input.addEventListener("keydown", function (e) {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!history.length) return;
      histIndex = Math.max(0, histIndex - 1);
      input.value = history[histIndex] || "";
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      histIndex = Math.min(history.length, histIndex + 1);
      input.value = history[histIndex] || "";
    }
  });

  document.querySelectorAll("[data-run]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      run(btn.getAttribute("data-run"));
      input.focus();
    });
  });

  document.querySelector("[data-open-palette]").addEventListener("click", openPalette);

  document.addEventListener("keydown", function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (palette.hidden) openPalette();
      else closePalette();
    }
    if (e.key === "Escape" && !palette.hidden) {
      closePalette();
      input.focus();
    }
  });

  paletteInput.addEventListener("input", function () {
    renderPalette(paletteInput.value);
  });

  paletteInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      var first = paletteList.querySelector("button");
      if (first) first.click();
    }
  });

  palette.addEventListener("click", function (e) {
    if (e.target === palette) closePalette();
  });

  boot();
})();
