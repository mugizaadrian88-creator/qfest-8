/* =========================================
   1. ANIMASI DASAR (Kode Asli Kamu)
   ========================================= */
const header = document.getElementById('siteHeader');
if (header) {
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 20);
  });
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);
document.querySelectorAll('.section, #events, #curiosity-lab').forEach((s) => observer.observe(s));

/* =========================================
   2. NAVIGASI MOBILE
   ========================================= */
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
if (mobileMenuBtn && mobileMenu) {
  mobileMenuBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
  });
}

/* =========================================
   3. MODAL REGISTRASI & AVATAR
   ========================================= */
const registerModal = document.getElementById('register-modal');
let selectedAvatar = '🚀';
let xp = 0;
let currentUser = null;
let currentProfile = null;
const PRESETS = ['🚀','🦊','🐼','🦉','🐙','🤖'];

function openRegisterModal() {
  if (!registerModal) return;
  registerModal.classList.remove('hidden');
  registerModal.classList.add('flex');
  if (currentUser && currentProfile) {
    showPass({
      id: currentUser.id,
      name: currentProfile.full_name,
      institution: currentProfile.institution,
      avatar: currentProfile.avatar,
      xp: xp
    });
  } else {
    showForm();
  }
  void refreshAccount();
}

function closeRegisterModal() {
  if (!registerModal) return;
  registerModal.classList.add('hidden');
  registerModal.classList.remove('flex');
}

if (registerModal) {
  registerModal.addEventListener('click', (e) => {
    if (e.target === registerModal) closeRegisterModal();
  });
}

function setAccountStatus(message, isError) {
  const status = document.getElementById('account-status');
  if (!status) return;
  status.textContent = message;
  status.classList.toggle('hidden', !message);
  status.classList.toggle('text-red-200', Boolean(isError));
  status.classList.toggle('text-qmint', Boolean(message) && !isError);
}

function setXpFeedback(message, isError) {
  const feedback = document.getElementById('xp-feedback');
  if (!feedback) return;
  feedback.textContent = message;
  feedback.classList.toggle('text-red-200', Boolean(isError));
  feedback.classList.toggle('text-white/75', !isError);
}

function showForm() {
  const formView = document.getElementById('register-form-view');
  formView.classList.remove('hidden');
  document.getElementById('digital-pass-view').classList.add('hidden');
  const nameInput = document.getElementById('reg-fullname');
  const institutionInput = document.getElementById('reg-institution');
  const emailInput = document.getElementById('reg-contact');
  const submitButton = document.getElementById('account-submit');
  nameInput.value = currentProfile ? currentProfile.full_name : '';
  institutionInput.value = currentProfile ? currentProfile.institution : '';
  emailInput.value = currentUser ? currentUser.email || '' : '';
  emailInput.disabled = Boolean(currentUser);
  submitButton.textContent = currentUser ? 'Simpan profil →' : 'Kirim tautan login →';
  document.getElementById('modal-heading-title').textContent = currentUser ? 'Edit Akun Playground' : 'Akun Playground';
  setAccountStatus('');
  selectedAvatar = currentProfile ? currentProfile.avatar : '🚀';
  renderAvatarInto(document.getElementById('picker-live-preview'), selectedAvatar);
  renderPresets();
}

function switchToEditProfile() { showForm(); }

function renderAvatarInto(el, val) {
  if (!el) return;
  el.innerHTML = '';
  if (typeof val === 'string' && val.startsWith('data:')) {
    const img = document.createElement('img');
    img.src = val; img.className = 'w-full h-full object-cover'; el.appendChild(img);
  } else { el.textContent = val || '🚀'; }
}

function renderPresets() {
  const grid = document.getElementById('preset-avatar-grid');
  if (!grid) return;
  grid.innerHTML = PRESETS.map(a => `
    <button type="button" onclick="selectPresetAvatar('${a}')" 
      class="preset-btn aspect-square rounded-xl text-2xl flex items-center justify-center cursor-pointer transition
      ${a === selectedAvatar ? 'bg-qyellow text-qblue-deep scale-110' : 'bg-white/10 hover:bg-white/25'}">${a}</button>
  `).join('');
}

window.selectPresetAvatar = function(a) {
  selectedAvatar = a;
  renderAvatarInto(document.getElementById('picker-live-preview'), a);
  const removeBtn = document.getElementById('remove-photo-btn');
  if (removeBtn) removeBtn.classList.add('hidden');
  renderPresets();
};

