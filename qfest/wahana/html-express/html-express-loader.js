(function () {
  const scriptUrl = document.currentScript.src;
  const pageUrl = new URL("html-express.html", scriptUrl).href;
  let overlay;
  let frame;
  let returnFocus;

  function closeHtmlExpress() {
    if (!overlay || overlay.hidden) return;
    overlay.hidden = true;
    document.body.style.overflow = "";
    if (returnFocus && typeof returnFocus.focus === "function") returnFocus.focus();
  }

  function openHtmlExpress() {
    if (!overlay) createDialog();
    returnFocus = document.activeElement;
    overlay.hidden = false;
    document.body.style.overflow = "hidden";
    frame.focus();
  }

  function createDialog() {
    const style = document.createElement("style");
    style.textContent = `
      .html-express-overlay{position:fixed;inset:0;z-index:10000;display:grid;place-items:center;padding:clamp(8px,2vw,24px);background:rgba(7,10,28,.82);backdrop-filter:blur(8px)}
      .html-express-overlay[hidden]{display:none}
      .html-express-dialog{position:relative;width:min(1440px,100%);height:min(920px,94vh);overflow:hidden;border:1px solid rgba(184,172,255,.45);border-radius:18px;background:#111a43;box-shadow:0 28px 100px rgba(0,0,0,.55)}
      .html-express-dialog iframe{display:block;width:100%;height:100%;border:0}
      .html-express-close{position:absolute;z-index:1;top:10px;right:12px;width:36px;height:36px;border:1px solid rgba(255,255,255,.24);border-radius:50%;background:#172456;color:#fff;font-size:23px;line-height:1;cursor:pointer}
      .html-express-close:hover{background:#8062ec}
      .html-express-launch{margin-top:12px}
      @media(max-width:600px){.html-express-overlay{padding:0}.html-express-dialog{width:100%;height:100%;border-radius:0}}
    `;
    document.head.appendChild(style);
    overlay = document.createElement("div");
    overlay.className = "html-express-overlay";
    overlay.hidden = true;
    overlay.innerHTML = '<div class="html-express-dialog" role="dialog" aria-modal="true" aria-label="Creative Island — HTML Express"><button class="html-express-close" type="button" aria-label="Tutup HTML Express">×</button><iframe title="HTML Express" allow="clipboard-read; clipboard-write"></iframe></div>';
    frame = overlay.querySelector("iframe");
    frame.src = pageUrl;
    overlay.querySelector("button").addEventListener("click", closeHtmlExpress);
    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) closeHtmlExpress();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeHtmlExpress();
    });
    document.body.appendChild(overlay);
  }

  function addLauncher() {
    const card = Array.from(document.querySelectorAll(".comp-card")).find((item) => {
      const heading = item.querySelector("h3");
      return heading && heading.textContent.trim() === "UI/UX & Web Design";
    });
    if (!card || card.querySelector(".html-express-launch")) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "card-link html-express-launch";
    button.textContent = "Coba HTML Express →";
    button.addEventListener("click", openHtmlExpress);
    card.appendChild(button);
  }

  window.openHtmlExpress = openHtmlExpress;
  window.closeHtmlExpress = closeHtmlExpress;
  addLauncher();
  window.addEventListener("message", (event) => {
    if (frame && event.source === frame.contentWindow &&
        event.origin === window.location.origin &&
        event.data && event.data.type === "closeHtmlExpress") {
      closeHtmlExpress();
    }
  });
})();
