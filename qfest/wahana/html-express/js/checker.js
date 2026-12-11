(function () {
  window.HtmlExpressChecker = {
    check(mission, source) {
      const parsed = new DOMParser().parseFromString(source, "text/html");
      const checks = mission.checks.map(([label, test]) => {
        try {
          return { label, passed: test(parsed, source) };
        } catch (error) {
          console.error("Pemeriksaan misi gagal dijalankan.", error);
          return { label, passed: false };
        }
      });
      return { checks, passed: checks.length > 0 && checks.every((check) => check.passed) };
    }
  };
})();
