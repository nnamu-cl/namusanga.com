// Posts and pages: render math with KaTeX, highlight code with Prism.
(function () {
  "use strict";
  function run() {
    var body = document.querySelector(".gh-content");
    if (!body) return;
    if (window.renderMathInElement) {
      window.renderMathInElement(body, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "\\[", right: "\\]", display: true },
          { left: "\\(", right: "\\)", display: false }
        ],
        ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code"],
        throwOnError: false
      });
    }
    if (window.Prism) {
      // Ghost writes language-xxx on <code>; map common aliases Prism lacks.
      body.querySelectorAll("pre code").forEach(function (c) {
        c.className = c.className.replace(/language-(cu|cuda)\b/, "language-cpp").replace(/language-(sh|shell|console)\b/, "language-bash");
        if (!/language-/.test(c.className)) c.classList.add("language-none");
      });
      window.Prism.highlightAllUnder(body);
    }
  }
  if (document.readyState === "complete") run(); else window.addEventListener("load", run);
})();
