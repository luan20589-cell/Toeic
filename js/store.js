// LocalStorage Store — 4-Level SRS (Again/Hard/Good/Easy), Custom Sets, Streak, Theme & AI Key
window.ToeicStore = (function () {
  const STORAGE_KEY = 'toeic_openquiz_v2';
  const DAY_MS = 24 * 60 * 60 * 1000;

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function defaultState() {
    return {
      dailyGoal: 25,
      streak: 0,
      xp: 0,
      bestDashScore: 0,
      lastStudyDate: null,
      dailyLog: {},     // { 'YYYY-MM-DD': count }
      vocab: {},        // { wordId: { reps, interval, ease, dueAt, status, wrongCount, favorite } }
      customSets: [],   // [{ id, title, titleEn, category, words: [{id, setId, word, pos, ipa, meaning, example, topic}] }]
      speakingHistory: [], // [{ text, score, engine, date }]
      weakPhonemes: {},    // { 'θ': count, 'END:t': count }
      reading: {},
      listening: {},
      settings: {
        theme: 'dark',  // 'dark' (OpenQuiz default) | 'light'
        ttsRate: 1.0,
        ttsAccent: 'en-US',
        geminiApiKey: ''
      }
    };
  }

  let state = load();

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultState(), parsed, {
        settings: Object.assign(defaultState().settings, parsed.settings || {}),
        customSets: Array.isArray(parsed.customSets) ? parsed.customSets : [],
        speakingHistory: Array.isArray(parsed.speakingHistory) ? parsed.speakingHistory : [],
        weakPhonemes: parsed.weakPhonemes && typeof parsed.weakPhonemes === 'object' ? parsed.weakPhonemes : {}
      });
    } catch (_) {
      return defaultState();
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore quota errors
    }
  }

  function recordActivity(points = 1, xpGain = 10) {
    const today = todayStr();
    state.dailyLog[today] = (state.dailyLog[today] || 0) + points;
    state.xp = (state.xp || 0) + xpGain;

    if (state.lastStudyDate !== today) {
      if (state.lastStudyDate) {
        const prev = new Date(state.lastStudyDate + 'T00:00:00');
        const curr = new Date(today + 'T00:00:00');
        const diffDays = Math.round((curr - prev) / DAY_MS);
        state.streak = diffDays === 1 ? state.streak + 1 : 1;
      } else {
        state.streak = 1;
      }
      state.lastStudyDate = today;
    }
    save();
  }

  // OpenQuiz-style 4-level SM-2 SRS: 'again' | 'hard' | 'good' | 'easy'
  function reviewVocab(wordId, quality) {
    const now = Date.now();
    const prev = state.vocab[wordId] || {
      reps: 0,
      interval: 0,
      ease: 2.5,
      dueAt: 0,
      status: 'new',
      wrongCount: 0,
      favorite: false
    };

    const next = Object.assign({}, prev);
    if (quality === 'again') {
      next.reps = 0;
      next.interval = 0;
      next.ease = Math.max(1.3, next.ease - 0.25);
      next.dueAt = now + 5 * 60 * 1000; // 5 minutes
      next.status = 'learning';
      next.wrongCount = (next.wrongCount || 0) + 1;
    } else if (quality === 'hard') {
      next.reps = Math.max(1, next.reps);
      next.interval = next.interval ? Math.max(1, Math.round(next.interval * 1.2)) : 0.5;
      next.ease = Math.max(1.3, next.ease - 0.15);
      next.dueAt = now + next.interval * DAY_MS;
      next.status = 'learning';
    } else if (quality === 'good') {
      next.reps += 1;
      if (next.reps === 1) next.interval = 1;
      else if (next.reps === 2) next.interval = 4;
      else next.interval = Math.round(next.interval * next.ease);
      next.dueAt = now + next.interval * DAY_MS;
      next.status = next.reps >= 2 ? 'mastered' : 'learning';
    } else if (quality === 'easy') {
      next.reps += 2;
      next.ease = Math.min(3.0, next.ease + 0.15);
      next.interval = next.reps <= 2 ? 4 : Math.round(next.interval * next.ease * 1.3);
      next.dueAt = now + next.interval * DAY_MS;
      next.status = 'mastered';
    }

    state.vocab[wordId] = next;
    recordActivity(1, quality === 'again' ? 4 : 12);
    return next;
  }

  function toggleFavorite(wordId) {
    const prev = state.vocab[wordId] || {
      reps: 0, interval: 0, ease: 2.5, dueAt: 0, status: 'new', wrongCount: 0, favorite: false
    };
    prev.favorite = !prev.favorite;
    state.vocab[wordId] = prev;
    save();
    return prev.favorite;
  }

  function recordQuizVocab(wordId, isCorrect) {
    return reviewVocab(wordId, isCorrect ? 'good' : 'again');
  }

  function recordDashScore(score) {
    if (score > (state.bestDashScore || 0)) {
      state.bestDashScore = score;
    }
    if (score > 0) recordActivity(1, Math.min(80, score * 2));
    else save();
  }

  function recordReadingAnswer(questionId, selected, isCorrect) {
    const firstTime = !state.reading[questionId];
    state.reading[questionId] = { selected, correct: isCorrect, answeredAt: Date.now() };
    if (firstTime) recordActivity(1, isCorrect ? 15 : 5);
    else save();
  }

  function recordListeningAnswer(questionId, selected, isCorrect) {
    const firstTime = !state.listening[questionId];
    state.listening[questionId] = { selected, correct: isCorrect, answeredAt: Date.now() };
    if (firstTime) recordActivity(1, isCorrect ? 15 : 5);
    else save();
  }

  function resetReading() {
    state.reading = {};
    save();
  }

  function resetListening() {
    state.listening = {};
    save();
  }

  function recordSpeakingResult(targetText, report) {
    if (!report || typeof report.overallScore !== 'number') return;
    state.speakingHistory = state.speakingHistory || [];
    state.speakingHistory.unshift({
      text: String(targetText || '').slice(0, 120),
      score: report.overallScore,
      engine: report.engine || 'local-ipa',
      date: todayStr()
    });
    if (state.speakingHistory.length > 25) state.speakingHistory.length = 25;

    state.weakPhonemes = state.weakPhonemes || {};
    (report.words || []).forEach(w => {
      (w.phonemes || []).forEach((ph, idx, arr) => {
        if (!ph.isStress && (ph.status === 'miss' || ph.status === 'warn')) {
          const isEnd = idx === arr.length - 1;
          const key = isEnd ? `END:${ph.symbol}` : ph.symbol;
          state.weakPhonemes[key] = (state.weakPhonemes[key] || 0) + (ph.status === 'miss' ? 2 : 1);
        }
      });
    });
    recordActivity(1, report.overallScore >= 80 ? 18 : 10);
  }

  function getWeakPhonemes(limit = 6) {
    const map = state.weakPhonemes || {};
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([key, count]) => ({
        key,
        symbol: key.startsWith('END:') ? key.slice(4) : key,
        isEnding: key.startsWith('END:'),
        count
      }));
  }

  // Encode custom set cleanly into shareable URL hash payload
  function encodeCustomSetShare(setObj) {
    const payload = {
      t: setObj.title,
      w: (setObj.words || []).slice(0, 80).map(x => [x.word, x.pos || 'n', x.ipa || '', x.meaning])
    };
    const bytes = new TextEncoder().encode(JSON.stringify(payload));
    let bin = '';
    bytes.forEach(b => { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function importSharedSetPayload(encoded) {
    const b64 = String(encoded || '').replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(b64);
    const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (!parsed || !parsed.t || !Array.isArray(parsed.w) || !parsed.w.length) {
      throw new Error('Link chia sẻ bộ từ không hợp lệ.');
    }
    const rawLines = parsed.w.map(row => `${row[0]} | ${row[1] || 'n'} | ${row[2] || ''} | ${row[3] || ''}`).join('\n');
    return addCustomSet(`${parsed.t} (Chia sẻ)`, rawLines);
  }

  function addCustomSet(title, rawLines) {
    const cleanTitle = String(title || '').trim();
    if (!cleanTitle) throw new Error('Vui lòng nhập tên bộ từ.');
    const setId = `custom-${Date.now()}`;
    const lines = String(rawLines || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const words = [];
    lines.forEach((line, idx) => {
      // Support: "Word | meaning", "Word | ipa | meaning", "Word - meaning", or "Word | pos | ipa | meaning"
      let parts = line.includes('|') ? line.split('|').map(s => s.trim()) : line.split(/\s+[-–:]\s+/).map(s => s.trim());
      if (parts.length < 2 || !parts[0] || !parts[parts.length - 1]) return;
      let word = parts[0];
      let pos = 'n';
      let ipa = '';
      let meaning = parts[parts.length - 1];
      if (parts.length === 3) {
        ipa = parts[1].startsWith('/') ? parts[1] : '';
        if (!ipa) pos = parts[1];
      } else if (parts.length >= 4) {
        pos = parts[1];
        ipa = parts[2];
        meaning = parts[3];
      }
      words.push({
        id: `${setId}_w${idx + 1}`,
        setId,
        topic: `${cleanTitle} (Bộ tự tạo)`,
        topicVi: cleanTitle,
        topicEn: 'Custom',
        category: 'Bộ từ của tôi',
        word,
        pos,
        ipa,
        meaning,
        example: `Please use "${word}" in your daily TOEIC practice.`
      });
    });

    if (!words.length) {
      throw new Error('Không tìm thấy dòng hợp lệ. Hãy nhập theo dạng: Từ tiếng Anh | Nghĩa tiếng Việt');
    }

    const newSet = {
      id: setId,
      title: cleanTitle,
      titleEn: 'Custom Set',
      category: 'Bộ từ của tôi',
      isCustom: true,
      count: words.length,
      words
    };
    state.customSets.unshift(newSet);
    save();
    return newSet;
  }

  function deleteCustomSet(setId) {
    state.customSets = state.customSets.filter(s => s.id !== setId);
    save();
  }

  function getAllSets() {
    return [...(state.customSets || []), ...(window.TOEIC_SETS || [])];
  }

  function getAllWords() {
    const customWords = (state.customSets || []).flatMap(s => s.words || []);
    return [...customWords, ...(window.TOEIC_VOCAB || [])];
  }

  function getSetById(setId) {
    if (setId === 'virtual-starred') {
      const words = getAllWords().filter(w => state.vocab[w.id]?.favorite);
      return { id: 'virtual-starred', title: 'Từ đã gắn sao', titleEn: 'Starred Words', category: 'Bộ từ của tôi', isVirtual: true, count: words.length, words };
    }
    if (setId === 'virtual-weak') {
      const words = getAllWords().filter(w => (state.vocab[w.id]?.wrongCount || 0) > 0);
      return { id: 'virtual-weak', title: 'Từ hay sai cần ôn kỹ', titleEn: 'Weak Words', category: 'Bộ từ của tôi', isVirtual: true, count: words.length, words };
    }
    return getAllSets().find(s => s.id === setId) || null;
  }

  function getSetProgress(set) {
    const words = set.words || [];
    let mastered = 0;
    let learning = 0;
    let starred = 0;
    words.forEach(w => {
      const rec = state.vocab[w.id];
      if (!rec) return;
      if (rec.status === 'mastered') mastered++;
      else if (rec.status === 'learning') learning++;
      if (rec.favorite) starred++;
    });
    const pct = words.length ? Math.round((mastered / words.length) * 100) : 0;
    return { total: words.length, mastered, learning, starred, pct };
  }

  function updateSettings(patch) {
    state.settings = Object.assign({}, state.settings, patch);
    save();
  }

  function setDailyGoal(goal) {
    state.dailyGoal = Math.max(5, Math.min(200, Number(goal) || 25));
    save();
  }

  function getStats() {
    const allWords = getAllWords();
    const now = Date.now();
    let mastered = 0;
    let learning = 0;
    let dueCount = 0;
    let starredCount = 0;
    let weakCount = 0;

    allWords.forEach(w => {
      const rec = state.vocab[w.id];
      if (!rec) return;
      if (rec.status === 'mastered') mastered++;
      else if (rec.status === 'learning') learning++;
      if (rec.dueAt <= now) dueCount++;
      if (rec.favorite) starredCount++;
      if (rec.wrongCount > 0) weakCount++;
    });

    const readingEntries = Object.values(state.reading);
    const listeningEntries = Object.values(state.listening);
    const today = todayStr();

    return {
      totalSets: (window.TOEIC_SETS || []).length,
      customSetCount: (state.customSets || []).length,
      totalVocab: allWords.length,
      mastered,
      learning,
      dueCount,
      starredCount,
      weakCount,
      todayCount: state.dailyLog[today] || 0,
      dailyGoal: state.dailyGoal,
      streak: state.streak,
      xp: state.xp || 0,
      bestDashScore: state.bestDashScore || 0,
      readingAnswered: readingEntries.length,
      readingCorrect: readingEntries.filter(r => r.correct).length,
      listeningAnswered: listeningEntries.length,
      listeningCorrect: listeningEntries.filter(l => l.correct).length
    };
  }

  function exportJson() {
    return JSON.stringify(state, null, 2);
  }

  function importJson(jsonStr) {
    const parsed = JSON.parse(jsonStr);
    if (!parsed || typeof parsed !== 'object' || typeof parsed.vocab !== 'object') {
      throw new Error('File sao lưu không hợp lệ.');
    }
    state = Object.assign(defaultState(), parsed, {
      settings: Object.assign(defaultState().settings, parsed.settings || {}),
      customSets: Array.isArray(parsed.customSets) ? parsed.customSets : []
    });
    save();
    return state;
  }

  function resetAll() {
    const keepKey = state.settings.geminiApiKey;
    const keepTheme = state.settings.theme;
    state = defaultState();
    state.settings.geminiApiKey = keepKey;
    state.settings.theme = keepTheme;
    save();
    return state;
  }

  return {
    getState: () => state,
    reviewVocab,
    toggleFavorite,
    recordQuizVocab,
    recordDashScore,
    recordReadingAnswer,
    recordListeningAnswer,
    resetReading,
    resetListening,
    recordSpeakingResult,
    getWeakPhonemes,
    encodeCustomSetShare,
    importSharedSetPayload,
    addCustomSet,
    deleteCustomSet,
    getAllSets,
    getAllWords,
    getSetById,
    getSetProgress,
    updateSettings,
    setDailyGoal,
    getStats,
    exportJson,
    importJson,
    resetAll
  };
})();
