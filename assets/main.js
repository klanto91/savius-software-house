(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Spec plate: rules turn into code, one rule at a time ---------- */
  var spec = document.querySelector("[data-spec]");
  if (spec) {
    var rules = Array.prototype.slice.call(spec.querySelectorAll(".spec-rules li"));
    var lines = Array.prototype.slice.call(spec.querySelectorAll(".spec-code .ln[data-rule]"));
    var current = 1;
    var timer = null;
    var paused = false;
    var inView = false;
    var done = false;

    var activate = function (n, animate) {
      current = n;
      rules.forEach(function (r) {
        r.classList.toggle("is-active", r.getAttribute("data-rule") === String(n));
      });
      lines.forEach(function (l) {
        l.classList.remove("is-active", "is-typing", "is-last");
        l.style.animationDelay = "";
      });
      var group = lines.filter(function (l) { return l.getAttribute("data-rule") === String(n); });
      if (animate && !reduceMotion) void spec.offsetWidth;
      group.forEach(function (l, k) {
        l.classList.add("is-active");
        if (animate && !reduceMotion) {
          l.style.animationDelay = k * 0.5 + "s";
          l.classList.add("is-typing");
        }
      });
      if (group.length) group[group.length - 1].classList.add("is-last");
    };

    // One pass through the rules, then rest on rule 1 (hover or focus still works).
    var tick = function () {
      var next = (current % rules.length) + 1;
      activate(next, true);
      if (next === 1) {
        done = true;
        stop();
      }
    };
    var start = function () {
      if (done || reduceMotion || paused || !inView || timer) return;
      timer = window.setInterval(tick, 3800);
    };
    var stop = function () {
      if (timer) window.clearInterval(timer);
      timer = null;
    };

    rules.forEach(function (r) {
      var n = Number(r.getAttribute("data-rule"));
      var enter = function () {
        paused = true;
        stop();
        if (current !== n) activate(n, true);
      };
      var leave = function () {
        paused = false;
        start();
      };
      r.addEventListener("mouseenter", enter);
      r.addEventListener("focus", enter);
      r.addEventListener("mouseleave", leave);
      r.addEventListener("blur", leave);
    });

    activate(1, !reduceMotion);

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        if (inView) start(); else stop();
      }, { threshold: 0.35 }).observe(spec);
    } else {
      inView = true;
      start();
    }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop(); else start();
    });
  }

  /* ---------- Process rail fills when the stations come into view ---------- */
  var stations = document.querySelector("[data-stations]");
  if (stations && !reduceMotion && "IntersectionObserver" in window) {
    var rect = stations.getBoundingClientRect();
    if (rect.top > window.innerHeight * 0.85) {
      stations.style.setProperty("--progress", "0");
      new IntersectionObserver(function (entries, obs) {
        if (entries[0].isIntersecting) {
          stations.style.setProperty("--progress", "1");
          obs.disconnect();
        }
      }, { threshold: 0.4 }).observe(stations);
    }
  }

  /* ---------- Contact form: build an email in the visitor's mail app ---------- */
  var form = document.querySelector("[data-project-form]");
  if (form) {
    var to = form.getAttribute("data-to");
    var status = form.querySelector("[data-status]");
    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    var setError = function (field, message) {
      var input = form.elements[field];
      var error = form.querySelector('[data-error-for="' + field + '"]');
      if (message) {
        input.setAttribute("aria-invalid", "true");
        error.textContent = message;
      } else {
        input.removeAttribute("aria-invalid");
        error.textContent = "";
      }
      return !message;
    };

    var validate = function () {
      var ok = true;
      var name = form.elements.name.value.trim();
      var email = form.elements.email.value.trim();
      var message = form.elements.message.value.trim();
      ok = setError("name", name ? "" : "Add your name so we know who to reply to.") && ok;
      ok = setError("email", emailPattern.test(email) ? "" : "This email address looks incomplete.") && ok;
      ok = setError("message", message ? "" : "Describe the project in a few words. One line is enough.") && ok;
      return ok;
    };

    ["name", "email", "message"].forEach(function (field) {
      form.elements[field].addEventListener("input", function () {
        if (form.elements[field].getAttribute("aria-invalid") === "true") validate();
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      status.textContent = "";
      if (!validate()) {
        var firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }
      var v = function (f) { return form.elements[f].value.trim(); };
      var service = v("service");
      var platform = v("platform");
      var subject = "Project request: " + (service || "trading software") + (platform ? " on " + platform : "");
      var body = [
        "Name: " + v("name"),
        "Email: " + v("email"),
        "Platform: " + (platform || "Not specified"),
        "What I need: " + (service || "Not specified"),
        "Project size: " + (v("size") || "Not specified"),
        "",
        "Project:",
        v("message")
      ].join("\n");
      window.location.href = "mailto:" + to + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      status.textContent = "Your email app should open now with the message ready. If nothing opened, write to " + to + ".";
    });
  }

  /* ---------- Copy the email address ---------- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-copy]"), function (btn) {
    var label = btn.textContent;
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy");
      var done = function () {
        btn.textContent = "Copied";
        window.setTimeout(function () { btn.textContent = label; }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { window.prompt("Copy the address:", text); });
      } else {
        window.prompt("Copy the address:", text);
      }
    });
  });
})();