window.handleCustomPhotoUpload = function(e) {
  const file = e.target.files[0]; if (!file) return;
  if (file.size > 200 * 1024) {
    setAccountStatus('Ukuran foto maksimal 200 KB.', true);
    e.target.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = ev => {
    selectedAvatar = ev.target.result;
    renderAvatarInto(document.getElementById('picker-live-preview'), selectedAvatar);
    const removeBtn = document.getElementById('remove-photo-btn');
    if (removeBtn) removeBtn.classList.remove('hidden');
    const message = document.getElementById('upload-feedback-msg');
    if (message) {
      message.textContent = 'Foto akan disimpan ke profil akun.';
      message.classList.remove('hidden');
    }
  };
  reader.readAsDataURL(file);
};

window.clearCustomPhoto = function() {
  selectedAvatar = '🚀';
  renderAvatarInto(document.getElementById('picker-live-preview'), selectedAvatar);
  const removeBtn = document.getElementById('remove-photo-btn');
  if (removeBtn) removeBtn.classList.add('hidden');
  const message = document.getElementById('upload-feedback-msg');
  if (message) message.classList.add('hidden');
  renderPresets();
};

window.handleRegisterSubmit = async function(e) {
  e.preventDefault();
  const backend = window.QFestBackend;
  if (!backend || !backend.configured) {
    setAccountStatus('Backend belum aktif: ' + (backend && backend.unavailableReason
      ? backend.unavailableReason
      : 'URL dan anon key Supabase belum diisi atau client Supabase tidak tersedia.'), true);
    return;
  }

  const profile = {
    full_name: document.getElementById('reg-fullname').value.trim(),
    institution: document.getElementById('reg-institution').value.trim(),
    avatar: selectedAvatar || '🚀'
  };
  const email = document.getElementById('reg-contact').value.trim();
  if (profile.full_name.length > 100 || profile.institution.length > 120) {
    setAccountStatus('Nama maksimal 100 karakter dan institusi maksimal 120 karakter.', true);
    return;
  }

  const submitButton = document.getElementById('account-submit');
  submitButton.disabled = true;
  try {
    if (currentUser) {
      const { data, error } = await backend.updateProfile(profile);
      if (error) {
        setAccountStatus('Profil gagal disimpan: ' + error.message, true);
        return;
      }
      currentProfile = data;
      await refreshAccount();
      showPass({
        id: currentUser.id,
        name: currentProfile.full_name,
        institution: currentProfile.institution,
        avatar: currentProfile.avatar,
        xp: xp
      });
      return;
    }

    const { error } = await backend.sendEmailOtp(email, profile);
    if (error) {
      setAccountStatus('Tautan login gagal dikirim: ' + error.message, true);
      return;
    }
    setAccountStatus('Tautan login sudah dikirim ke email. Buka email tersebut untuk mengaktifkan akun dan menerima 150 XP.');
  } catch (error) {
    setAccountStatus('Tidak dapat menghubungi backend: ' + error.message, true);
  } finally {
    submitButton.disabled = false;
  }
};

function showPass(u) {
  document.getElementById('register-form-view').classList.add('hidden');
  document.getElementById('digital-pass-view').classList.remove('hidden');
  renderAvatarInto(document.getElementById('pass-avatar-slot'), u.avatar);
  document.getElementById('pass-user-name').textContent = u.name;
  document.getElementById('pass-user-inst').textContent = u.institution;
  document.getElementById('pass-user-xp').textContent = u.xp + ' XP';
  document.getElementById('pass-id-badge').textContent = 'ID: QF8-' + u.id.slice(0, 8).toUpperCase();
  document.getElementById('pass-avatar-label').textContent =
    typeof u.avatar === 'string' && u.avatar.startsWith('data:') ? 'AVATAR: CUSTOM PHOTO' : 'AVATAR: SI BIKA TOGA';
}

function refreshNavPill(u) {
  const pill = document.getElementById('nav-profile-pill');
  const btn = document.getElementById('nav-register-btn');
  if (!pill || !btn) return;
  if (!u) {
    pill.classList.add('hidden');
    pill.classList.remove('flex');
    btn.classList.remove('hidden');
    return;
  }
  renderAvatarInto(document.getElementById('nav-avatar-slot'), u.avatar);
  document.getElementById('nav-profile-name').textContent = u.name.split(' ')[0];
  document.getElementById('nav-profile-xp').textContent = u.xp + ' XP';
  btn.classList.add('hidden');
  pill.classList.remove('hidden');
  pill.classList.add('flex');
}

async function refreshAccount() {
  const backend = window.QFestBackend;
  if (!backend || !backend.configured) {
    currentUser = null;
    currentProfile = null;
    xp = 0;
    refreshNavPill(null);
    updateXpIndicators();
    setXpFeedback('Backend Supabase belum aktif: ' + (backend && backend.unavailableReason
      ? backend.unavailableReason
      : 'URL dan anon key Supabase belum diisi atau client Supabase tidak tersedia.'), true);
    return false;
  }

  try {
    const { data: authData, error: authError } = await backend.getCurrentUser();
    if (authError) {
      setXpFeedback('Gagal memeriksa sesi akun: ' + authError.message, true);
      return false;
    }
    currentUser = authData.user;
    if (!currentUser) {
      currentProfile = null;
      xp = 0;
      refreshNavPill(null);
      updateXpIndicators();
      return true;
    }

    const [profileResult, eventsResult] = await Promise.all([
      backend.getProfile(currentUser.id),
      backend.getXpEvents(currentUser.id)
    ]);
    if (profileResult.error || eventsResult.error) {
      const error = profileResult.error || eventsResult.error;
      setXpFeedback('Gagal memuat profil atau XP: ' + error.message, true);
      return false;
    }
    if (!profileResult.data) {
      setXpFeedback('Profil belum tersedia. Muat ulang halaman atau hubungi pengelola.', true);
      return false;
    }

    currentProfile = profileResult.data;
    xp = eventsResult.data.reduce((total, event) => total + event.xp_amount, 0);
    const user = {
      id: currentUser.id,
      name: currentProfile.full_name,
      institution: currentProfile.institution,
      avatar: currentProfile.avatar,
      xp: xp
    };
    refreshNavPill(user);
    updateXpIndicators();
    setXpFeedback('');
    if (registerModal && !registerModal.classList.contains('hidden')) showPass(user);
    return true;
  } catch (error) {
    console.error('Failed to load the QFest account.', error);
    setXpFeedback('Gagal memuat akun: ' + error.message, true);
    return false;
  }
}

function updateXpIndicators() {
  ['sim-xp-badge', 'result-xp', 'pass-user-xp'].forEach((id) => {
    const element = document.getElementById(id);
    if (element) element.textContent = xp + ' XP';
  });
  const pixelXp = document.getElementById('xp-earned');
  if (pixelXp) pixelXp.textContent = xp + ' XP';
}

if (window.QFestBackend && window.QFestBackend.configured) {
  window.QFestBackend.onAuthStateChange((event) => {
    if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'USER_UPDATED') {
      window.setTimeout(() => { void refreshAccount(); }, 0);
    }
  });
}

window.logoutQFestAccount = async function() {
  try {
    const { error } = await window.QFestBackend.signOut();
    if (error) {
      setAccountStatus('Gagal keluar: ' + error.message, true);
      return;
    }
    currentUser = null;
    currentProfile = null;
    xp = 0;
    refreshNavPill(null);
    updateXpIndicators();
    showForm();
  } catch (error) {
    setAccountStatus('Gagal keluar: ' + error.message, true);
  }
};

/* =========================================
   4. TABS & FILTER EVENTS
   ========================================= */
