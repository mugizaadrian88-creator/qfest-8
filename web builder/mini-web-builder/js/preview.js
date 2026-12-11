(function () {
  "use strict";

  var modal = document.getElementById("mwb-preview-modal");
  var frame = document.getElementById("mwb-preview-frame");

  function refresh() {
    var output = window.MWB_EXPORTER.generate();
    frame.srcdoc = output.document;
    var finishedFrame = document.getElementById("mwb-finished-frame");
    if (finishedFrame) finishedFrame.srcdoc = output.document;
  }

  function open() {
    refresh();
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function close() {
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  document.getElementById("mwb-preview").addEventListener("click", open);
  document.getElementById("mwb-preview-bottom").addEventListener("click", open);
  document.getElementById("mwb-finished-preview").addEventListener("click", open);
  document.getElementById("mwb-close-preview").addEventListener("click", close);
  modal.addEventListener("click", function (event) { if (event.target === modal) close(); });
  document.addEventListener("keydown", function (event) { if (event.key === "Escape" && !modal.hidden) close(); });

  document.querySelectorAll("[data-preview-device]").forEach(function (button) {
    button.addEventListener("click", function () {
      document.querySelectorAll("[data-preview-device]").forEach(function (item) { item.classList.remove("mwb-active"); });
      button.classList.add("mwb-active");
      frame.classList.toggle("mwb-device-mobile", button.dataset.previewDevice === "mobile");
    });
  });

  window.addEventListener("mwb:changed", refresh);
  window.MWB_openPreview = open;
  window.MWB_refreshPreview = refresh;
}());
