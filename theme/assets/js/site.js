// Site-wide behaviour: Naru hover cursor, mobile menu, back-to-top, contact mailto form.
(function () {
  "use strict";

  // Hover cursor: captions for [data-hover-caption], images for [data-hover-img]. Desktop only via CSS.
  var cursor = document.querySelector(".cursors");
  var inner = document.querySelector(".cursor-inner");
  if (cursor && inner) {
    document.addEventListener("mousemove", function (e) {
      cursor.style.left = e.pageX + "px";
      cursor.style.top = e.pageY + "px";
    });
    var clear = function () { inner.innerHTML = ""; };
    document.querySelectorAll("[data-hover-caption]").forEach(function (el) {
      el.addEventListener("mouseenter", function () {
        var box = document.createElement("div");
        box.className = "mouse-caption";
        var h = document.createElement("h2");
        h.className = "text-3xl font-lora font-semibold";
        h.textContent = el.getAttribute("data-hover-caption");
        box.appendChild(h);
        inner.replaceChildren(box);
      });
      el.addEventListener("mouseleave", clear);
    });
    document.querySelectorAll("[data-hover-img]").forEach(function (el) {
      el.addEventListener("mouseenter", function () {
        var img = document.createElement("img");
        img.src = el.getAttribute("data-hover-img");
        img.alt = "";
        inner.replaceChildren(img);
      });
      el.addEventListener("mouseleave", clear);
    });
  }

  // Mobile menu
  var toggle = document.getElementById("navToggle");
  var nav = document.getElementById("headerNav");
  if (toggle && nav) {
    toggle.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", function (e) {
      if (nav.classList.contains("is-open") && !e.target.closest("#headerNav")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Back to top
  document.querySelectorAll("[data-totop]").forEach(function (a) {
    a.addEventListener("click", function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); });
  });

  // Contact form: no backend, so compose a mailto with the brief.
  var form = document.getElementById("contactForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; };
      var name = v("cName"), company = v("cCompany"), msg = v("cMsg");
      var subject = "GPU work" + (company ? " for " + company : "") + (name ? " (" + name + ")" : "");
      var body = msg + "\n\n" + name + (company ? "\n" + company : "");
      window.location.href = "mailto:" + form.getAttribute("data-email") +
        "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    });
  }
})();
