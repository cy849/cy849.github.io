/* ============================================================
   NOVA.LOG — interactions
   Vanilla JS, no dependencies. Every effect degrades gracefully.
   ============================================================ */
(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };

  /* ---------- footer year ---------- */
  $$("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- sticky nav ---------- */
  var nav = $(".nav");
  if (nav) {
    var onScrollNav = function () {
      nav.classList.toggle("is-stuck", window.scrollY > 12);
    };
    onScrollNav();
    window.addEventListener("scroll", onScrollNav, { passive: true });
  }

  /* ---------- mobile menu ---------- */
  var toggle = $(".nav__toggle");
  var links = $(".nav__links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("is-open");
      toggle.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$("a", links).forEach(function (a) {
      a.addEventListener("click", function () {
        links.classList.remove("is-open");
        toggle.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && links.classList.contains("is-open")) {
        links.classList.remove("is-open");
        toggle.classList.remove("is-open");
        toggle.focus();
      }
    });
  }

  /* ---------- reveal on scroll ---------- */
  var revealables = $$(".reveal");
  var revealOne = function (el) { el.classList.add("is-in"); };
  if (revealables.length) {
    if (!("IntersectionObserver" in window) || reduced) {
      revealables.forEach(revealOne);
    } else {
      var revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              revealOne(entry.target);
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
      );
      revealables.forEach(function (el) { revealObserver.observe(el); });

      /* Safety net: some engines (print preview, headless capture) never fire
         the observer. Anything already inside the viewport gets revealed anyway. */
      var revealInView = function () {
        revealables.forEach(function (el) {
          if (el.classList.contains("is-in")) return;
          var rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight * 0.96 && rect.bottom > 0) revealOne(el);
        });
      };
      window.addEventListener("load", revealInView);
      window.setTimeout(revealInView, 900);
    }
  }

  /* ---------- hero typing ---------- */
  var typedEl = $("[data-typed]");
  if (typedEl) {
    var roles = (typedEl.getAttribute("data-typed") || "").split("|").filter(Boolean);
    if (roles.length && !reduced) {
      var roleIndex = 0;
      var charIndex = 0;
      var deleting = false;
      (function tick() {
        var word = roles[roleIndex % roles.length];
        charIndex += deleting ? -1 : 1;
        typedEl.textContent = word.slice(0, charIndex);
        var delay = deleting ? 38 : 74;
        if (!deleting && charIndex === word.length) {
          deleting = true;
          delay = 1800;
        } else if (deleting && charIndex === 0) {
          deleting = false;
          roleIndex += 1;
          delay = 420;
        }
        window.setTimeout(tick, delay);
      })();
    }
  }

  /* ---------- stat counters ---------- */
  var counters = $$("[data-count]");
  if (counters.length && "IntersectionObserver" in window && !reduced) {
    var countObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          var target = parseInt(el.getAttribute("data-count"), 10) || 0;
          var start = null;
          var suffix = el.getAttribute("data-suffix") || "";
          var step = function (ts) {
            if (start === null) start = ts;
            var p = Math.min((ts - start) / 1100, 1);
            var eased = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.round(target * eased) + suffix;
            if (p < 1) window.requestAnimationFrame(step);
          };
          window.requestAnimationFrame(step);
          countObserver.unobserve(el);
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach(function (el) { countObserver.observe(el); });
  } else {
    counters.forEach(function (el) {
      el.textContent = (el.getAttribute("data-count") || "0") + (el.getAttribute("data-suffix") || "");
    });
  }

  /* ---------- skill bars ---------- */
  var fills = $$(".skill__fill");
  if (fills.length) {
    var fillIn = function (el) {
      el.style.width = (el.getAttribute("data-value") || "0") + "%";
    };
    if ("IntersectionObserver" in window) {
      var fillObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              fillIn(entry.target);
              fillObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.4 }
      );
      fills.forEach(function (el) { fillObserver.observe(el); });
    } else {
      fills.forEach(fillIn);
    }
  }

  /* ---------- blog filtering ---------- */
  var toolbar = $("[data-filter-root]");
  if (toolbar) {
    var rows = $$(".post-row", toolbar);
    var chips = $$(".chip", toolbar);
    var input = $(".search input", toolbar);
    var resultLine = $(".result-line b", toolbar);
    var empty = $(".empty", toolbar);
    var state = { tag: "all", q: "" };

    var apply = function () {
      var q = state.q.trim().toLowerCase();
      var visible = 0;
      rows.forEach(function (row) {
        var tags = (row.getAttribute("data-tags") || "").toLowerCase().split("|");
        var hay = (
          (row.getAttribute("data-title") || "") +
          " " +
          (row.getAttribute("data-tags") || "") +
          " " +
          (row.textContent || "")
        ).toLowerCase();
        var matchTag = state.tag === "all" || tags.indexOf(state.tag.toLowerCase()) !== -1;
        var matchQ = !q || hay.indexOf(q) !== -1;
        var show = matchTag && matchQ;
        row.style.display = show ? "" : "none";
        if (show) visible += 1;
      });
      if (resultLine) resultLine.textContent = String(visible);
      if (empty) empty.hidden = visible !== 0;
    };

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        chips.forEach(function (c) { c.classList.remove("is-active"); });
        chip.classList.add("is-active");
        state.tag = chip.getAttribute("data-tag") || "all";
        apply();
      });
    });

    if (input) {
      input.addEventListener("input", function () {
        state.q = input.value;
        apply();
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "/" && document.activeElement !== input) {
          e.preventDefault();
          input.focus();
        }
      });
    }
    apply();
  }

  /* ---------- article: reading progress ---------- */
  var bar = $(".reading-bar");
  var article = $(".prose");
  if (bar && article) {
    var updateBar = function () {
      var rect = article.getBoundingClientRect();
      var total = rect.height - window.innerHeight + 220;
      var passed = Math.min(Math.max(-rect.top + 140, 0), Math.max(total, 1));
      bar.style.width = (total > 0 ? (passed / total) * 100 : 0) + "%";
    };
    updateBar();
    window.addEventListener("scroll", updateBar, { passive: true });
    window.addEventListener("resize", updateBar);
  }

  /* ---------- article: TOC ---------- */
  var toc = $("[data-toc]");
  if (toc) {
    var heads = $$(".prose h2, .prose h3");
    var slug = function (text) {
      return text
        .toLowerCase()
        .replace(/[^\w\u4e00-\u9fa5]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 60);
    };
    var used = {};
    var tocLinks = [];
    heads.forEach(function (h) {
      var base = slug(h.textContent) || "section";
      used[base] = (used[base] || 0) + 1;
      var id = used[base] > 1 ? base + "-" + used[base] : base;
      h.id = id;
      var a = document.createElement("a");
      a.href = "#" + id;
      a.textContent = h.textContent;
      if (h.tagName === "H3") a.style.paddingLeft = "24px";
      toc.appendChild(a);
      tocLinks.push({ link: a, head: h });
    });

    if (tocLinks.length && "IntersectionObserver" in window) {
      var activeObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            tocLinks.forEach(function (item) {
              item.link.classList.toggle("is-active", item.head === entry.target);
            });
          });
        },
        { rootMargin: "-15% 0px -70% 0px", threshold: 0 }
      );
      tocLinks.forEach(function (item) { activeObserver.observe(item.head); });
    } else if (!tocLinks.length) {
      toc.style.display = "none";
    }
  }

  /* ---------- article: copy code ---------- */
  $$(".prose pre").forEach(function (pre) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "copy-btn";
    btn.textContent = "COPY";
    btn.addEventListener("click", function () {
      var code = pre.querySelector("code");
      var text = code ? code.innerText : pre.innerText;
      var done = function () {
        btn.textContent = "COPIED";
        window.setTimeout(function () { btn.textContent = "COPY"; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () {});
      } else {
        var ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); done(); } catch (e) {}
        document.body.removeChild(ta);
      }
    });
    pre.appendChild(btn);
  });

  /* ---------- hero particle field ---------- */
  var canvas = $(".hero__canvas");
  if (canvas && !reduced) {
    var ctx = canvas.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var points = [];
    var mouse = { x: -9999, y: -9999 };
    var raf = null;
    var hero = canvas.parentElement;

    var size = function () {
      var w = hero.clientWidth;
      var h = hero.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.min(90, Math.max(28, Math.floor((w * h) / 19000)));
      points = [];
      for (var i = 0; i < count; i++) {
        points.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.28,
          vy: (Math.random() - 0.5) * 0.28,
          r: Math.random() * 1.5 + 0.5
        });
      }
    };

    var draw = function () {
      var w = canvas.width / dpr;
      var h = canvas.height / dpr;
      ctx.clearRect(0, 0, w, h);

      for (var i = 0; i < points.length; i++) {
        var p = points[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        var dxm = p.x - mouse.x;
        var dym = p.y - mouse.y;
        var dm = Math.sqrt(dxm * dxm + dym * dym);
        if (dm < 130) {
          p.x += (dxm / (dm || 1)) * 0.5;
          p.y += (dym / (dm || 1)) * 0.5;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(120, 220, 255, 0.55)";
        ctx.fill();

        for (var j = i + 1; j < points.length; j++) {
          var q = points[j];
          var dx = p.x - q.x;
          var dy = p.y - q.y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 128) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = "rgba(96, 150, 255, " + (0.22 * (1 - dist / 128)).toFixed(3) + ")";
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }
      raf = window.requestAnimationFrame(draw);
    };

    var start = function () {
      if (raf === null) raf = window.requestAnimationFrame(draw);
    };
    var stop = function () {
      if (raf !== null) {
        window.cancelAnimationFrame(raf);
        raf = null;
      }
    };

    hero.addEventListener("mousemove", function (e) {
      var rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });
    hero.addEventListener("mouseleave", function () {
      mouse.x = -9999;
      mouse.y = -9999;
    });

    size();
    start();
    window.addEventListener("resize", function () {
      size();
    });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop();
      else start();
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) start();
          else stop();
        });
      }).observe(hero);
    }
  }

  /* ---------- terminal typewriter reveal ---------- */
  var term = $("[data-terminal]");
  if (term && !reduced) {
    var lines = $$("[data-term-line]", term);
    lines.forEach(function (line) { line.style.visibility = "hidden"; });
    var show = function (i) {
      if (i >= lines.length) return;
      lines[i].style.visibility = "visible";
      lines[i].animate(
        [{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "none" }],
        { duration: 220, easing: "ease-out" }
      );
      window.setTimeout(function () { show(i + 1); }, 260);
    };
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries, obs) {
        if (entries[0].isIntersecting) {
          show(0);
          obs.disconnect();
        }
      }, { threshold: 0.35 }).observe(term);
    } else {
      lines.forEach(function (line) { line.style.visibility = "visible"; });
    }
  }
})();
