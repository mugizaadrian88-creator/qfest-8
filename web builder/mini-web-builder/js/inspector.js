(function () {
  "use strict";

  var container = document.getElementById("mwb-inspector-content");
  var subtitle = document.getElementById("mwb-inspector-subtitle");
  var labels = { heading: "Judul", text: "Teks", image: "Gambar", button: "Tombol", card: "Kartu" };

  function field(label, control) {
    var wrapper = document.createElement("div");
    wrapper.className = "mwb-field";
    var title = document.createElement("label");
    title.textContent = label;
    wrapper.appendChild(title);
    wrapper.appendChild(control);
    return wrapper;
  }

  function control(tag, value) {
    var input = document.createElement(tag);
    if (tag === "textarea") input.value = value || "";
    else input.value = value === undefined ? "" : value;
    return input;
  }

  function bind(input, component, key, convert) {
    input.addEventListener("input", function () {
      var value = convert ? convert(input.value) : input.value;
      window.MWB_STATE.update(component.id, (function () { var patch = {}; patch[key] = value; return patch; }()));
    });
  }

  function render() {
    container.replaceChildren();
    var component = window.MWB_STATE.data.components.find(function (item) { return item.id === window.MWB_STATE.data.selectedId; });
    subtitle.textContent = component ? labels[component.type] : "Pilih elemen";
    if (!component) {
      var empty = document.createElement("div");
      empty.className = "mwb-empty-inspector";
      empty.innerHTML = "<span>✦</span><p>Pilih komponen di kanvas untuk mulai mengatur.</p>";
      container.appendChild(empty);
      return;
    }

    var textInput = component.type === "text" || component.type === "card" ? control("textarea", component.text) : control("input", component.text);
    if (textInput.tagName === "INPUT") textInput.type = "text";
    bind(textInput, component, "text");
    container.appendChild(field(component.type === "image" ? "Label gambar" : "Teks", textInput));

    var colorInput = control("input", component.color || "#8057e8");
    colorInput.type = "color";
    bind(colorInput, component, "color");
    container.appendChild(field("Warna", colorInput));

    if (component.type === "image") {
      var widthInput = control("input", component.width || 100);
      widthInput.type = "range";
      widthInput.min = "25";
      widthInput.max = "100";
      bind(widthInput, component, "width", Number);
      container.appendChild(field("Lebar gambar", widthInput));
    } else {
      var sizeInput = control("input", component.size || 16);
      sizeInput.type = "range";
      sizeInput.min = "10";
      sizeInput.max = component.type === "heading" ? "48" : "32";
      bind(sizeInput, component, "size", Number);
      container.appendChild(field("Ukuran", sizeInput));
    }

    var alignment = document.createElement("div");
    alignment.className = "mwb-field";
    var title = document.createElement("span");
    title.className = "mwb-field-title";
    title.textContent = "Perataan";
    alignment.appendChild(title);
    var buttons = document.createElement("div");
    buttons.className = "mwb-alignment";
    ["left", "center", "right"].forEach(function (value) {
      var button = document.createElement("button");
      button.type = "button";
      button.textContent = value === "left" ? "☰" : value === "center" ? "☷" : "☰";
      button.setAttribute("aria-label", "Rata " + value);
      if (component.align === value) button.classList.add("mwb-active");
      button.addEventListener("click", function () { window.MWB_STATE.update(component.id, { align: value }); });
      buttons.appendChild(button);
    });
    alignment.appendChild(buttons);
    container.appendChild(alignment);

    var tools = document.createElement("div");
    tools.className = "mwb-inspector-tools";
    [
      { label: "↑ Naik", action: function () { window.MWB_STATE.move(component.id, -1); } },
      { label: "↓ Turun", action: function () { window.MWB_STATE.move(component.id, 1); } },
      { label: "Salin", action: function () { window.MWB_STATE.duplicate(component.id); } },
      { label: "Hapus", action: function () { window.MWB_STATE.remove(component.id); } }
    ].forEach(function (item) {
      var button = document.createElement("button");
      button.type = "button";
      button.textContent = item.label;
      button.addEventListener("click", item.action);
      tools.appendChild(button);
    });
    container.appendChild(tools);
  }

  window.addEventListener("mwb:selection", render);
  window.MWB_renderInspector = render;
}());
