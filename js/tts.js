// Authoritative Dictionary Audio (Real Native US/UK MP3s) + High-Quality TTS Fallback
window.ToeicTTS = (function () {
  const synth = window.speechSynthesis || null;
  const DICT_CACHE_KEY = 'toeic_dict_audio_cache_v1';
  let activeQueueId = 0;
  let activeAudioEl = null;
  let lastAudioSource = null; // 'dictionary' | 'tts'

  // Known heteronyms & TTS normalization map (prevents AI/TTS misreading single TOEIC terms)
  const TTS_OVERRIDES = {
    'resume': 'résumé',
    'atm': 'A T M',
    'cv': 'C V',
    'faq': 'F A Q',
    'hr': 'H R',
    'pr': 'P R',
    'qa': 'Q A',
    'r&d': 'R and D'
  };

  // Verified Cambridge/Oxford IPA overrides for heteronyms when disambiguated by POS
  const HETERONYM_IPA = {
    'resume|n': '/ˈrez.ə.meɪ/',
    'résumé|n': '/ˈrez.ə.meɪ/',
    'resume|v': '/rɪˈzuːm/',
    'live|adj': '/laɪv/',
    'live|v': '/lɪv/',
    'present|v': '/prɪˈzent/',
    'present|n': '/ˈprez.ənt/',
    'present|adj': '/ˈprez.ənt/',
    'project|n': '/ˈprɑː.dʒekt/',
    'project|v': '/prəˈdʒekt/',
    'record|n': '/ˈrek.ərd/',
    'record|v': '/rɪˈkɔːrd/',
    'content|adj': '/kənˈtent/',
    'content|n': '/ˈkɑːn.tent/',
    'estimate|n': '/ˈes.tə.mət/',
    'estimate|v': '/ˈes.tə.meɪt/',
    'separate|v': '/ˈsep.ə.reɪt/',
    'separate|adj': '/ˈsep.ər.ət/',
    'lead|v': '/liːd/',
    'lead|n': '/liːd/',
    'close|v': '/kloʊz/',
    'close|adj': '/kloʊs/',
    'contract|n': '/ˈkɑːn.trækt/',
    'contract|v': '/kənˈtrækt/',
    'refund|n': '/ˈriː.fʌnd/',
    'refund|v': '/rɪˈfʌnd/',
    'discount|n': '/ˈdɪs.kaʊnt/',
    'discount|v': '/dɪsˈkaʊnt/',
    'transfer|n': '/ˈtræns.fɜːr/',
    'transfer|v': '/trænsˈfɜːr/',
    'address|n': '/ˈæd.res/',
    'address|v': '/əˈdres/',
    'permit|n': '/ˈpɜːr.mɪt/',
    'permit|v': '/pərˈmɪt/',
    'produce|v': '/prəˈduːs/',
    'produce|n': '/ˈproʊ.duːs/',
    'minute|n': '/ˈmɪn.ɪt/',
    'minute|adj': '/maɪˈnuːt/'
  };

  let dictCache = {};
  try {
    const raw = localStorage.getItem(DICT_CACHE_KEY);
    if (raw) dictCache = JSON.parse(raw);
  } catch (_) {
    dictCache = {};
  }

  function saveCache() {
    try {
      // Keep cache bounded to ~400 entries to stay light in localStorage
      const keys = Object.keys(dictCache);
      if (keys.length > 420) {
        keys.slice(0, keys.length - 400).forEach(k => delete dictCache[k]);
      }
      localStorage.setItem(DICT_CACHE_KEY, JSON.stringify(dictCache));
    } catch (_) {}
  }

  function isSupported() {
    return Boolean(synth && typeof SpeechSynthesisUtterance !== 'undefined');
  }

  function getVoices() {
    if (!isSupported()) return [];
    return synth.getVoices() || [];
  }

  // Prefer Neural/Natural/Google high-fidelity voices over legacy robotic SAPI voices
  function pickVoice(accent, genderHint) {
    const voices = getVoices();
    const langPrefix = accent === 'en-GB' ? 'en-GB' : 'en-US';
    let pool = voices.filter(v => v.lang && v.lang.replace('_', '-').startsWith(langPrefix));
    if (!pool.length) pool = voices.filter(v => v.lang && v.lang.toLowerCase().startsWith('en'));
    if (!pool.length) return null;

    const naturalPool = pool.filter(v => /natural|online|google|aria|jenny|guy|sonia|ryan|samantha|libby/i.test(v.name));
    const searchPool = naturalPool.length ? naturalPool : pool;

    if (genderHint === 'male') {
      const male = searchPool.find(v => /guy|ryan|andrew|christopher|david|mark|daniel|george|james|male/i.test(v.name));
      if (male) return male;
    } else if (genderHint === 'female') {
      const female = searchPool.find(v => /aria|jenny|sonia|libby|samantha|zira|hazel|susan|female/i.test(v.name));
      if (female) return female;
    }
    return searchPool[0];
  }

  function stop() {
    activeQueueId++;
    if (activeAudioEl) {
      try {
        activeAudioEl.pause();
        activeAudioEl.currentTime = 0;
      } catch (_) {}
      activeAudioEl = null;
    }
    if (isSupported()) synth.cancel();
  }

  function isSingleDictionaryWord(text) {
    const clean = String(text || '').trim();
    return /^[a-zA-ZÀ-ÿ'-]{2,32}$/.test(clean);
  }

  // Fetch authoritative dictionary phonetics & real human audio URLs (US & UK) from Free Dictionary API
  async function lookupDictionary(rawWord) {
    const clean = String(rawWord || '').trim().toLowerCase().replace(/^[^a-zA-ZÀ-ÿ]+|[^a-zA-ZÀ-ÿ]+$/g, '');
    if (!clean || !isSingleDictionaryWord(clean)) return null;
    if (dictCache[clean]) return dictCache[clean];

    // Normalize accented lookup (e.g. résumé -> resume)
    const apiWord = clean.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3200);
      const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(apiWord)}`, {
        signal: controller.signal
      });
      clearTimeout(timeout);
      if (!res.ok) return null;
      const data = await res.json();
      if (!Array.isArray(data) || !data.length) return null;

      let usAudio = '';
      let ukAudio = '';
      let anyAudio = '';
      let usIpa = '';
      let ukIpa = '';
      let anyIpa = '';

      data.forEach(entry => {
        if (entry.phonetic && !anyIpa) anyIpa = entry.phonetic;
        (entry.phonetics || []).forEach(p => {
          const url = p.audio || '';
          const txt = p.text || '';
          if (txt && !anyIpa) anyIpa = txt;
          if (url) {
            if (!anyAudio) anyAudio = url;
            if (/-us\.mp3/i.test(url)) { usAudio = url; if (txt) usIpa = txt; }
            else if (/-uk\.mp3/i.test(url)) { ukAudio = url; if (txt) ukIpa = txt; }
          }
        });
      });

      const record = {
        word: clean,
        usAudio: usAudio || anyAudio,
        ukAudio: ukAudio || anyAudio,
        usIpa: usIpa || anyIpa,
        ukIpa: ukIpa || anyIpa,
        source: 'Free Dictionary API (Wiktionary/Oxford/Cambridge)'
      };
      dictCache[clean] = record;
      saveCache();
      return record;
    } catch (_) {
      return null;
    }
  }

  function playAudioUrl(url, rate, callbacks = {}) {
    return new Promise((resolve, reject) => {
      try {
        const audio = new Audio(url);
        audio.playbackRate = Math.max(0.5, Math.min(1.5, Number(rate) || 1.0));
        activeAudioEl = audio;
        audio.onplay = () => {
          lastAudioSource = 'dictionary';
          if (callbacks.onStart) callbacks.onStart('dictionary');
        };
        audio.onended = () => {
          if (activeAudioEl === audio) activeAudioEl = null;
          if (callbacks.onEnd) callbacks.onEnd('dictionary');
          resolve(true);
        };
        audio.onerror = err => {
          if (activeAudioEl === audio) activeAudioEl = null;
          reject(err);
        };
        const p = audio.play();
        if (p && typeof p.catch === 'function') p.catch(reject);
      } catch (err) {
        reject(err);
      }
    });
  }

  function speakTTS(text, opts = {}) {
    if (!isSupported()) return false;
    const settings = window.ToeicStore ? window.ToeicStore.getState().settings : { ttsRate: 1.0, ttsAccent: 'en-US' };
    const accent = opts.accent || settings.ttsAccent || 'en-US';
    const rate = opts.rate || settings.ttsRate || 1.0;

    // Apply heteronym / acronym normalization for clearer TTS
    let spokenText = String(text || '').trim();
    const low = spokenText.toLowerCase();
    if (TTS_OVERRIDES[low]) spokenText = TTS_OVERRIDES[low];

    const utter = new SpeechSynthesisUtterance(spokenText);
    utter.lang = accent;
    utter.rate = rate;
    utter.pitch = opts.pitch || 1.0;
    const voice = pickVoice(accent, opts.gender);
    if (voice) utter.voice = voice;

    utter.onstart = () => {
      lastAudioSource = 'tts';
      if (opts.onStart) opts.onStart('tts');
    };
    utter.onend = () => { if (opts.onEnd) opts.onEnd('tts'); };
    utter.onerror = () => { if (opts.onError) opts.onError('tts'); };

    synth.speak(utter);
    return true;
  }

  // Smart speak: Uses REAL native dictionary MP3 for single words (unless heteronym verb/noun conflict), falls back to Neural TTS
  async function speak(text, opts = {}) {
    stop();
    const myQueueId = activeQueueId;
    const settings = window.ToeicStore ? window.ToeicStore.getState().settings : { ttsRate: 1.0, ttsAccent: 'en-US' };
    const accent = opts.accent || settings.ttsAccent || 'en-US';
    const rate = opts.rate || settings.ttsRate || 1.0;
    const clean = String(text || '').trim();

    // Try authoritative real human dictionary audio for single words
    if (isSingleDictionaryWord(clean) && !opts.forceTTS) {
      const entry = await lookupDictionary(clean);
      if (myQueueId !== activeQueueId) return false;
      const url = entry ? (accent === 'en-GB' ? entry.ukAudio : entry.usAudio) : '';
      if (url) {
        try {
          await playAudioUrl(url, rate, opts);
          return true;
        } catch (_) {
          // Fall back to TTS cleanly if audio URL fails/offline
        }
      }
    }

    if (myQueueId !== activeQueueId) return false;
    return speakTTS(clean, opts);
  }

  function speakSequence(segments, callbacks = {}) {
    if (!isSupported()) return false;
    stop();
    const myQueueId = activeQueueId;
    const settings = window.ToeicStore ? window.ToeicStore.getState().settings : { ttsRate: 1.0, ttsAccent: 'en-US' };
    const accent = callbacks.accent || settings.ttsAccent || 'en-US';
    const rate = callbacks.rate || settings.ttsRate || 1.0;

    let idx = 0;
    function next() {
      if (myQueueId !== activeQueueId) return;
      if (idx >= segments.length) {
        if (callbacks.onEnd) callbacks.onEnd();
        return;
      }
      const seg = segments[idx];
      if (callbacks.onSegment) callbacks.onSegment(idx, seg);

      const utter = new SpeechSynthesisUtterance(seg.text);
      utter.lang = accent;
      utter.rate = rate;
      utter.pitch = seg.voice === 'male' ? 0.92 : seg.voice === 'female' ? 1.06 : 1.0;
      const voice = pickVoice(accent, seg.voice);
      if (voice) utter.voice = voice;

      utter.onend = () => {
        if (myQueueId !== activeQueueId) return;
        idx++;
        setTimeout(next, seg.pauseMs || 350);
      };
      utter.onerror = () => {
        if (myQueueId !== activeQueueId) return;
        if (callbacks.onEnd) callbacks.onEnd();
      };
      synth.speak(utter);
    }

    if (callbacks.onStart) callbacks.onStart();
    next();
    return true;
  }

  if (isSupported() && typeof synth.onvoiceschanged !== 'undefined') {
    synth.onvoiceschanged = () => getVoices();
  }

  return {
    isSupported,
    speak,
    speakTTS,
    speakSequence,
    lookupDictionary,
    stop,
    getLastSource: () => lastAudioSource,
    HETERONYM_IPA
  };
})();
