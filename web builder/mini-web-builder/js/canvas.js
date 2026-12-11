(function () {
  "use strict";
  var canvas = document.getElementById("mwb-canvas");
  var dragId = null;

  function render() {
    canvas.replaceChildren();
    var components = window.MWB_STATE.data.components;
    if (!components.length) {
      var empty = document.createElement("div");
      empty.className = "mwb-canvas-empty";
      empty.innerHTML = "<span>✦</span><p>Mulai dengan menambahkan komponen dari panel sebelah kiri.</p>";
      canvas.appendChild(empty);
      return;
    }
    components.forEach(function (component) {
      var wrapper = document.createElement("div");
      wrapper.className = "mwb-canvas-element" + (component.id === window.MWB_STATE.data.selectedId ? " mwb-selected" : "");
      wrapper.dataset.componentId = component.id;
      wrapper.draggable = true;
      wrapper.appendChild(window.MWB_renderComponent(component, true));
      wrapper.addEventListener("click", function (event) {
        event.stopPropagation();
        window.MWB_STATE.select(component.id);
      });
      wrapper.addEventListener("dragstart", function (event) {
        dragId = component.id;
        wrapper.classList.add("mwb-dragging");
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", component.id);
      });
      wrapper.addEventListener("dragend", function () {
        dragId = null;
        wrapper.classList.remove("mwb-dragging");
      });
      wrapper.addEventListener("dragover", function (event) {
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
      });
      wrapper.addEventListener("drop", function (event) {
        event.preventDefault();
        var sourceId = dragId || event.dataTransfer.getData("text/plain");
        window.MWB_STATE.reorder(sourceId, component.id);
      });
      canvas.appendChild(wrapper);
    });
  }

  canvas.addEventListener("click", function (event) {
    if (event.target === canvas) window.MWB_STATE.select(null);
  });
  window.addEventListener("mwb:changed", render);
  window.addEventListener("mwb:selection", render);
  window.MWB_renderCanvas = render;
}());
