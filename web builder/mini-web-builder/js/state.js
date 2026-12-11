(function () {
  "use strict";

  var storageKey = "mini-web-builder-project-v1";
  var state = {
    projectTitle: "",
    templateId: "",
    components: [],
    selectedId: null
  };
  var undoStack = [];
  var saveTimer;

  function snapshot() {
    undoStack.push(JSON.stringify({ projectTitle: state.projectTitle, templateId: state.templateId, components: state.components }));
    if (undoStack.length > 40) undoStack.shift();
    window.dispatchEvent(new CustomEvent("mwb:undo-state", { detail: { canUndo: undoStack.length > 0 } }));
  }

  function persist() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        projectTitle: state.projectTitle,
        templateId: state.templateId,
        components: state.components
      }));
      window.dispatchEvent(new CustomEvent("mwb:saved"));
    } catch (error) {
      window.dispatchEvent(new CustomEvent("mwb:save-error", { detail: { error: error } }));
    }
  }

  function scheduleSave() {
    window.clearTimeout(saveTimer);
    window.dispatchEvent(new CustomEvent("mwb:saving"));
    saveTimer = window.setTimeout(persist, 180);
  }

  function restore() {
    var saved;
    try {
      saved = JSON.parse(localStorage.getItem(storageKey) || "null");
    } catch (error) {
      window.dispatchEvent(new CustomEvent("mwb:save-error", { detail: { error: error } }));
      return false;
    }
    if (!saved || typeof saved.projectTitle !== "string" || !Array.isArray(saved.components)) return false;
    state.projectTitle = saved.projectTitle;
    state.templateId = typeof saved.templateId === "string" ? saved.templateId : "";
    state.components = saved.components.filter(function (item) {
      return item && typeof item.id === "string" && window.MWB_COMPONENTS[item.type];
    });
    state.selectedId = null;
    return true;
  }

  function start(template) {
    snapshot();
    state.projectTitle = template.projectTitle;
    state.templateId = template.id;
    state.components = template.components.map(function (item) {
      var component = window.MWB_createComponent(item.type);
      Object.keys(item).forEach(function (key) {
        if (key !== "type") component[key] = item[key];
      });
      return component;
    });
    state.selectedId = null;
    scheduleSave();
  }

  window.MWB_STATE = {
    data: state,
    snapshot: snapshot,
    save: scheduleSave,
    persist: persist,
    restore: restore,
    start: start,
    undo: function () {
      if (!undoStack.length) return false;
      var previous = JSON.parse(undoStack.pop());
      state.projectTitle = previous.projectTitle;
      state.templateId = previous.templateId;
      state.components = previous.components;
      state.selectedId = null;
      scheduleSave();
      window.dispatchEvent(new CustomEvent("mwb:undo-state", { detail: { canUndo: undoStack.length > 0 } }));
      return true;
    },
    clear: function () {
      snapshot();
      state.projectTitle = "";
      state.templateId = "";
      state.components = [];
      state.selectedId = null;
      scheduleSave();
    },
    select: function (id) {
      state.selectedId = id;
      window.dispatchEvent(new CustomEvent("mwb:selection"));
    },
    add: function (type) {
      snapshot();
      var component = window.MWB_createComponent(type);
      state.components.push(component);
      state.selectedId = component.id;
      scheduleSave();
      window.dispatchEvent(new CustomEvent("mwb:changed"));
      window.dispatchEvent(new CustomEvent("mwb:selection"));
      return component;
    },
    update: function (id, patch) {
      var component = state.components.find(function (item) { return item.id === id; });
      if (!component) return;
      snapshot();
      Object.keys(patch).forEach(function (key) { component[key] = patch[key]; });
      scheduleSave();
      window.dispatchEvent(new CustomEvent("mwb:changed"));
    },
    remove: function (id) {
      snapshot();
      state.components = state.components.filter(function (item) { return item.id !== id; });
      state.selectedId = null;
      scheduleSave();
      window.dispatchEvent(new CustomEvent("mwb:changed"));
      window.dispatchEvent(new CustomEvent("mwb:selection"));
    },
    duplicate: function (id) {
      var original = state.components.find(function (item) { return item.id === id; });
      if (!original) return;
      snapshot();
      var copy = JSON.parse(JSON.stringify(original));
      copy.id = "mwb-" + Math.random().toString(36).slice(2, 10);
      state.components.splice(state.components.indexOf(original) + 1, 0, copy);
      state.selectedId = copy.id;
      scheduleSave();
      window.dispatchEvent(new CustomEvent("mwb:changed"));
      window.dispatchEvent(new CustomEvent("mwb:selection"));
    },
    move: function (id, offset) {
      var index = state.components.findIndex(function (item) { return item.id === id; });
      var target = index + offset;
      if (index < 0 || target < 0 || target >= state.components.length) return;
      snapshot();
      var item = state.components.splice(index, 1)[0];
      state.components.splice(target, 0, item);
      scheduleSave();
      window.dispatchEvent(new CustomEvent("mwb:changed"));
    },
    reorder: function (sourceId, targetId) {
      var source = state.components.findIndex(function (item) { return item.id === sourceId; });
      var target = state.components.findIndex(function (item) { return item.id === targetId; });
      if (source < 0 || target < 0 || source === target) return;
      snapshot();
      var item = state.components.splice(source, 1)[0];
      state.components.splice(target, 0, item);
      scheduleSave();
      window.dispatchEvent(new CustomEvent("mwb:changed"));
    }
  };
}());