window.switchSection3Tab = function(tab) {
  const isE = tab === 'events';
  document.getElementById('panel-events').classList.toggle('hidden', !isE);
  document.getElementById('panel-system').classList.toggle('hidden', isE);
  
  const tabE = document.getElementById('tab-events');
  const tabS = document.getElementById('tab-system');
  tabE.className = `px-5 py-2.5 rounded-full font-extrabold text-xs sm:text-sm cursor-pointer ${isE ? 'bg-qyellow text-qblue-deep' : 'text-white/80 hover:text-white'}`;
  tabS.className = `px-5 py-2.5 rounded-full font-bold text-xs sm:text-sm cursor-pointer ${!isE ? 'bg-qyellow text-qblue-deep' : 'text-white/80 hover:text-white'}`;
};

window.filterEvents = function(cat) {
  document.querySelectorAll('.event-filter-btn').forEach(b => {
    const on = b.dataset.filter === cat;
    b.className = `event-filter-btn px-4 py-2 rounded-full font-bold text-xs sm:text-sm cursor-pointer ${on ? 'bg-qyellow text-qblue-deep' : 'bg-white/10'}`;
  });
  document.querySelectorAll('.event-card').forEach(c => {
    c.style.display = (cat === 'all' || c.dataset.category === cat) ? 'flex' : 'none';
  });
};

/* =========================================
   5. QUIZ SIMULATION
   ========================================= */
const QUESTIONS = [
  { q: 'Dikasih brief lomba, langkah pertamamu?', opts: [['Riset & moodboard dulu','visionary'],['Coret-coret ide paling liar','explorer'],['Langsung bikin timeline kerja','builder'],['Cari cerita yang mau disampaikan','storyteller']] },
  { q: 'Kalau desainmu ditolak juri, kamu...', opts: [['Analisis ulang brief-nya','visionary'],['Coba pendekatan yang beda total','explorer'],['Revisi sistematis per bagian','builder'],['Tanya: pesannya nyampe nggak?','storyteller']] },
  { q: 'Kamu paling puas kalau...', opts: [['Orang bilang "kok kepikiran ya?"','visionary'],['Nemu hal baru yang seru','explorer'],['Idenya jadi produk nyata','builder'],['Karyanya bikin orang ngerasa sesuatu','storyteller']] },
];
const ARCHETYPES = {
  visionary:  { emoji:'🚀', title:'The Digital Visionary',  desc:'Kamu melihat peluang di tempat orang lain melihat tembok.' },
  explorer:   { emoji:'🧭', title:'The Curious Explorer',   desc:'Eksperimen adalah caramu belajar. Gagal? Data baru.' },
  builder:    { emoji:'🧱', title:'The Steady Builder',     desc:'Ide liar di tanganmu berubah jadi produk nyata.' },
  storyteller:{ emoji:'🕸️', title:'The Story Weaver',       desc:'Kamu merajut pesan jadi pengalaman yang diingat orang.' },
};
let qi = 0, answers = [];

function renderQuiz() {
  const c = document.getElementById('quiz-container');
  if (!c) return;
  if (qi >= QUESTIONS.length) return showQuizResult();
  const q = QUESTIONS[qi];
  c.innerHTML = `<div class="mb-4"><p class="text-xs text-qcyan font-monoLabel mb-2">PERTANYAAN ${qi+1}/${QUESTIONS.length}</p><h4 class="font-display font-bold text-xl">${q.q}</h4></div>
    <div class="space-y-3">${q.opts.map(([t,type]) => `<button type="button" onclick="answerQuiz('${type}')" class="w-full text-left px-5 py-4 rounded-xl bg-white/10 hover:bg-qcyan hover:text-qblue-deep font-semibold transition cursor-pointer">${t}</button>`).join('')}</div>`;
}

window.answerQuiz = function(type) { answers.push(type); qi++; renderQuiz(); };

function showQuizResult() {
  const counts = {}; answers.forEach(a => counts[a] = (counts[a]||0)+1);
  const top = Object.entries(counts).sort((a,b) => b[1]-a[1])[0][0];
  const r = ARCHETYPES[top] || ARCHETYPES.visionary;
  document.getElementById('quiz-container').classList.add('hidden');
  document.getElementById('quiz-result').classList.remove('hidden');
  document.getElementById('wrapped-avatar-slot').textContent = r.emoji;
  document.getElementById('result-title').textContent = r.title;
  document.getElementById('result-desc').textContent = r.desc;
  document.getElementById('result-xp').textContent = xp + ' XP';
  document.getElementById('sim-xp-badge').textContent = xp + ' XP';
}

window.resetQuiz = function() { qi = 0; answers = []; document.getElementById('quiz-container').classList.remove('hidden'); document.getElementById('quiz-result').classList.add('hidden'); renderQuiz(); };

/* =========================================
   6. SPIDER WEB CANVAS
   ========================================= */
const labSection = document.getElementById('curiosity-lab');
const canvas = document.getElementById('spider-web-canvas');
const ctx = canvas ? canvas.getContext('2d') : null;
const webStrands = [];
let labWidth = 800;
let labHeight = 780;
let anchorRects = [];
let lastAnchorPoint = null;
let lastAnchorTime = 0;
const pointer = { x: 400, y: 300, lastMoveTime: performance.now() };
const spider = {
  x: 420, y: 280, vx: 0, vy: 0, angle: Math.PI * 0.5,
  scale: 0.95, isSleeping: false, blinkTimer: 0, isBlinking: false, legs: []
};
const legSpecs = [
  { side: -1, baseAngle: -0.52, reach: 56, group: 0 },
  { side: 1, baseAngle: 0.52, reach: 56, group: 1 },
  { side: -1, baseAngle: -1.08, reach: 52, group: 1 },
  { side: 1, baseAngle: 1.08, reach: 52, group: 0 },
  { side: -1, baseAngle: -1.78, reach: 54, group: 0 },
  { side: 1, baseAngle: 1.78, reach: 54, group: 1 },
  { side: -1, baseAngle: -2.42, reach: 62, group: 1 },
  { side: 1, baseAngle: 2.42, reach: 62, group: 0 }
];
const fly = { x: spider.x + 56, y: spider.y - 24, wingPhase: 0, orbitAngle: 0 };

