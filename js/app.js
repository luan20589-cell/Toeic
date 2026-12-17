// TOEIC OpenQuiz — OpenQuiz.AI Inspired Personal TOEIC Studio (44 PDF Sets, 8 Study Modes, Free SRS)
(function () {
  const READING = window.TOEIC_READING || { part5: [], part6: [], part7: [] };
  const LISTENING = window.TOEIC_LISTENING || { part1: [], part2: [], part3: [], part4: [] };
  const Store = window.ToeicStore;
  const TTS = window.ToeicTTS;
  const AI = window.ToeicAI;

  const ui = {
    view: 'home',          // home | set | mysets | srs | toeic | settings
    activeSetId: null,
    setMode: 'overview',   // overview | all-in-one | srs | learn | dictation | speaking | grammar | reading | dash
    homeSearch: '',
    homeCategory: 'all',

    // Flashcard carousel (overview / srs)
    fcWords: [],
    fcIndex: 0,
    fcFlipped: false,
    fcAutoPlay: false,
    fcMicResult: null,
    fcRecording: false,
    listFilter: 'all',     // all | new | learning | mastered | starred
    listSort: 'original',  // original | starred | weak

    // Learn MCQ
    learnMode: 'en-vi',    // en-vi | vi-en | audio
    learnItems: [],
    learnIndex: 0,
    learnSelected: null,
    learnScore: 0,

    // Dictation
    dictItems: [],
    dictIndex: 0,
    dictInput: '',
    dictResult: null,
    dictScore: 0,

    // Speaking (Set mode + Dedicated Custom Speaking Studio)
    spkItems: [],
    spkIndex: 0,
    spkStage: 'word',      // word | sentence
    spkRecording: false,
    spkGrading: false,
    spkResolved: null,     // resolved word-by-word IPA array for current set prompt
    spkResult: null,       // deep IPA report object
    spkTipPhoneme: null,   // clicked IPA phoneme coaching banner

    // Custom Speaking Studio (any word, phrase, or sentence)
    customSpkText: 'The compliance officer reviewed the receipt thoroughly.',
    customSpkResolved: null,
    customSpkLoadingIpa: false,
    customSpkRecording: false,
    customSpkGrading: false,
    customSpkResult: null,
    customSpkAudioBadge: '',

    // Grammar / Sentence Builder
    grmItems: [],
    grmIndex: 0,
    grmInput: '',
    grmBusy: false,
    grmResult: null,

    // Dynamic Set Reading
    setReading: null,
    setReadingAnswers: {},

    // All-in-One infinite loop
    aioWords: [],
    aioIndex: 0,
    aioStep: 0,            // 0: flashcard, 1: mcq, 2: dictation, 3: speaking
    aioFlipped: false,
    aioOptions: [],
    aioSelected: null,
    aioInput: '',
    aioFeedback: null,

    // Word Dash (Desert Dash style arcade)
    dashActive: false,
    dashOver: false,
    dashScore: 0,
    dashHearts: 3,
    dashStreak: 0,
    dashLane: 0,           // 0 top (JUMP), 1 bottom (RUN)
    dashTarget: null,
    dashChoices: [],       // [topWord, bottomWord]
    dashFeedback: '',

    // TOEIC R&L Lab + Timed Mini Test
    toeicSection: 'reading', // reading | listening
    readingTab: 'part5',
    listeningTab: 'part1',
    revealedScripts: {},
    playingId: null,
    examTimerSec: 0,
    examTimerRunning: false
  };
  let examTimerHandle = null;

  const viewRoot = document.getElementById('view-root');
  const toastEl = document.getElementById('toast');
  const dictPill = document.getElementById('dict-pill');
  const dictDrawer = document.getElementById('dict-drawer');
  const dictInput = document.getElementById('dict-input');
  const dictResults = document.getElementById('dict-results');
  const dictClose = document.getElementById('dict-close');
  const themeBtn = document.getElementById('theme-toggle-btn');

  let toastTimer = null;
  let autoPlayTimer = null;

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2600);
  }

  function clearAutoPlay() {
    if (autoPlayTimer) {
      clearTimeout(autoPlayTimer);
      autoPlayTimer = null;
    }
    ui.fcAutoPlay = false;
  }

  function applyTheme() {
    const theme = Store.getState().settings.theme || 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    if (themeBtn) {
      themeBtn.textContent = theme === 'dark' ? 'Chuyển giao diện Sáng' : 'Chuyển giao diện Tối';
    }
  }

  // Crisp inline SVG icons (zero raw emoji UI icons)
  const SVG = {
    speaker: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
    mic: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>`,
    star: filled => `<svg width="16" height="16" viewBox="0 0 24 24" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    play: `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"/></svg>`,
    stop: `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="1"/></svg>`,
    shuffle: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>`,
    back: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>`,
    mode: {
      aio: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8z"/></svg>`,
      srs: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
      learn: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
      dict: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="7" y1="9" x2="17" y2="9"/><line x1="7" y1="13" x2="13" y2="13"/></svg>`,
      speak: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/></svg>`,
      grammar: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
      read: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
      dash: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`
    }
  };

  function updateChrome() {
    applyTheme();
    const stats = Store.getStats();
    document.querySelectorAll('.nav-item').forEach(btn => {
      const current = btn.dataset.view === ui.view || (ui.view === 'set' && btn.dataset.view === 'home');
      if (current) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });

    const pill = document.getElementById('nav-due-pill');
    if (pill) {
      pill.textContent = stats.dueCount;
      pill.hidden = stats.dueCount === 0;
    }

    const streakEl = document.getElementById('sidebar-streak');
    const goalBar = document.getElementById('sidebar-goal-bar');
    const goalText = document.getElementById('sidebar-goal-text');
    if (streakEl) streakEl.textContent = `${stats.streak} ngày • ${stats.xp} XP`;
    const pct = Math.min(100, Math.round((stats.todayCount / Math.max(1, stats.dailyGoal)) * 100));
    if (goalBar) goalBar.style.width = `${pct}%`;
    if (goalText) goalText.textContent = `${stats.todayCount} / ${stats.dailyGoal} mục tiêu hôm nay`;
  }

  function shuffleArr(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function navigate(view) {
    TTS.stop();
    clearAutoPlay();
    ui.playingId = null;
    ui.view = view;
    if (view === 'srs') initGlobalSRS();
    if (view === 'speaking-studio' && !ui.customSpkResolved) loadCustomSpeakingIPA(ui.customSpkText);
    if (window.location.hash !== `#${view}`) history.replaceState(null, '', `#${view}`);
    render();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function openSet(setId, mode = 'overview') {
    const setObj = Store.getSetById(setId);
    if (!setObj) return;
    TTS.stop();
    clearAutoPlay();
    ui.view = 'set';
    ui.activeSetId = setId;
    ui.setMode = mode;
    ui.fcWords = [...setObj.words];
    ui.fcIndex = 0;
    ui.fcFlipped = false;
    ui.fcMicResult = null;
    ui.listFilter = 'all';
    ui.listSort = 'original';
    if (mode !== 'overview') initSetMode(setObj, mode);
    render();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function initSetMode(setObj, mode) {
    TTS.stop();
    clearAutoPlay();
    ui.setMode = mode;
    const words = setObj.words || [];
    if (!words.length) return;

    if (mode === 'srs') {
      const st = Store.getState().vocab;
      const now = Date.now();
      const due = words.filter(w => !st[w.id] || st[w.id].dueAt <= now);
      ui.fcWords = due.length ? due : [...words];
      ui.fcIndex = 0;
      ui.fcFlipped = false;
      ui.fcMicResult = null;
    } else if (mode === 'learn') {
      startLearnSession(words);
    } else if (mode === 'dictation') {
      ui.dictItems = shuffleArr(words).slice(0, Math.min(12, words.length));
      ui.dictIndex = 0;
      ui.dictInput = '';
      ui.dictResult = null;
      ui.dictScore = 0;
    } else if (mode === 'speaking') {
      ui.spkItems = shuffleArr(words).slice(0, Math.min(10, words.length));
      ui.spkIndex = 0;
      ui.spkStage = 'word';
      ui.spkResult = null;
    } else if (mode === 'grammar') {
      ui.grmItems = shuffleArr(words).slice(0, Math.min(8, words.length));
      ui.grmIndex = 0;
      ui.grmInput = '';
      ui.grmResult = null;
      ui.grmBusy = false;
    } else if (mode === 'reading') {
      const picked = shuffleArr(words).slice(0, Math.min(5, words.length));
      ui.setReading = AI.buildSetReadingLocally(setObj, picked);
      ui.setReadingAnswers = {};
    } else if (mode === 'all-in-one') {
      ui.aioWords = shuffleArr(words);
      ui.aioIndex = 0;
      setupAioStep(0);
    } else if (mode === 'dash') {
      startDashGame(words);
    }
  }

  /* ========================================================================
     1. HOME — 44 PDF LEARNING PATH SETS
     ======================================================================== */
  function renderHome() {
    const sets = window.TOEIC_SETS || [];
    const stats = Store.getStats();
    const categories = ['all', ...Array.from(new Set(sets.map(s => s.category)))];
    const q = ui.homeSearch.trim().toLowerCase();

    const filtered = sets.filter(s => {
      if (ui.homeCategory !== 'all' && s.category !== ui.homeCategory) return false;
      if (!q) return true;
      return s.title.toLowerCase().includes(q) ||
        s.titleEn.toLowerCase().includes(q) ||
        s.words.some(w => w.word.toLowerCase().includes(q) || w.meaning.toLowerCase().includes(q));
    });

    viewRoot.innerHTML = `
      <section class="hero-banner">
        <div style="flex: 1 1 420px;">
          <span class="hero-kicker">Phiên bản cá nhân kiểu OpenQuiz.AI • 100% Miễn phí</span>
          <h1 class="hero-title">Học từ vựng TOEIC. Rồi bật mic nói ngay.</h1>
          <p class="page-subtitle">Toàn bộ <strong>${sets.length} chủ đề (${stats.totalVocab.toLocaleString('vi-VN')} mục từ)</strong> từ file PDF của bạn — tích hợp Flashcard có Mic, SRS miễn phí, Dictation, Speaking, Grammar, Reading và Word Dash.</p>
          <div class="hero-stats-inline">
            <span>Đã thuộc: <strong>${stats.mastered}/${stats.totalVocab}</strong></span>
            <span>Chuỗi học: <strong>${stats.streak} ngày</strong></span>
            <span>Kỷ lục Word Dash: <strong>${stats.bestDashScore}</strong></span>
          </div>
        </div>
        <div style="display:flex; flex-direction:column; align-items:flex-end; gap: var(--space-3);">
          <div class="waveform-bars" aria-hidden="true">
            <span style="height:18px; animation-delay:0ms"></span>
            <span style="height:34px; animation-delay:120ms"></span>
            <span style="height:26px; animation-delay:240ms"></span>
            <span style="height:42px; animation-delay:360ms"></span>
            <span style="height:22px; animation-delay:480ms"></span>
            <span style="height:36px; animation-delay:600ms"></span>
            <span style="height:16px; animation-delay:720ms"></span>
          </div>
          <div style="display:flex; gap: var(--space-2); flex-wrap:wrap;">
            <button class="btn btn-primary" data-action="open-set" data-set="set-01">Bắt đầu chủ đề 01</button>
            <button class="btn btn-secondary" data-action="go-view" data-target="srs">Ôn SRS (${stats.dueCount})</button>
          </div>
        </div>
      </section>

      <div class="toolbar">
        <input id="home-search-input" class="input" type="search" placeholder="Tìm chủ đề (Contracts, Banking...) hoặc gõ bất kỳ từ nào trong file PDF..." value="${esc(ui.homeSearch)}" aria-label="Tìm chủ đề hoặc từ vựng TOEIC" />
      </div>

      <div class="pill-row" role="group" aria-label="Lọc theo nhóm chủ đề">
        ${categories.map(cat => `
          <button class="filter-pill ${ui.homeCategory === cat ? 'is-active' : ''}" aria-pressed="${ui.homeCategory === cat}" data-action="home-cat" data-cat="${esc(cat)}">
            ${cat === 'all' ? `Tất cả (${sets.length})` : esc(cat)}
          </button>
        `).join('')}
      </div>

      <div class="sets-grid">
        ${filtered.length ? filtered.map(s => {
          const p = Store.getSetProgress(s);
          return `
            <button class="set-card" data-action="open-set" data-set="${s.id}">
              <div class="set-card-top">
                <span class="set-num">CHỦ ĐỀ ${String(s.index).padStart(2, '0')}</span>
                <span class="badge badge-neutral">${s.count} từ</span>
              </div>
              <div>
                <h2 class="set-title">${esc(s.title)}</h2>
                <div class="set-title-en">${esc(s.titleEn)}</div>
              </div>
              <div style="margin-top:auto;">
                <div style="display:flex; justify-content:space-between; font-size:0.78rem; color:var(--text-muted); margin-bottom:6px;">
                  <span>${p.mastered}/${p.total} đã thuộc</span>
                  <span>${p.pct}%</span>
                </div>
                <div class="progress-track"><div class="progress-fill ${p.pct >= 80 ? 'success' : ''}" style="width:${p.pct}%"></div></div>
              </div>
            </button>
          `;
        }).join('') : `
          <div class="empty-state" style="grid-column: 1 / -1;">
            <h3>Không tìm thấy chủ đề phù hợp</h3>
            <p>Thử từ khóa ngắn hơn hoặc mở nút “Từ điển PDF” ở góc dưới bên phải để tra nhanh từng từ.</p>
          </div>
        `}
      </div>
    `;
  }

  /* ========================================================================
     2. STUDY SET WORKSPACE (OPENQUIZ 8-MODE LAUNCHER + INLINE FLASHCARDS)
     ======================================================================== */
  function renderSetWorkspace() {
    const setObj = Store.getSetById(ui.activeSetId);
    if (!setObj) { navigate('home'); return; }
    const prog = Store.getSetProgress(setObj);

    const modes = [
      { id: 'all-in-one', label: 'All-in-One', sub: 'Vòng lặp tổng hợp 4 kỹ năng', icon: SVG.mode.aio, extra: '<span class="mode-badge-inf">∞</span>' },
      { id: 'srs', label: 'Spaced Repetition', sub: 'Ôn lặp lại ngắt quãng 4 mức (Free)', icon: SVG.mode.srs },
      { id: 'speaking', label: 'Speaking (Mic)', sub: 'Nói & chấm phát âm từng từ', icon: SVG.mode.speak },
      { id: 'grammar', label: 'Grammar (Đặt câu)', sub: 'Dùng từ viết câu & chấm sửa lỗi', icon: SVG.mode.grammar },
      { id: 'reading', label: 'Reading (Bộ từ)', sub: 'Đoạn văn công sở + Audio + Câu hỏi', icon: SVG.mode.read },
      { id: 'learn', label: 'Learn (Trắc nghiệm)', sub: 'Anh–Việt, Việt–Anh, Nghe chọn từ', icon: SVG.mode.learn },
      { id: 'dictation', label: 'Dictation', sub: 'Nghe 1.0x / 0.75x & chép chính tả', icon: SVG.mode.dict },
      { id: 'dash', label: 'Word Dash', sub: 'Game phản xạ 2 làn (kiểu Desert Dash)', icon: SVG.mode.dash }
    ];

    let stageHtml = '';
    if (!setObj.words.length) {
      stageHtml = `<div class="empty-state"><h3>Chưa có từ nào trong bộ này</h3><p>Hãy gắn sao hoặc luyện tập các chủ đề PDF để thêm từ vào đây.</p></div>`;
    } else if (ui.setMode === 'overview') {
      stageHtml = renderInlineFlashcard(setObj, false) + renderSetWordList(setObj);
    } else if (ui.setMode === 'srs') {
      stageHtml = renderInlineFlashcard(setObj, true);
    } else if (ui.setMode === 'learn') {
      stageHtml = renderLearnStage();
    } else if (ui.setMode === 'dictation') {
      stageHtml = renderDictationStage();
    } else if (ui.setMode === 'speaking') {
      stageHtml = renderSpeakingStage();
    } else if (ui.setMode === 'grammar') {
      stageHtml = renderGrammarStage();
    } else if (ui.setMode === 'reading') {
      stageHtml = renderSetReadingStage();
    } else if (ui.setMode === 'all-in-one') {
      stageHtml = renderAllInOneStage();
    } else if (ui.setMode === 'dash') {
      stageHtml = renderWordDashStage();
    }

    viewRoot.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:var(--space-2); margin-bottom:var(--space-4); flex-wrap:wrap;">
        <button class="btn btn-secondary btn-sm" data-action="${ui.setMode === 'overview' ? 'back-home' : 'set-mode'}" data-mode="overview">
          ${SVG.back} ${ui.setMode === 'overview' ? 'Quay lại Lộ trình PDF' : 'Về Flashcard & Danh sách từ'}
        </button>
        <div style="display:flex; gap:var(--space-2); align-items:center; flex-wrap:wrap;">
          <span class="badge badge-primary">${prog.mastered}/${prog.total} đã thuộc (${prog.pct}%)</span>
          ${setObj.isCustom ? `<button class="btn btn-secondary btn-sm" data-action="share-custom-set" data-id="${setObj.id}">Chia sẻ link bộ từ</button>` : ''}
          ${setObj.isCustom ? `<button class="btn btn-danger btn-sm" data-action="delete-custom-set" data-id="${setObj.id}">Xóa bộ từ</button>` : ''}
        </div>
      </div>

      <header class="page-header" style="margin-bottom: var(--space-4);">
        <div>
          <h1>${esc(setObj.title)} <span style="color:var(--text-muted); font-weight:500;">• ${esc(setObj.titleEn)}</span></h1>
          <p class="page-subtitle">${esc(setObj.category)} • ${setObj.count} từ vựng chuẩn PDF TOEIC</p>
        </div>
      </header>

      <div class="progress-track" style="margin-bottom: var(--space-5);">
        <div class="progress-fill ${prog.pct >= 80 ? 'success' : ''}" style="width:${prog.pct}%"></div>
      </div>

      <section class="mode-launcher" aria-label="8 chế độ học theo phong cách OpenQuiz.AI">
        ${modes.map(m => `
          <button class="mode-tile ${ui.setMode === m.id ? 'is-active' : ''}" data-action="set-mode" data-mode="${m.id}">
            ${m.icon}
            <div>
              <span>${m.label}</span>
              <span class="mode-tile-sub">${m.sub}</span>
            </div>
            ${m.extra || ''}
          </button>
        `).join('')}
      </section>

      ${stageHtml}
    `;
  }

  // OpenQuiz-style Mic-First Flashcard Carousel (used in Overview, Set SRS, and Global SRS)
  function renderInlineFlashcard(setObj, isSrsMode) {
    if (!ui.fcWords.length || ui.fcIndex >= ui.fcWords.length) {
      return `
        <div class="empty-state" style="margin-bottom: var(--space-6);">
          <h2>Hoàn thành phiên ôn Flashcard!</h2>
          <p>Bạn đã đi qua toàn bộ thẻ trong hàng đợi. Hệ thống SRS đã lưu lịch ôn tối ưu.</p>
          <button class="btn btn-primary" data-action="fc-restart">Học lại từ đầu</button>
        </div>
      `;
    }

    const card = ui.fcWords[ui.fcIndex];
    const rec = Store.getState().vocab[card.id];
    const isFav = Boolean(rec?.favorite);
    const statusBadge = !rec ? '<span class="badge badge-neutral">Chưa học</span>'
      : rec.status === 'mastered' ? '<span class="badge badge-success">Đã thuộc</span>'
      : '<span class="badge badge-warm">Đang học</span>';

    const micHtml = ui.fcMicResult ? `
      <div class="diff-box" style="margin-top:var(--space-3); text-align:left;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:var(--space-2);">
          <span>Bạn đã nói: <strong>“${esc(ui.fcMicResult.spoken)}”</strong></span>
          <span class="badge ${ui.fcMicResult.pct >= 80 ? 'badge-success' : 'badge-warm'}">${ui.fcMicResult.pct}% khớp</span>
        </div>
      </div>
    ` : '';

    return `
      <section class="flashcard-stage" aria-label="Thẻ ghi nhớ Flashcard">
        <div class="flashcard" data-action="fc-flip" tabindex="0" role="button" aria-label="Nhấp hoặc nhấn Space để lật thẻ">
          <div class="fc-top">
            <div style="display:flex; gap:var(--space-2); align-items:center; flex-wrap:wrap;">
              <span class="badge badge-primary">${esc(card.topicVi || setObj?.title || '')}</span>
              ${statusBadge}
            </div>
            <div style="display:flex; gap:var(--space-1);">
              <button class="btn btn-ghost btn-icon" data-action="speak-word" data-text="${esc(card.word)}" aria-label="Phát âm từ ${esc(card.word)}">${SVG.speaker}</button>
              <button class="btn btn-ghost btn-icon" data-action="toggle-fav" data-id="${card.id}" aria-label="${isFav ? 'Bỏ sao' : 'Gắn sao'}" style="color:${isFav ? 'var(--accent-warm)' : 'var(--text-muted)'};">${SVG.star(isFav)}</button>
            </div>
          </div>

          <div class="fc-word-wrap">
            <h2 class="fc-word">${esc(card.word)} <span style="font-size:1rem; font-weight:500; color:var(--text-muted);">(${esc(card.pos)})</span></h2>
            <div class="fc-ipa">${esc(card.ipa)}</div>

            <div class="fc-mic-row">
              <button class="mic-btn" data-action="speak-word" data-text="${esc(card.word)}">${SVG.speaker} Nghe chuẩn</button>
              <button class="mic-btn ${ui.fcRecording ? 'recording' : ''}" data-action="fc-mic" data-word="${esc(card.word)}">
                ${SVG.mic} ${ui.fcRecording ? 'Đang nghe...' : 'Bật Mic nói thử'}
              </button>
            </div>
            ${micHtml}
          </div>

          ${ui.fcFlipped ? `
            <div class="fc-back">
              <p class="fc-meaning">${esc(card.meaning)}</p>
              <p class="fc-example">
                “${esc(card.example)}”
                <button class="btn btn-ghost btn-sm" style="min-height:28px; padding:0 8px;" data-action="speak-word" data-text="${esc(card.example)}" aria-label="Nghe ví dụ">${SVG.speaker}</button>
              </p>
            </div>
          ` : `<p class="fc-hint">Nhấp thẻ hoặc nhấn <strong>Space</strong> để lật xem nghĩa • Phím <strong>← / →</strong> chuyển thẻ</p>`}
        </div>

        ${isSrsMode ? (ui.fcFlipped ? `
          <div class="srs-grid-4">
            <button class="srs-btn again" data-action="fc-rate" data-quality="again"><strong>1. Again</strong><span>5 phút</span></button>
            <button class="srs-btn hard" data-action="fc-rate" data-quality="hard"><strong>2. Hard</strong><span>12 giờ</span></button>
            <button class="srs-btn good" data-action="fc-rate" data-quality="good"><strong>3. Good</strong><span>1–4 ngày</span></button>
            <button class="srs-btn easy" data-action="fc-rate" data-quality="easy"><strong>4. Easy</strong><span>4+ ngày</span></button>
          </div>
        ` : '') : `
          <div class="fc-pager">
            <button class="btn btn-secondary btn-sm" data-action="fc-autoplay">
              ${ui.fcAutoPlay ? SVG.stop + ' Dừng tự phát' : SVG.play + ' Tự phát'}
            </button>
            <div class="fc-pager-center">
              <button class="btn btn-secondary btn-icon" data-action="fc-prev" aria-label="Thẻ trước">←</button>
              <span>${ui.fcIndex + 1} / ${ui.fcWords.length}</span>
              <button class="btn btn-secondary btn-icon" data-action="fc-next" aria-label="Thẻ tiếp theo">→</button>
            </div>
            <button class="btn btn-secondary btn-sm" data-action="fc-shuffle">${SVG.shuffle} Trộn</button>
          </div>
        `}
      </section>
    `;
  }

  function renderSetWordList(setObj) {
    const st = Store.getState().vocab;
    let list = [...setObj.words];

    if (ui.listFilter === 'new') list = list.filter(w => !st[w.id]);
    else if (ui.listFilter === 'learning') list = list.filter(w => st[w.id]?.status === 'learning');
    else if (ui.listFilter === 'mastered') list = list.filter(w => st[w.id]?.status === 'mastered');
    else if (ui.listFilter === 'starred') list = list.filter(w => st[w.id]?.favorite);

    if (ui.listSort === 'starred') {
      list.sort((a, b) => Number(Boolean(st[b.id]?.favorite)) - Number(Boolean(st[a.id]?.favorite)));
    } else if (ui.listSort === 'weak') {
      list.sort((a, b) => (st[b.id]?.wrongCount || 0) - (st[a.id]?.wrongCount || 0));
    }

    return `
      <section style="margin-top: var(--space-6);">
        <div class="toolbar" style="justify-content:space-between;">
          <div class="pill-row" style="margin-bottom:0;">
            ${[
              ['all', 'Tất cả'],
              ['new', 'Chưa học'],
              ['learning', 'Đang học'],
              ['mastered', 'Đã thuộc'],
              ['starred', 'Đã gắn sao']
            ].map(([k, lbl]) => `
              <button class="filter-pill ${ui.listFilter === k ? 'is-active' : ''}" data-action="list-filter" data-val="${k}">${lbl}</button>
            `).join('')}
          </div>
          <select id="list-sort-select" class="select" style="min-height:38px;" aria-label="Sắp xếp danh sách từ">
            <option value="original" ${ui.listSort === 'original' ? 'selected' : ''}>Thứ tự gốc PDF</option>
            <option value="starred" ${ui.listSort === 'starred' ? 'selected' : ''}>Ưu tiên gắn sao</option>
            <option value="weak" ${ui.listSort === 'weak' ? 'selected' : ''}>Ưu tiên từ hay sai</option>
          </select>
        </div>

        <div class="vocab-list">
          ${list.length ? list.map(w => {
            const rec = st[w.id];
            const fav = Boolean(rec?.favorite);
            const badge = !rec ? '<span class="badge badge-neutral">Chưa học</span>'
              : rec.status === 'mastered' ? '<span class="badge badge-success">Đã thuộc</span>'
              : '<span class="badge badge-warm">Đang học</span>';
            return `
              <article class="vocab-row">
                <div class="vocab-row-main">
                  <div class="vocab-head">
                    <span class="vocab-term">${esc(w.word)}</span>
                    <span class="vocab-ipa">(${esc(w.pos)}) ${esc(w.ipa)}</span>
                    ${badge}
                    ${rec?.wrongCount ? `<span class="badge badge-danger">Sai ${rec.wrongCount}</span>` : ''}
                  </div>
                  <p class="vocab-meaning">${esc(w.meaning)}</p>
                </div>
                <div class="vocab-row-actions">
                  <button class="btn btn-ghost btn-icon" data-action="speak-word" data-text="${esc(w.word)}" aria-label="Phát âm ${esc(w.word)}">${SVG.speaker}</button>
                  <button class="btn btn-ghost btn-icon" data-action="toggle-fav" data-id="${w.id}" aria-label="Gắn sao" style="color:${fav ? 'var(--accent-warm)' : 'var(--text-muted)'};">${SVG.star(fav)}</button>
                </div>
              </article>
            `;
          }).join('') : `<div class="empty-state"><p>Không có từ nào trong bộ lọc này.</p></div>`}
        </div>
      </section>
    `;
  }

  /* ========================================================================
     STUDY MODES: LEARN, DICTATION, SPEAKING, GRAMMAR, READING, ALL-IN-ONE, WORD DASH
     ======================================================================== */
  function startLearnSession(words) {
    const allPool = Store.getAllWords();
    const chosen = shuffleArr(words).slice(0, Math.min(10, words.length));
    ui.learnItems = chosen.map(target => {
      const distPool = words.length >= 4 ? words : allPool;
      const distractors = shuffleArr(distPool.filter(w => w.id !== target.id && w.meaning !== target.meaning)).slice(0, 3);
      return { target, options: shuffleArr([target, ...distractors]) };
    });
    ui.learnIndex = 0;
    ui.learnSelected = null;
    ui.learnScore = 0;
  }

  function renderLearnStage() {
    if (!ui.learnItems.length) return '';
    if (ui.learnIndex >= ui.learnItems.length) {
      const pct = Math.round((ui.learnScore / ui.learnItems.length) * 100);
      return `
        <div class="empty-state">
          <h2>Hoàn thành Learn: ${ui.learnScore}/${ui.learnItems.length} (${pct}%)</h2>
          <p>Các câu sai đã tự động được xếp lịch ôn lại sớm trong SRS.</p>
          <button class="btn btn-primary" data-action="learn-restart">Làm vòng mới</button>
        </div>
      `;
    }

    const item = ui.learnItems[ui.learnIndex];
    const t = item.target;
    const answered = ui.learnSelected !== null;
    const isCorrect = answered && item.options[ui.learnSelected]?.id === t.id;

    return `
      <div class="question-card" style="max-width:720px; margin:0 auto;">
        <div class="question-meta">
          <span class="badge badge-primary">Learn • Câu ${ui.learnIndex + 1}/${ui.learnItems.length}</span>
          <select id="learn-mode-select" class="select" style="min-height:34px; font-size:0.84rem;" aria-label="Chế độ trắc nghiệm">
            <option value="en-vi" ${ui.learnMode === 'en-vi' ? 'selected' : ''}>Anh → Nghĩa Việt</option>
            <option value="vi-en" ${ui.learnMode === 'vi-en' ? 'selected' : ''}>Việt → Từ tiếng Anh</option>
            <option value="audio" ${ui.learnMode === 'audio' ? 'selected' : ''}>Nghe âm thanh → Chọn nghĩa</option>
          </select>
        </div>

        ${ui.learnMode === 'audio' ? `
          <div class="audio-bar">
            <button class="btn btn-primary btn-sm" data-action="speak-word" data-text="${esc(t.word)}">${SVG.speaker} Phát âm thanh</button>
            <span class="audio-status">Nghe từ tiếng Anh và chọn nghĩa đúng bên dưới</span>
          </div>
        ` : `
          <div style="display:flex; justify-content:space-between; align-items:center; gap:var(--space-2);">
            <p class="question-stem">${ui.learnMode === 'vi-en' ? `Từ tiếng Anh nào có nghĩa là: “${esc(t.meaning)}”?` : `${esc(t.word)} (${esc(t.pos)}) ${esc(t.ipa)}`}</p>
            ${ui.learnMode === 'en-vi' ? `<button class="btn btn-ghost btn-icon" data-action="speak-word" data-text="${esc(t.word)}" aria-label="Phát âm">${SVG.speaker}</button>` : ''}
          </div>
        `}

        <div class="option-list">
          ${item.options.map((opt, idx) => {
            let cls = 'option-btn';
            if (answered) {
              if (opt.id === t.id) cls += ' correct';
              else if (idx === ui.learnSelected) cls += ' wrong';
            }
            const label = ui.learnMode === 'vi-en' ? `${opt.word} (${opt.pos}) ${opt.ipa}` : opt.meaning;
            return `
              <button class="${cls}" data-action="learn-pick" data-idx="${idx}" ${answered ? 'disabled' : ''}>
                <span class="option-key">${String.fromCharCode(65 + idx)}</span>
                <span>${esc(label)}</span>
              </button>
            `;
          }).join('')}
        </div>

        ${answered ? `
          <div class="explanation-box ${isCorrect ? 'is-correct' : 'is-wrong'}">
            <strong>${isCorrect ? 'Chính xác! +12 XP' : 'Chưa đúng.'}</strong>
            ${esc(t.word)} ${esc(t.ipa)} — ${esc(t.meaning)}
          </div>
          <div style="margin-top:var(--space-4); text-align:right;">
            <button class="btn btn-primary" data-action="learn-next">Tiếp theo →</button>
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderDictationStage() {
    if (!ui.dictItems.length) return '';
    if (ui.dictIndex >= ui.dictItems.length) {
      return `
        <div class="empty-state">
          <h2>Hoàn thành Dictation: ${ui.dictScore}/${ui.dictItems.length} đúng tuyệt đối</h2>
          <p>Nghe chép chính tả giúp bạn bắt âm nhanh trong TOEIC Listening Part 1–4.</p>
          <button class="btn btn-primary" data-action="set-mode" data-mode="dictation">Luyện vòng mới</button>
        </div>
      `;
    }

    const t = ui.dictItems[ui.dictIndex];
    const r = ui.dictResult;
    return `
      <div class="question-card" style="max-width:720px; margin:0 auto;">
        <div class="question-meta">
          <span class="badge badge-primary">Dictation • Từ ${ui.dictIndex + 1}/${ui.dictItems.length}</span>
          <span class="badge badge-neutral">Đúng: ${ui.dictScore}</span>
        </div>

        <div class="audio-bar">
          <button class="btn btn-primary btn-sm" data-action="speak-word" data-text="${esc(t.word)}">${SVG.speaker} Nghe chuẩn (1.0x)</button>
          <button class="btn btn-secondary btn-sm" data-action="speak-slow" data-text="${esc(t.word)}">Nghe chậm (0.75x)</button>
          <span class="audio-status">Gợi ý nghĩa: <strong>${esc(t.meaning)}</strong> (${esc(t.pos)})</span>
        </div>

        <form id="dictation-form" class="toolbar" style="margin-bottom:0;">
          <input id="dictation-input" class="input" type="text" autocomplete="off" spellcheck="false" placeholder="Gõ chính xác từ tiếng Anh bạn nghe được..." value="${esc(ui.dictInput)}" ${r ? 'disabled' : ''} />
          ${!r ? `<button class="btn btn-primary" type="submit">Kiểm tra</button>` : `<button class="btn btn-primary" type="button" data-action="dict-next">Từ tiếp theo →</button>`}
        </form>

        ${r ? `
          <div class="explanation-box ${r.exact ? 'is-correct' : 'is-wrong'}">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
              <strong>${r.exact ? 'Chính xác 100%!' : `Khớp ${r.pct}% — Chưa chính xác hoàn toàn`}</strong>
              <span class="badge ${r.exact ? 'badge-success' : 'badge-danger'}">${r.pct}%</span>
            </div>
            <div>Đáp án chuẩn: <strong>${esc(t.word)}</strong> <span class="vocab-ipa">${esc(t.ipa)}</span></div>
            ${!r.exact ? `<div style="margin-top:4px;">Bạn đã nhập: <span class="wavy-miss">${esc(ui.dictInput || '(trống)')}</span></div>` : ''}
          </div>
        ` : ''}
      </div>
    `;
  }

  // Shared helper: render interactive IPA phoneme breakdown cards + phoneme coaching popover
  function renderIpaBreakdownCards(resolvedWords, reportWords) {
    if (!resolvedWords || !resolvedWords.length) return '';
    return `
      <div class="ipa-word-grid" aria-label="Phân tích từng âm vị IPA">
        ${resolvedWords.map((tw, wi) => {
          const rWord = reportWords ? reportWords[wi] : null;
          const phList = rWord?.phonemes || tw.phonemes || [];
          const scoreBadge = rWord
            ? `<span class="badge ${rWord.score >= 85 ? 'badge-success' : rWord.score >= 60 ? 'badge-warm' : 'badge-danger'}">${rWord.score}%</span>`
            : `<button class="btn btn-ghost btn-sm" style="min-height:26px; padding:0 6px;" data-action="speak-word" data-text="${esc(tw.word)}" aria-label="Nghe từ ${esc(tw.word)}">${SVG.speaker}</button>`;

          return `
            <div class="ipa-word-chip">
              <div class="ipa-word-chip-head">
                <span>${esc(tw.word)}</span>
                ${scoreBadge}
              </div>
              <div class="ipa-phoneme-row">
                <span style="color:var(--text-muted);">/</span>
                ${phList.map(ph => {
                  if (ph.isStress) return `<span class="ph-pill stress" title="Trọng âm">${esc(ph.symbol)}</span>`;
                  const stCls = ph.status === 'ok' ? 'ok' : ph.status === 'warn' ? 'warn' : ph.status === 'miss' ? 'miss' : '';
                  const titleText = ph.actual ? `Nghe được: ${ph.actual} — Nhấn để xem cách đọc âm /${ph.symbol}/` : `Nhấn để xem hướng dẫn khẩu hình âm /${ph.symbol}/`;
                  return `<button type="button" class="ph-pill ${stCls}" data-action="inspect-phoneme" data-sym="${esc(ph.symbol)}" title="${esc(titleText)}">${esc(ph.symbol)}</button>`;
                }).join('')}
                <span style="color:var(--text-muted);">/</span>
              </div>
              <div style="font-size:0.72rem; color:var(--text-muted);">
                ${rWord && rWord.spokenWord && rWord.spokenWord !== tw.word.toLowerCase()
                  ? `Nghe thành: <strong>${esc(rWord.spokenWord)}</strong>`
                  : esc(tw.source || '')}
              </div>
            </div>
          `;
        }).join('')}
      </div>
      ${ui.spkTipPhoneme ? `
        <div class="coach-item" style="margin-bottom:var(--space-3);">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong>Hướng dẫn khẩu hình âm /${esc(ui.spkTipPhoneme)}/</strong>
            <button class="btn btn-ghost btn-sm" style="min-height:28px;" data-action="close-phoneme-tip">Đóng</button>
          </div>
          <p style="margin:6px 0 0; color:var(--text-secondary);">${esc(AI.IPA_COACH[ui.spkTipPhoneme] || 'Hãy nghe bản mẫu tốc độ 0.75x và lặp lại từng âm tiết chậm rãi.')}</p>
        </div>
      ` : ''}
    `;
  }

  // Shared helper: render full 4-part rubric, own-voice replay, phoneme-by-phoneme IPA matrix, and Vietnamese coaching
  function renderDetailedSpeakingReport(res, targetText) {
    if (!res) return '';
    const b = res.breakdown || { phonemeScore: 0, endingScore: 0, stressScore: 0, fluencyScore: 0 };
    const engineLabel = res.engine === 'gemini-audio'
      ? 'Gemini Audio AI (Nghe trực tiếp file ghi âm)'
      : 'Bộ phân tích âm vị IPA cục bộ';

    return `
      <div class="diff-box" style="margin-top:var(--space-4);">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:var(--space-2);">
          <div>
            <strong style="font-size:1.05rem;">Điểm phát âm IPA: ${res.overallScore}/100</strong>
            <div style="font-size:0.84rem; color:var(--text-secondary); margin-top:2px;">${esc(res.summary)}</div>
          </div>
          <div style="display:flex; gap:var(--space-2); align-items:center; flex-wrap:wrap;">
            <span class="badge ${res.overallScore >= 85 ? 'badge-success' : res.overallScore >= 65 ? 'badge-warm' : 'badge-danger'}">${res.overallScore}/100</span>
            <span class="badge badge-primary">${esc(engineLabel)}</span>
          </div>
        </div>

        <div class="rubric-grid">
          <div class="rubric-item">
            <div class="rubric-head"><span>Âm vị IPA</span><strong>${b.phonemeScore}/40</strong></div>
            <div class="progress-track"><div class="progress-fill ${b.phonemeScore >= 32 ? 'success' : ''}" style="width:${Math.round((b.phonemeScore / 40) * 100)}%"></div></div>
          </div>
          <div class="rubric-item">
            <div class="rubric-head"><span>Âm cuối &amp; Phụ âm</span><strong>${b.endingScore}/25</strong></div>
            <div class="progress-track"><div class="progress-fill ${b.endingScore >= 20 ? 'success' : ''}" style="width:${Math.round((b.endingScore / 25) * 100)}%"></div></div>
          </div>
          <div class="rubric-item">
            <div class="rubric-head"><span>Trọng âm &amp; Nhịp</span><strong>${b.stressScore}/20</strong></div>
            <div class="progress-track"><div class="progress-fill ${b.stressScore >= 16 ? 'success' : ''}" style="width:${Math.round((b.stressScore / 20) * 100)}%"></div></div>
          </div>
          <div class="rubric-item">
            <div class="rubric-head"><span>Độ rõ &amp; Khớp từ</span><strong>${b.fluencyScore}/15</strong></div>
            <div class="progress-track"><div class="progress-fill ${b.fluencyScore >= 12 ? 'success' : ''}" style="width:${Math.round((b.fluencyScore / 15) * 100)}%"></div></div>
          </div>
        </div>

        <div class="audio-compare-row">
          <div style="flex:1 1 200px; font-size:0.86rem;">
            <div>Hệ thống nhận diện: <strong>“${esc(res.spokenText || '')}”</strong> ${res.confidencePct ? `<span class="mini-label">(độ rõ ${res.confidencePct}%)</span>` : ''}</div>
            <div style="margin-top:4px; font-size:0.78rem; color:var(--text-muted);">Màu IPA: <span class="word-ok">Xanh = chuẩn</span> • <span class="wavy-warn">Vàng = gần đúng/chưa rõ</span> • <span class="wavy-miss">Đỏ = sai hoặc nuốt âm</span> (bấm từng âm để xem cách sửa)</div>
          </div>
          <div style="display:flex; gap:var(--space-2); align-items:center; flex-wrap:wrap;">
            <button class="btn btn-secondary btn-sm" data-action="speak-word" data-text="${esc(targetText)}">${SVG.speaker} Nghe mẫu</button>
            ${res.audioUrl ? `<audio controls src="${res.audioUrl}" aria-label="Nghe lại giọng nói của bạn"></audio>` : ''}
          </div>
        </div>

        ${renderIpaBreakdownCards(res.words, res.words)}

        <div style="margin-top:var(--space-4);">
          <h3>Nhận xét sửa lỗi chi tiết từng âm IPA</h3>
          <div class="coach-list">
            ${(res.coaching || []).map(c => `
              <div class="coach-item">
                <div style="display:flex; gap:var(--space-2); align-items:center; margin-bottom:4px; flex-wrap:wrap;">
                  <span class="badge badge-warm">${esc(c.tag)}</span>
                  <strong style="font-size:0.85rem;">${esc(c.words)}</strong>
                </div>
                <div style="color:var(--text-secondary);">${esc(c.tip)}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  function renderSpeakingStage() {
    if (!ui.spkItems.length) return '';
    if (ui.spkIndex >= ui.spkItems.length) {
      return `
        <div class="empty-state">
          <h2>Hoàn thành phiên Speaking IPA!</h2>
          <p>Bạn đã luyện phát âm chuẩn IPA cho ${ui.spkItems.length} từ TOEIC trong chủ đề này.</p>
          <button class="btn btn-primary" data-action="set-mode" data-mode="speaking">Luyện nói vòng mới</button>
        </div>
      `;
    }

    const t = ui.spkItems[ui.spkIndex];
    const targetText = ui.spkStage === 'sentence' ? t.example : t.word;
    const res = ui.spkResult;
    const micSupported = AI.isMicSupported();
    const previewWords = ui.spkResolved || [{
      word: t.word, ipa: t.ipa, source: 'PDF TOEIC', phonemes: AI.tokenizeIPA(t.ipa)
    }];

    return `
      <div class="question-card" style="max-width:820px; margin:0 auto;">
        <div class="question-meta">
          <span class="badge badge-primary">Speaking IPA • ${ui.spkIndex + 1}/${ui.spkItems.length}</span>
          <div style="display:flex; gap:var(--space-2); align-items:center; flex-wrap:wrap;">
            <div class="tabs" style="margin-bottom:0;">
              <button class="tab-btn" aria-selected="${ui.spkStage === 'word'}" data-action="spk-stage" data-stage="word">Đọc từ</button>
              <button class="tab-btn" aria-selected="${ui.spkStage === 'sentence'}" data-action="spk-stage" data-stage="sentence">Đọc câu TOEIC</button>
            </div>
            <button class="btn btn-secondary btn-sm" data-action="go-view" data-target="speaking-studio">Tự nhập câu bất kỳ →</button>
          </div>
        </div>

        ${!micSupported ? `
          <div class="diff-box" style="margin-top:0; margin-bottom:var(--space-4); border-color:var(--accent-warm);">
            Trình duyệt hiện tại không hỗ trợ nhận diện giọng nói (hãy mở bằng <strong>Chrome</strong> hoặc <strong>Edge</strong>). Bạn vẫn có thể nghe giọng bản ngữ từ điển và bấm vào từng âm vị IPA để học khẩu hình.
          </div>
        ` : ''}

        <div style="text-align:center; padding: var(--space-4) 0;">
          <div style="font-size:0.84rem; color:var(--text-muted); margin-bottom:var(--space-2);">Nghe giọng chuẩn từ điển rồi bật Mic đọc theo:</div>
          <h2 style="font-size:${ui.spkStage === 'word' ? '2rem' : '1.3rem'}; margin:0;">${esc(targetText)}</h2>
          <div class="fc-ipa">${esc(t.ipa)} • ${esc(t.meaning)}</div>

          <div class="fc-mic-row" style="margin-top:var(--space-4); flex-wrap:wrap;">
            <button class="mic-btn" data-action="speak-word" data-text="${esc(targetText)}">${SVG.speaker} Nghe chuẩn (1.0x)</button>
            <button class="mic-btn" data-action="speak-slow" data-text="${esc(targetText)}">Nghe chậm (0.75x)</button>
            ${ui.spkRecording ? `
              <button class="mic-btn recording" data-action="stop-mic-now">${SVG.stop} Dừng &amp; Chấm ngay</button>
            ` : `
              <button class="mic-btn" data-action="spk-record" ${!micSupported || ui.spkGrading ? 'disabled' : ''}>
                ${SVG.mic} ${ui.spkGrading ? 'Đang chấm từng âm IPA...' : 'Bật Mic & Chấm IPA'}
              </button>
            `}
          </div>
          ${ui.spkRecording ? `
            <div class="mic-meter-box">
              <div class="progress-track"><div id="live-mic-bar" class="progress-fill" style="width:8%"></div></div>
              <div id="live-mic-interim" class="mini-sub">Đang thu âm... hãy đọc rõ vào micro</div>
            </div>
          ` : ''}
        </div>

        ${!res ? renderIpaBreakdownCards(previewWords, null) : renderDetailedSpeakingReport(res, targetText)}

        <div style="display:flex; justify-content:flex-end; margin-top:var(--space-4);">
          <button class="btn btn-primary" data-action="spk-next">Từ tiếp theo →</button>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     DEDICATED SPEAKING IPA STUDIO (ANY WORD, PHRASE, OR SENTENCE + 44 PDF SETS)
     ======================================================================== */
  async function loadCustomSpeakingIPA(text) {
    const clean = String(text || '').trim();
    if (!clean) return;
    ui.customSpkText = clean;
    ui.customSpkLoadingIpa = true;
    ui.customSpkResult = null;
    render();
    ui.customSpkResolved = await AI.resolvePhraseIPA(clean);
    ui.customSpkLoadingIpa = false;
    render();
  }

  function renderSpeakingStudio() {
    const settings = Store.getState().settings;
    const hasGemini = Boolean(settings.geminiApiKey?.trim());
    const micSupported = AI.isMicSupported();
    const presets = [
      { label: 'Résumé (CV)', text: 'résumé' },
      { label: 'Receipt (âm p câm)', text: 'receipt' },
      { label: 'Mortgage (âm t câm)', text: 'mortgage' },
      { label: 'Thoroughly (âm /θ/)', text: 'thoroughly' },
      { label: 'Câu TOEIC mẫu', text: 'The compliance officer reviewed the receipt thoroughly.' },
      { label: 'Câu giao tiếp văn phòng', text: 'Could we reschedule the conference for Thursday afternoon?' }
    ];

    viewRoot.innerHTML = `
      <header class="page-header">
        <div>
          <h1>Phòng Luyện Nói &amp; Soi Phiên Âm IPA</h1>
          <p class="page-subtitle">Phát âm bằng <strong>giọng bản ngữ từ điển chính thống (US/UK)</strong>, soi từng âm vị IPA và chấm điểm chi tiết cho mọi từ, cụm từ hoặc câu bất kỳ.</p>
        </div>
        <div style="display:flex; gap:var(--space-2); align-items:center; flex-wrap:wrap;">
          <select id="accent-select" class="select" style="min-height:38px;" aria-label="Chọn giọng Anh-Mỹ hoặc Anh-Anh">
            <option value="en-US" ${settings.ttsAccent === 'en-US' ? 'selected' : ''}>Giọng Anh - Mỹ (US)</option>
            <option value="en-GB" ${settings.ttsAccent === 'en-GB' ? 'selected' : ''}>Giọng Anh - Anh (UK)</option>
          </select>
          <span class="badge ${hasGemini ? 'badge-success' : 'badge-primary'}">${hasGemini ? 'Gemini Audio AI đang bật' : 'Chấm IPA cục bộ (Free)'}</span>
        </div>
      </header>

      <section class="card">
        <h2>Nhập 1 từ, 1 cụm từ hoặc 1 câu tiếng Anh bất kỳ để luyện đọc</h2>
        <div class="pill-row">
          ${presets.map(p => `<button class="filter-pill" data-action="custom-spk-preset" data-text="${esc(p.text)}">${esc(p.label)}</button>`).join('')}
        </div>

        <form id="custom-spk-form" style="display:grid; gap:var(--space-3);">
          <textarea id="custom-spk-input" class="textarea" style="min-height:84px;" placeholder="Nhập bất kỳ từ, cụm từ hoặc câu tiếng Anh nào (VD: The itinerary was revised beforehand.)">${esc(ui.customSpkText)}</textarea>
          <div class="toolbar" style="margin-bottom:0; justify-content:space-between;">
            <div style="display:flex; gap:var(--space-2); flex-wrap:wrap;">
              <button class="btn btn-secondary btn-sm" type="submit" ${ui.customSpkLoadingIpa ? 'disabled' : ''}>${ui.customSpkLoadingIpa ? 'Đang tra IPA chuẩn...' : 'Tra & Phân tích IPA'}</button>
              <button class="btn btn-secondary btn-sm" type="button" data-action="speak-custom" data-rate="1">${SVG.speaker} Nghe chuẩn (1.0x)</button>
              <button class="btn btn-secondary btn-sm" type="button" data-action="speak-custom" data-rate="0.72">Nghe chậm (0.75x)</button>
            </div>
            ${ui.customSpkRecording ? `
              <button class="btn btn-danger" type="button" data-action="stop-mic-now">${SVG.stop} Dừng &amp; Chấm ngay</button>
            ` : `
              <button class="btn btn-primary" type="button" data-action="custom-spk-record" ${!micSupported || ui.customSpkGrading ? 'disabled' : ''}>
                ${SVG.mic} ${ui.customSpkGrading ? 'Đang chấm từng âm IPA...' : 'Bật Mic & Chấm từng âm IPA'}
              </button>
            `}
          </div>
        </form>

        ${ui.customSpkRecording ? `
          <div class="mic-meter-box">
            <div class="progress-track"><div id="live-mic-bar" class="progress-fill" style="width:8%"></div></div>
            <div id="live-mic-interim" class="mini-sub">Đang thu âm... bạn có thể nói cả câu rồi bấm “Dừng &amp; Chấm ngay”</div>
          </div>
        ` : ''}

        ${!AI.isSecureForPersistentMic() ? `
          <div class="coach-item" style="margin-top:var(--space-3); border-left-color:var(--accent-warm);">
            <strong>Mẹo nhớ quyền Micro vĩnh viễn:</strong> Bạn đang mở web qua <code>file://</code> nên Chrome/Edge sẽ hỏi lại quyền Mic mỗi lần bấm. Hãy bấm đúp file <strong>Start-TOEIC-Web.bat</strong> (chạy <code>http://localhost:8765</code>) hoặc đưa web lên Netlify/GitHub Pages (HTTPS) — chỉ cần bấm <em>Cho phép</em> 1 lần duy nhất!
          </div>
        ` : ''}

        ${ui.customSpkAudioBadge ? `<div style="margin-top:var(--space-3); font-size:0.82rem; color:var(--accent-primary);">Nguồn âm thanh vừa phát: <strong>${esc(ui.customSpkAudioBadge)}</strong></div>` : ''}

        ${!micSupported ? `
          <div class="diff-box" style="border-color:var(--accent-warm);">
            Trình duyệt hiện tại không hỗ trợ Micro SpeechRecognition. Hãy mở trang web trên <strong>Chrome</strong> hoặc <strong>Edge</strong> để chấm phát âm tự động.
          </div>
        ` : ''}

        ${ui.customSpkResolved && !ui.customSpkResult ? `
          <div style="margin-top:var(--space-4);">
            <div style="font-size:0.84rem; color:var(--text-muted);">Bấm vào bất kỳ âm vị IPA nào bên dưới để xem hướng dẫn đặt lưỡi &amp; khẩu hình chuẩn:</div>
            ${renderIpaBreakdownCards(ui.customSpkResolved, null)}
          </div>
        ` : ''}

        ${ui.customSpkResult ? renderDetailedSpeakingReport(ui.customSpkResult, ui.customSpkText) : ''}
      </section>

      ${renderSpeakingHistorySection()}

      <section class="card" style="margin-top:var(--space-5);">
        <h2>Hoặc chọn nhanh 1 trong 44 bài học PDF để luyện Speaking IPA</h2>
        <div class="sets-grid">
          ${(window.TOEIC_SETS || []).slice(0, 12).map(s => `
            <button class="set-card" data-action="open-set-speaking" data-set="${s.id}">
              <div class="set-card-top"><span class="set-num">BÀI ${String(s.index).padStart(2, '0')}</span><span class="badge badge-neutral">${s.count} từ</span></div>
              <div><h3 class="set-title">${esc(s.title)}</h3><div class="set-title-en">${esc(s.titleEn)}</div></div>
            </button>
          `).join('')}
        </div>
        <div style="margin-top:var(--space-4); text-align:center;">
          <button class="btn btn-secondary btn-sm" data-action="go-view" data-target="home">Xem đầy đủ cả 44 chủ đề PDF →</button>
        </div>
      </section>
    `;
  }

  function renderSpeakingHistorySection() {
    const weak = Store.getWeakPhonemes(6);
    const history = (Store.getState().speakingHistory || []).slice(0, 6);
    if (!weak.length && !history.length) return '';
    return `
      <div class="grid-2" style="margin-top:var(--space-4);">
        <section class="card">
          <h2>Âm vị IPA bạn hay đọc lệch nhất</h2>
          ${weak.length ? `
            <p class="page-subtitle" style="margin-bottom:var(--space-3);">Bấm vào từng âm để xem lại hướng dẫn đặt lưỡi chuẩn:</p>
            <div class="pill-row" style="margin-bottom:0;">
              ${weak.map(w => `
                <button class="filter-pill" data-action="inspect-phoneme" data-sym="${esc(w.symbol)}">
                  ${w.isEnding ? `Âm cuối /${esc(w.symbol)}/` : `/${esc(w.symbol)}/`} <span class="badge badge-danger" style="margin-left:4px;">${w.count}</span>
                </button>
              `).join('')}
            </div>
          ` : '<p class="mini-label">Chưa ghi nhận lỗi âm vị lặp lại nào.</p>'}
        </section>

        <section class="card">
          <h2>Lịch sử chấm phát âm gần đây</h2>
          ${history.length ? `
            <div style="display:grid; gap:8px;">
              ${history.map(h => `
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; font-size:0.86rem; padding-bottom:6px; border-bottom:1px solid var(--border-default);">
                  <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${esc(h.text)}</span>
                  <span class="badge ${h.score >= 85 ? 'badge-success' : h.score >= 65 ? 'badge-warm' : 'badge-danger'}">${h.score}/100</span>
                </div>
              `).join('')}
            </div>
          ` : '<p class="mini-label">Bắt đầu đọc 1 câu để xem lịch sử tiến bộ của bạn.</p>'}
        </section>
      </div>
    `;
  }

  function renderGrammarStage() {
    if (!ui.grmItems.length) return '';
    if (ui.grmIndex >= ui.grmItems.length) {
      return `
        <div class="empty-state">
          <h2>Hoàn thành phiên Grammar &amp; Đặt câu!</h2>
          <p>Tự đặt câu với từ vựng TOEIC giúp chuyển từ vựng thụ động sang dùng được ngay khi viết &amp; nói.</p>
          <button class="btn btn-primary" data-action="set-mode" data-mode="grammar">Luyện vòng mới</button>
        </div>
      `;
    }

    const t = ui.grmItems[ui.grmIndex];
    const res = ui.grmResult;
    const hasKey = Boolean(Store.getState().settings.geminiApiKey?.trim());

    return `
      <div class="question-card" style="max-width:740px; margin:0 auto;">
        <div class="question-meta">
          <span class="badge badge-primary">Grammar • Câu ${ui.grmIndex + 1}/${ui.grmItems.length}</span>
          <span class="badge ${hasKey ? 'badge-success' : 'badge-neutral'}">${hasKey ? 'Gemini AI Tutor đang bật' : 'Chế độ chấm cục bộ (Offline)'}</span>
        </div>

        <p class="question-stem">Hãy viết (hoặc đọc qua mic) 1 câu tiếng Anh có dùng từ <strong style="color:var(--accent-primary);">${esc(t.word)}</strong> (${esc(t.pos)}):</p>
        <p class="page-subtitle" style="margin-bottom:var(--space-4);">Nghĩa: <strong>${esc(t.meaning)}</strong> • Phiên âm: <span class="vocab-ipa">${esc(t.ipa)}</span></p>

        <textarea id="grammar-textarea" class="textarea" placeholder="Ví dụ: ${esc(t.example)}">${esc(ui.grmInput)}</textarea>

        <div class="toolbar" style="margin-top:var(--space-3); margin-bottom:0; justify-content:space-between;">
          <button class="btn btn-secondary btn-sm" data-action="grm-mic" ${!AI.isMicSupported() ? 'disabled' : ''}>${SVG.mic} Nhập bằng giọng nói</button>
          <div style="display:flex; gap:var(--space-2);">
            <button class="btn btn-primary" data-action="grm-check" ${ui.grmBusy ? 'disabled' : ''}>${ui.grmBusy ? 'Đang chấm...' : 'Chấm câu của tôi'}</button>
            ${res ? `<button class="btn btn-secondary" data-action="grm-next">Từ tiếp theo →</button>` : ''}
          </div>
        </div>

        ${res ? `
          <div class="diff-box">
            <div style="display:flex; flex-wrap:wrap; gap:var(--space-2); align-items:center; margin-bottom:var(--space-3);">
              <span class="badge ${res.score >= 80 ? 'badge-success' : 'badge-warm'}">Điểm: ${res.score}%</span>
              <span class="badge ${res.termUsed ? 'badge-success' : 'badge-danger'}">${res.termUsed ? '✓ Đã dùng từ mục tiêu' : '✗ Chưa dùng từ mục tiêu'}</span>
              <span class="badge badge-primary">CEFR ${esc(res.cefr)}</span>
              <span class="badge badge-neutral">Tone: ${esc(res.tone)}</span>
            </div>
            <div style="margin-bottom:var(--space-2);">
              <strong>Câu gợi ý chuẩn:</strong> ${esc(res.corrected)}
              <button class="btn btn-ghost btn-sm" style="min-height:28px; padding:0 8px;" data-action="speak-word" data-text="${esc(res.corrected)}" aria-label="Nghe câu chuẩn">${SVG.speaker}</button>
            </div>
            <div style="font-size:0.9rem; color:var(--text-secondary);"><strong>Nhận xét:</strong> ${esc(res.tip)}</div>
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderSetReadingStage() {
    const r = ui.setReading;
    if (!r) return '';
    const fullText = r.sentences.join(' ');

    return `
      <div class="card">
        <div class="question-meta">
          <h2>${esc(r.title)}</h2>
          <button class="btn btn-secondary btn-sm" data-action="set-mode" data-mode="reading">Tạo bài đọc khác từ bộ từ</button>
        </div>

        <div class="audio-bar">
          <button class="btn btn-primary btn-sm" data-action="speak-word" data-text="${esc(fullText)}">${SVG.play} Nghe cả bài đọc</button>
          <button class="btn btn-secondary btn-sm" data-action="stop-audio">${SVG.stop} Dừng</button>
          <span class="audio-status">Chạm vào thẻ từ bên dưới để nghe và tra nghĩa nhanh</span>
        </div>

        <div class="passage-box">
          ${r.sentences.map(s => `<p>${esc(s)}</p>`).join('')}
        </div>

        <div class="pill-row" aria-label="Từ vựng xuất hiện trong bài">
          ${r.glossary.map(g => `
            <button class="filter-pill" data-action="speak-word" data-text="${esc(g.word)}" title="${esc(g.meaning)}">
              <strong>${esc(g.word)}</strong>: ${esc(g.meaning)}
            </button>
          `).join('')}
        </div>

        ${r.questions.map((q, qi) => {
          const picked = ui.setReadingAnswers[q.id];
          const answered = typeof picked === 'number';
          return `
            <article class="question-card">
              <p class="question-stem">Câu ${qi + 1}: ${esc(q.question)}</p>
              <div class="option-list">
                ${q.options.map((opt, oi) => {
                  let cls = 'option-btn';
                  if (answered) {
                    if (oi === q.answer) cls += ' correct';
                    else if (oi === picked) cls += ' wrong';
                  }
                  return `
                    <button class="${cls}" data-action="set-reading-pick" data-qid="${q.id}" data-idx="${oi}">
                      <span class="option-key">${String.fromCharCode(65 + oi)}</span>
                      <span>${esc(opt)}</span>
                    </button>
                  `;
                }).join('')}
              </div>
              ${answered ? `<div class="explanation-box ${picked === q.answer ? 'is-correct' : 'is-wrong'}">${esc(q.explanation)}</div>` : ''}
            </article>
          `;
        }).join('')}
      </div>
    `;
  }

  // OpenQuiz All-in-One (∞) Loop: Flashcard -> MCQ -> Dictation -> Speaking
  function setupAioStep(step) {
    ui.aioStep = step;
    ui.aioFlipped = false;
    ui.aioSelected = null;
    ui.aioInput = '';
    ui.aioFeedback = null;
    const word = ui.aioWords[ui.aioIndex];
    if (!word) return;
    if (step === 1) {
      const pool = ui.aioWords.length >= 4 ? ui.aioWords : Store.getAllWords();
      const dist = shuffleArr(pool.filter(w => w.id !== word.id && w.meaning !== word.meaning)).slice(0, 3);
      ui.aioOptions = shuffleArr([word, ...dist]);
    }
  }

  function renderAllInOneStage() {
    if (!ui.aioWords.length) return '';
    if (ui.aioIndex >= ui.aioWords.length) {
      ui.aioWords = shuffleArr(ui.aioWords);
      ui.aioIndex = 0;
    }
    const w = ui.aioWords[ui.aioIndex];
    const stepLabels = ['1. Flashcard', '2. Trắc nghiệm', '3. Dictation', '4. Speaking'];

    let inner = '';
    if (ui.aioStep === 0) {
      inner = `
        <div class="flashcard" data-action="aio-flip" style="min-height:240px;">
          <div class="fc-word-wrap">
            <h2 class="fc-word">${esc(w.word)} <span style="font-size:1rem; color:var(--text-muted);">(${esc(w.pos)})</span></h2>
            <div class="fc-ipa">${esc(w.ipa)}</div>
            <div class="fc-mic-row"><button class="mic-btn" data-action="speak-word" data-text="${esc(w.word)}">${SVG.speaker} Nghe</button></div>
          </div>
          ${ui.aioFlipped ? `<div class="fc-back"><p class="fc-meaning">${esc(w.meaning)}</p></div>` : `<p class="fc-hint">Nhấn vào thẻ để xem nghĩa</p>`}
        </div>
        <div style="text-align:right; margin-top:var(--space-4);">
          <button class="btn btn-primary" data-action="aio-advance">Sang bước 2: Trắc nghiệm →</button>
        </div>
      `;
    } else if (ui.aioStep === 1) {
      const answered = ui.aioSelected !== null;
      inner = `
        <p class="question-stem">Chọn nghĩa đúng của từ <strong>${esc(w.word)}</strong>:</p>
        <div class="option-list">
          ${ui.aioOptions.map((opt, idx) => {
            let cls = 'option-btn';
            if (answered) {
              if (opt.id === w.id) cls += ' correct';
              else if (idx === ui.aioSelected) cls += ' wrong';
            }
            return `<button class="${cls}" data-action="aio-mcq" data-idx="${idx}" ${answered ? 'disabled' : ''}><span class="option-key">${String.fromCharCode(65 + idx)}</span><span>${esc(opt.meaning)}</span></button>`;
          }).join('')}
        </div>
        ${answered ? `<div style="text-align:right; margin-top:var(--space-4);"><button class="btn btn-primary" data-action="aio-advance">Sang bước 3: Dictation →</button></div>` : ''}
      `;
    } else if (ui.aioStep === 2) {
      inner = `
        <div class="audio-bar">
          <button class="btn btn-primary btn-sm" data-action="speak-word" data-text="${esc(w.word)}">${SVG.speaker} Nghe từ</button>
          <span class="audio-status">Gõ lại từ tiếng Anh nghĩa là: <strong>${esc(w.meaning)}</strong></span>
        </div>
        <form id="aio-dict-form" class="toolbar" style="margin-bottom:0;">
          <input id="aio-dict-input" class="input" type="text" autocomplete="off" placeholder="Gõ từ tiếng Anh..." value="${esc(ui.aioInput)}" />
          <button class="btn btn-primary" type="submit">Kiểm tra</button>
        </form>
        ${ui.aioFeedback ? `
          <div class="explanation-box ${ui.aioFeedback.ok ? 'is-correct' : 'is-wrong'}">
            ${esc(ui.aioFeedback.msg)}
          </div>
          <div style="text-align:right; margin-top:var(--space-4);"><button class="btn btn-primary" data-action="aio-advance">Sang bước 4: Speaking →</button></div>
        ` : ''}
      `;
    } else {
      inner = `
        <div style="text-align:center; padding:var(--space-4) 0;">
          <div style="color:var(--text-muted); font-size:0.88rem;">Bước cuối: Bật mic và phát âm chuẩn từ này</div>
          <h2 class="fc-word" style="margin-top:var(--space-2);">${esc(w.word)}</h2>
          <div class="fc-ipa">${esc(w.ipa)} — ${esc(w.meaning)}</div>
          <div class="fc-mic-row">
            <button class="mic-btn" data-action="speak-word" data-text="${esc(w.word)}">${SVG.speaker} Nghe mẫu</button>
            <button class="mic-btn" data-action="aio-mic" ${!AI.isMicSupported() ? 'disabled' : ''}>${SVG.mic} Nói ngay</button>
          </div>
          ${ui.aioFeedback ? `<div class="diff-box">${esc(ui.aioFeedback.msg)}</div>` : ''}
        </div>
        <div style="text-align:right; margin-top:var(--space-4);">
          <button class="btn btn-primary" data-action="aio-advance">Hoàn tất từ &amp; sang từ mới ∞</button>
        </div>
      `;
    }

    return `
      <div class="question-card" style="max-width:720px; margin:0 auto;">
        <div class="question-meta">
          <span class="badge badge-primary">All-in-One ∞ • Từ ${ui.aioIndex + 1}/${ui.aioWords.length}</span>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${stepLabels.map((lbl, i) => `<span class="badge ${i === ui.aioStep ? 'badge-primary' : i < ui.aioStep ? 'badge-success' : 'badge-neutral'}">${lbl}</span>`).join('')}
          </div>
        </div>
        ${inner}
      </div>
    `;
  }

  // Word Dash — OpenQuiz Desert Dash Split-Screen Arcade Game
  function startDashGame(words) {
    ui.dashActive = true;
    ui.dashOver = false;
    ui.dashScore = 0;
    ui.dashHearts = 3;
    ui.dashStreak = 0;
    ui.dashLane = 0;
    ui.dashFeedback = 'Chọn làn khớp với nghĩa tiếng Việt! (Phím ↑ hoặc ↓)';
    nextDashRound(words);
  }

  function nextDashRound(words) {
    const pool = words && words.length >= 2 ? words : Store.getAllWords();
    const target = pool[Math.floor(Math.random() * pool.length)];
    let other = pool[Math.floor(Math.random() * pool.length)];
    let guard = 0;
    while ((other.id === target.id || other.word === target.word) && guard < 15) {
      other = pool[Math.floor(Math.random() * pool.length)];
      guard++;
    }
    ui.dashTarget = target;
    ui.dashChoices = Math.random() < 0.5 ? [target, other] : [other, target];
  }

  function renderWordDashStage() {
    if (ui.dashOver) {
      return `
        <div class="empty-state">
          <h2>Word Dash Kết thúc! Điểm: ${ui.dashScore}</h2>
          <p>Kỷ lục cao nhất của bạn: <strong>${Store.getState().bestDashScore} điểm</strong>.</p>
          <button class="btn btn-primary" data-action="set-mode" data-mode="dash">Chơi lại ngay</button>
        </div>
      `;
    }
    const hearts = '♥'.repeat(ui.dashHearts) + '♡'.repeat(Math.max(0, 3 - ui.dashHearts));
    return `
      <div class="dash-shell">
        <div class="dash-arena">
          <div class="dash-hud">
            <span>SCORE: <strong style="color:var(--accent-primary);">${ui.dashScore}</strong> ${ui.dashStreak >= 3 ? `<span class="badge badge-warm">x${ui.dashStreak} Streak</span>` : ''}</span>
            <span class="dash-hearts" aria-label="Còn ${ui.dashHearts} mạng">${hearts}</span>
          </div>

          <div class="dash-track" aria-hidden="true">
            <div class="dash-lane">
              <span>${ui.dashLane === 0 ? '<span class="dash-runner">RUNNER ↑</span>' : 'Làn trên (NHẢY)'}</span>
              <strong>${esc(ui.dashChoices[0]?.word || '')}</strong>
            </div>
            <div class="dash-lane">
              <span>${ui.dashLane === 1 ? '<span class="dash-runner">RUNNER ↓</span>' : 'Làn dưới (CHẠY)'}</span>
              <strong>${esc(ui.dashChoices[1]?.word || '')}</strong>
            </div>
          </div>

          <div>
            <div style="font-size:0.78rem; text-transform:uppercase; color:var(--text-muted); font-weight:700;">CHỌN TỪ TIẾNG ANH CHO NGHĨA:</div>
            <div style="font-size:1.25rem; font-weight:700; margin-top:4px;">“${esc(ui.dashTarget?.meaning || '')}”</div>
            <div style="font-size:0.84rem; color:var(--accent-primary); margin-top:8px;">${esc(ui.dashFeedback)}</div>
          </div>
        </div>

        <div class="dash-pads">
          <button class="dash-pad" data-action="dash-pick" data-lane="0">
            <span class="dash-pad-label">↑ NHẢY (Làn trên)</span>
            <span class="dash-pad-word">${esc(ui.dashChoices[0]?.word || '')}</span>
            <span class="vocab-ipa">${esc(ui.dashChoices[0]?.ipa || '')}</span>
          </button>
          <button class="dash-pad" data-action="dash-pick" data-lane="1">
            <span class="dash-pad-label">↓ CHẠY (Làn dưới)</span>
            <span class="dash-pad-word">${esc(ui.dashChoices[1]?.word || '')}</span>
            <span class="vocab-ipa">${esc(ui.dashChoices[1]?.ipa || '')}</span>
          </button>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     3. MY SETS (CUSTOM SETS + STARRED/WEAK VIRTUAL SETS)
     ======================================================================== */
  function renderMySets() {
    const stats = Store.getStats();
    const customSets = Store.getState().customSets || [];

    viewRoot.innerHTML = `
      <header class="page-header">
        <div>
          <h1>Bộ từ của tôi</h1>
          <p class="page-subtitle">Ôn tập từ hay sai, từ gắn sao hoặc tự tạo bộ từ riêng từ ghi chú (giống OpenQuiz My Sets).</p>
        </div>
      </header>

      <div class="sets-grid" style="margin-bottom: var(--space-6);">
        <button class="set-card" data-action="open-set" data-set="virtual-starred">
          <div class="set-card-top"><span class="badge badge-warm">Bộ thông minh</span><span class="badge badge-neutral">${stats.starredCount} từ</span></div>
          <div><h2 class="set-title">Từ đã gắn sao</h2><div class="set-title-en">Starred Words</div></div>
        </button>

        <button class="set-card" data-action="open-set" data-set="virtual-weak">
          <div class="set-card-top"><span class="badge badge-danger">Cần ưu tiên</span><span class="badge badge-neutral">${stats.weakCount} từ</span></div>
          <div><h2 class="set-title">Từ hay sai</h2><div class="set-title-en">Weak Words</div></div>
        </button>

        ${customSets.map(s => {
          const p = Store.getSetProgress(s);
          return `
            <button class="set-card" data-action="open-set" data-set="${s.id}">
              <div class="set-card-top"><span class="badge badge-primary">Bộ tự tạo</span><span class="badge badge-neutral">${s.count} từ</span></div>
              <div><h2 class="set-title">${esc(s.title)}</h2><div class="set-title-en">${p.mastered}/${p.total} đã thuộc</div></div>
              <div class="progress-track"><div class="progress-fill" style="width:${p.pct}%"></div></div>
            </button>
          `;
        }).join('')}
      </div>

      <section class="card">
        <h2>Tạo bộ từ mới nhanh (Paste từ ghi chú)</h2>
        <p class="page-subtitle" style="margin-bottom:var(--space-4);">Mỗi dòng 1 từ theo dạng <code>Từ tiếng Anh | Nghĩa tiếng Việt</code> hoặc <code>Từ | /phiên âm/ | Nghĩa</code>.</p>
        <form id="create-set-form" style="display:grid; gap:var(--space-3);">
          <input id="new-set-title" class="input" type="text" placeholder="Tên bộ từ (VD: Từ vựng Part 7 đề ETS Test 1)" required />
          <textarea id="new-set-lines" class="textarea" placeholder="Stipulate | /ˈstɪp.jə.leɪt/ | Quy định rõ trong hợp đồng&#10;Expedite | /ˈek.spə.daɪt/ | Đẩy nhanh tiến độ&#10;Discrepancy | /dɪˈskrep.ən.si/ | Sự chênh lệch số liệu" required></textarea>
          <div><button class="btn btn-primary" type="submit">Tạo bộ từ &amp; Học ngay</button></div>
        </form>
      </section>
    `;
  }

  /* ========================================================================
     4. GLOBAL SPACED REPETITION (100% FREE SRS QUEUE)
     ======================================================================== */
  function initGlobalSRS() {
    const st = Store.getState().vocab;
    const now = Date.now();
    const all = Store.getAllWords();
    const due = all.filter(w => st[w.id] && st[w.id].dueAt <= now);
    // If no due cards yet, offer first 15 unstudied words from PDF
    ui.fcWords = due.length ? due : all.filter(w => !st[w.id]).slice(0, 15);
    ui.fcIndex = 0;
    ui.fcFlipped = false;
    ui.fcMicResult = null;
  }

  function renderGlobalSRS() {
    const stats = Store.getStats();
    viewRoot.innerHTML = `
      <header class="page-header">
        <div>
          <h1>Ôn tập ngắt quãng (Spaced Repetition)</h1>
          <p class="page-subtitle">Thuật toán SM-2 4 mức (Again / Hard / Good / Easy) mở khóa 100% miễn phí cho toàn bộ 2.000+ từ PDF.</p>
        </div>
        <span class="badge badge-primary">${stats.dueCount} thẻ đến hạn ôn</span>
      </header>

      ${renderInlineFlashcard(null, true)}
    `;
  }

  /* ========================================================================
     5. TOEIC READING & LISTENING LAB
     ======================================================================== */
  function renderToeicLab() {
    const savedR = Store.getState().reading;
    const savedL = Store.getState().listening;
    const settings = Store.getState().settings;

    let body = '';
    if (ui.toeicSection === 'reading') {
      body = `
        <div class="tabs" role="tablist">
          <button class="tab-btn" aria-selected="${ui.readingTab === 'part5'}" data-rtab="part5">Part 5 • Câu đơn (${READING.part5.length})</button>
          <button class="tab-btn" aria-selected="${ui.readingTab === 'part6'}" data-rtab="part6">Part 6 • Điền đoạn (${READING.part6.length} bài)</button>
          <button class="tab-btn" aria-selected="${ui.readingTab === 'part7'}" data-rtab="part7">Part 7 • Đọc hiểu (${READING.part7.length} bài)</button>
        </div>
        ${ui.readingTab === 'part5'
          ? READING.part5.map((q, i) => renderExamQ(q, `Câu ${i + 1}`, savedR, 'reading-answer')).join('')
          : ui.readingTab === 'part6'
          ? READING.part6.map((item, idx) => `
              <section class="card" style="margin-bottom:var(--space-5);">
                <h2>Đoạn ${idx + 1}: ${esc(item.title)}</h2>
                <div class="passage-box">${item.passage.map(l => l ? `<p>${esc(l)}</p>` : '').join('')}</div>
                ${item.questions.map(q => renderExamQ(q, `Chỗ trống ${q.blank}`, savedR, 'reading-answer')).join('')}
              </section>
            `).join('')
          : READING.part7.map((item, idx) => `
              <section class="card" style="margin-bottom:var(--space-5);">
                <h2>Bài đọc ${idx + 1}: ${esc(item.title)}</h2>
                ${item.documents.map(doc => `
                  <div class="passage-box">
                    <div class="passage-doc-heading">${esc(doc.heading)}</div>
                    ${doc.body.map(l => l ? `<p>${esc(l)}</p>` : '').join('')}
                  </div>
                `).join('')}
                ${item.questions.map((q, qi) => renderExamQ(q, `Câu ${qi + 1}`, savedR, 'reading-answer')).join('')}
              </section>
            `).join('')
        }
      `;
    } else {
      body = `
        <div class="toolbar" style="justify-content:space-between;">
          <div class="tabs" style="margin-bottom:0;">
            <button class="tab-btn" aria-selected="${ui.listeningTab === 'part1'}" data-ltab="part1">Part 1 (${LISTENING.part1.length})</button>
            <button class="tab-btn" aria-selected="${ui.listeningTab === 'part2'}" data-ltab="part2">Part 2 (${LISTENING.part2.length})</button>
            <button class="tab-btn" aria-selected="${ui.listeningTab === 'part3'}" data-ltab="part3">Part 3 (${LISTENING.part3.length})</button>
            <button class="tab-btn" aria-selected="${ui.listeningTab === 'part4'}" data-ltab="part4">Part 4 (${LISTENING.part4.length})</button>
          </div>
          <div style="display:flex; gap:var(--space-2);">
            <select id="rate-select" class="select" style="min-height:38px;" aria-label="Tốc độ">
              <option value="0.85" ${settings.ttsRate === 0.85 ? 'selected' : ''}>0.85x</option>
              <option value="1" ${settings.ttsRate === 1 ? 'selected' : ''}>1.0x</option>
              <option value="1.15" ${settings.ttsRate === 1.15 ? 'selected' : ''}>1.15x</option>
            </select>
            <select id="accent-select" class="select" style="min-height:38px;" aria-label="Giọng đọc">
              <option value="en-US" ${settings.ttsAccent === 'en-US' ? 'selected' : ''}>US</option>
              <option value="en-GB" ${settings.ttsAccent === 'en-GB' ? 'selected' : ''}>UK</option>
            </select>
          </div>
        </div>
        ${renderListeningBody(savedL)}
      `;
    }

    const totalR = READING.part5.length + READING.part6.reduce((s, p) => s + p.questions.length, 0) + READING.part7.reduce((s, p) => s + p.questions.length, 0);
    const totalL = LISTENING.part1.length + LISTENING.part2.length + LISTENING.part3.reduce((s, p) => s + p.questions.length, 0) + LISTENING.part4.reduce((s, p) => s + p.questions.length, 0);
    const ansR = Object.values(savedR);
    const ansL = Object.values(savedL);
    const corrR = ansR.filter(x => x.correct).length;
    const corrL = ansL.filter(x => x.correct).length;
    const estToeic = Math.round(((corrR / Math.max(1, totalR)) * 495) + ((corrL / Math.max(1, totalL)) * 495));
    const mm = String(Math.floor(ui.examTimerSec / 60)).padStart(2, '0');
    const ss = String(ui.examTimerSec % 60).padStart(2, '0');

    viewRoot.innerHTML = `
      <header class="page-header">
        <div>
          <h1>Phòng luyện đề TOEIC Reading &amp; Listening</h1>
          <p class="page-subtitle">Đề chuẩn format 700–850+ kèm bấm giờ Mini Test, chấm quy đổi thang 990 và giải thích chi tiết.</p>
        </div>
        <div class="tabs" style="margin-bottom:0;">
          <button class="tab-btn" aria-selected="${ui.toeicSection === 'reading'}" data-action="toeic-sec" data-sec="reading">Reading (Part 5–7)</button>
          <button class="tab-btn" aria-selected="${ui.toeicSection === 'listening'}" data-action="toeic-sec" data-sec="listening">Listening (Part 1–4)</button>
        </div>
      </header>

      <div class="card" style="margin-bottom:var(--space-5); display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:var(--space-3);">
        <div style="display:flex; gap:var(--space-3); flex-wrap:wrap; align-items:center;">
          <span class="badge badge-primary">Reading: ${corrR}/${ansR.length} (tổng ${totalR})</span>
          <span class="badge badge-primary">Listening: ${corrL}/${ansL.length} (tổng ${totalL})</span>
          <span class="badge badge-warm">Quy đổi tạm tính: ${estToeic}/990</span>
        </div>
        <div style="display:flex; gap:var(--space-2); align-items:center; flex-wrap:wrap;">
          <span id="exam-timer-display" class="badge badge-neutral" style="font-family:var(--font-mono); font-size:0.86rem;">⏱ ${mm}:${ss}</span>
          <button class="btn btn-secondary btn-sm" data-action="exam-timer-toggle">${ui.examTimerRunning ? 'Tạm dừng giờ' : 'Bấm giờ Mini Test (20p)'}</button>
          <button class="btn btn-danger btn-sm" data-action="toeic-retake">Làm lại ${ui.toeicSection === 'reading' ? 'Reading' : 'Listening'}</button>
        </div>
      </div>
      ${body}
    `;
  }

  function renderExamQ(q, label, savedMap, actionName) {
    const saved = savedMap[q.id];
    return `
      <article class="question-card">
        <div class="question-meta">
          <span class="badge badge-primary">${esc(label)}</span>
          ${q.tag ? `<span class="badge badge-neutral">${esc(q.tag)}</span>` : ''}
          ${saved ? `<span class="badge ${saved.correct ? 'badge-success' : 'badge-danger'}">${saved.correct ? 'Đúng' : 'Sai'}</span>` : ''}
        </div>
        ${q.question ? `<p class="question-stem">${esc(q.question)}</p>` : ''}
        <div class="option-list">
          ${q.options.map((opt, idx) => {
            let cls = 'option-btn';
            if (saved) {
              if (idx === q.answer) cls += ' correct';
              else if (idx === saved.selected) cls += ' wrong';
            }
            return `<button class="${cls}" data-action="${actionName}" data-qid="${q.id}" data-idx="${idx}" data-ans="${q.answer}"><span class="option-key">${String.fromCharCode(65 + idx)}</span><span>${esc(opt)}</span></button>`;
          }).join('')}
        </div>
        ${saved ? `<div class="explanation-box ${saved.correct ? 'is-correct' : 'is-wrong'}"><strong>Giải thích:</strong> ${esc(q.explanation)}</div>` : ''}
      </article>
    `;
  }

  function renderListeningBody(savedMap) {
    if (ui.listeningTab === 'part1') {
      return LISTENING.part1.map((item, idx) => {
        const saved = savedMap[item.id];
        const show = Boolean(saved || ui.revealedScripts[item.id]);
        const playing = ui.playingId === item.id;
        return `
          <article class="question-card">
            <div class="question-meta"><span class="badge badge-primary">Part 1 • Câu ${idx + 1}</span></div>
            <div class="scene-card"><h3>${esc(item.sceneTitle)}</h3><p style="margin:0; color:var(--text-secondary);">${esc(item.sceneDesc)}</p></div>
            <div class="audio-bar">
              <button class="btn btn-primary btn-sm" data-action="play-audio" data-part="part1" data-id="${item.id}">${playing ? SVG.stop + ' Dừng' : SVG.play + ' Nghe A–D'}</button>
              <span class="audio-status">${playing ? 'Đang phát...' : 'Nghe và chọn mô tả đúng'}</span>
              <button class="btn btn-secondary btn-sm" data-action="toggle-script" data-id="${item.id}">${show ? 'Ẩn Script' : 'Hiện Script'}</button>
            </div>
            <div class="option-list">
              ${item.statements.map((st, oi) => {
                let cls = 'option-btn';
                if (saved) { if (oi === item.answer) cls += ' correct'; else if (oi === saved.selected) cls += ' wrong'; }
                return `<button class="${cls}" data-action="listening-answer" data-qid="${item.id}" data-idx="${oi}" data-ans="${item.answer}"><span class="option-key">${String.fromCharCode(65 + oi)}</span><span>${esc(show ? st : `Phương án ${String.fromCharCode(65 + oi)} (Nghe audio)`)}</span></button>`;
              }).join('')}
            </div>
            ${saved ? `<div class="explanation-box ${saved.correct ? 'is-correct' : 'is-wrong'}">${esc(item.explanation)}</div>` : ''}
          </article>
        `;
      }).join('');
    }
    if (ui.listeningTab === 'part2') {
      return LISTENING.part2.map((item, idx) => {
        const saved = savedMap[item.id];
        const show = Boolean(saved || ui.revealedScripts[item.id]);
        const playing = ui.playingId === item.id;
        return `
          <article class="question-card">
            <div class="question-meta"><span class="badge badge-primary">Part 2 • Câu ${idx + 1}</span></div>
            <div class="audio-bar">
              <button class="btn btn-primary btn-sm" data-action="play-audio" data-part="part2" data-id="${item.id}">${playing ? SVG.stop + ' Dừng' : SVG.play + ' Nghe Q &amp; A–C'}</button>
              <span class="audio-status">${playing ? 'Đang phát...' : 'Nghe câu hỏi và 3 phản hồi'}</span>
              <button class="btn btn-secondary btn-sm" data-action="toggle-script" data-id="${item.id}">${show ? 'Ẩn Script' : 'Hiện Script'}</button>
            </div>
            ${show ? `<p class="question-stem">Q: ${esc(item.prompt)}</p>` : ''}
            <div class="option-list">
              ${item.options.map((opt, oi) => {
                let cls = 'option-btn';
                if (saved) { if (oi === item.answer) cls += ' correct'; else if (oi === saved.selected) cls += ' wrong'; }
                return `<button class="${cls}" data-action="listening-answer" data-qid="${item.id}" data-idx="${oi}" data-ans="${item.answer}"><span class="option-key">${String.fromCharCode(65 + oi)}</span><span>${esc(show ? opt : `Phản hồi ${String.fromCharCode(65 + oi)} (Nghe audio)`)}</span></button>`;
              }).join('')}
            </div>
            ${saved ? `<div class="explanation-box ${saved.correct ? 'is-correct' : 'is-wrong'}">${esc(item.explanation)}</div>` : ''}
          </article>
        `;
      }).join('');
    }
    if (ui.listeningTab === 'part3') {
      return LISTENING.part3.map(conv => {
        const show = Boolean(ui.revealedScripts[conv.id]);
        const playing = ui.playingId === conv.id;
        return `
          <section class="card" style="margin-bottom:var(--space-5);">
            <h2>${esc(conv.title)}</h2>
            <div class="audio-bar">
              <button class="btn btn-primary btn-sm" data-action="play-audio" data-part="part3" data-id="${conv.id}">${playing ? SVG.stop + ' Dừng' : SVG.play + ' Phát hội thoại'}</button>
              <span class="audio-status">${playing ? 'Đang phát...' : 'Đọc câu hỏi trước khi bấm phát'}</span>
              <button class="btn btn-secondary btn-sm" data-action="toggle-script" data-id="${conv.id}">${show ? 'Ẩn Transcript' : 'Hiện Transcript'}</button>
            </div>
            ${show ? `<div class="transcript-box">${conv.turns.map(t => `<p style="margin:0 0 6px;"><strong>${esc(t.speaker)}:</strong> ${esc(t.text)}</p>`).join('')}</div>` : ''}
            ${conv.questions.map((q, qi) => renderExamQ(q, `Câu ${qi + 1}`, savedMap, 'listening-answer')).join('')}
          </section>
        `;
      }).join('');
    }
    return LISTENING.part4.map(talk => {
      const show = Boolean(ui.revealedScripts[talk.id]);
      const playing = ui.playingId === talk.id;
      return `
        <section class="card" style="margin-bottom:var(--space-5);">
          <h2>${esc(talk.title)}</h2>
          <div class="audio-bar">
            <button class="btn btn-primary btn-sm" data-action="play-audio" data-part="part4" data-id="${talk.id}">${playing ? SVG.stop + ' Dừng' : SVG.play + ' Phát bài nói'}</button>
            <span class="audio-status">${playing ? 'Đang phát...' : `Người nói: ${esc(talk.speaker)}`}</span>
            <button class="btn btn-secondary btn-sm" data-action="toggle-script" data-id="${talk.id}">${show ? 'Ẩn Transcript' : 'Hiện Transcript'}</button>
          </div>
          ${show ? `<div class="transcript-box"><strong>${esc(talk.speaker)}:</strong> ${esc(talk.text)}</div>` : ''}
          ${talk.questions.map((q, qi) => renderExamQ(q, `Câu ${qi + 1}`, savedMap, 'listening-answer')).join('')}
        </section>
      `;
    }).join('');
  }

  /* ========================================================================
     6. SETTINGS & OPTIONAL BYOK GEMINI AI TUTOR
     ======================================================================== */
  function renderSettings() {
    const state = Store.getState();
    const s = state.settings;
    viewRoot.innerHTML = `
      <header class="page-header">
        <div>
          <h1>Cài đặt &amp; Gia sư AI (Tùy chọn)</h1>
          <p class="page-subtitle">Toàn bộ tính năng học PDF chạy miễn phí 100% không cần đăng nhập hay nạp tiền.</p>
        </div>
      </header>

      <div class="grid-2">
        <section class="card">
          <h2>Giao diện &amp; Giọng đọc</h2>
          <div style="display:grid; gap:var(--space-3);">
            <label>Mục tiêu lượt học mỗi ngày
              <input id="daily-goal-input" class="input" type="number" min="5" max="200" step="5" value="${state.dailyGoal}" style="width:100%; margin-top:6px;" />
            </label>
            <label>Giọng đọc tiếng Anh (TTS &amp; Mic)
              <select id="accent-select" class="select" style="width:100%; margin-top:6px;">
                <option value="en-US" ${s.ttsAccent === 'en-US' ? 'selected' : ''}>Anh - Mỹ (en-US)</option>
                <option value="en-GB" ${s.ttsAccent === 'en-GB' ? 'selected' : ''}>Anh - Anh (en-GB)</option>
              </select>
            </label>
            <label>Tốc độ đọc mặc định
              <select id="rate-select" class="select" style="width:100%; margin-top:6px;">
                <option value="0.85" ${s.ttsRate === 0.85 ? 'selected' : ''}>0.85x (Chậm)</option>
                <option value="1" ${s.ttsRate === 1 ? 'selected' : ''}>1.0x (Chuẩn)</option>
                <option value="1.15" ${s.ttsRate === 1.15 ? 'selected' : ''}>1.15x (Nhanh)</option>
              </select>
            </label>
            <div style="display:flex; gap:var(--space-2); margin-top:var(--space-2);">
              <button class="btn btn-primary btn-sm" data-action="save-goal">Lưu mục tiêu</button>
              <button class="btn btn-secondary btn-sm" data-action="toggle-theme">Đổi giao diện Sáng / Tối</button>
            </div>
          </div>
        </section>

        <section class="card">
          <h2>Gemini AI Tutor (Tùy chọn — BYOK)</h2>
          <p class="page-subtitle" style="margin-bottom:var(--space-3);">
            Không bắt buộc. Nếu bạn dán miễn phí <strong>Gemini API Key</strong> cá nhân (lấy tại Google AI Studio), hệ thống sẽ tự động nâng cấp cả hai tính năng: (1) <em>Luyện nói IPA</em> gửi trực tiếp file ghi âm giọng thật để AI soi từng âm vị IPA, trọng âm, âm cuối; (2) <em>Grammar</em> sửa lỗi ngữ pháp chi tiết. Key chỉ lưu trên trình duyệt của bạn.
          </p>
          <input id="gemini-key-input" class="input" type="password" placeholder="Dán Gemini API Key (tùy chọn)..." value="${esc(s.geminiApiKey || '')}" style="width:100%; margin-bottom:var(--space-3);" />
          <div style="display:flex; gap:var(--space-2);">
            <button class="btn btn-primary btn-sm" data-action="save-ai-key">Lưu API Key</button>
            <button class="btn btn-secondary btn-sm" data-action="clear-ai-key">Xóa Key</button>
          </div>
        </section>
      </div>

      <section class="card" style="margin-top:var(--space-4);">
        <h2>Sao lưu &amp; Khôi phục dữ liệu</h2>
        <div class="toolbar" style="margin-bottom:0;">
          <button class="btn btn-secondary btn-sm" data-action="export-data">Xuất file sao lưu (.json)</button>
          <label class="btn btn-secondary btn-sm" for="import-file-input" style="cursor:pointer;">Nhập file sao lưu</label>
          <input id="import-file-input" type="file" accept="application/json" hidden />
          <button class="btn btn-danger btn-sm" data-action="reset-data">Đặt lại toàn bộ tiến độ</button>
        </div>
      </section>
    `;
  }

  /* ========================================================================
     FLOATING DICTIONARY DRAWER (OPENQUIZ.AI SIGNATURE)
     ======================================================================== */
  function renderDictionary(query) {
    const q = String(query || '').trim().toLowerCase();
    const all = Store.getAllWords();
    const matches = q
      ? all.filter(w => w.word.toLowerCase().includes(q) || w.meaning.toLowerCase().includes(q)).slice(0, 25)
      : all.slice(0, 12);

    const st = Store.getState().vocab;
    dictResults.innerHTML = matches.length ? matches.map(w => {
      const fav = Boolean(st[w.id]?.favorite);
      return `
        <div class="dict-item">
          <div style="min-width:0;">
            <div style="font-weight:700;">${esc(w.word)} <span class="vocab-ipa">(${esc(w.pos)}) ${esc(w.ipa)}</span></div>
            <div style="font-size:0.86rem; color:var(--text-secondary);">${esc(w.meaning)}</div>
            <div style="font-size:0.75rem; color:var(--text-muted);">${esc(w.topicVi || w.topic)}</div>
          </div>
          <div style="display:flex; flex-direction:column; gap:4px;">
            <button class="btn btn-ghost btn-sm" style="min-height:32px; padding:0 8px;" data-dict-speak="${esc(w.word)}" aria-label="Phát âm">${SVG.speaker}</button>
            <button class="btn btn-ghost btn-sm" style="min-height:32px; padding:0 8px; color:${fav ? 'var(--accent-warm)' : 'var(--text-muted)'};" data-dict-fav="${w.id}" aria-label="Gắn sao">${SVG.star(fav)}</button>
          </div>
        </div>
      `;
    }).join('') : `<p class="mini-label" style="text-align:center;">Không tìm thấy từ phù hợp.</p>`;
  }

  dictPill.addEventListener('click', () => {
    const open = dictDrawer.hidden;
    dictDrawer.hidden = !open;
    dictPill.setAttribute('aria-expanded', String(open));
    if (open) {
      renderDictionary(dictInput.value);
      dictInput.focus();
    }
  });
  dictClose.addEventListener('click', () => {
    dictDrawer.hidden = true;
    dictPill.setAttribute('aria-expanded', 'false');
  });
  dictInput.addEventListener('input', () => renderDictionary(dictInput.value));
  dictResults.addEventListener('click', e => {
    const spk = e.target.closest('[data-dict-speak]');
    if (spk) { TTS.speak(spk.dataset.dictSpeak); return; }
    const fav = e.target.closest('[data-dict-fav]');
    if (fav) {
      Store.toggleFavorite(fav.dataset.dictFav);
      renderDictionary(dictInput.value);
      render();
    }
  });

  /* ========================================================================
     AUDIO PLAYBACK FOR TOEIC LISTENING
     ======================================================================== */
  function handlePlayAudio(part, id) {
    if (ui.playingId === id) { TTS.stop(); ui.playingId = null; render(); return; }
    if (!TTS.isSupported()) { showToast('Trình duyệt không hỗ trợ TTS.'); return; }
    let segments = [];
    if (part === 'part1') {
      const it = LISTENING.part1.find(x => x.id === id);
      if (it) segments = it.statements.map(s => ({ text: s, pauseMs: 650 }));
    } else if (part === 'part2') {
      const it = LISTENING.part2.find(x => x.id === id);
      if (it) segments = [{ text: it.prompt, pauseMs: 800, voice: 'female' }, ...it.options.map(o => ({ text: o, pauseMs: 600, voice: 'male' }))];
    } else if (part === 'part3') {
      const it = LISTENING.part3.find(x => x.id === id);
      if (it) segments = it.turns.map(t => ({ text: t.text, voice: t.voice, pauseMs: 420 }));
    } else if (part === 'part4') {
      const it = LISTENING.part4.find(x => x.id === id);
      if (it) segments = [{ text: it.text, voice: 'male', pauseMs: 300 }];
    }
    if (!segments.length) return;
    ui.playingId = id;
    render();
    TTS.speakSequence(segments, {
      onEnd: () => { if (ui.playingId === id) { ui.playingId = null; render(); } }
    });
  }

  /* ========================================================================
     MAIN RENDER & EVENT HANDLERS
     ======================================================================== */
  function render() {
    updateChrome();
    if (ui.view === 'home') renderHome();
    else if (ui.view === 'set') renderSetWorkspace();
    else if (ui.view === 'speaking-studio') renderSpeakingStudio();
    else if (ui.view === 'mysets') renderMySets();
    else if (ui.view === 'srs') renderGlobalSRS();
    else if (ui.view === 'toeic') renderToeicLab();
    else if (ui.view === 'settings') renderSettings();
  }

  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => navigate(btn.dataset.view));
  });

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = Store.getState().settings.theme === 'dark' ? 'light' : 'dark';
      Store.updateSettings({ theme: next });
      applyTheme();
    });
  }

  viewRoot.addEventListener('click', async e => {
    const rtab = e.target.closest('[data-rtab]');
    if (rtab) { ui.readingTab = rtab.dataset.rtab; render(); return; }
    const ltab = e.target.closest('[data-ltab]');
    if (ltab) { TTS.stop(); ui.playingId = null; ui.listeningTab = ltab.dataset.ltab; render(); return; }

    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const act = btn.dataset.action;

    if (act === 'open-set') { openSet(btn.dataset.set, 'overview'); return; }
    if (act === 'open-set-speaking') { openSet(btn.dataset.set, 'speaking'); return; }
    if (act === 'back-home') { navigate('home'); return; }
    if (act === 'go-view') {
      navigate(btn.dataset.target);
      if (btn.dataset.target === 'speaking-studio' && !ui.customSpkResolved) loadCustomSpeakingIPA(ui.customSpkText);
      return;
    }
    if (act === 'home-cat') { ui.homeCategory = btn.dataset.cat; render(); return; }
    if (act === 'set-mode') {
      const setObj = Store.getSetById(ui.activeSetId);
      if (setObj) {
        if (btn.dataset.mode === 'overview') {
          ui.setMode = 'overview';
          ui.fcWords = [...setObj.words];
          ui.fcIndex = 0;
          ui.fcFlipped = false;
        } else {
          initSetMode(setObj, btn.dataset.mode);
        }
        render();
      }
      return;
    }

    if (act === 'speak-word') {
      e.stopPropagation();
      if (!TTS.speak(btn.dataset.text)) showToast('Trình duyệt không hỗ trợ phát âm.');
      return;
    }
    if (act === 'speak-slow') {
      e.stopPropagation();
      TTS.speak(btn.dataset.text, { rate: 0.72 });
      return;
    }
    if (act === 'stop-audio') { TTS.stop(); ui.playingId = null; render(); return; }

    if (act === 'toggle-fav') {
      e.stopPropagation();
      const fav = Store.toggleFavorite(btn.dataset.id);
      showToast(fav ? 'Đã gắn sao từ này.' : 'Đã bỏ sao.');
      render();
      return;
    }

    // Flashcard controls
    if (act === 'fc-flip') { ui.fcFlipped = !ui.fcFlipped; render(); return; }
    if (act === 'fc-prev') {
      clearAutoPlay();
      ui.fcIndex = (ui.fcIndex - 1 + ui.fcWords.length) % ui.fcWords.length;
      ui.fcFlipped = false; ui.fcMicResult = null; render(); return;
    }
    if (act === 'fc-next') {
      clearAutoPlay();
      ui.fcIndex = (ui.fcIndex + 1) % ui.fcWords.length;
      ui.fcFlipped = false; ui.fcMicResult = null; render(); return;
    }
    if (act === 'fc-shuffle') {
      clearAutoPlay();
      ui.fcWords = shuffleArr(ui.fcWords);
      ui.fcIndex = 0; ui.fcFlipped = false; ui.fcMicResult = null;
      showToast('Đã trộn thứ tự thẻ.');
      render(); return;
    }
    if (act === 'fc-autoplay') {
      if (ui.fcAutoPlay) { clearAutoPlay(); render(); return; }
      ui.fcAutoPlay = true;
      render();
      const step = () => {
        if (!ui.fcAutoPlay || !ui.fcWords.length) return;
        const card = ui.fcWords[ui.fcIndex];
        TTS.speak(card.word);
        autoPlayTimer = setTimeout(() => {
          if (!ui.fcAutoPlay) return;
          ui.fcFlipped = true;
          render();
          autoPlayTimer = setTimeout(() => {
            if (!ui.fcAutoPlay) return;
            ui.fcIndex = (ui.fcIndex + 1) % ui.fcWords.length;
            ui.fcFlipped = false;
            render();
            step();
          }, 2200);
        }, 1600);
      };
      step();
      return;
    }
    if (act === 'fc-mic') {
      e.stopPropagation();
      const targetWord = btn.dataset.word;
      ui.fcRecording = true; ui.fcMicResult = null; render();
      try {
        const res = await AI.listenOnce();
        ui.fcMicResult = { spoken: res.transcript, pct: AI.similarityPct(res.transcript, targetWord) };
      } catch (err) {
        showToast(err.message);
      } finally {
        ui.fcRecording = false;
        render();
      }
      return;
    }
    if (act === 'fc-rate') {
      const card = ui.fcWords[ui.fcIndex];
      if (card) {
        Store.reviewVocab(card.id, btn.dataset.quality);
        ui.fcIndex++;
        ui.fcFlipped = false;
        ui.fcMicResult = null;
        render();
      }
      return;
    }
    if (act === 'fc-restart') {
      if (ui.view === 'srs') initGlobalSRS();
      else {
        const setObj = Store.getSetById(ui.activeSetId);
        if (setObj) initSetMode(setObj, ui.setMode === 'srs' ? 'srs' : 'overview');
      }
      render();
      return;
    }

    if (act === 'list-filter') { ui.listFilter = btn.dataset.val; render(); return; }

    // Learn MCQ
    if (act === 'learn-pick') {
      if (ui.learnSelected !== null) return;
      const idx = Number(btn.dataset.idx);
      const item = ui.learnItems[ui.learnIndex];
      const ok = item.options[idx]?.id === item.target.id;
      ui.learnSelected = idx;
      if (ok) ui.learnScore++;
      Store.recordQuizVocab(item.target.id, ok);
      render(); return;
    }
    if (act === 'learn-next') { ui.learnIndex++; ui.learnSelected = null; render(); return; }
    if (act === 'learn-restart') {
      const setObj = Store.getSetById(ui.activeSetId);
      if (setObj) startLearnSession(setObj.words);
      render(); return;
    }

    // Dictation next
    if (act === 'dict-next') {
      ui.dictIndex++; ui.dictInput = ''; ui.dictResult = null; render();
      const nextWord = ui.dictItems[ui.dictIndex];
      if (nextWord) TTS.speak(nextWord.word);
      return;
    }

    // Speaking (Set Mode — Deep IPA Phoneme Analysis)
    if (act === 'inspect-phoneme') {
      e.stopPropagation();
      ui.spkTipPhoneme = btn.dataset.sym;
      render();
      return;
    }
    if (act === 'close-phoneme-tip') {
      ui.spkTipPhoneme = null;
      render();
      return;
    }
    if (act === 'spk-stage') {
      ui.spkStage = btn.dataset.stage;
      ui.spkResult = null;
      ui.spkResolved = null;
      const t = ui.spkItems[ui.spkIndex];
      if (t && ui.spkStage === 'sentence') {
        AI.resolvePhraseIPA(t.example).then(r => { ui.spkResolved = r; render(); });
      }
      render();
      return;
    }
    if (act === 'stop-mic-now') {
      AI.stopRecording();
      return;
    }
    if (act === 'spk-record') {
      const t = ui.spkItems[ui.spkIndex];
      const targetText = ui.spkStage === 'sentence' ? t.example : t.word;
      ui.spkRecording = true; ui.spkResult = null; render();
      try {
        const rec = await AI.recordAndRecognize({
          onLevel: lvl => {
            const bar = document.getElementById('live-mic-bar');
            if (bar) bar.style.width = `${Math.max(8, lvl)}%`;
          },
          onInterim: txt => {
            const el = document.getElementById('live-mic-interim');
            if (el) el.textContent = `Đang nghe: “${txt}”`;
          }
        });
        ui.spkRecording = false;
        ui.spkGrading = true;
        render();
        const resolved = ui.spkStage === 'sentence'
          ? (ui.spkResolved || await AI.resolvePhraseIPA(t.example))
          : await AI.resolvePhraseIPA(t.word, t.ipa);
        ui.spkResolved = resolved;
        ui.spkResult = await AI.gradePronunciation(targetText, rec, resolved);
        Store.reviewVocab(t.id, ui.spkResult.overallScore >= 82 ? 'good' : 'hard');
        Store.recordSpeakingResult(targetText, ui.spkResult);
      } catch (err) {
        showToast(err.message);
      } finally {
        ui.spkRecording = false;
        ui.spkGrading = false;
        render();
      }
      return;
    }
    if (act === 'spk-next') {
      ui.spkIndex++; ui.spkResult = null; ui.spkResolved = null; ui.spkTipPhoneme = null;
      render();
      return;
    }

    // Custom Speaking Studio actions (any word / phrase / sentence)
    if (act === 'custom-spk-preset') {
      loadCustomSpeakingIPA(btn.dataset.text);
      return;
    }
    if (act === 'speak-custom') {
      const ta = document.getElementById('custom-spk-input');
      const txt = (ta ? ta.value : ui.customSpkText).trim();
      if (!txt) { showToast('Hãy nhập từ hoặc câu tiếng Anh trước.'); return; }
      ui.customSpkText = txt;
      TTS.speak(txt, {
        rate: Number(btn.dataset.rate) || 1.0,
        onStart: src => {
          ui.customSpkAudioBadge = src === 'dictionary'
            ? 'Giọng bản ngữ Từ điển chính thống (US/UK MP3)'
            : 'Giọng đọc Neural TTS (dùng cho cụm từ/câu dài hoặc offline)';
          render();
        }
      });
      return;
    }
    if (act === 'custom-spk-record') {
      const ta = document.getElementById('custom-spk-input');
      const txt = (ta ? ta.value : ui.customSpkText).trim();
      if (!txt) { showToast('Hãy nhập từ, cụm từ hoặc câu để đọc.'); return; }
      ui.customSpkText = txt;
      ui.customSpkRecording = true;
      ui.customSpkResult = null;
      render();
      try {
        const rec = await AI.recordAndRecognize({
          onLevel: lvl => {
            const bar = document.getElementById('live-mic-bar');
            if (bar) bar.style.width = `${Math.max(8, lvl)}%`;
          },
          onInterim: interim => {
            const el = document.getElementById('live-mic-interim');
            if (el) el.textContent = `Đang nghe: “${interim}”`;
          }
        });
        ui.customSpkRecording = false;
        ui.customSpkGrading = true;
        render();
        const resolved = await AI.resolvePhraseIPA(txt);
        ui.customSpkResolved = resolved;
        ui.customSpkResult = await AI.gradePronunciation(txt, rec, resolved);
        Store.recordSpeakingResult(txt, ui.customSpkResult);
      } catch (err) {
        showToast(err.message);
      } finally {
        ui.customSpkRecording = false;
        ui.customSpkGrading = false;
        render();
      }
      return;
    }

    // Grammar
    if (act === 'grm-mic') {
      try {
        showToast('Đang nghe câu tiếng Anh của bạn...');
        const rec = await AI.listenOnce();
        ui.grmInput = rec.transcript;
        render();
      } catch (err) { showToast(err.message); }
      return;
    }
    if (act === 'grm-check') {
      const ta = document.getElementById('grammar-textarea');
      ui.grmInput = ta ? ta.value : ui.grmInput;
      if (!ui.grmInput.trim()) { showToast('Hãy viết 1 câu trước khi chấm.'); return; }
      const t = ui.grmItems[ui.grmIndex];
      ui.grmBusy = true; render();
      ui.grmResult = await AI.evaluateSentenceWithAI(ui.grmInput, t);
      ui.grmBusy = false;
      Store.reviewVocab(t.id, ui.grmResult.termUsed && ui.grmResult.score >= 75 ? 'good' : 'hard');
      render(); return;
    }
    if (act === 'grm-next') { ui.grmIndex++; ui.grmInput = ''; ui.grmResult = null; render(); return; }

    // Set Reading MCQ
    if (act === 'set-reading-pick') {
      ui.setReadingAnswers[btn.dataset.qid] = Number(btn.dataset.idx);
      render(); return;
    }

    // All-in-One
    if (act === 'aio-flip') { ui.aioFlipped = !ui.aioFlipped; render(); return; }
    if (act === 'aio-mcq') {
      if (ui.aioSelected !== null) return;
      const idx = Number(btn.dataset.idx);
      const w = ui.aioWords[ui.aioIndex];
      ui.aioSelected = idx;
      Store.recordQuizVocab(w.id, ui.aioOptions[idx]?.id === w.id);
      render(); return;
    }
    if (act === 'aio-mic') {
      const w = ui.aioWords[ui.aioIndex];
      try {
        const rec = await AI.listenOnce();
        const pct = AI.similarityPct(rec.transcript, w.word);
        ui.aioFeedback = { ok: pct >= 75, msg: `Bạn nói “${rec.transcript}” — Khớp ${pct}% với “${w.word}”.` };
        Store.reviewVocab(w.id, pct >= 75 ? 'good' : 'hard');
      } catch (err) { showToast(err.message); }
      render(); return;
    }
    if (act === 'aio-advance') {
      if (ui.aioStep < 3) setupAioStep(ui.aioStep + 1);
      else { ui.aioIndex++; setupAioStep(0); }
      render(); return;
    }

    // Word Dash
    if (act === 'dash-pick') {
      handleDashChoice(Number(btn.dataset.lane));
      return;
    }

    // Custom Set share & delete
    if (act === 'share-custom-set') {
      const setObj = Store.getSetById(btn.dataset.id);
      if (setObj) {
        try {
          const encoded = Store.encodeCustomSetShare(setObj);
          const shareUrl = `${window.location.href.split('#')[0]}#share=${encoded}`;
          if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(shareUrl);
            showToast('Đã sao chép link chia sẻ bộ từ! Gửi link này cho bạn bè khi đã đưa web lên mạng.');
          } else {
            window.prompt('Sao chép link chia sẻ bộ từ:', shareUrl);
          }
        } catch (_) {
          showToast('Không thể tạo link chia sẻ.');
        }
      }
      return;
    }
    if (act === 'delete-custom-set') {
      if (window.confirm('Xóa bộ từ tự tạo này?')) {
        Store.deleteCustomSet(btn.dataset.id);
        showToast('Đã xóa bộ từ.');
        navigate('mysets');
      }
      return;
    }

    // TOEIC R&L + Mini Test timer & retake
    if (act === 'toeic-sec') { TTS.stop(); ui.playingId = null; ui.toeicSection = btn.dataset.sec; render(); return; }
    if (act === 'exam-timer-toggle') {
      if (ui.examTimerRunning) {
        clearInterval(examTimerHandle);
        examTimerHandle = null;
        ui.examTimerRunning = false;
      } else {
        if (ui.examTimerSec <= 0) ui.examTimerSec = 20 * 60;
        ui.examTimerRunning = true;
        examTimerHandle = setInterval(() => {
          ui.examTimerSec = Math.max(0, ui.examTimerSec - 1);
          const el = document.getElementById('exam-timer-display');
          if (el) {
            const m = String(Math.floor(ui.examTimerSec / 60)).padStart(2, '0');
            const s = String(ui.examTimerSec % 60).padStart(2, '0');
            el.textContent = `⏱ ${m}:${s}`;
          }
          if (ui.examTimerSec === 0) {
            clearInterval(examTimerHandle);
            examTimerHandle = null;
            ui.examTimerRunning = false;
            showToast('Hết giờ Mini Test TOEIC!');
            render();
          }
        }, 1000);
      }
      render();
      return;
    }
    if (act === 'toeic-retake') {
      const secName = ui.toeicSection === 'reading' ? 'Reading' : 'Listening';
      if (window.confirm(`Xóa đáp án đã chọn của phần ${secName} để làm lại từ đầu?`)) {
        if (ui.toeicSection === 'reading') Store.resetReading();
        else Store.resetListening();
        showToast(`Đã đặt lại phần ${secName}.`);
        render();
      }
      return;
    }
    if (act === 'reading-answer') {
      Store.recordReadingAnswer(btn.dataset.qid, Number(btn.dataset.idx), Number(btn.dataset.idx) === Number(btn.dataset.ans));
      render(); return;
    }
    if (act === 'listening-answer') {
      Store.recordListeningAnswer(btn.dataset.qid, Number(btn.dataset.idx), Number(btn.dataset.idx) === Number(btn.dataset.ans));
      render(); return;
    }
    if (act === 'toggle-script') { ui.revealedScripts[btn.dataset.id] = !ui.revealedScripts[btn.dataset.id]; render(); return; }
    if (act === 'play-audio') { handlePlayAudio(btn.dataset.part, btn.dataset.id); return; }

    // Settings
    if (act === 'save-goal') {
      const inp = document.getElementById('daily-goal-input');
      if (inp) { Store.setDailyGoal(inp.value); showToast('Đã lưu mục tiêu ngày.'); render(); }
      return;
    }
    if (act === 'toggle-theme') {
      Store.updateSettings({ theme: Store.getState().settings.theme === 'dark' ? 'light' : 'dark' });
      applyTheme();
      return;
    }
    if (act === 'save-ai-key') {
      const inp = document.getElementById('gemini-key-input');
      Store.updateSettings({ geminiApiKey: inp ? inp.value.trim() : '' });
      showToast('Đã lưu Gemini API Key trên trình duyệt.');
      render(); return;
    }
    if (act === 'clear-ai-key') {
      Store.updateSettings({ geminiApiKey: '' });
      showToast('Đã xóa Gemini API Key.');
      render(); return;
    }
    if (act === 'export-data') {
      const blob = new Blob([Store.exportJson()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `toeic-openquiz-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Đã xuất file sao lưu.');
      return;
    }
    if (act === 'reset-data') {
      if (window.confirm('Đặt lại toàn bộ tiến độ học tập?')) {
        Store.resetAll();
        showToast('Đã đặt lại tiến độ.');
        render();
      }
    }
  });

  function handleDashChoice(lane) {
    if (!ui.dashActive || ui.dashOver) return;
    ui.dashLane = lane;
    const picked = ui.dashChoices[lane];
    const ok = picked && picked.id === ui.dashTarget.id;
    const setObj = Store.getSetById(ui.activeSetId);

    if (ok) {
      ui.dashStreak++;
      ui.dashScore += 10 + Math.min(20, ui.dashStreak * 2);
      ui.dashFeedback = `Chuẩn! "${picked.word}" (+${10 + Math.min(20, ui.dashStreak * 2)} điểm)`;
      TTS.speak(picked.word);
      Store.recordQuizVocab(picked.id, true);
    } else {
      ui.dashStreak = 0;
      ui.dashHearts--;
      ui.dashFeedback = `Sai rồi! Đáp án đúng là "${ui.dashTarget.word}".`;
      Store.recordQuizVocab(ui.dashTarget.id, false);
    }

    if (ui.dashHearts <= 0) {
      ui.dashOver = true;
      Store.recordDashScore(ui.dashScore);
    } else {
      nextDashRound(setObj?.words);
    }
    render();
  }

  // Form submissions (Dictation, AIO Dictation, Create Custom Set)
  viewRoot.addEventListener('submit', e => {
    e.preventDefault();
    if (e.target.id === 'dictation-form') {
      const inp = document.getElementById('dictation-input');
      ui.dictInput = inp ? inp.value : '';
      const t = ui.dictItems[ui.dictIndex];
      const res = AI.gradeDictation(ui.dictInput, t.word);
      ui.dictResult = res;
      if (res.exact) ui.dictScore++;
      Store.recordQuizVocab(t.id, res.exact);
      render();
    } else if (e.target.id === 'aio-dict-form') {
      const inp = document.getElementById('aio-dict-input');
      ui.aioInput = inp ? inp.value : '';
      const w = ui.aioWords[ui.aioIndex];
      const res = AI.gradeDictation(ui.aioInput, w.word);
      ui.aioFeedback = {
        ok: res.exact,
        msg: res.exact ? `Chính xác! "${w.word}"` : `Khớp ${res.pct}%. Đáp án đúng là: "${w.word}".`
      };
      Store.recordQuizVocab(w.id, res.exact);
      render();
    } else if (e.target.id === 'custom-spk-form') {
      const ta = document.getElementById('custom-spk-input');
      if (ta) loadCustomSpeakingIPA(ta.value);
    } else if (e.target.id === 'create-set-form') {
      try {
        const title = document.getElementById('new-set-title').value;
        const lines = document.getElementById('new-set-lines').value;
        const created = Store.addCustomSet(title, lines);
        showToast(`Đã tạo bộ từ "${created.title}" (${created.count} từ).`);
        openSet(created.id, 'overview');
      } catch (err) {
        showToast(err.message);
      }
    }
  });

  // Inputs & Selects
  viewRoot.addEventListener('input', e => {
    if (e.target.id === 'home-search-input') {
      ui.homeSearch = e.target.value;
      const pos = e.target.selectionStart;
      render();
      const el = document.getElementById('home-search-input');
      if (el) { el.focus(); el.setSelectionRange(pos, pos); }
    } else if (e.target.id === 'grammar-textarea') {
      ui.grmInput = e.target.value;
    } else if (e.target.id === 'custom-spk-input') {
      ui.customSpkText = e.target.value;
    }
  });

  viewRoot.addEventListener('change', e => {
    const id = e.target.id;
    if (id === 'list-sort-select') { ui.listSort = e.target.value; render(); }
    else if (id === 'learn-mode-select') {
      ui.learnMode = e.target.value;
      const setObj = Store.getSetById(ui.activeSetId);
      if (setObj) startLearnSession(setObj.words);
      render();
    } else if (id === 'accent-select') {
      Store.updateSettings({ ttsAccent: e.target.value });
      showToast(`Giọng đọc: ${e.target.value}`);
    } else if (id === 'rate-select') {
      Store.updateSettings({ ttsRate: Number(e.target.value) });
      showToast(`Tốc độ đọc: ${e.target.value}x`);
    } else if (id === 'import-file-input') {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          Store.importJson(String(reader.result));
          showToast('Khôi phục dữ liệu thành công.');
          render();
        } catch (err) { showToast(err.message); }
      };
      reader.readAsText(file);
    }
  });

  // Keyboard shortcuts (Flashcard Space/Arrows/1-4 & Word Dash Up/Down)
  document.addEventListener('keydown', e => {
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;

    if (ui.view === 'set' && ui.setMode === 'dash' && !ui.dashOver) {
      if (e.key === 'ArrowUp' || e.key === '1') { e.preventDefault(); handleDashChoice(0); }
      else if (e.key === 'ArrowDown' || e.key === '2') { e.preventDefault(); handleDashChoice(1); }
      return;
    }

    const inFlashcard = (ui.view === 'set' && (ui.setMode === 'overview' || ui.setMode === 'srs')) || ui.view === 'srs';
    if (!inFlashcard) return;

    if (e.code === 'Space') {
      e.preventDefault();
      ui.fcFlipped = !ui.fcFlipped;
      render();
    } else if (ui.setMode === 'overview' && ui.view === 'set') {
      if (e.key === 'ArrowRight') { ui.fcIndex = (ui.fcIndex + 1) % ui.fcWords.length; ui.fcFlipped = false; ui.fcMicResult = null; render(); }
      else if (e.key === 'ArrowLeft') { ui.fcIndex = (ui.fcIndex - 1 + ui.fcWords.length) % ui.fcWords.length; ui.fcFlipped = false; ui.fcMicResult = null; render(); }
    } else if (ui.fcFlipped && ['1', '2', '3', '4'].includes(e.key)) {
      const map = { '1': 'again', '2': 'hard', '3': 'good', '4': 'easy' };
      const card = ui.fcWords[ui.fcIndex];
      if (card) {
        Store.reviewVocab(card.id, map[e.key]);
        ui.fcIndex++;
        ui.fcFlipped = false;
        ui.fcMicResult = null;
        render();
      }
    }
  });

  // Initial route + automatic #share=<payload> custom set import
  const rawHash = window.location.hash.replace('#', '');
  if (rawHash.startsWith('share=')) {
    try {
      const imported = Store.importSharedSetPayload(rawHash.slice(6));
      history.replaceState(null, '', '#mysets');
      showToast(`Đã nhập bộ từ được chia sẻ: "${imported.title}" (${imported.count} từ)!`);
      openSet(imported.id, 'overview');
    } catch (err) {
      showToast(err.message);
      render();
    }
  } else {
    if (['home', 'speaking-studio', 'mysets', 'srs', 'toeic', 'settings'].includes(rawHash)) ui.view = rawHash;
    if (ui.view === 'srs') initGlobalSRS();
    if (ui.view === 'speaking-studio') loadCustomSpeakingIPA(ui.customSpkText);
    render();
  }
})();
