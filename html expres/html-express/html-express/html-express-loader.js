/* =========================================================
   html-express-loader.js
   Jembatan antara website utama dan wahana HTML Express.
   Tidak mengubah modal Creative Island yang sudah ada:
   wahana dibuka di lapisan layar penuh SENDIRI di atasnya.
   Saat ditutup, pengunjung kembali ke modal Creative Island.

   Cara pakai di website utama:
   1) Sebelum </body> tambahkan:
      <script src="wahana/html-express/html-express-loader.js"></script>
   2) Di dalam modal Creative Island, tombol pembuka cukup diberi
      atribut data-open-html-express, contoh:
      <button data-open-html-express>Main HTML Express</button>
      atau panggil dari JS: openHtmlExpress();
   3) Menutup dari JS: closeHtmlExpress();
   ========================================================= */
(function () {
  var script = document.currentScript;
  var SRC = script ? new URL("html-express.html", script.src).href : "wahana/html-express/html-express.html";

  var overlay = null, frame = null, lastFocus = null, prevOverflow = "";

  function injectStyle() {
    if (document.getElementById("hx-loader-style")) return;
    var s = document.createElement("style");
    s.id = "hx-loader-style";
    s.textContent =
      ".hx-overlay{position:fixed;inset:0;z-index:2147483000;background:rgba(20,16,56,.72);display:flex;" +
      "align-items:center;justify-content:center;padding:2vh 2vw;opacity:0;transition:opacity .2s}" +
      ".hx-overlay.is-open{opacity:1}" +
      ".hx-overlay iframe{width:100%;height:100%;max-width:1440px;border:0;border-radius:18px;background:#EEF1FF;" +
      "box-shadow:0 30px 80px -20px rgba(0,0,0,.5);transform:translateY(16px);transition:transform .25s cubic-bezier(.2,.8,.2,1)}" +
      ".hx-overlay.is-open iframe{transform:none}" +
      "@media (max-width:720px){.hx-overlay{padding:0}.hx-overlay iframe{border-radius:0}}" +
      "@media (prefers-reduced-motion:reduce){.hx-overlay,.hx-overlay iframe{transition:none}}";
    document.head.appendChild(s);
  }

  function open() {
    if (overlay) return;
    injectStyle();
    lastFocus = document.activeElement;

    overlay = document.createElement("div");
    overlay.className = "hx-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Wahana HTML Express");

    frame = document.createElement("iframe");
    frame.src = SRC;
    frame.title = "Wahana HTML Express";
    overlay.appendChild(frame);

    // klik area gelap di luar wahana = tutup
    overlay.addEventListener("click", function (e) { if (e.target === overlay) close(); });

    document.body.appendChild(overlay);
    prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(function () { overlay.classList.add("is-open"); });
    frame.addEventListener("load", function () { try { frame.contentWindow.focus(); } catch (e) {} });

    document.dispatchEvent(new CustomEvent("htmlexpress:open"));
  }

  function close() {
    if (!overlay) return;
    overlay.remove();
    overlay = null;
    frame = null;
    document.body.style.overflow = prevOverflow;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    document.dispatchEvent(new CustomEvent("htmlexpress:close"));
  }

  // pesan dari tombol X di dalam wahana
  window.addEventListener("message", function (e) {
    if (frame && e.source === frame.contentWindow && e.data && e.data.type === "html-express:close") close();
  });

  // Esc saat fokus di halaman utama
  document.addEventListener("keydown", function (e) {
    if (overlay && e.key === "Escape") close();
  });

  // tombol mana pun yang punya data-open-html-express
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-open-html-express]");
    if (t) { e.preventDefault(); open(); }
  });

  window.HTMLExpress = { open: open, close: close };
  window.openHtmlExpress = open;
  window.closeHtmlExpress = close;
})();