legSpecs.forEach((spec) => {
  const x = spider.x + Math.cos(spider.angle + spec.baseAngle) * spec.reach;
  const y = spider.y + Math.sin(spider.angle + spec.baseAngle) * spec.reach;
  spider.legs.push({
    ...spec, footX: x, footY: y, startX: x, startY: y,
    targetX: x, targetY: y, stepProgress: 1, liftHeight: 0
  });
});

function refreshAnchorPoints() {
  if (!labSection) return;
  const sectionRect = labSection.getBoundingClientRect();
  anchorRects = Array.from(labSection.querySelectorAll('.web-anchor')).map((el) => {
    const rect = el.getBoundingClientRect();
    return {
      el,
      left: rect.left - sectionRect.left,
      right: rect.right - sectionRect.left,
      top: rect.top - sectionRect.top,
      bottom: rect.bottom - sectionRect.top
    };
  });
}

function resizeLabCanvas() {
  if (!canvas || !labSection) return;
  labWidth = canvas.width = labSection.clientWidth;
  labHeight = canvas.height = labSection.clientHeight;
  refreshAnchorPoints();
}

function updateWebCounter() {
  const count = document.getElementById('web-count');
  if (count) count.textContent = webStrands.length;
}

function addStrand(x1, y1, x2, y2, sag) {
  const distance = Math.hypot(x2 - x1, y2 - y1);
  if (distance < 24 || distance > Math.max(labWidth, labHeight) * 0.8) return;
  webStrands.push({
    x1, y1, x2, y2,
    sag: (sag || 16) + Math.min(28, distance * 0.08),
    phase: Math.random() * Math.PI * 2,
    dewPos: Math.random() > 0.45 ? 0.25 + Math.random() * 0.5 : -1,
    alpha: 0.72 + Math.random() * 0.25
  });
  if (webStrands.length > 140) webStrands.shift();
  updateWebCounter();
}

function seedInitialCabinetWebs() {
  webStrands.length = 0;
  refreshAnchorPoints();
  if (!labSection) return;
  const sectionRect = labSection.getBoundingClientRect();
  const word = document.getElementById('cabinet-hero-word');
  const radio = document.getElementById('radio-widget');
  const mascot = document.getElementById('sticker-sibika');
  if (!word) return;
  const wordRect = word.getBoundingClientRect();
  const x1 = wordRect.left - sectionRect.left + wordRect.width * 0.22;
  const x2 = wordRect.left - sectionRect.left + wordRect.width * 0.52;
  const x3 = wordRect.left - sectionRect.left + wordRect.width * 0.78;
  const y1 = wordRect.top - sectionRect.top + wordRect.height * 0.35;
  const y2 = wordRect.top - sectionRect.top + wordRect.height * 0.72;
  const y3 = wordRect.top - sectionRect.top + wordRect.height * 0.38;
  addStrand(x2, 8, x2, y2, 6);
  addStrand(x1, y1, x2, y2, 18);
  addStrand(x2, y2, x3, y3, 20);
  if (radio) {
    const rect = radio.getBoundingClientRect();
    addStrand(rect.right - sectionRect.left - 10, rect.top - sectionRect.top + 36, x1, y2, 22);
  }
  if (mascot) {
    const rect = mascot.getBoundingClientRect();
    addStrand(x3, y2, rect.left - sectionRect.left + 14, rect.top - sectionRect.top + 28, 22);
  }
  updateWebCounter();
}

function clearAllWebs() {
  webStrands.length = 0;
  lastAnchorPoint = null;
  document.querySelectorAll('.web-anchor.anchored').forEach((el) => el.classList.remove('anchored'));
  updateWebCounter();
}

function findElementAnchor(x, y) {
  const margin = 18;
  for (const anchor of anchorRects) {
    if (x >= anchor.left - margin && x <= anchor.right + margin &&
        y >= anchor.top - margin && y <= anchor.bottom + margin) {
      anchor.el.classList.add('anchored');
      return {
        x: Math.max(anchor.left + 6, Math.min(anchor.right - 6, x)),
        y: Math.max(anchor.top + 6, Math.min(anchor.bottom - 6, y))
      };
    }
  }
  return null;
}

labSection && labSection.addEventListener('pointermove', (event) => {
  const rect = labSection.getBoundingClientRect();
  pointer.x = event.clientX - rect.left;
  pointer.y = event.clientY - rect.top;
  pointer.lastMoveTime = performance.now();
});

labSection && labSection.addEventListener('pointerdown', () => {
  const anchor = findElementAnchor(spider.x, spider.y);
  if (!anchor) return;
  if (lastAnchorPoint) addStrand(lastAnchorPoint.x, lastAnchorPoint.y, anchor.x, anchor.y, 14);
  lastAnchorPoint = anchor;
});

const clearWebsButton = document.getElementById('clear-webs-btn');
if (clearWebsButton) clearWebsButton.addEventListener('click', clearAllWebs);
window.addEventListener('keydown', (event) => {
  if (event.key === 'Delete') clearAllWebs();
});
window.addEventListener('resize', resizeLabCanvas);

