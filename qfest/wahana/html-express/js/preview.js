(function () {
  function cleanHtml(source) {
    const doc = new DOMParser().parseFromString(source, "text/html");
    doc.querySelectorAll("script, iframe, frame, frameset, object, embed, base, meta[http-equiv]").forEach((node) => node.remove());
    doc.querySelectorAll("*").forEach((element) => {
      Array.from(element.attributes).forEach((attribute) => {
        const name = attribute.name.toLowerCase();
        const value = attribute.value.trim().replace(/[\u0000-\u0020]+/g, "").toLowerCase();
        if (name.startsWith("on") || name === "srcdoc") element.removeAttribute(attribute.name);
        if (["href", "src", "xlink:href", "formaction", "action"].includes(name) &&
            (value.startsWith("javascript:") || value.startsWith("vbscript:") || value.startsWith("data:text/html"))) {
          element.removeAttribute(attribute.name);
        }
      });
    });
    return `<!doctype html>${doc.documentElement.outerHTML}`;
  }

  window.HtmlExpressPreview = {
    render(source) {
      document.getElementById("preview-frame").srcdoc = cleanHtml(source);
    }
  };
})();
