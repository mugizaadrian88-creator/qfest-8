(function () {
  "use strict";

  var scriptUrl = document.currentScript && document.currentScript.src;
  var builderUrl = scriptUrl ? new URL("mini-web-builder.html", scriptUrl).href : "mini-web-builder/mini-web-builder.html";
  var overlay;

  window.closeMiniWebBuilder = function () {
    if (overlay) {
      overlay.remove();
      overlay = null;
      document.documentElement.style.overflow = "";
    }
  };

  window.openMiniWebBuilder = function () {
    if (overlay) return;
    overlay = document.createElement("div");
    overlay.className = "mwb-loader-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-label", "Mini Web Builder");
    var iframe = document.createElement("iframe");
    iframe.title = "Mini Web Builder";
    iframe.src = builderUrl;
    overlay.appendChild(iframe);
    document.body.appendChild(overlay);
    document.documentElement.style.overflow = "hidden";
  };

  document.addEventListener("click", function (event) {
    var trigger = event.target.closest("[data-open-mini-web-builder]");
    if (trigger) {
      event.preventDefault();
      window.openMiniWebBuilder();
    }
  });

  window.addEventListener("message", function (event) {
    if (overlay && event.source === overlay.querySelector("iframe").contentWindow && event.data === "mwb-close") {
      window.closeMiniWebBuilder();
    }
  });

  var style = document.createElement("style");
  style.textContent = ".mwb-loader-overlay{position:fixed;inset:0;z-index:2147483000;background:#f8f8fb}.mwb-loader-overlay iframe{display:block;width:100%;height:100%;border:0}";
  document.head.appendChild(style);
}());
