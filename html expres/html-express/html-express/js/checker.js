/* =========================================================
   checker.js – memeriksa jawaban tantangan
   Kode dibaca sebagai struktur HTML (bukan dicocokkan huruf
   per huruf), jadi spasi atau urutan atribut tidak masalah.
   ========================================================= */
(function () {
  window.HX_Checker = {
    run: function (code, mission) {
      var doc = window.HX_Preview.clean(code);
      var results = mission.checks.map(function (c) {
        var ok = false;
        try { ok = !!c.test(doc); } catch (e) { ok = false; }
        return { label: c.label, hint: c.hint, pass: ok };
      });
      return {
        results: results,
        passed: results.every(function (r) { return r.pass; }),
        passCount: results.filter(function (r) { return r.pass; }).length
      };
    }
  };
})();
