(function () {
  const KEY = "qfest-html-express-progress-v1";

  function read() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
      return {
        completed: Array.isArray(saved.completed) ? saved.completed.filter(Number.isInteger) : [],
        bestScore: Number.isFinite(saved.bestScore) ? saved.bestScore : 0
      };
    } catch (error) {
      console.warn("Progres HTML Express tidak dapat dibaca.", error);
      return { completed: [], bestScore: 0 };
    }
  }

  function write(state) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (error) {
      console.warn("Progres HTML Express tidak dapat disimpan.", error);
    }
  }

  window.HtmlExpressProgress = {
    get: read,
    complete(index, total) {
      const state = read();
      if (!state.completed.includes(index)) state.completed.push(index);
      state.completed.sort((a, b) => a - b);
      state.bestScore = Math.max(state.bestScore, Math.round(state.completed.length / total * 100));
      write(state);
      return state;
    },
    reset() {
      try {
        localStorage.removeItem(KEY);
      } catch (error) {
        console.warn("Progres HTML Express tidak dapat dihapus.", error);
      }
      return read();
    }
  };
})();
