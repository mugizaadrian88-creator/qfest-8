(function () {
  const missions = window.HTML_EXPRESS_MISSIONS;
  const $ = (id) => document.getElementById(id);
  let current = 0;
  let completedThisRun = 0;

  function showScreen(name) {
    document.querySelectorAll("[data-screen]").forEach((screen) => {
      screen.hidden = screen.dataset.screen !== name;
    });
  }

  function updateProgress() {
    const saved = window.HtmlExpressProgress.get();
    $("mission-progress").textContent = `Misi ${current + 1} / ${missions.length}`;
    $("progress-fill").style.width = `${saved.completed.length / missions.length * 100}%`;
    document.querySelector(".progress-track").setAttribute("aria-valuenow", saved.completed.length);
    $("progress-label").textContent = `${saved.completed.length} dari ${missions.length} misi tersimpan`;
    $("final-score").textContent = `${saved.bestScore}%`;
  }

  function loadMission(index) {
    current = index;
    const mission = missions[current];
    $("mission-tag").textContent = mission.tag;
    $("mission-title").textContent = mission.title;
    $("mission-intro").textContent = mission.intro;
    $("mission-challenge").textContent = mission.challenge;
    $("mission-example").textContent = mission.example;
    $("feedback").textContent = "";
    $("check-results").replaceChildren();
    $("next-button").hidden = true;
    $("check-button").hidden = false;
    $("reset-code").disabled = false;
    window.HtmlExpressEditor.setValue(mission.starter);
    window.HtmlExpressPreview.render(mission.starter);
    updateProgress();
    showScreen("mission");
  }

  function finish() {
    const saved = window.HtmlExpressProgress.get();
    $("result-score").textContent = `${Math.max(saved.bestScore, Math.round(completedThisRun / missions.length * 100))}%`;
    $("final-summary").textContent = `Kamu menuntaskan ${completedThisRun} misi pada sesi ini. Progres tersimpan di browser ini.`;
    showScreen("complete");
  }

  function checkAnswer() {
    const result = window.HtmlExpressChecker.check(missions[current], window.HtmlExpressEditor.getValue());
    const list = $("check-results");
    list.replaceChildren();
    result.checks.forEach((check) => {
      const item = document.createElement("li");
      item.className = check.passed ? "check-pass" : "check-fail";
      item.textContent = `${check.passed ? "✓" : "○"} ${check.label}`;
      list.appendChild(item);
    });
    $("feedback").textContent = result.passed
      ? "Mantap! Semua syarat misi terpenuhi."
      : "Belum lengkap. Periksa petunjuk di atas lalu coba lagi.";
    $("feedback").className = result.passed ? "feedback success" : "feedback";
    if (result.passed) {
      const saved = window.HtmlExpressProgress.complete(current, missions.length);
      completedThisRun += 1;
      updateProgress();
      $("check-button").hidden = true;
      $("reset-code").disabled = true;
      $("next-button").textContent = current === missions.length - 1 ? "Lihat hasil →" : "Misi berikutnya →";
      $("next-button").hidden = false;
      $("final-score").textContent = `${saved.bestScore}%`;
    }
  }

  function init() {
    window.HtmlExpressEditor.init();
    $("check-button").addEventListener("click", checkAnswer);
    $("next-button").addEventListener("click", () => current === missions.length - 1 ? finish() : loadMission(current + 1));
    $("reset-code").addEventListener("click", () => {
      const starter = missions[current].starter;
      window.HtmlExpressEditor.setValue(starter);
      window.HtmlExpressPreview.render(starter);
      $("feedback").textContent = "Kode awal dipulihkan.";
      $("feedback").className = "feedback";
      $("check-results").replaceChildren();
    });
    $("code-input").addEventListener("input", () => window.HtmlExpressPreview.render(window.HtmlExpressEditor.getValue()));
    $("show-example").addEventListener("click", () => {
      const expanded = $("show-example").getAttribute("aria-expanded") === "true";
      $("show-example").setAttribute("aria-expanded", String(!expanded));
      $("example-panel").hidden = expanded;
    });
    $("start-button").addEventListener("click", () => {
      completedThisRun = 0;
      loadMission(0);
    });
    $("restart-button").addEventListener("click", () => {
      window.HtmlExpressProgress.reset();
      completedThisRun = 0;
      loadMission(0);
    });
    $("back-button").addEventListener("click", () => {
      window.parent.postMessage({ type: "closeHtmlExpress" }, "*");
    });
    updateProgress();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
