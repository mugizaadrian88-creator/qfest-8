(() => {
  const overlay = document.getElementById('cloud-transition');
  let navigationPending = false;

  const hideOverlay = () => {
    if (!overlay) return;
    overlay.classList.remove('active');
    overlay.setAttribute('aria-hidden', 'true');
  };

  window.navigateWithCloud = (url) => {
    if (navigationPending) return;
    if (!overlay) {
      window.location.assign(url);
      return;
    }

    navigationPending = true;
    overlay.setAttribute('aria-hidden', 'false');
    overlay.classList.add('active');
    window.setTimeout(() => window.location.assign(url), 700);
  };

  if (overlay && overlay.hasAttribute('data-cloud-enter')) {
    const revealPage = () => window.setTimeout(hideOverlay, 220);
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', revealPage, { once: true });
    } else {
      revealPage();
    }
  }
})();
