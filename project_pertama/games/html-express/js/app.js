/* =========================================================
   app.js – alur wahana HTML Express
   Layar: Pembuka -> Misi 1..6 -> Hasil akhir
   ========================================================= */
(function () {
  var M = window.HX_MISSIONS;
  var P = window.HX_Progress;
  var state = P.load();
  var $ = function (id) { return document.getElementById(id); };

  var el = {
    route: $("hxRoute"), close: $("hxClose"),
    intro: $("hxIntro"), mission: $("hxMission"), result: $("hxResult"),
    introStops: $("hxIntroStops"), start: $("hxStart"), resume: $("hxResume"),
    station: $("hxBriefStation"), title: $("hxBriefTitle"), lesson: $("hxBriefLesson"),
    example: $("hxBriefExample"), useExample: $("hxUseExample"),
    challenge: $("hxBriefChallenge"), checklist: $("hxChecklist"),
    preview: $("hxPreview"), reset: $("hxReset"), undoReset: $("hxUndoReset"),
    feedback: $("hxFeedback"), feedbackMsg: $("hxFeedbackMsg"),
    check: $("hxCheck"), next: $("hxNext"),
    resultTitle: $("hxResultTitle"), resultStars: $("hxResultStars"), resultText: $("hxResultText"),
    resultList: $("hxResultList"), review: $("hxReview"), restart: $("hxRestart")
  };

  var screen = "intro";
  var undoCode = null;
  var previewTimer = null, saveTimer = null;

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function mission() { return M[state.current]; }
  function allDone() { return M.every(function (m) { return P.stat(state, m.id).passed; }); }

  /* ---------- Editor ---------- */
  var editor = window.HX_createEditor($("hxEditor"), {
    onChange: function (value) {
      clearTimeout(previewTimer);
      previewTimer = setTimeout(function () { window.HX_Preview.render(el.preview, value); }, 200);
      clearTimeout(saveTimer);
      saveTimer = setTimeout(function () { state.code[mission().id] = value; P.save(state); }, 400);
      if (el.feedback.dataset.state === "fail") setFeedback("idle");
      el.undoReset.hidden = true;
    }
  });

  function setCode(value) {
    editor.value = value;
    window.HX_Preview.render(el.preview, value);
    state.code[mission().id] = value;
    P.save(state);
  }

  /* ---------- Layar ---------- */
  function show(name) {
    screen = name;
    el.intro.hidden = name !== "intro";
    el.mission.hidden = name !== "mission";
    el.result.hidden = name !== "result";
    renderRoute();
    window.scrollTo(0, 0);
  }

  function renderRoute() {
    el.route.innerHTML = "";
    M.forEach(function (m, i) {
      var st = P.stat(state, m.id);
      var b = document.createElement("button");
      b.type = "button";
      b.className = "hx-stop" +
        (st.passed ? " is-done" : "") +
        (screen === "mission" && i === state.current ? " is-current" : "");
      b.disabled = i > state.unlocked;
      b.setAttribute("aria-label", "Stasiun " + (i + 1) + ": " + m.name + (st.passed ? ", selesai" : b.disabled ? ", terkunci" : ""));
      if (screen === "mission" && i === state.current) b.setAttribute("aria-current", "step");
      b.innerHTML = '<span class="hx-stop-dot">' + (st.passed ? "✓" : i + 1) + '</span><span class="hx-stop-name">' + esc(m.name) + "</span>";
      b.addEventListener("click", function () { openMission(i); });
      el.route.appendChild(b);
    });
  }

  /* ---------- Pembuka ---------- */
  function renderIntro() {
    el.introStops.innerHTML = M.map(function (m) {
      return "<li>" + esc(m.name) + " <code>" + esc(m.tag) + "</code></li>";
    }).join("");
    var started = Object.keys(state.stats).length > 0;
    el.resume.hidden = !started;
    if (started) {
      el.resume.textContent = allDone() ? "Lihat hasil akhir" : "Lanjutkan dari Stasiun " + (state.current + 1);
      el.start.textContent = "Mulai dari awal";
    }
  }

  /* ---------- Misi ---------- */
  function openMission(i) {
    state.current = i;
    P.save(state);
    var m = mission();
    var st = P.stat(state, m.id);

    el.station.textContent = "Stasiun " + (i + 1) + " dari " + M.length;
    el.title.innerHTML = esc(m.name) + "<code>" + esc(m.tag) + "</code>";
    el.lesson.innerHTML = m.lesson;
    el.example.innerHTML = window.HX_highlight(m.example);
    el.challenge.innerHTML = m.challenge;
    renderChecklist(null);

    var code = state.code[m.id] !== undefined ? state.code[m.id] : m.starter;
    editor.value = code;
    window.HX_Preview.render(el.preview, code);
    el.undoReset.hidden = true;

    if (st.passed) {
      renderChecklist(window.HX_Checker.run(code, m).results);
      setFeedback("pass", "Misi ini sudah selesai.", "Kamu boleh mengubah kode dan memeriksanya lagi.");
    } else {
      setFeedback("idle");
    }
    show("mission");
    // di layar kecil jangan langsung lompat ke editor, biar materi terbaca dulu
    if (window.matchMedia("(min-width: 1101px)").matches) {
      editor.el.focus({ preventScroll: true });
      var len = editor.el.value.length;
      editor.el.setSelectionRange(len, len);
    }
  }

  function renderChecklist(results) {
    var m = mission();
    el.checklist.innerHTML = m.checks.map(function (c, i) {
      var r = results && results[i];
      var cls = r ? (r.pass ? "is-pass" : "is-fail") : "";
      var label = r ? (r.pass ? "Terpenuhi: " : "Belum: ") : "";
      return '<li class="' + cls + '"><span><span class="hx-sr">' + label + "</span>" + esc(c.label) +
        (r && !r.pass ? '<span class="hx-hint">' + esc(c.hint) + "</span>" : "") + "</span></li>";
    }).join("");
  }

  function setFeedback(kind, title, body) {
    el.feedback.dataset.state = kind;
    var last = state.current === M.length - 1;
    if (kind === "idle") {
      el.feedbackMsg.innerHTML = "Tulis kodemu di editor. Hasilnya langsung muncul di Live Preview. Kalau sudah, tekan <strong style=\"display:inline;font-size:inherit\">Periksa Jawaban</strong>.";
      el.next.hidden = true;
    } else {
      el.feedbackMsg.innerHTML = "<strong>" + esc(title) + "</strong>" + esc(body || "");
      el.next.hidden = kind !== "pass";
      el.next.textContent = last ? "Lihat hasil akhir" : "Lanjut ke Stasiun " + (state.current + 2);
    }
    el.feedback.classList.remove("is-pop");
    void el.feedback.offsetWidth;
    if (kind !== "idle") el.feedback.classList.add("is-pop");
  }

  function checkAnswer() {
    var m = mission();
    var st = P.stat(state, m.id);
    var code = editor.value;
    var out = window.HX_Checker.run(code, m);
    st.attempts++;
    if (!st.passed) st.triesToPass = st.attempts;
    renderChecklist(out.results);

    if (out.passed) {
      var first = !st.passed;
      st.passed = true;
      if (window.parent !== window) {
        window.parent.postMessage({
          type: "qfest:xp:html-express-mission",
          missionId: m.id,
          code: code
        }, "*");
      }
      state.unlocked = Math.max(state.unlocked, Math.min(state.current + 1, M.length - 1));
      var stars = P.stars(st);
      setFeedback("pass",
        first ? "Berhasil! Stasiun " + m.name + " selesai." : "Masih benar.",
        first ? " Kamu dapat " + stars + " bintang. " + (stars < 3 ? "Bintang dihitung dari jumlah percobaan." : "Sempurna di percobaan pertama.") : "");
      el.next.focus();
    } else {
      var fail = out.results.filter(function (r) { return !r.pass; });
      setFeedback("fail",
        out.passCount + " dari " + out.results.length + " syarat terpenuhi.",
        " Coba perbaiki: " + fail[0].hint);
    }
    state.code[m.id] = code;
    P.save(state);
    renderRoute();
  }

  function goNext() {
    if (state.current >= M.length - 1) { renderResult(); show("result"); }
    else openMission(state.current + 1);
  }

  /* ---------- Hasil akhir ---------- */
  function renderResult() {
    var total = 0, done = 0;
    el.resultList.innerHTML = M.map(function (m, i) {
      var st = P.stat(state, m.id), s = P.stars(st);
      total += s; if (st.passed) done++;
      var starHtml = "";
      for (var k = 0; k < 3; k++) starHtml += k < s ? "★" : '<span class="off">★</span>';
      return "<li><span>Stasiun " + (i + 1) + ": " + esc(m.name) + "</span>" +
        '<span class="stars" aria-label="' + s + ' bintang">' + starHtml + "</span></li>";
    }).join("");
    el.resultStars.textContent = total;

    if (done < M.length) {
      el.resultTitle.textContent = "Perjalanan belum selesai";
      el.resultText.textContent = done + " dari " + M.length + " stasiun sudah selesai. Kembali ke stasiun yang belum selesai lewat rute di atas.";
    } else if (total >= 16) {
      el.resultTitle.textContent = "Masinis HTML!";
      el.resultText.textContent = "Kamu menguasai heading, paragraph, image, link, button, dan list. Itu bahan dasar hampir semua halaman web.";
    } else if (total >= 11) {
      el.resultTitle.textContent = "Kondektur andal";
      el.resultText.textContent = "Semua stasiun selesai. Ulas lagi misi yang bintangnya belum penuh supaya makin lancar.";
    } else {
      el.resultTitle.textContent = "Penumpang tangguh";
      el.resultText.textContent = "Kamu tidak menyerah sampai stasiun akhir. Ulangi perjalanan untuk mengumpulkan lebih banyak bintang.";
    }
  }

  function restart() {
    state = P.clear();
    renderIntro();
    openMission(0);
  }

  /* ---------- Tombol ---------- */
  el.start.addEventListener("click", function () {
    if (Object.keys(state.stats).length > 0) restart(); else openMission(0);
  });
  el.resume.addEventListener("click", function () {
    if (allDone()) { renderResult(); show("result"); } else openMission(state.current);
  });
  el.check.addEventListener("click", checkAnswer);
  el.next.addEventListener("click", goNext);
  el.useExample.addEventListener("click", function () {
    undoCode = editor.value;
    setCode(mission().example + "\n");
    el.undoReset.textContent = "Batalkan salin";
    el.undoReset.hidden = false;
    setFeedback("idle");
    editor.focus();
  });
  el.reset.addEventListener("click", function () {
    undoCode = editor.value;
    setCode(mission().starter);
    renderChecklist(null);
    setFeedback("idle");
    el.undoReset.textContent = "Batalkan reset";
    el.undoReset.hidden = false;
    editor.focus();
  });
  el.undoReset.addEventListener("click", function () {
    if (undoCode !== null) setCode(undoCode);
    el.undoReset.hidden = true;
    editor.focus();
  });
  el.review.addEventListener("click", function () { openMission(0); });
  el.restart.addEventListener("click", restart);

  document.addEventListener("keydown", function (e) {
    if (screen === "mission" && e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); checkAnswer(); }
  });

  /* ---------- Tutup wahana (dibuka dari modal Creative Island) ---------- */
  var embedded = window.parent && window.parent !== window;
  el.close.hidden = !embedded;
  el.close.addEventListener("click", function () {
    try { window.parent.postMessage({ type: "html-express:close" }, "*"); } catch (e) { /* abaikan */ }
  });

  renderIntro();
  show("intro");
})();
