(function () {
  function escapeHtml(value) {
    return value.replace(/[&<>"]/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"
    })[char]);
  }

  function colorize(source) {
    const escaped = escapeHtml(source);
    return escaped
      .replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span class="code-comment">$1</span>')
      .replace(/(&lt;\/?)([a-zA-Z][\w-]*)([\s\S]*?&gt;)/g, (match, open, name, tail) => {
        const attrs = tail.replace(/([a-zA-Z_:][\w:.-]*)(\s*=\s*)("[^"]*"|'[^']*')/g,
          '<span class="code-attr">$1</span>$2<span class="code-value">$3</span>');
        return `<span class="code-bracket">${open}</span><span class="code-tag">${name}</span>${attrs}`;
      });
  }

  window.HtmlExpressEditor = {
    init() {
      const input = document.getElementById("code-input");
      const highlighted = document.getElementById("code-highlight");
      const numbers = document.getElementById("line-numbers");
      const update = () => {
        const value = input.value;
        highlighted.innerHTML = `${colorize(value)}\n`;
        numbers.innerHTML = Array.from({ length: value.split("\n").length }, (_, i) => i + 1).join("<br>");
        highlighted.scrollTop = input.scrollTop;
        highlighted.scrollLeft = input.scrollLeft;
        numbers.scrollTop = input.scrollTop;
      };
      input.addEventListener("input", update);
      input.addEventListener("scroll", update);
      input.addEventListener("keydown", (event) => {
        if (event.key !== "Tab") return;
        event.preventDefault();
        const start = input.selectionStart;
        const end = input.selectionEnd;
        input.setRangeText("  ", start, end, "end");
        input.dispatchEvent(new Event("input", { bubbles: true }));
      });
      this.setValue = (value) => {
        input.value = value;
        update();
      };
      this.getValue = () => input.value;
      update();
    }
  };
})();