function updateSpider(now, dt) {
  const state = document.getElementById('spider-state-text');
  const dx = pointer.x - spider.x;
  const dy = pointer.y - spider.y;
  const distance = Math.hypot(dx, dy);
  const sleeping = now - pointer.lastMoveTime > 2200 && distance < 18;
  if (sleeping !== spider.isSleeping) {
    spider.isSleeping = sleeping;
    if (state) state.textContent = sleeping ? 'SPIDER: SLEEPING (Zzz)' : 'SPIDER: SPINNING SILK';
  }

  if (distance > 6) {
    const speed = Math.min(6.2, distance * 0.085);
    const targetAngle = Math.atan2(dy, dx);
    let angleDiff = targetAngle - spider.angle;
    while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
    while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
    spider.angle += angleDiff * 0.14;
    spider.vx = Math.cos(spider.angle) * speed;
    spider.vy = Math.sin(spider.angle) * speed;
    spider.x += spider.vx;
    spider.y += spider.vy;

    if (now - lastAnchorTime > 260) {
      const anchor = findElementAnchor(spider.x, spider.y);
      if (anchor) {
        if (lastAnchorPoint && Math.hypot(anchor.x - lastAnchorPoint.x, anchor.y - lastAnchorPoint.y) > 42) {
          addStrand(lastAnchorPoint.x, lastAnchorPoint.y, anchor.x, anchor.y, 12);
          lastAnchorTime = now;
        }
        lastAnchorPoint = anchor;
      }
    }
  } else {
    spider.vx *= 0.8;
    spider.vy *= 0.8;
    spider.blinkTimer += dt;
    if (spider.blinkTimer > 2.6) {
      const cycle = spider.blinkTimer - 2.6;
      spider.isBlinking = (cycle > 0 && cycle < 0.11) || (cycle > 0.22 && cycle < 0.33);
      if (cycle > 0.4) spider.blinkTimer = 0;
    } else {
      spider.isBlinking = false;
    }
  }

  const activeGroup = Math.floor(now / 135) % 2;
  const moveSpeed = Math.hypot(spider.vx, spider.vy);
  spider.legs.forEach((leg) => {
    const angle = spider.angle + leg.baseAngle;
    const lead = moveSpeed * 4.5;
    const idealX = spider.x + Math.cos(angle) * (leg.reach * spider.scale) + Math.cos(spider.angle) * lead;
    const idealY = spider.y + Math.sin(angle) * (leg.reach * spider.scale) + Math.sin(spider.angle) * lead;
    if (leg.stepProgress >= 1) {
      if (Math.hypot(idealX - leg.footX, idealY - leg.footY) > 22 * spider.scale && leg.group === activeGroup) {
        leg.stepProgress = 0;
        leg.startX = leg.footX;
        leg.startY = leg.footY;
        leg.targetX = idealX;
        leg.targetY = idealY;
      }
    } else {
      leg.stepProgress = Math.min(1, leg.stepProgress + 0.16);
      const ease = 1 - Math.pow(1 - leg.stepProgress, 3);
      leg.footX = leg.startX + (leg.targetX - leg.startX) * ease;
      leg.footY = leg.startY + (leg.targetY - leg.startY) * ease;
      leg.liftHeight = Math.sin(leg.stepProgress * Math.PI) * 9;
    }
  });

  fly.wingPhase += dt * 48;
  fly.orbitAngle += dt * (spider.isSleeping ? 1.4 : 2.6);
  const flyX = spider.x + Math.cos(fly.orbitAngle) * (spider.isSleeping ? 46 : 74);
  const flyY = spider.y + Math.sin(fly.orbitAngle * 1.3) * (spider.isSleeping ? 26 : 44) - 12;
  fly.x += (flyX - fly.x) * 0.08;
  fly.y += (flyY - fly.y) * 0.08;
}

