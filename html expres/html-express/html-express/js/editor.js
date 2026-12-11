/* =========================================================
   editor.js – editor kode sederhana
   textarea transparan di atas lapisan warna (highlight),
   plus nomor baris. Tab = 2 spasi. Esc lalu Tab = keluar editor.
   ========================================================= */
(function () {
  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

  function highlight(code) {
    var out = "";
    var re = /<!--[\s\S]*?(?:-->|$)|<\/?[a-zA-Z][^>]*>?/g;
    var last = 0, m;
    while ((m = re.exec(code))) {
      out += esc(code.slice(last, m.index));
      var t = m[0];
      if (t.indexOf("<!--") === 0) {
        out += '<span class="tk-com">' + esc(t) + "</span>";
      } else {
        var parts = /^(<\/?)([a-zA-Z][\w-]*)([\s\S]*?)(\/?>)?$/.exec(t);
        if (!parts) { out += esc(t); }
        else {
          // satu kali jalan: string dan nama atribut, supaya tidak saling menimpa
          var attrs = "", a = parts[3], ar = /("[^"]*"?|'[^']*'?)|([\w:-]+)(?=\s*=)/g, al = 0, am;
          while ((am = ar.exec(a))) {
            attrs += esc(a.slice(al, am.index)) +
              (am[1] ? '<span class="tk-str">' + esc(am[1]) + "</span>" : '<span class="tk-attr">' + esc(am[2]) + "</span>");
            al = am.index + am[0].length;
          }
          attrs += esc(a.slice(al));
          out += '<span class="tk-tag">' + esc(parts[1] + parts[2]) + "</span>" + attrs +
                 (parts[4] ? '<span class="tk-tag">' + esc(parts[4]) + "</span>" : "");
        }
      }
      last = m.index + t.length;
    }
    out += esc(code.slice(last));
    return out + "\n ";
  }

  window.HX_highlight = function (code) { return highlight(code).replace(/\n $/, ""); };

  window.HX_createEditor = function (host, opts) {
    opts = opts || {};
    host.innerHTML =
      '<div class="hx-editor-gutter" aria-hidden="true"></div>' +
      '<div class="hx-editor-body">' +
        '<pre class="hx-editor-highlight" aria-hidden="true"><code></code></pre>' +
        '<textarea class="hx-editor-input" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" ' +
        'aria-label="Editor kode HTML. Tekan Escape lalu Tab untuk keluar dari editor."></textarea>' +
      "</div>";

    var gutter = host.querySelector(".hx-editor-gutter");
    var pre = host.querySelector(".hx-editor-highlight");
    var code = pre.querySelector("code");
    var ta = host.querySelector("textarea");
    var escaped = false;

    function paint() {
      code.innerHTML = highlight(ta.value);
      var lines = ta.value.split("\n").length, nums = "";
      for (var i = 1; i <= lines; i++) nums += i + "\n";
      gutter.textContent = nums;
      sync();
    }
    function sync() {
      pre.scrollTop = ta.scrollTop;
      pre.scrollLeft = ta.scrollLeft;
      gutter.scrollTop = ta.scrollTop;
    }
    function insert(text) {
      ta.focus();
      // execCommand menjaga Ctrl+Z tetap berfungsi
      if (!document.execCommand || !document.execCommand("insertText", false, text)) {
        ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, "end");
        ta.dispatchEvent(new Event("input"));
      }
    }

    ta.addEventListener("input", function () { paint(); if (opts.onChange) opts.onChange(ta.value); });
    ta.addEventListener("scroll", sync);
    ta.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { escaped = true; return; }
      if (e.key === "Tab" && !escaped && !e.shiftKey) { e.preventDefault(); insert("  "); return; }
      if (e.key === "Enter" && !(e.ctrlKey || e.metaKey)) {
        // ikutkan indentasi baris sebelumnya
        var before = ta.value.slice(0, ta.selectionStart);
        var indent = (/(^|\n)([ \t]*)[^\n]*$/.exec(before) || [])[2] || "";
        e.preventDefault();
        insert("\n" + indent);
        return;
      }
      escaped = false;
    });
    ta.addEventListener("blur", function () { escaped = false; });

    return {
      get value() { return ta.value; },
      set value(v) { ta.value = v; ta.scrollTop = 0; paint(); },
      focus: function () { ta.focus(); },
      el: ta
    };
  };
})();
