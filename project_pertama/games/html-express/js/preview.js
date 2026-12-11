/* =========================================================
   preview.js – Live Preview yang aman
   1. Kode pengunjung dibersihkan: <script>, atribut on...,
      dan link javascript: dibuang.
   2. Hasilnya ditampilkan di <iframe sandbox=""> (script mati,
      tidak bisa menyentuh halaman utama).
   3. Ditambah Content-Security-Policy sebagai lapis ketiga.
   ========================================================= */
(function () {
  var BLOCKED_TAGS = "script, noscript, iframe, frame, frameset, object, embed, applet, base, meta, link[rel='import'], portal, template";
  var URL_ATTRS = ["href", "src", "action", "formaction", "xlink:href", "poster", "background", "data"];
  var BAD_URL = /^\s*(javascript|vbscript|data\s*:\s*text\/html)/i;

  var CSP = "default-src 'none'; img-src * data: blob:; media-src * data:; " +
            "style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com data:";

  var BASE_CSS =
    "body{font-family:'Segoe UI',system-ui,sans-serif;margin:0;padding:20px;color:#141038;line-height:1.5}" +
    "img{max-width:100%;height:auto}a{color:#2D5BFF}" +
    "button{font:inherit;padding:8px 16px;margin:4px 6px 4px 0;border-radius:8px;border:2px solid #2D5BFF;background:#fff;color:#1B2A8C;cursor:pointer}" +
    "button:hover{background:#EEF1FF}";

  function cleanDoc(code) {
    var doc = new DOMParser().parseFromString(String(code || ""), "text/html");

    Array.prototype.forEach.call(doc.querySelectorAll(BLOCKED_TAGS), function (el) { el.remove(); });

    Array.prototype.forEach.call(doc.querySelectorAll("*"), function (el) {
      Array.prototype.slice.call(el.attributes).forEach(function (attr) {
        var name = attr.name.toLowerCase();
        if (name.indexOf("on") === 0 || name === "srcdoc") {
          el.removeAttribute(attr.name);
        } else if (URL_ATTRS.indexOf(name) !== -1 && BAD_URL.test(attr.value)) {
          el.removeAttribute(attr.name);
        } else if (name === "style" && /expression\s*\(|javascript:/i.test(attr.value)) {
          el.removeAttribute(attr.name);
        }
      });
    });
    return doc;
  }

  function baseHref() {
    // supaya "assets/kereta.svg" terbaca dari folder wahana
    return location.href.replace(/[^/]*([?#].*)?$/, "");
  }

  function escapeAttr(s) { return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;"); }

  function buildSrcdoc(code) {
    var doc = cleanDoc(code);
    var userStyles = Array.prototype.map.call(doc.head.querySelectorAll("style, link[rel='stylesheet']"), function (el) { return el.outerHTML; }).join("");
    return "<!doctype html><html lang=\"id\"><head><meta charset=\"utf-8\">" +
      "<meta http-equiv=\"Content-Security-Policy\" content=\"" + CSP + "\">" +
      "<base href=\"" + escapeAttr(baseHref()) + "\" target=\"_blank\">" +
      "<style>" + BASE_CSS + "</style>" + userStyles +
      "</head><body>" + doc.body.innerHTML + "</body></html>";
  }

  window.HX_Preview = {
    clean: cleanDoc,
    render: function (iframe, code) {
      iframe.srcdoc = buildSrcdoc(code);
    }
  };
})();
