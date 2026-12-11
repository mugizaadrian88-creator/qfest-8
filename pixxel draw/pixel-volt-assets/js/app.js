    (function () {
      'use strict';

      /* =========================================================
         1. PALET WARNA BIRU ELEKTRIK & KUNING
         ========================================================= */
      const PALETTE = [
        { name: 'Electric Yellow', hex: '#ffd60a' },
        { name: 'Solar Spark', hex: '#fff066' },
        { name: 'Cyber Gold', hex: '#f59e0b' },
        { name: 'Amber Blaze', hex: '#d97706' },
        { name: 'Electric Blue', hex: '#0077ff' },
        { name: 'Neon Sky', hex: '#29a8ff' },
        { name: 'Volt Cyan', hex: '#38e8ff' },
        { name: 'Cobalt Core', hex: '#0044cc' },
        { name: 'Midnight Navy', hex: '#091936' },
        { name: 'Deep Void', hex: '#030917' },
        { name: 'Pure Sparkle', hex: '#ffffff' },
        { name: 'Steel Mist', hex: '#94a3b8' }
      ];

      /* =========================================================
         2. POLA TANTANGAN PIXEL (12x12)
         ========================================================= */
      const CHALLENGES = [
        {
          id: 'bolt',
          name: 'Misi 1: Petir Elektrik ⚡',
          desc: 'Gambar simbol petir kuning menyala di atas latar biru malam!',
          size: 12,
          // '.' = kosong, 'Y' = #ffd60a, 'W' = #fff066, 'B' = #0077ff
          map: [
            '......YY....',
            '.....YYY....',
            '....YYWY....',
            '...YYWW.....',
            '..YYWW......',
            '.YYYYYYYY...',
            '...YYYYY....',
            '....YYWY....',
            '...YYWW.....',
            '..YYW.......',
            '.YY.........',
            '............'
          ]
        },
        {
          id: 'crown',
          name: 'Misi 2: Mahkota Juara 👑',
          desc: 'Susun mahkota emas berkilau dengan permata biru elektrik di tengah!',
          size: 12,
          map: [
            '............',
            '............',
            '.Y...YY...Y.',
            '.YY..YY..YY.',
            '.YYY.YY.YYY.',
            '.YYYYYYYYYY.',
            '.YYBYYYYBYY.',
            '.YYYYYYYYYY.',
            '.WWWWWWWWWW.',
            '.YYYYYYYYYY.',
            '............',
            '............'
          ]
        },
        {
          id: 'rocket',
          name: 'Misi 3: Roket Volt 🚀',
          desc: 'Rakit roket biru elektrik dengan api pendorong kuning cerah!',
          size: 12,
          map: [
            '.....YY.....',
            '....YYYY....',
            '....BBBB....',
            '...BBWWBB...',
            '...BBWWBB...',
            '...BBBBBB...',
            '..BBBBBBBB..',
            '.BB.BBBB.BB.',
            '.B..BBBB..B.',
            '....YYYY....',
            '....YWWY....',
            '.....YY.....'
          ]
        }
      ];

      const CHAR_COLOR_MAP = {
        '.': '',
        'Y': '#ffd60a',
        'W': '#fff066',
        'B': '#0077ff'
      };

      /* =========================================================
         3. STATE APLIKASI
         ========================================================= */
      const state = {
        mode: 'freedraw', // 'freedraw' | 'challenge'
        gridSize: 12,
        cells: [],
        history: [],
        currentColor: '#ffd60a',
        currentTool: 'brush', // 'brush' | 'fill' | 'eraser' | 'picker'
        showGrid: true,
        mirrorX: false,
        isDrawing: false,
        soundOn: true,
        score: 0,
        challengeIdx: 0,
        showGhostHint: true
      };

      /* =========================================================
         4. AUDIO SYNTHESIZER RINGAN (WEB AUDIO API)
         ========================================================= */
      let audioCtx = null;
      function playTone(freq, duration = 0.05, type = 'square') {
        if (!state.soundOn) return;
        try {
          if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
          gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start();
          osc.stop(audioCtx.currentTime + duration);
        } catch (_) {}
      }

      /* =========================================================
         5. DOM REFERENCES & RENDERING
         ========================================================= */
      const boardEl = document.getElementById('pixel-board');
      const paletteGridEl = document.getElementById('palette-grid');
      const activeSwatchEl = document.getElementById('active-swatch');
      const activeNameEl = document.getElementById('active-color-name');
      const activeHexEl = document.getElementById('active-color-hex');
      const scoreEl = document.getElementById('score-display');
      const challengeBarEl = document.getElementById('challenge-bar');
      const targetPreviewEl = document.getElementById('target-preview');
      const challengeTitleEl = document.getElementById('challenge-title');
      const challengeDescEl = document.getElementById('challenge-desc');
      const accuracyEl = document.getElementById('accuracy-display');
      const toastEl = document.getElementById('toast');

      function showToast(msg) {
        toastEl.textContent = msg;
        toastEl.classList.add('show');
        clearTimeout(showToast._timer);
        showToast._timer = setTimeout(() => toastEl.classList.remove('show'), 2200);
      }

      function setColor(hex, name = 'Custom Color') {
        state.currentColor = hex.toLowerCase();
        activeSwatchEl.style.backgroundColor = state.currentColor;
        activeNameEl.textContent = name;
        activeHexEl.textContent = state.currentColor.toUpperCase();

        document.querySelectorAll('.px-swatch').forEach((el) => {
          el.classList.toggle('selected', el.dataset.hex === state.currentColor);
        });
      }

      function renderPalette() {
        paletteGridEl.innerHTML = '';
        PALETTE.forEach((item) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'px-swatch' + (item.hex === state.currentColor ? ' selected' : '');
          btn.style.backgroundColor = item.hex;
          btn.title = `${item.name} (${item.hex.toUpperCase()})`;
          btn.dataset.hex = item.hex;
          btn.addEventListener('click', () => {
            setColor(item.hex, item.name);
            if (state.currentTool === 'eraser' || state.currentTool === 'picker') {
              selectTool('brush');
            }
            playTone(520, 0.04);
          });
          paletteGridEl.appendChild(btn);
        });
      }

      function initBoard(size, keepCells = false) {
        state.gridSize = size;
        if (!keepCells) {
          state.cells = new Array(size * size).fill('');
          state.history = [];
        }
        boardEl.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
        boardEl.style.gridTemplateRows = `repeat(${size}, 1fr)`;
        boardEl.innerHTML = '';

        const targetColors = state.mode === 'challenge' ? getTargetColorArray() : [];

        for (let i = 0; i < size * size; i++) {
          const cell = document.createElement('div');
          cell.className = 'px-cell';
          cell.dataset.index = String(i);
          if (state.cells[i]) {
            cell.style.backgroundColor = state.cells[i];
          }
          if (state.mode === 'challenge' && state.showGhostHint && targetColors[i]) {
            cell.classList.add('ghost-hint');
          }
          boardEl.appendChild(cell);
        }

        if (state.mode === 'challenge') {
          updateChallengeAccuracy();
        }
      }

      function refreshBoardVisuals() {
        const targetColors = state.mode === 'challenge' ? getTargetColorArray() : [];
        const domCells = boardEl.children;
        for (let i = 0; i < state.cells.length; i++) {
          const cell = domCells[i];
          if (!cell) continue;
          cell.style.backgroundColor = state.cells[i] || '';
          if (state.mode === 'challenge' && state.showGhostHint && targetColors[i] && !state.cells[i]) {
            cell.classList.add('ghost-hint');
          } else {
            cell.classList.remove('ghost-hint');
          }
        }
        if (state.mode === 'challenge') {
          updateChallengeAccuracy();
        }
      }

      function saveHistorySnapshot() {
        state.history.push([...state.cells]);
        if (state.history.length > 25) state.history.shift();
      }

      function applyToolAt(index) {
        if (index < 0 || index >= state.cells.length) return;
        const size = state.gridSize;
        const row = Math.floor(index / size);
        const col = index % size;

        if (state.currentTool === 'picker') {
          const picked = state.cells[index];
          if (picked) {
            const found = PALETTE.find((p) => p.hex === picked);
            setColor(picked, found ? found.name : 'Picked Color');
            selectTool('brush');
            playTone(680, 0.06);
            showToast(`Warna diambil: ${picked.toUpperCase()}`);
          }
          return;
        }

        if (state.currentTool === 'fill') {
          const targetColor = state.cells[index];
          const replacement = state.currentColor;
          if (targetColor === replacement) return;
          floodFill(row, col, targetColor, replacement);
          refreshBoardVisuals();
          playTone(440, 0.08, 'triangle');
          return;
        }

        const paintValue = state.currentTool === 'eraser' ? '' : state.currentColor;
        if (state.cells[index] !== paintValue) {
          state.cells[index] = paintValue;
          playTone(paintValue ? 600 : 280, 0.03);
        }

        if (state.mirrorX) {
          const mirrorCol = size - 1 - col;
          const mirrorIdx = row * size + mirrorCol;
          state.cells[mirrorIdx] = paintValue;
        }

        refreshBoardVisuals();
      }

      function floodFill(startR, startC, targetColor, replacementColor) {
        const size = state.gridSize;
        const stack = [[startR, startC]];
        const visited = new Set();

        while (stack.length) {
          const [r, c] = stack.pop();
          if (r < 0 || r >= size || c < 0 || c >= size) continue;
          const idx = r * size + c;
          if (visited.has(idx)) continue;
          visited.add(idx);

          if (state.cells[idx] !== targetColor) continue;
          state.cells[idx] = replacementColor;

          stack.push([r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]);
        }
      }

      /* =========================================================
         6. LOGIKA TANTANGAN PIXEL
         ========================================================= */
      function getTargetColorArray() {
        const ch = CHALLENGES[state.challengeIdx];
        const arr = [];
        ch.map.forEach((rowStr) => {
          for (const char of rowStr) {
            arr.push(CHAR_COLOR_MAP[char] || '');
          }
        });
        return arr;
      }

      function loadChallenge(idx) {
        state.challengeIdx = idx % CHALLENGES.length;
        const ch = CHALLENGES[state.challengeIdx];
        challengeTitleEl.textContent = ch.name;
        challengeDescEl.textContent = ch.desc;

        // Render Mini Target Preview
        targetPreviewEl.innerHTML = '';
        const targetArr = getTargetColorArray();
        targetArr.forEach((hex) => {
          const px = document.createElement('div');
          px.style.backgroundColor = hex || 'transparent';
          targetPreviewEl.appendChild(px);
        });

        initBoard(ch.size, false);
      }

      function updateChallengeAccuracy() {
        const targetArr = getTargetColorArray();
        let relevantTotal = 0;
        let matched = 0;
        let wrongPenalty = 0;

        for (let i = 0; i < targetArr.length; i++) {
          const t = targetArr[i];
          const u = state.cells[i];
          if (t) {
            relevantTotal++;
            if (u === t) matched++;
          } else if (u) {
            wrongPenalty += 0.5;
          }
        }

        const rawPct = relevantTotal > 0 ? Math.max(0, ((matched - wrongPenalty) / relevantTotal) * 100) : 0;
        const pct = Math.min(100, Math.round(rawPct));
        accuracyEl.textContent = `${pct}%`;
        return pct;
      }

      function submitChallenge() {
        const pct = updateChallengeAccuracy();
        if (pct >= 85) {
          const bonus = pct === 100 ? 150 : 100;
          state.score += bonus;
          scoreEl.textContent = String(state.score);
          playTone(523, 0.08);
          setTimeout(() => playTone(659, 0.08), 90);
          setTimeout(() => playTone(784, 0.14), 180);
          showToast(`🎉 Hebat! Akurasi ${pct}% (+${bonus} Poin)`);
        } else {
          playTone(220, 0.15, 'sawtooth');
          showToast(`Akurasi ${pct}%. Minimal 85% untuk menuntaskan misi!`);
        }
      }

      /* =========================================================
         7. EXPORT GAMBAR PNG
         ========================================================= */
      function exportPNG() {
        const size = state.gridSize;
        const scale = 32;
        const canvas = document.createElement('canvas');
        canvas.width = size * scale;
        canvas.height = size * scale;
        const ctx = canvas.getContext('2d');

        // Background gelap elektrik
        ctx.fillStyle = '#07132c';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        for (let i = 0; i < state.cells.length; i++) {
          const color = state.cells[i];
          if (!color) continue;
          const r = Math.floor(i / size);
          const c = i % size;
          ctx.fillStyle = color;
          ctx.fillRect(c * scale, r * scale, scale, scale);
        }

        const link = document.createElement('a');
        link.download = `pixel-volt-${size}x${size}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
        playTone(740, 0.1);
        showToast('💾 Karya PNG berhasil diunduh!');
      }

      /* =========================================================
         8. EVENT LISTENERS
         ========================================================= */
      function selectTool(toolName) {
        state.currentTool = toolName;
        document.querySelectorAll('.px-tool-btn').forEach((b) => {
          b.classList.toggle('active', b.dataset.tool === toolName);
        });
      }

      // Pointer Events untuk menggambar mulus (Mouse & Touch)
      boardEl.addEventListener('pointerdown', (e) => {
        const cell = e.target.closest('.px-cell');
        if (!cell) return;
        e.preventDefault();
        saveHistorySnapshot();
        state.isDrawing = true;
        applyToolAt(Number(cell.dataset.index));
      });

      boardEl.addEventListener('pointermove', (e) => {
        if (!state.isDrawing || state.currentTool === 'fill' || state.currentTool === 'picker') return;
        const el = document.elementFromPoint(e.clientX, e.clientY);
        const cell = el && el.closest('.px-cell');
        if (cell) {
          applyToolAt(Number(cell.dataset.index));
        }
      });

      window.addEventListener('pointerup', () => {
        state.isDrawing = false;
      });

      // Tool buttons
      document.querySelectorAll('.px-tool-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectTool(btn.dataset.tool);
          playTone(480, 0.04);
        });
      });

      // Grid Toggle
      document.getElementById('btn-grid-toggle').addEventListener('click', function () {
        state.showGrid = !state.showGrid;
        boardEl.classList.toggle('show-grid', state.showGrid);
        this.classList.toggle('on', state.showGrid);
        document.getElementById('grid-status').textContent = state.showGrid ? 'ON' : 'OFF';
      });

      // Mirror Toggle
      document.getElementById('btn-mirror-toggle').addEventListener('click', function () {
        state.mirrorX = !state.mirrorX;
        this.classList.toggle('on', state.mirrorX);
        document.getElementById('mirror-status').textContent = state.mirrorX ? 'ON' : 'OFF';
        showToast(state.mirrorX ? '🪞 Mode Simetri Aktif' : 'Mode Simetri Nonaktif');
      });

      // Grid Size Buttons
      document.querySelectorAll('.px-size-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (state.mode === 'challenge') return;
          document.querySelectorAll('.px-size-btn').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          initBoard(Number(btn.dataset.size), false);
          playTone(540, 0.05);
        });
      });

      // Undo & Reset
      document.getElementById('btn-undo').addEventListener('click', () => {
        if (!state.history.length) return;
        state.cells = state.history.pop();
        refreshBoardVisuals();
        playTone(350, 0.05);
      });

      document.getElementById('btn-clear').addEventListener('click', () => {
        saveHistorySnapshot();
        state.cells.fill('');
        refreshBoardVisuals();
        playTone(240, 0.08);
        showToast('Kanvas dibersihkan');
      });

      // Custom Color Input
      document.getElementById('custom-color-input').addEventListener('input', (e) => {
        setColor(e.target.value, 'Custom Volt');
        selectTool('brush');
      });

      // Fill Entire Background
      document.getElementById('btn-fill-bg').addEventListener('click', () => {
        saveHistorySnapshot();
        state.cells.fill(state.currentColor);
        refreshBoardVisuals();
        playTone(460, 0.08);
      });

      // Export PNG
      document.getElementById('btn-export').addEventListener('click', exportPNG);

      // Sound Toggle
      document.getElementById('btn-sound').addEventListener('click', function () {
        state.soundOn = !state.soundOn;
        this.textContent = state.soundOn ? '🔊 SFX' : '🔇 Mute';
      });

      // Mode Tabs
      const tabFree = document.getElementById('tab-freedraw');
      const tabChal = document.getElementById('tab-challenge');
      const gridSizeSec = document.getElementById('grid-size-section');

      tabFree.addEventListener('click', () => {
        state.mode = 'freedraw';
        tabFree.classList.add('active');
        tabChal.classList.remove('active');
        challengeBarEl.classList.remove('visible');
        gridSizeSec.style.opacity = '1';
        gridSizeSec.style.pointerEvents = 'auto';
        initBoard(state.gridSize, false);
      });

      tabChal.addEventListener('click', () => {
        state.mode = 'challenge';
        tabChal.classList.add('active');
        tabFree.classList.remove('active');
        challengeBarEl.classList.add('visible');
        gridSizeSec.style.opacity = '0.45';
        gridSizeSec.style.pointerEvents = 'none';
        loadChallenge(state.challengeIdx);
      });

      // Challenge Controls
      document.getElementById('btn-toggle-hint').addEventListener('click', () => {
        state.showGhostHint = !state.showGhostHint;
        refreshBoardVisuals();
      });

      document.getElementById('btn-submit-challenge').addEventListener('click', submitChallenge);
      document.getElementById('btn-next-challenge').addEventListener('click', () => {
        loadChallenge(state.challengeIdx + 1);
        playTone(580, 0.06);
      });

      // Init App
      renderPalette();
      initBoard(12, false);
    })();
