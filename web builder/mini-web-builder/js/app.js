(function () {
  "use strict";

  var templateScreen = document.getElementById("mwb-templates-screen");
  var editorScreen = document.getElementById("mwb-editor-screen");
  var finishedScreen = document.getElementById("mwb-finished-screen");
  var grid = document.getElementById("mwb-template-grid");
  var codeTab = "html";

  function showScreen(screen) {
    templateScreen.hidden = screen !== "templates";
    editorScreen.hidden = screen !== "editor";
    finishedScreen.hidden = screen !== "finished";
    document.getElementById("mwb-back").hidden = screen === "templates";
  }

  function renderTemplates() {
    grid.replaceChildren();
    window.MWB_TEMPLATES.forEach(function (template) {
      var card = document.createElement("button");
      card.type = "button";
      card.className = "mwb-template-card";
      card.classList.add("mwb-template-card-" + template.id);
      card.style.setProperty("--template-bg", template.background);
      card.style.setProperty("--template-accent", template.accent);
      var art = document.createElement("div");
      art.className = "mwb-template-art";
      var inner = document.createElement("div");
      inner.className = "mwb-template-art-inner";
      var photo = document.createElement("div");
      photo.className = "mwb-template-mini-photo";
      var title = document.createElement("div");
      title.className = "mwb-template-mini-title";
      var line = document.createElement("div");
      line.className = "mwb-template-mini-line";
      var shortLine = document.createElement("div");
      shortLine.className = "mwb-template-mini-line short";
      var miniButton = document.createElement("div");
      miniButton.className = "mwb-template-mini-button";
      inner.append(photo, title, line, shortLine, miniButton);
      art.appendChild(inner);
      var copy = document.createElement("div");
      copy.className = "mwb-template-copy";
      var heading = document.createElement("h2");
      heading.textContent = template.title;
      var description = document.createElement("p");
      description.textContent = template.description;
      copy.append(heading, description);
      card.append(art, copy);
      card.addEventListener("click", function () {
        window.MWB_STATE.start(template);
        document.getElementById("mwb-project-title").textContent = template.projectTitle;
        showScreen("editor");
        window.MWB_renderCanvas();
        window.MWB_renderInspector();
      });
      grid.appendChild(card);
    });
  }

  function renderComponents() {
    var list = document.getElementById("mwb-component-list");
    list.replaceChildren();
    Object.keys(window.MWB_COMPONENTS).forEach(function (type) {
      var definition = window.MWB_COMPONENTS[type];
      var button = document.createElement("button");
      button.type = "button";
      button.className = "mwb-component-add";
      var icon = document.createElement("span");
      icon.className = "mwb-component-icon";
      icon.textContent = definition.icon;
      var label = document.createElement("span");
      label.textContent = definition.label;
      button.append(icon, label);
      button.addEventListener("click", function () { window.MWB_STATE.add(type); });
      list.appendChild(button);
    });
  }

  function finish() {
    var generated = window.MWB_EXPORTER.generate();
    codeTab = "html";
    document.querySelectorAll("[data-code-tab]").forEach(function (button) {
      button.classList.toggle("mwb-active", button.dataset.codeTab === codeTab);
    });
    document.getElementById("mwb-code-output").textContent = generated.html;
    document.getElementById("mwb-copy-code").textContent = "Salin HTML";
    document.getElementById("mwb-copy-status").textContent = "";
    document.getElementById("mwb-finished-frame").srcdoc = generated.document;
    showScreen("finished");
  }

  document.getElementById("mwb-finish").addEventListener("click", finish);
  document.getElementById("mwb-finish-top").addEventListener("click", finish);
  document.getElementById("mwb-back").addEventListener("click", function () {
    if (!editorScreen.hidden) showScreen("templates");
    else if (!finishedScreen.hidden) showScreen("editor");
  });
  document.getElementById("mwb-edit-again").addEventListener("click", function () { showScreen("editor"); });
  document.getElementById("mwb-reset").addEventListener("click", function () {
    if (window.confirm("Reset karya ini dan kembali ke template awal?")) {
      var template = window.MWB_TEMPLATES.find(function (item) { return item.id === window.MWB_STATE.data.templateId; });
      if (template) window.MWB_STATE.start(template);
      else window.MWB_STATE.clear();
      window.MWB_renderCanvas();
      window.MWB_renderInspector();
    }
  });
  document.getElementById("mwb-new-project").addEventListener("click", function () {
    window.MWB_STATE.clear();
    showScreen("templates");
    renderTemplates();
  });
  document.getElementById("mwb-undo").addEventListener("click", function () {
    if (window.MWB_STATE.undo()) {
      window.MWB_renderCanvas();
      window.MWB_renderInspector();
    }
  });
  window.addEventListener("mwb:undo-state", function (event) {
    document.getElementById("mwb-undo").disabled = !event.detail.canUndo;
  });
  window.addEventListener("mwb:saving", function () {
    document.getElementById("mwb-save-status").textContent = "Menyimpan...";
  });
  window.addEventListener("mwb:saved", function () {
    document.getElementById("mwb-save-status").textContent = "Tersimpan otomatis";
  });
  window.addEventListener("mwb:save-error", function () {
    document.getElementById("mwb-save-status").textContent = "Gagal menyimpan";
  });

  document.querySelectorAll("[data-code-tab]").forEach(function (button) {
    button.addEventListener("click", function () {
      codeTab = button.dataset.codeTab;
      document.querySelectorAll("[data-code-tab]").forEach(function (item) { item.classList.toggle("mwb-active", item === button); });
      var generated = window.MWB_EXPORTER.generate();
      document.getElementById("mwb-code-output").textContent = codeTab === "html" ? generated.html : generated.css;
      document.getElementById("mwb-copy-code").textContent = codeTab === "html" ? "Salin HTML" : "Salin CSS";
      document.getElementById("mwb-copy-status").textContent = "";
    });
  });
  document.getElementById("mwb-copy-code").addEventListener("click", function () {
    var generated = window.MWB_EXPORTER.generate();
    var content = codeTab === "html" ? generated.html : generated.css;
    var status = document.getElementById("mwb-copy-status");
    if (!navigator.clipboard || !navigator.clipboard.writeText) {
      status.textContent = "Clipboard tidak tersedia. Pilih dan salin kode secara manual.";
      return;
    }
    navigator.clipboard.writeText(content).then(function () {
      status.textContent = (codeTab === "html" ? "HTML" : "CSS") + " berhasil disalin.";
    }).catch(function () {
      status.textContent = "Tidak dapat menyalin otomatis. Pilih dan salin kode secara manual.";
    });
  });
  document.getElementById("mwb-close").addEventListener("click", function () {
    if (window.parent !== window) window.parent.postMessage("mwb-close", "*");
    else window.close();
  });

  renderTemplates();
  renderComponents();
  if (window.MWB_STATE.restore()) {
    document.getElementById("mwb-project-title").textContent = window.MWB_STATE.data.projectTitle || "Karya tanpa judul";
    showScreen("editor");
    window.MWB_renderCanvas();
    window.MWB_renderInspector();
  }
}());
