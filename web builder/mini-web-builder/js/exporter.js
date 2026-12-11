(function () {
  "use strict";

  function escapeHtml(value) {
    return String(value || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function safeColor(value, fallback) {
    return /^#[0-9a-f]{6}$/i.test(value || "") ? value : fallback;
  }

  function generate() {
    var project = window.MWB_STATE.data;
    var body = project.components.map(function (component) {
      var align = ["left", "center", "right"].indexOf(component.align) !== -1 ? component.align : "left";
      var size = Math.min(Math.max(Number(component.size) || 16, 10), 64);
      var color = safeColor(component.color, "#302748");
      var text = escapeHtml(component.text);
      var style = ' style="text-align:' + align + ';color:' + color + ';font-size:' + size + 'px"';
      if (component.type === "heading") return "<h1" + style + ">" + text + "</h1>";
      if (component.type === "text") return "<p" + style + ">" + text + "</p>";
      if (component.type === "button") return '<p class="button-wrap" style="text-align:' + align + '"><a class="button" href="#" style="background:' + color + ';font-size:' + size + 'px">' + text + "</a></p>";
      if (component.type === "image") return '<div class="image-placeholder" style="width:' + Math.min(Math.max(Number(component.width) || 75, 25), 100) + '%;background:' + color + ';margin-left:' + (align === "right" || align === "center" ? "auto" : "0") + ';margin-right:' + (align === "left" || align === "center" ? "auto" : "0") + '">' + text + "</div>";
      return '<div class="card" style="text-align:' + align + ';background:' + color + ';font-size:' + size + 'px">' + text + "</div>";
    }).join("\n    ");

    var html = '<!doctype html>\n<html lang="id">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>' + escapeHtml(project.projectTitle || "Karyaku") + "</title>\n  <link rel=\"stylesheet\" href=\"style.css\">\n</head>\n<body>\n  <main class=\"page\">\n    " + body + "\n  </main>\n</body>\n</html>";
    var css = "/* Simpan sebagai style.css */\n* { box-sizing: border-box; }\nbody { margin: 0; padding: 40px 20px; color: #302748; background: #f7f7fb; font-family: Arial, sans-serif; }\n.page { max-width: 620px; min-height: 360px; margin: 0 auto; padding: 32px; border-radius: 12px; background: #fff; box-shadow: 0 8px 28px rgba(35, 29, 59, .08); }\nh1 { margin: 0 0 14px; font-weight: 800; line-height: 1.2; }\np { margin: 0 0 14px; line-height: 1.6; }\n.button-wrap { margin-top: 20px; }\n.button { display: inline-block; padding: 11px 20px; border-radius: 7px; color: #fff; text-decoration: none; font-weight: 700; }\n.image-placeholder { min-height: 130px; margin-bottom: 16px; display: grid; place-items: center; border-radius: 9px; color: #686174; }\n.card { margin-top: 14px; padding: 20px; border-radius: 10px; }\n@media (max-width: 520px) { body { padding: 18px 12px; } .page { padding: 22px; } }";
    return { html: html, css: css, document: html.replace('<link rel="stylesheet" href="style.css">', "<style>" + css + "</style>") };
  }

  window.MWB_EXPORTER = { generate: generate };
}());
