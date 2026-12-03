(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- Header: fundo ao rolar ---------------- */
  var header = document.querySelector(".top");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 10);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------------- Revelação ao rolar (.reveal) ---------------- */
  var revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach(function (el) { el.classList.add("is-visible"); });
    } else {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.2, rootMargin: "0px 0px -40px 0px" }
      );
      revealEls.forEach(function (el) { io.observe(el); });
    }
  }

  /* ---------------- Widget: contadores animados ---------------- */
  var stats = document.querySelectorAll(".stat[data-count]");
  if (stats.length) {
    var animateCount = function (el) {
      var target = parseInt(el.getAttribute("data-count"), 10) || 0;
      var suffix = el.getAttribute("data-suffix") || "";
      var numEl = el.querySelector(".stat-num");
      if (!numEl) return;
      if (reduceMotion) {
        numEl.textContent = target + suffix;
        return;
      }
      var start = null;
      var duration = 1100;
      var step = function (ts) {
        if (start === null) start = ts;
        var progress = Math.min((ts - start) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        numEl.textContent = Math.round(eased * target) + suffix;
        if (progress < 1) {
          window.requestAnimationFrame(step);
        }
      };
      window.requestAnimationFrame(step);
    };

    if ("IntersectionObserver" in window) {
      var statsIo = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              animateCount(entry.target);
              statsIo.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.4 }
      );
      stats.forEach(function (el) { statsIo.observe(el); });
    } else {
      stats.forEach(animateCount);
    }
  }

  /* ---------------- Barra fixa de compra ---------------- */
  var stickyBar = document.getElementById("sticky-bar");
  var heroSection = document.querySelector(".hero");
  var offerSection = document.getElementById("comprar");
  if (stickyBar && heroSection) {
    var updateSticky = function () {
      var heroBottom = heroSection.getBoundingClientRect().bottom;
      var pastHero = heroBottom < 0;
      var inOffer = false;
      if (offerSection) {
        var r = offerSection.getBoundingClientRect();
        inOffer = r.top < window.innerHeight * 0.6 && r.bottom > 0;
      }
      stickyBar.classList.toggle("is-visible", pastHero && !inOffer);
    };
    window.addEventListener("scroll", updateSticky, { passive: true });
    window.addEventListener("resize", updateSticky);
    updateSticky();
  }

  /* ---------------- Tilt sutil do livro ao mover o mouse ---------------- */
  var figure = document.querySelector(".hero-figure");
  var inner = document.querySelector(".hero-figure-tilt");
  if (figure && inner && !reduceMotion && window.matchMedia("(hover: hover)").matches) {
    figure.addEventListener("mousemove", function (e) {
      var rect = figure.getBoundingClientRect();
      var x = (e.clientX - rect.left) / rect.width - 0.5;
      var y = (e.clientY - rect.top) / rect.height - 0.5;
      inner.style.transform = "rotateY(" + (x * 14) + "deg) rotateX(" + (y * -10) + "deg)";
    });
    figure.addEventListener("mouseleave", function () {
      inner.style.transform = "";
    });
  }
})();