function drawSpiderAndWebs(now) {
  if (!ctx || !canvas) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  webStrands.forEach((strand) => {
    const sway = Math.sin(now * 0.0018 + strand.phase) * 3.5;
    const midX = (strand.x1 + strand.x2) * 0.5 + sway * 0.4;
    const midY = (strand.y1 + strand.y2) * 0.5 + strand.sag + sway;
    ctx.strokeStyle = `rgba(255,255,255,${strand.alpha * 0.72})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(strand.x1, strand.y1);
    ctx.quadraticCurveTo(midX, midY, strand.x2, strand.y2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.88)';
    ctx.beginPath();
    ctx.arc(strand.x1, strand.y1, 1.8, 0, Math.PI * 2);
    ctx.arc(strand.x2, strand.y2, 1.8, 0, Math.PI * 2);
    ctx.fill();
    if (strand.dewPos > 0) {
      const t = strand.dewPos;
      const inv = 1 - t;
      const x = inv * inv * strand.x1 + 2 * inv * t * midX + t * t * strand.x2;
      const y = inv * inv * strand.y1 + 2 * inv * t * midY + t * t * strand.y2;
      ctx.beginPath();
      ctx.arc(x, y, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  if (lastAnchorPoint) {
    const tailX = spider.x - Math.cos(spider.angle) * (24 * spider.scale);
    const tailY = spider.y - Math.sin(spider.angle) * (24 * spider.scale);
    ctx.strokeStyle = 'rgba(255,255,255,.8)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(lastAnchorPoint.x, lastAnchorPoint.y);
    ctx.quadraticCurveTo((lastAnchorPoint.x + tailX) * 0.5, (lastAnchorPoint.y + tailY) * 0.5 + 14, tailX, tailY);
    ctx.stroke();
  }

  const scale = spider.scale;
  spider.legs.forEach((leg) => {
    const hipAngle = spider.angle + leg.baseAngle * 0.65;
    const hipX = spider.x + Math.cos(hipAngle) * (10 * scale);
    const hipY = spider.y + Math.sin(hipAngle) * (10 * scale);
    const footX = leg.footX;
    const footY = leg.footY - leg.liftHeight;
    const bendAngle = Math.atan2(footY - hipY, footX - hipX) + leg.side * Math.PI * 0.5;
    const bend = (14 + leg.liftHeight * 0.8) * scale;
    const kneeX = (hipX + footX) * 0.5 + Math.cos(bendAngle) * bend;
    const kneeY = (hipY + footY) * 0.5 + Math.sin(bendAngle) * bend;
    ctx.strokeStyle = '#1B1410';
    ctx.lineWidth = 4.2 * scale;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(kneeX, kneeY);
    ctx.lineTo(footX, footY);
    ctx.stroke();
    ctx.strokeStyle = '#D9B17A';
    ctx.lineWidth = 1.6 * scale;
    ctx.setLineDash([3 * scale, 3.5 * scale]);
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(kneeX, kneeY);
    ctx.lineTo(footX, footY);
    ctx.stroke();
    ctx.setLineDash([]);
  });

  ctx.save();
  ctx.translate(fly.x, fly.y);
  const flap = Math.sin(fly.wingPhase) * 0.45;
  ctx.fillStyle = 'rgba(255,255,255,.58)';
  ctx.beginPath();
  ctx.ellipse(-3, -6, 6.5, 3.2, -0.3 + flap, 0, Math.PI * 2);
  ctx.ellipse(-3, 6, 6.5, 3.2, 0.3 - flap, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.ellipse(0, 0, 5.5, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(spider.x, spider.y);
  ctx.rotate(spider.angle);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#241811';
  ctx.strokeStyle = '#110B08';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(-18, 0, 18, 14.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#E4C391';
  ctx.beginPath();
  ctx.moveTo(-11, 0);
  ctx.lineTo(-17, -6);
  ctx.lineTo(-23, 0);
  ctx.lineTo(-17, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2C1D14';
  ctx.beginPath();
  ctx.ellipse(6, 0, 13.5, 12.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#CFA66E';
  ctx.beginPath();
  ctx.ellipse(3, 0, 7, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  if (spider.isSleeping || spider.isBlinking) {
    ctx.strokeStyle = '#F5E6CC';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(17.5, -3.6, 2.4, 0.3, Math.PI - 0.3);
    ctx.arc(17.5, 3.6, 2.4, 0.3, Math.PI - 0.3);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#09090B';
    ctx.beginPath();
    ctx.arc(18, -3.5, 3.1, 0, Math.PI * 2);
    ctx.arc(18, 3.5, 3.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFF';
    ctx.beginPath();
    ctx.arc(19.1, -4.3, 1.15, 0, Math.PI * 2);
    ctx.arc(19.1, 2.7, 1.15, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

let lastSpiderFrame = performance.now();
function spiderAnimationFrame(now) {
  const dt = Math.min(0.05, (now - lastSpiderFrame) / 1000);
  lastSpiderFrame = now;
  updateSpider(now, dt);
  drawSpiderAndWebs(now);
  requestAnimationFrame(spiderAnimationFrame);
}

function initializeSpiderLab() {
  resizeLabCanvas();
  seedInitialCabinetWebs();
  requestAnimationFrame(spiderAnimationFrame);
}
if (document.readyState === 'complete') {
  initializeSpiderLab();
} else {
  window.addEventListener('load', initializeSpiderLab, { once: true });
}

/* =========================================
   7. RADIO WIDGET (SIMULASI)
   ========================================= */
const TRACKS = [
  ['Quranic Wave FM','QFest 8 Focus Beats'], ['Digital Dhikr','Ambient Night Session'],
  ['Creative Flow','Lo-fi Study Beats'], ['Infinity Air','Synth & Sitar Mix'],
];
let ti = 0;
const radioPlayBtn = document.getElementById('radio-play-btn');
if (radioPlayBtn) {
  radioPlayBtn.addEventListener('click', () => {
    const playing = document.getElementById('icon-pause').classList.toggle('hidden') === false;
    document.getElementById('icon-play').classList.toggle('hidden', playing);
  });
}
const radioNext = document.getElementById('radio-next');
if (radioNext) {
  radioNext.addEventListener('click', () => { ti = (ti+1) % TRACKS.length; setTrack(); });
}
const radioPrev = document.getElementById('radio-prev');
if (radioPrev) {
  radioPrev.addEventListener('click', () => { ti = (ti-1+TRACKS.length) % TRACKS.length; setTrack(); });
}
function setTrack() { 
  document.getElementById('radio-title').textContent = TRACKS[ti][0]; 
  document.getElementById('radio-artist').textContent = TRACKS[ti][1]; 
}

/* =========================================
   8. INISIALISASI SAAT LOAD
   ========================================= */
renderPresets();
renderQuiz();
void refreshAccount();
if (new URLSearchParams(window.location.search).get('account') === '1') openRegisterModal();
/* ============ COUNTER ANIMASI (About & Santunan) ============ */
const counters = document.querySelectorAll('[data-count]');
const cObs = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    const el = en.target, target = +el.dataset.count;
    let cur = 0;
    const step = Math.max(1, Math.ceil(target / 60));
    (function tick() {
      cur = Math.min(target, cur + step);
      el.textContent = cur.toLocaleString('id-ID');
      if (cur < target) requestAnimationFrame(tick);
    })();
    cObs.unobserve(el);
  });
}, { threshold: 0.5 });
counters.forEach(c => cObs.observe(c));

/* ============ PROGRESS BAR DONASI ============ */
const donasiBar = document.getElementById('donasi-bar');
if (donasiBar) {
  const dObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) { donasiBar.style.width = '65%'; dObs.unobserve(en.target); }
    });
  }, { threshold: 0.4 });
  dObs.observe(donasiBar);
  /* ================= PIXEL CANVAS (LIVING CANVAS) ================= */
const CANVAS_SIZE = 32;
const CANVAS_HEIGHT = 16;
let currentColor = '#00E5FF';
let pixelData = [];
let pixelCount = 0;

function initPixelCanvas() {
  const canvas = document.getElementById('pixel-canvas');
  if (!canvas) return;
  
  // Load saved data or create new
  const saved = localStorage.getItem('qfest8_pixel_canvas');
  if (saved) {
    pixelData = JSON.parse(saved);
  } else {
    pixelData = Array(CANVAS_SIZE * CANVAS_HEIGHT).fill('#FFFFFF');
    // Pre-fill some pixels (simulasi karya peserta lain)
    for (let i = 0; i < 80; i++) {
      const idx = Math.floor(Math.random() * pixelData.length);
      const colors = ['#00E5FF', '#FF007A', '#FFE033', '#2CE69B', '#8854FF'];
      pixelData[idx] = colors[Math.floor(Math.random() * colors.length)];
    }
  }
  
  canvas.style.gridTemplateColumns = `repeat(${CANVAS_SIZE}, 1fr)`;
  canvas.innerHTML = '';
  
  pixelData.forEach((color, idx) => {
    const pixel = document.createElement('div');
    pixel.className = 'aspect-square cursor-pointer transition-all duration-150 hover:scale-110';
    pixel.style.backgroundColor = color;
    pixel.style.border = '1px solid rgba(255,255,255,0.1)';
    pixel.addEventListener('click', () => paintPixel(idx, pixel));
    canvas.appendChild(pixel);
  });
  
  updatePixelStats();
}

function paintPixel(idx, element) {
  if (pixelData[idx] !== '#FFFFFF' && pixelData[idx] !== currentColor) {
    // Pixel sudah berwarna, tidak bisa ditimpa (kecuali pakai eraser putih)
    return;
  }
  
  pixelData[idx] = currentColor;
  element.style.backgroundColor = currentColor;
  
  if (currentColor !== '#FFFFFF') {
    pixelCount++;
    updatePixelStats();
    savePixelCanvas();
  }
}

function setColor(color) {
  currentColor = color;
}

function resetCanvas() {
  if (confirm('Reset semua pixel ke putih?')) {
    pixelData = Array(CANVAS_SIZE * CANVAS_HEIGHT).fill('#FFFFFF');
    pixelCount = 0;
    initPixelCanvas();
    localStorage.removeItem('qfest8_pixel_canvas');
  }
}

function fillRandom() {
  const colors = ['#00E5FF', '#FF007A', '#FFE033', '#2CE69B', '#8854FF'];
  for (let i = 0; i < 20; i++) {
    const idx = Math.floor(Math.random() * pixelData.length);
    if (pixelData[idx] === '#FFFFFF') {
      pixelData[idx] = colors[Math.floor(Math.random() * colors.length)];
      pixelCount++;
    }
  }
  initPixelCanvas();
  savePixelCanvas();
}

function updatePixelStats() {
  const total = CANVAS_SIZE * CANVAS_HEIGHT;
  const filled = pixelData.filter(c => c !== '#FFFFFF').length;
  const percentage = (filled / total) * 100;
  
  document.getElementById('pixel-count').textContent = filled;
  document.getElementById('pixel-progress').style.width = percentage + '%';
  document.getElementById('xp-earned').textContent = xp + ' XP';
}

function savePixelCanvas() {
  localStorage.setItem('qfest8_pixel_canvas', JSON.stringify(pixelData));
}

/* ================= INIT ================= */
// Tambahkan ini di baris paling bawah script
initPixelCanvas();
}

/* ================= ISLAND WAHANA MODAL ================= */
const islandData = {
  brain: {
    title: '🧠 Brain Island',
    desc: 'Selamat datang di pusat ilmu. Pilih wahana untuk mulai belajar!',
    wahana: [
      { icon: '🧪', name: 'Science Lab', desc: 'Eksperimen interaktif dan Tafsir Ilmi', file: '../scince lab/science-lab/science-lab.html', embedded: true },
      { icon: '⚛️', name: 'Science Rush', desc: 'Tantangan cepat sains dan logika', file: '../scincerush/science-rush/science-rush.html', embedded: true },
      { icon: '☪️', name: 'Memory Quest', desc: 'Latih hafalan dan fokus Qur’ani', file: '../memory quest/memory-quest/memory-quest.html', embedded: true },
      { icon: '📖', name: 'Tafsir Ilmi Quiz', desc: 'Tantangan pola, deduksi, dan fenomena alam', file: '../qfest/tafsir-ilmi-quiz.html', embedded: true }
    ]
  },
  creative: {
    title: '🎨 Creative Island',
    desc: 'Ruang kreasi tanpa batas. Tunjukkan karyamu di sini!',
    wahana: [
      { icon: '💻', name: 'HTML Express', desc: 'Belajar membuat halaman web lewat enam misi interaktif', file: 'games/html-express/html-express.html', embedded: true },
      { icon: '🧩', name: 'Web Builder', desc: 'Rancang dan buat halaman web dari template', file: '../web builder/mini-web-builder/mini-web-builder.html', embedded: true },
      { icon: '📸', name: 'Photo Booth', desc: 'Ambil foto dengan bingkai QFest', file: '../qfest/photo-booth.html' },
      { icon: '🎨', name: 'Pixel Draw', desc: 'Gambar pixel art di kanvas Q-FEST', file: '../pixxel draw/pixel-volt-studio.html', embedded: true },
      { icon: '🎬', name: 'Cinema', desc: 'Nonton karya peserta', file: '#' },
      { icon: '🎵', name: 'Music Room', desc: 'Coming Soon', file: '#' }
    ]
  },
  social: {
    title: '🤝 Social Island',
    desc: 'Bertemu, berdiskusi, dan bertumbuh bersama.',
    wahana: [
      { icon: '🎮', name: 'QFest Bros', desc: 'Mainkan petualangan platformer pixel bertema QFest', file: 'games/social/qfest-bros.html', embedded: true },
      { icon: '🗺️', name: 'Peta Kenangan QFest', desc: 'Jelajahi peta dan lihat atau tambahkan kenangan peserta', file: 'games/social/peta-kenangan-qfest.html', embedded: true },
      { icon: '💬', name: 'Forum Diskusi', desc: 'Tanya jawab dengan mentor', file: '#' },
      { icon: '🏆', name: 'Leaderboard', desc: 'Lihat peringkat peserta', file: '#' },
      { icon: '👥', name: 'Mentoring', desc: 'Sesi 1-on-1', file: '#' },
      { icon: '🎤', name: 'Open Mic', desc: 'Coming Soon', file: '#' }
    ]
  },
  collective: {
    title: '🌐 Collective Island',
    desc: 'Berkarya untuk dampak yang lebih besar.',
    wahana: [
      {
        icon: '🌌',
        name: "Let's Explore",
        desc: 'Jelajahi ruang pameran virtual Al-Qur’an dan sains.',
        file: '../qfest_online_pameran_virtual_al_qur_an_sains.html'
      }
    ]
  }
};

const islandModal = document.getElementById('wahana-modal');
const islandCarousel = document.querySelector('.islands-carousel');
const islandCards = islandCarousel ? Array.from(islandCarousel.querySelectorAll('.island-card')) : [];
const islandPagination = document.querySelector('.island-pagination');
const islandDots = [];
let activeIslandIndex = 0;
let islandCarouselFrame = 0;

function updateActiveIsland() {
  if (!islandCarousel || islandCards.length === 0) return;

  const carouselCenter = islandCarousel.getBoundingClientRect().left + islandCarousel.clientWidth / 2;
  activeIslandIndex = islandCards.reduce((closestIndex, card, index) => {
    const cardCenter = card.getBoundingClientRect().left + card.offsetWidth / 2;
    const closestCard = islandCards[closestIndex];
    const closestCenter = closestCard.getBoundingClientRect().left + closestCard.offsetWidth / 2;
    return Math.abs(cardCenter - carouselCenter) < Math.abs(closestCenter - carouselCenter)
      ? index
      : closestIndex;
  }, 0);

  islandCards.forEach((card, index) => {
    const isActive = index === activeIslandIndex;
    card.classList.toggle('is-active', isActive);
    card.setAttribute('aria-current', String(isActive));
    islandDots[index].setAttribute('aria-current', String(isActive));
  });
}

function scheduleActiveIslandUpdate() {
  if (islandCarouselFrame) return;
  islandCarouselFrame = window.requestAnimationFrame(() => {
    islandCarouselFrame = 0;
    updateActiveIsland();
  });
}

function scrollIslandCarouselTo(index) {
  if (!islandCarousel || islandCards.length === 0) return;
  const targetIndex = Math.max(0, Math.min(index, islandCards.length - 1));
  const targetCard = islandCards[targetIndex];
  islandCarousel.scrollTo({
    left: targetCard.offsetLeft - (islandCarousel.clientWidth - targetCard.clientWidth) / 2,
    behavior: 'smooth'
  });
}

if (islandCarousel && islandPagination && islandCards.length > 0) {
  islandCards.forEach((card, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'island-dot';
    dot.setAttribute('aria-label', `Tampilkan pulau ${index + 1}`);
    dot.setAttribute('aria-current', 'false');
    dot.addEventListener('click', () => scrollIslandCarouselTo(index));
    islandPagination.appendChild(dot);
    islandDots.push(dot);

    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        card.click();
      }
    });
  });

  islandCarousel.addEventListener('scroll', scheduleActiveIslandUpdate, { passive: true });
  window.addEventListener('resize', scheduleActiveIslandUpdate);
  document.getElementById('island-prev').addEventListener('click', () => {
    scrollIslandCarouselTo(activeIslandIndex - 1);
  });
  document.getElementById('island-next').addEventListener('click', () => {
    scrollIslandCarouselTo(activeIslandIndex + 1);
  });

  const initialIslandIndex = Math.min(1, islandCards.length - 1);
  const initialCard = islandCards[initialIslandIndex];
  islandCarousel.scrollLeft = initialCard.offsetLeft
    - (islandCarousel.clientWidth - initialCard.clientWidth) / 2;
  updateActiveIsland();
}

function openWahana(wahana) {
  const file = wahana.file;
  if (wahana.embedded) {
    openBrainGame(wahana);
    return;
  }
  if (file.startsWith('#')) {
    window.closeIslandModal();
    window.location.hash = file;
    return;
  }
  window.navigateWithCloud(file);
}

const brainGameModal = document.getElementById('brain-game-modal');
const brainGameFrame = document.getElementById('brain-game-frame');

function openBrainGame(wahana) {
  document.getElementById('brain-game-title').textContent = wahana.name;
  brainGameFrame.dataset.wahana = wahana.name;
  brainGameFrame.src = wahana.file;
  brainGameModal.classList.add('active');
  brainGameModal.setAttribute('aria-hidden', 'false');
}

function closeBrainGame() {
  brainGameModal.classList.remove('active');
  brainGameModal.setAttribute('aria-hidden', 'true');
  brainGameFrame.src = 'about:blank';
  delete brainGameFrame.dataset.wahana;
}

window.returnToIslandSelection = function() {
  closeBrainGame();
  window.closeIslandModal();
  const playground = document.getElementById('playground');
  if (playground) {
    window.location.hash = 'playground';
    playground.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};

async function awardHtmlExpressMission(missionId, code) {
  if (!currentUser) {
    setXpFeedback('Masuk atau buat akun untuk menyimpan XP misi.', true);
    openRegisterModal();
    return;
  }

  try {
    const { data, error } = await window.QFestBackend.awardHtmlExpressMission(missionId, code);
    if (error) {
      setXpFeedback('XP misi gagal dicatat: ' + error.message, true);
      return;
    }
    if (data.awarded) {
      const refreshed = await refreshAccount();
      if (!refreshed) return;
      setXpFeedback('Misi HTML Express tervalidasi. +' + data.xp + ' XP');
    } else {
      setXpFeedback('Misi ini sudah pernah mendapat XP.');
    }
  } catch (error) {
    setXpFeedback('XP misi gagal dicatat: ' + error.message, true);
  }
}

window.addEventListener('message', (event) => {
  const sameOrigin = event.origin === window.location.origin;
  const localFileOrigin = window.location.protocol === 'file:' && event.origin === 'null';
  if (!sameOrigin && !localFileOrigin) return;
  if (event.source !== brainGameFrame.contentWindow || !event.data) return;
  if (event.data.type === 'qfest:xp:html-express-mission'
      && brainGameFrame.dataset.wahana === 'HTML Express'
      && typeof event.data.missionId === 'string'
      && typeof event.data.code === 'string') {
    void awardHtmlExpressMission(event.data.missionId, event.data.code);
    return;
  }
  if (['qfest:close-brain-game', 'html-express:close', 'closeHtmlExpress'].includes(event.data.type)
      || event.data === 'mwb-close') {
    window.returnToIslandSelection();
  }
});

window.openIslandModal = function(islandId) {
  const data = islandData[islandId];
  if (!data || !islandModal) return;

  document.getElementById('modal-title').textContent = data.title;
  document.getElementById('modal-desc').textContent = data.desc;

  const listContainer = document.getElementById('wahana-list');
  listContainer.replaceChildren();

  data.wahana.forEach((wahana) => {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'wahana-item';

    const icon = document.createElement('span');
    icon.className = 'icon';
    icon.textContent = wahana.icon;

    const title = document.createElement('h4');
    title.className = 'text-white';
    title.textContent = wahana.name;

    const description = document.createElement('p');
    description.textContent = wahana.desc;

    item.append(icon, title, description);
    if (wahana.file === '#') {
      item.disabled = true;
      item.style.opacity = '0.5';
      item.style.cursor = 'not-allowed';
    } else {
      item.addEventListener('click', () => openWahana(wahana));
    }
    listContainer.appendChild(item);
  });

  islandModal.classList.add('active');
};

window.closeIslandModal = function() {
  if (!islandModal) return;
  islandModal.classList.remove('active');
};

if (islandModal) {
  islandModal.addEventListener('click', (event) => {
    if (event.target === islandModal) window.closeIslandModal();
  });
}
