(function () {
  "use strict";

  var definitions = {
    heading: { label: "Judul", icon: "T", text: "Judul baru", color: "#302748", size: 28 },
    text: { label: "Teks", icon: "¶", text: "Tulis sesuatu yang menarik di sini.", color: "#6d687c", size: 15 },
    image: { label: "Gambar", icon: "▧", text: "Tempat gambar", color: "#eee9f8", size: 15, width: 75 },
    button: { label: "Tombol", icon: "▰", text: "Klik di sini", color: "#8057e8", size: 14 },
    card: { label: "Kartu", icon: "▣", text: "Konten kartu", color: "#f1eef8", size: 16 }
  };

  window.MWB_COMPONENTS = definitions;
  window.MWB_createComponent = function (type) {
    var definition = definitions[type];
    if (!definition) throw new Error("Komponen tidak dikenal: " + type);
    return {
      id: "mwb-" + Math.random().toString(36).slice(2, 10),
      type: type,
      text: definition.text,
      color: definition.color,
      size: definition.size,
      width: definition.width || 100,
      align: "left"
    };
  };

  window.MWB_renderComponent = function (component, forCanvas) {
    var element;
    var size = Number(component.size) || 16;
    var color = component.color || "#302748";
    var text = component.text || "";
    if (component.type === "heading") {
      element = document.createElement("h2");
      element.textContent = text;
      element.style.fontSize = size + "px";
      element.style.fontWeight = "800";
      element.style.color = color;
    } else if (component.type === "text") {
      element = document.createElement("p");
      element.textContent = text;
      element.style.fontSize = size + "px";
      element.style.color = color;
      element.style.lineHeight = "1.55";
    } else if (component.type === "button") {
      element = document.createElement("span");
      element.className = "mwb-canvas-button";
      element.textContent = text;
      element.style.backgroundColor = color;
      element.style.fontSize = size + "px";
    } else if (component.type === "image") {
      element = document.createElement("div");
      element.className = "mwb-canvas-image";
      element.style.backgroundColor = color;
      element.style.width = Math.min(Math.max(Number(component.width) || 75, 25), 100) + "%";
      element.style.marginLeft = component.align === "right" || component.align === "center" ? "auto" : "0";
      element.style.marginRight = component.align === "left" || component.align === "center" ? "auto" : "0";
      var placeholder = document.createElement("span");
      placeholder.textContent = "▧  " + (text || "Tempat gambar");
      element.appendChild(placeholder);
    } else {
      element = document.createElement("div");
      element.className = "mwb-canvas-card";
      element.textContent = text;
      element.style.backgroundColor = color;
      element.style.fontSize = size + "px";
      element.style.color = "#454055";
    }
    if (forCanvas) {
      element.style.textAlign = component.align || "left";
    } else {
      element.style.textAlign = component.align || "left";
    }
    return element;
  };
}());
