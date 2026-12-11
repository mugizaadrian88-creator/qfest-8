/* =========================================================
   progress.js – menyimpan progres di browser pengunjung
   Kalau penyimpanan diblokir, wahana tetap jalan (tanpa simpan).
   ========================================================= */
(function () {
  var KEY = "qfest.htmlExpress.v1";

  function blank() {
    return { current: 0, unlocked: 0, code: {}, stats: {} };
  }

  window.HX_Progress = {
    load: function () {
      try {
        var raw = localStorage.getItem(KEY);
        if (!raw) return blank();
        var data = JSON.parse(raw);
        var base = blank();
        for (var k in base) if (data[k] === undefined) data[k] = base[k];
        return data;
      } catch (e) {
        return blank();
      }
    },
    save: function (state) {
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* abaikan */ }
    },
    clear: function () {
      try { localStorage.removeItem(KEY); } catch (e) { /* abaikan */ }
      return blank();
    },
    stat: function (state, id) {
      if (!state.stats[id]) state.stats[id] = { attempts: 0, passed: false, triesToPass: 0 };
      return state.stats[id];
    },
    // 1x percobaan = 3 bintang, 2–3x = 2 bintang, lebih = 1 bintang
    stars: function (stat) {
      if (!stat || !stat.passed) return 0;
      if (stat.triesToPass <= 1) return 3;
      if (stat.triesToPass <= 3) return 2;
      return 1;
    }
  };
})();
