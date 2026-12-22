(function () {
  "use strict";

  function render() {
    if (typeof window.renderMathInElement !== "function") return;

    // Works directly in HTML; no Markdown conversion is required.
    var regions = document.querySelectorAll("[data-math]");
    if (!regions.length) regions = [document.body];

    Array.prototype.forEach.call(regions, function (region) {
      window.renderMathInElement(region, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "\\[", right: "\\]", display: true },
          { left: "\\(", right: "\\)", display: false },
          { left: "$", right: "$", display: false }
        ],
        ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code"],
        throwOnError: false,
        trust: false
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render);
  } else {
    render();
  }
}());
