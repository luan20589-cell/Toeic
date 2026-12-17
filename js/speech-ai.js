// Deep IPA Phoneme Analyzer, Audio Recorder, SpeechRecognition & Optional Gemini Multimodal Audio Tutor
window.ToeicAI = (function () {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition || null;

  // Common English function/high-frequency words IPA dictionary for instant sentence IPA resolution
  const COMMON_IPA = {
    'the': '/ðə/', 'a': '/ə/', 'an': '/æn/', 'to': '/tuː/', 'of': '/əv/', 'and': '/ænd/',
    'in': '/ɪn/', 'on': '/ɑːn/', 'at': '/æt/', 'for': '/fɔːr/', 'with': '/wɪð/', 'by': '/baɪ/',
    'from': '/frʌm/', 'as': '/æz/', 'is': '/ɪz/', 'are': '/ɑːr/', 'am': '/æm/', 'be': '/biː/',
    'was': '/wʌz/', 'were': '/wɜːr/', 'been': '/bɪn/', 'being': '/ˈbiː.ɪŋ/',
    'have': '/hæv/', 'has': '/hæz/', 'had': '/hæd/', 'do': '/duː/', 'does': '/dʌz/', 'did': '/dɪd/',
    'will': '/wɪl/', 'would': '/wʊd/', 'shall': '/ʃæl/', 'should': '/ʃʊd/', 'can': '/kæn/',
    'could': '/kʊd/', 'may': '/meɪ/', 'might': '/maɪt/', 'must': '/mʌst/',
    'i': '/aɪ/', 'you': '/juː/', 'he': '/hiː/', 'she': '/ʃiː/', 'it': '/ɪt/', 'we': '/wiː/', 'they': '/ðeɪ/',
    'my': '/maɪ/', 'your': '/jʊr/', 'his': '/hɪz/', 'her': '/hɜːr/', 'its': '/ɪts/', 'our': '/aʊər/', 'their': '/ðer/',
    'me': '/miː/', 'him': '/hɪm/', 'us': '/ʌs/', 'them': '/ðem/',
    'this': '/ðɪs/', 'that': '/ðæt/', 'these': '/ðiːz/', 'those': '/ðoʊz/',
    'here': '/hɪr/', 'there': '/ðer/', 'where': '/wer/', 'when': '/wen/', 'what': '/wʌt/',
    'which': '/wɪtʃ/', 'who': '/huː/', 'why': '/waɪ/', 'how': '/haʊ/',
    'not': '/nɑːt/', 'no': '/noʊ/', 'yes': '/jes/', 'but': '/bʌt/', 'or': '/ɔːr/', 'if': '/ɪf/',
    'so': '/soʊ/', 'than': '/ðæn/', 'then': '/ðen/', 'very': '/ˈver.i/', 'just': '/dʒʌst/',
    'also': '/ˈɔːl.soʊ/', 'only': '/ˈoʊn.li/', 'now': '/naʊ/', 'new': '/nuː/', 'all': '/ɔːl/',
    'any': '/ˈen.i/', 'some': '/sʌm/', 'many': '/ˈmen.i/', 'much': '/mʌtʃ/', 'more': '/mɔːr/',
    'most': '/moʊst/', 'other': '/ˈʌð.ər/', 'another': '/əˈnʌð.ər/', 'every': '/ˈev.ri/', 'each': '/iːtʃ/',
    'about': '/əˈbaʊt/', 'after': '/ˈæf.tər/', 'before': '/bɪˈfɔːr/', 'during': '/ˈdʊr.ɪŋ/',
    'between': '/bɪˈtwiːn/', 'through': '/θruː/', 'under': '/ˈʌn.dər/', 'over': '/ˈoʊ.vər/',
    'into': '/ˈɪn.tuː/', 'out': '/aʊt/', 'up': '/ʌp/', 'down': '/daʊn/', 'off': '/ɔːf/',
    'because': '/bɪˈkɔːz/', 'although': '/ɔːlˈðoʊ/', 'however': '/haʊˈev.ər/', 'while': '/waɪl/',
    'please': '/pliːz/', 'thank': '/θæŋk/', 'thanks': '/θæŋks/', 'hello': '/həˈloʊ/',
    'good': '/ɡʊd/', 'great': '/ɡreɪt/', 'best': '/best/', 'first': '/fɜːrst/', 'next': '/nekst/',
    'last': '/læst/', 'time': '/taɪm/', 'day': '/deɪ/', 'week': '/wiːk/', 'month': '/mʌnθ/', 'year': '/jɪr/',
    'today': '/təˈdeɪ/', 'tomorrow': '/təˈmɑː.roʊ/', 'yesterday': '/ˈjes.tər.deɪ/', 'friday': '/ˈfraɪ.deɪ/',
    'monday': '/ˈmʌn.deɪ/', 'tuesday': '/ˈtuːz.deɪ/', 'wednesday': '/ˈwenz.deɪ/', 'thursday': '/ˈθɜːrz.deɪ/',
    'make': '/meɪk/', 'take': '/teɪk/', 'get': '/ɡet/', 'give': '/ɡɪv/', 'go': '/ɡoʊ/', 'come': '/kʌm/',
    'see': '/siː/', 'know': '/noʊ/', 'think': '/θɪŋk/', 'want': '/wɑːnt/', 'need': '/niːd/', 'needs': '/niːdz/',
    'work': '/wɜːrk/', 'working': '/ˈwɜːr.kɪŋ/', 'send': '/send/', 'sent': '/sent/', 'check': '/tʃek/',
    'call': '/kɔːl/', 'email': '/ˈiː.meɪl/', 'office': '/ˈɔː.fɪs/', 'company': '/ˈkʌm.pə.ni/',
    'team': '/tiːm/', 'staff': '/stæf/', 'client': '/ˈklaɪ.ənt/', 'clients': '/ˈklaɪ.ənts/',
    'meeting': '/ˈmiː.tɪŋ/', 'briefing': '/ˈbriː.fɪŋ/', 'plan': '/plæn/', 'policy': '/ˈpɑː.lə.si/',
    'report': '/rɪˈpɔːrt/', 'situation': '/ˌsɪtʃ.uˈeɪ.ʃən/', 'important': '/ɪmˈpɔːr.tənt/',
    'carefully': '/ˈker.fəl.i/', 'discussed': '/dɪˈskʌst/', 'updated': '/ˌʌpˈdeɪ.tɪd/', 'latest': '/ˈleɪ.tɪst/'
  };

  // Multi-character IPA symbols ordered longest-first for accurate phoneme tokenization
  const IPA_MULTI = [
    'tʃ', 'dʒ', 'ɜːr', 'ɝː', 'ɑːr', 'ɔːr', 'eɪ', 'aɪ', 'ɔɪ', 'aʊ', 'oʊ', 'əʊ',
    'ɪə', 'eə', 'ʊə', 'iː', 'uː', 'ɑː', 'ɔː', 'ɜː', 'ər', 'ɚ', 't̬'
  ];

  // Detailed Vietnamese articulatory coaching per IPA phoneme
  const IPA_COACH = {
    'θ': 'Âm /θ/ (th vô thanh): Đặt nhẹ đầu lưỡi giữa hai hàm răng trên–dưới rồi thổi hơi nhẹ, KHÔNG rung cổ họng (tránh đọc thành /t/ hoặc /s/).',
    'ð': 'Âm /ð/ (th hữu thanh): Đặt đầu lưỡi giữa hai răng giống /θ/ nhưng RUNG dây thanh quản (tránh đọc thành /d/ hoặc /z/).',
    'ʃ': 'Âm /ʃ/ (sh): Chu tròn môi nhẹ, nâng thân lưỡi lên gần vòm miệng, đẩy luồng hơi êm (khác với /s/ cười miệng).',
    'ʒ': 'Âm /ʒ/: Khẩu hình giống /ʃ/ nhưng RUNG dây thanh quản (gặp trong genre, decision, measure, concierge).',
    'tʃ': 'Âm /tʃ/ (ch): Ép đầu lưỡi vào gờ lợi trên rồi bật mạnh luồng hơi vô thanh, chu nhẹ môi.',
    'dʒ': 'Âm /dʒ/ (j/g): Bật hơi giống /tʃ/ nhưng RUNG cổ họng (gặp trong budget, adjust, manager).',
    'r': 'Âm /r/: Cong nhẹ đầu lưỡi vào trong, KHÔNG chạm vòm miệng, hơi chu môi (tránh nhầm sang /l/).',
    'l': 'Âm /l/: Đầu lưỡi chạm rõ vào chân răng cửa trên; với âm /l/ cuối từ (dark L), giữ lưỡi chạm lợi trên trước khi ngắt.',
    'v': 'Âm /v/: Răng cửa trên chạm nhẹ môi dưới và RUNG dây thanh quản (tránh đọc thành /b/ hoặc bỏ mất ở cuối từ).',
    'f': 'Âm /f/: Răng cửa trên chạm nhẹ môi dưới, thổi hơi vô thanh rõ ràng (đặc biệt khi nằm ở cuối từ).',
    'z': 'Âm /z/: Khẩu hình giống /s/ nhưng RUNG cổ họng (rất quan trọng ở âm đuôi số nhiều/động từ).',
    's': 'Âm /s/: Hai hàm răng khép hờ, đầu lưỡi gần lợi trên, xì hơi sắc và rõ — đừng bỏ quên âm /s/ cuối từ.',
    'ŋ': 'Âm /ŋ/ (ng): Nâng gốc lưỡi chạm ngạc mềm để hơi thoát qua mũi, không bật âm /g/ rời ở cuối.',
    'iː': 'Nguyên âm dài /iː/: Kéo khóe miệng sang ngang như cười và giữ dài hơi hơn /ɪ/.',
    'ɪ': 'Nguyên âm ngắn /ɪ/: Thả lỏng môi, phát âm ngắn, gọn và dứt khoát hơn /iː/.',
    'æ': 'Âm /æ/ (a bẹt): Mở rộng miệng cả chiều ngang lẫn hạ cằm xuống (trung gian giữa "a" và "e", tránh đọc thành /e/).',
    'uː': 'Nguyên âm dài /uː/: Chu tròn môi chặt và kéo dài hơi (phân biệt với /ʊ/ ngắn).',
    'ʊ': 'Nguyên âm ngắn /ʊ/: Tròn môi nhẹ, thả lỏng cơ môi và phát âm thật ngắn.',
    'ɑː': 'Nguyên âm dài /ɑː/: Mở rộng khoang miệng theo chiều dọc, hạ thấp lưỡi và kéo dài.',
    'ɔː': 'Nguyên âm dài /ɔː/: Chu tròn môi sâu và kéo dài âm "o" trầm.',
    'ɜːr': 'Âm /ɜːr/ (ơ dài có r): Kéo dài nguyên âm giữa kết hợp cong lưỡi nhẹ về sau.',
    'ɝː': 'Âm /ɝː/ (ơ dài có r kiểu Mỹ): Kéo dài nguyên âm giữa và cuộn đầu lưỡi nhẹ lên.',
    'eɪ': 'Nguyên âm đôi /eɪ/: Trượt mượt từ /e/ sang /ɪ/ (tránh đọc phẳng thành "ê" tiếng Việt).',
    'oʊ': 'Nguyên âm đôi /oʊ/: Bắt đầu bằng /o/ rồi chu tròn môi trượt sang /ʊ/ (tránh đọc thành "ô" phẳng).',
    'aɪ': 'Nguyên âm đôi /aɪ/: Mở miệng rõ ở /a/ rồi khép nhanh lên /ɪ/.',
    'aʊ': 'Nguyên âm đôi /aʊ/: Mở rộng miệng ở /a/ rồi chu tròn môi về /ʊ/.',
    't': 'Âm bật /t/: Đặt đầu lưỡi sát lợi trên rồi bật hơi dứt khoát, đặc biệt chú ý không nuốt âm /t/ ở cuối từ.',
    'd': 'Âm bật /d/: Bật đầu lưỡi từ lợi trên có rung cổ họng — đừng bỏ qua âm /d/ cuối từ quá khứ (-ed).',
    'k': 'Âm bật /k/: Gốc lưỡi chạm ngạc mềm bật hơi nhẹ, chú ý bật rõ khi đứng cuối từ.',
    'p': 'Âm bật /p/: Mím hai môi rồi bật hơi vô thanh rõ ràng (nhớ phân biệt với /b/).',
    'b': 'Âm /b/: Mím hai môi và bật âm có rung cổ họng.'
  };

  // Tricky consonants & vowels that Vietnamese learners frequently substitute
  const CONFUSABLE_PAIRS = [
    ['θ', 't'], ['θ', 's'], ['θ', 'f'],
    ['ð', 'd'], ['ð', 'z'],
    ['ʃ', 's'], ['ʒ', 'z'], ['tʃ', 's'], ['tʃ', 'ʃ'], ['dʒ', 'z'],
    ['r', 'l'], ['v', 'b'], ['v', 'f'], ['p', 'b'], ['t', 'd'], ['k', 'ɡ'], ['k', 'g'],
    ['iː', 'ɪ'], ['uː', 'ʊ'], ['æ', 'e'], ['æ', 'ɛ'], ['ɑː', 'ʌ'], ['ɔː', 'ɑː']
  ];

  let localVocabMap = null;

  function getLocalVocabMap() {
    if (localVocabMap) return localVocabMap;
    localVocabMap = Object.create(null);
    const words = window.TOEIC_VOCAB || [];
    words.forEach(item => {
      const key = item.word.toLowerCase().trim();
      if (!localVocabMap[key]) {
        // Extract first IPA segment cleanly if multiple (n)/(v) listed
        const firstIpa = String(item.ipa || '').split(';')[0].replace(/\(.*?\)/g, '').trim();
        localVocabMap[key] = firstIpa;
      }
    });
    return localVocabMap;
  }

  function isMicSupported() {
    return Boolean(SpeechRec);
  }

  function normalizeText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^\w\s'-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function editDistance(a, b) {
    const m = a.length;
    const n = b.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      }
    }
    return dp[m][n];
  }

  function similarityPct(actual, expected) {
    const a = normalizeText(actual);
    const b = normalizeText(expected);
    if (!a && !b) return 100;
    if (!a || !b) return 0;
    const dist = editDistance(a, b);
    const maxLen = Math.max(a.length, b.length);
    return Math.max(0, Math.round((1 - dist / maxLen) * 100));
  }

  // Parse an IPA string into structured phoneme tokens (preserving stress marks for display)
  function tokenizeIPA(ipaStr) {
    let s = String(ipaStr || '').split(';')[0].replace(/\(.*?\)/g, '').replace(/[\/\[\]]/g, '').trim();
    const tokens = [];
    let i = 0;
    while (i < s.length) {
      const ch = s[i];
      if (ch === ' ' || ch === '.') { i++; continue; }
      if (ch === 'ˈ' || ch === 'ˌ') {
        tokens.push({ symbol: ch, isStress: true });
        i++;
        continue;
      }
      let matched = null;
      for (const m of IPA_MULTI) {
        if (s.startsWith(m, i)) {
          matched = m;
          break;
        }
      }
      if (matched) {
        tokens.push({ symbol: matched, isStress: false });
        i += matched.length;
      } else {
        // Normalize variant IPA glyphs
        const sym = ch === 'g' ? 'ɡ' : ch === 'ɛ' ? 'e' : ch;
        tokens.push({ symbol: sym, isStress: false });
        i++;
      }
    }
    return tokens;
  }

  // Fallback English grapheme-to-IPA estimator when a custom word is offline/not in dictionary
  function estimateIPA(rawWord) {
    let w = normalizeText(rawWord).replace(/[^a-z]/g, '');
    if (!w) return '';
    // Apply common English spelling-to-IPA rules
    const rules = [
      [/tion$/, 'ʃən'], [/sion$/, 'ʒən'], [/ture$/, 'tʃər'], [/ious$/, 'iəs'],
      [/ment$/, 'mənt'], [/ness$/, 'nəs'], [/able$/, 'əbəl'], [/ible$/, 'əbəl'],
      [/ing$/, 'ɪŋ'], [/ght/, 't'], [/ph/, 'f'], [/sh/, 'ʃ'], [/ch/, 'tʃ'],
      [/th/, 'θ'], [/qu/, 'kw'], [/ck/, 'k'], [/ng/, 'ŋ'], [/ee/, 'iː'],
      [/ea/, 'iː'], [/oo/, 'uː'], [/ai|ay/, 'eɪ'], [/oa/, 'oʊ'], [/ou|ow/, 'aʊ'],
      [/oi|oy/, 'ɔɪ'], [/er|ir|ur/, 'ɜːr'], [/ar/, 'ɑːr'], [/or/, 'ɔːr'],
      [/c(?=[eiy])/, 's'], [/c/, 'k'], [/x/, 'ks'], [/y$/, 'i'], [/e$/, '']
    ];
    let out = w;
    rules.forEach(([re, rep]) => { out = out.replace(new RegExp(re, 'g'), rep); });
    return `/${out}/`;
  }

  // Resolve authoritative IPA word-by-word for ANY word, phrase, or sentence
  async function resolvePhraseIPA(text, knownIpaOverride = '') {
    const cleanText = String(text || '').trim();
    const rawTokens = cleanText.split(/\s+/).filter(Boolean);
    const vocabMap = getLocalVocabMap();
    const accent = window.ToeicStore?.getState().settings.ttsAccent || 'en-US';

    // Exact phrase match in our 2,106-word PDF dictionary
    const fullKey = cleanText.toLowerCase();
    if (knownIpaOverride && rawTokens.length === 1) {
      const cleanIpa = knownIpaOverride.split(';')[0].replace(/\(.*?\)/g, '').trim();
      return [{
        word: cleanText,
        clean: normalizeText(cleanText),
        ipa: cleanIpa,
        source: 'PDF TOEIC (đã hiệu đính)',
        phonemes: tokenizeIPA(cleanIpa)
      }];
    }
    if (vocabMap[fullKey] && rawTokens.length > 1) {
      const ipaParts = vocabMap[fullKey].replace(/[\/]/g, '').trim().split(/\s+/);
      if (ipaParts.length === rawTokens.length) {
        return rawTokens.map((tok, i) => ({
          word: tok,
          clean: normalizeText(tok),
          ipa: `/${ipaParts[i]}/`,
          source: 'PDF TOEIC (đã hiệu đính)',
          phonemes: tokenizeIPA(`/${ipaParts[i]}/`)
        }));
      }
    }

    const resolved = await Promise.all(rawTokens.map(async tok => {
      const clean = tok.toLowerCase().replace(/^[^a-zA-ZÀ-ÿ']+|[^a-zA-ZÀ-ÿ']+$/g, '');
      const ascii = normalizeText(clean);

      if (vocabMap[clean]) {
        return { word: tok, clean: ascii, ipa: vocabMap[clean], source: 'PDF TOEIC', phonemes: tokenizeIPA(vocabMap[clean]) };
      }
      if (COMMON_IPA[ascii]) {
        return { word: tok, clean: ascii, ipa: COMMON_IPA[ascii], source: 'Từ điển chuẩn', phonemes: tokenizeIPA(COMMON_IPA[ascii]) };
      }
      // Query Free Dictionary API for authoritative US/UK IPA
      if (window.ToeicTTS?.lookupDictionary) {
        const entry = await window.ToeicTTS.lookupDictionary(clean);
        const apiIpa = entry ? (accent === 'en-GB' ? entry.ukIpa : entry.usIpa) : '';
        if (apiIpa) {
          return { word: tok, clean: ascii, ipa: apiIpa, source: 'Từ điển chính thống', phonemes: tokenizeIPA(apiIpa) };
        }
      }
      const est = estimateIPA(clean);
      return { word: tok, clean: ascii, ipa: est, source: 'Ước lượng quy tắc', phonemes: tokenizeIPA(est) };
    }));

    return resolved;
  }

  function isConfusable(p1, p2) {
    return CONFUSABLE_PAIRS.some(([a, b]) => (a === p1 && b === p2) || (a === p2 && b === p1));
  }

  // Phoneme-level DP alignment between expected IPA phoneme list and spoken IPA phoneme list
  function alignPhonemes(expTokens, spkTokens) {
    const exp = expTokens.filter(t => !t.isStress).map(t => t.symbol);
    const spk = spkTokens.filter(t => !t.isStress).map(t => t.symbol);
    const m = exp.length;
    const n = spk.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    const bt = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0)); // 1:diag, 2:up(del), 3:left(ins)

    for (let i = 1; i <= m; i++) { dp[i][0] = i * 2; bt[i][0] = 2; }
    for (let j = 1; j <= n; j++) { dp[0][j] = j * 2; bt[0][j] = 3; }

    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const subCost = exp[i - 1] === spk[j - 1] ? 0 : isConfusable(exp[i - 1], spk[j - 1]) ? 1 : 2;
        const diag = dp[i - 1][j - 1] + subCost;
        const up = dp[i - 1][j] + 2;
        const left = dp[i][j - 1] + 2;
        if (diag <= up && diag <= left) { dp[i][j] = diag; bt[i][j] = 1; }
        else if (up <= left) { dp[i][j] = up; bt[i][j] = 2; }
        else { dp[i][j] = left; bt[i][j] = 3; }
      }
    }

    // Backtrack statuses for each expected non-stress phoneme
    const statuses = new Array(m).fill('miss');
    const actualAt = new Array(m).fill('');
    let i = m, j = n;
    while (i > 0 || j > 0) {
      const move = bt[i][j];
      if (move === 1 && i > 0 && j > 0) {
        if (exp[i - 1] === spk[j - 1]) statuses[i - 1] = 'ok';
        else if (isConfusable(exp[i - 1], spk[j - 1])) { statuses[i - 1] = 'warn'; actualAt[i - 1] = spk[j - 1]; }
        else { statuses[i - 1] = 'miss'; actualAt[i - 1] = spk[j - 1]; }
        i--; j--;
      } else if (move === 2 && i > 0) {
        statuses[i - 1] = 'miss';
        actualAt[i - 1] = '∅ (bị nuốt)';
        i--;
      } else if (j > 0) {
        j--;
      } else {
        break;
      }
    }

    // Re-attach stress markers cleanly
    let idx = 0;
    return expTokens.map(tk => {
      if (tk.isStress) return { symbol: tk.symbol, isStress: true, status: 'stress', actual: '' };
      const st = statuses[idx] || 'miss';
      const act = actualAt[idx] || '';
      idx++;
      return { symbol: tk.symbol, isStress: false, status: st, actual: act };
    });
  }

  // Persistent microphone stream cache (avoids re-prompting getUserMedia on every click)
  let cachedMicStream = null;
  let activeRecognition = null;
  let meterRaf = null;
  let meterAudioCtx = null;

  function isSecureForPersistentMic() {
    return window.location.protocol === 'https:' ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1';
  }

  async function ensureMicStream() {
    if (!navigator.mediaDevices?.getUserMedia) return null;
    if (cachedMicStream && cachedMicStream.active) {
      const liveTracks = cachedMicStream.getAudioTracks().filter(t => t.readyState === 'live');
      if (liveTracks.length) return cachedMicStream;
    }
    cachedMicStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    return cachedMicStream;
  }

  function releaseMic() {
    if (cachedMicStream) {
      cachedMicStream.getTracks().forEach(t => t.stop());
      cachedMicStream = null;
    }
  }

  function stopLevelMeter() {
    if (meterRaf) { cancelAnimationFrame(meterRaf); meterRaf = null; }
    if (meterAudioCtx) {
      try { meterAudioCtx.close(); } catch (_) {}
      meterAudioCtx = null;
    }
  }

  function startLevelMeter(stream, onLevel) {
    if (!stream || typeof onLevel !== 'function') return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      stopLevelMeter();
      meterAudioCtx = new AudioCtx();
      const src = meterAudioCtx.createMediaStreamSource(stream);
      const analyser = meterAudioCtx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        if (!meterAudioCtx) return;
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i];
        const avg = sum / data.length;
        onLevel(Math.min(100, Math.round((avg / 90) * 100)));
        meterRaf = requestAnimationFrame(tick);
      };
      tick();
    } catch (_) {}
  }

  function stopRecording() {
    if (activeRecognition) {
      try { activeRecognition.stop(); } catch (_) {}
    }
  }

  // Record audio via cached MediaStream + transcribe via SpeechRecognition simultaneously
  function recordAndRecognize(opts = {}) {
    return new Promise((resolve, reject) => {
      if (!SpeechRec) {
        reject(new Error('Trình duyệt không hỗ trợ SpeechRecognition. Hãy dùng Chrome hoặc Edge.'));
        return;
      }

      const rec = new SpeechRec();
      activeRecognition = rec;
      const settings = window.ToeicStore ? window.ToeicStore.getState().settings : {};
      rec.lang = opts.lang || settings.ttsAccent || 'en-US';
      rec.interimResults = true;
      rec.maxAlternatives = 5;

      let mediaRecorder = null;
      let audioChunks = [];
      let settled = false;
      let latestInterim = '';

      const startMedia = async () => {
        if (typeof MediaRecorder === 'undefined') return;
        try {
          const stream = await ensureMicStream();
          if (!stream) return;
          if (opts.onLevel) startLevelMeter(stream, opts.onLevel);
          const mime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
            ? 'audio/webm;codecs=opus'
            : MediaRecorder.isTypeSupported('audio/webm')
            ? 'audio/webm'
            : '';
          mediaRecorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
          mediaRecorder.ondataavailable = ev => { if (ev.data && ev.data.size > 0) audioChunks.push(ev.data); };
          mediaRecorder.start();
        } catch (_) {
          // Proceed with SpeechRecognition even if MediaRecorder unavailable
        }
      };

      function stopMediaAndReturn(payload) {
        activeRecognition = null;
        stopLevelMeter();
        const finalize = (blob, blobUrl) => {
          resolve(Object.assign({}, payload, { audioBlob: blob, audioUrl: blobUrl }));
        };

        if (mediaRecorder && mediaRecorder.state !== 'inactive') {
          mediaRecorder.onstop = () => {
            const blob = audioChunks.length ? new Blob(audioChunks, { type: mediaRecorder.mimeType || 'audio/webm' }) : null;
            const url = blob ? URL.createObjectURL(blob) : null;
            finalize(blob, url);
          };
          try { mediaRecorder.stop(); } catch (_) { finalize(null, null); }
        } else {
          finalize(null, null);
        }
      }

      rec.onresult = e => {
        if (settled) return;
        let finalRes = null;
        let interimTxt = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          if (e.results[i].isFinal) finalRes = e.results[i];
          else interimTxt += e.results[i][0]?.transcript || '';
        }
        if (interimTxt) {
          latestInterim = interimTxt.trim();
          if (opts.onInterim) opts.onInterim(latestInterim);
        }
        if (finalRes) {
          settled = true;
          const alternatives = [];
          for (let i = 0; i < finalRes.length; i++) {
            alternatives.push({
              transcript: finalRes[i].transcript || '',
              confidence: finalRes[i].confidence || 0
            });
          }
          stopMediaAndReturn({
            transcript: alternatives[0]?.transcript || '',
            confidence: alternatives[0]?.confidence || 0,
            alternatives
          });
        }
      };

      rec.onerror = e => {
        if (settled) return;
        settled = true;
        activeRecognition = null;
        stopLevelMeter();
        if (mediaRecorder && mediaRecorder.state !== 'inactive') { try { mediaRecorder.stop(); } catch (_) {} }
        const msg = e.error === 'not-allowed'
          ? 'Trình duyệt chưa cấp quyền Micro. Hãy chạy qua Start-TOEIC-Web.bat (localhost) hoặc HTTPS để trình duyệt nhớ quyền vĩnh viễn.'
          : e.error === 'no-speech'
          ? 'Không nghe thấy giọng nói. Hãy nhấn lại và nói rõ vào micro.'
          : `Lỗi thu âm (${e.error}).`;
        reject(new Error(msg));
      };

      rec.onend = () => {
        if (!settled) {
          settled = true;
          if (latestInterim) {
            stopMediaAndReturn({
              transcript: latestInterim,
              confidence: 0.8,
              alternatives: [{ transcript: latestInterim, confidence: 0.8 }]
            });
          } else {
            activeRecognition = null;
            stopLevelMeter();
            if (mediaRecorder && mediaRecorder.state !== 'inactive') { try { mediaRecorder.stop(); } catch (_) {} }
            reject(new Error('Không thu được giọng nói. Hãy thử lại gần micro hơn.'));
          }
        }
      };

      startMedia().finally(() => {
        try { rec.start(); } catch (err) {
          activeRecognition = null;
          stopLevelMeter();
          reject(err);
        }
      });
    });
  }

  // Backward-compatible quick listener for flashcards & grammar voice dictation
  function listenOnce(opts = {}) {
    return recordAndRecognize(opts).then(r => ({
      transcript: r.transcript,
      confidence: r.confidence,
      alternatives: r.alternatives,
      audioUrl: r.audioUrl,
      audioBlob: r.audioBlob
    }));
  }

  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = String(reader.result || '');
        const idx = result.indexOf(',');
        resolve(idx >= 0 ? result.slice(idx + 1) : result);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  // Deep Local IPA Phoneme Grader (works 100% offline/free)
  async function gradePronunciationLocal(targetText, recResult, resolvedTargetWords) {
    const targetWords = resolvedTargetWords || await resolvePhraseIPA(targetText);
    const spokenText = recResult.transcript || '';
    const spokenConfidence = typeof recResult.confidence === 'number' && recResult.confidence > 0 ? recResult.confidence : 0.86;
    const spokenResolved = spokenText ? await resolvePhraseIPA(spokenText) : [];

    // Align spoken words to target words greedily by position + similarity
    const usedSpk = new Set();
    const wordReports = [];
    const issueMap = new Map(); // symbol -> Set(word)
    let totalPhonemes = 0;
    let okPhonemes = 0;
    let warnPhonemes = 0;
    let endingTotal = 0;
    let endingOk = 0;
    let matchedWordCount = 0;

    targetWords.forEach((tw, idx) => {
      // Find best matching spoken word near index idx
      let bestIdx = -1;
      let bestSim = -1;
      spokenResolved.forEach((sw, si) => {
        if (usedSpk.has(si)) return;
        const posPenalty = Math.abs(si - idx) * 8;
        const sim = similarityPct(sw.clean, tw.clean) - posPenalty;
        if (sim > bestSim) { bestSim = sim; bestIdx = si; }
      });

      const matchedSw = (bestIdx >= 0 && similarityPct(spokenResolved[bestIdx].clean, tw.clean) >= 30)
        ? spokenResolved[bestIdx]
        : null;
      if (matchedSw) usedSpk.add(bestIdx);

      let aligned = alignPhonemes(tw.phonemes, matchedSw ? matchedSw.phonemes : []);
      const exactWordMatch = matchedSw && matchedSw.clean === tw.clean;
      if (exactWordMatch) matchedWordCount++;

      // Acoustic confidence check: if browser recognized the word with low confidence (<0.82), flag tricky IPA phonemes as 'warn' instead of blindly giving 100%
      if (exactWordMatch && spokenConfidence < 0.82) {
        aligned = aligned.map(ph => {
          if (!ph.isStress && ['θ', 'ð', 'ʃ', 'ʒ', 'tʃ', 'dʒ', 'æ', 'iː', 'ɜːr', 'ɝː', 'v', 'z'].includes(ph.symbol)) {
            return Object.assign({}, ph, { status: 'warn', actual: 'độ rõ thấp' });
          }
          return ph;
        });
      }

      const nonStress = aligned.filter(p => !p.isStress);
      const wordOk = nonStress.filter(p => p.status === 'ok').length;
      const wordWarn = nonStress.filter(p => p.status === 'warn').length;
      totalPhonemes += nonStress.length;
      okPhonemes += wordOk;
      warnPhonemes += wordWarn;

      // Ending consonant check
      const lastPh = nonStress[nonStress.length - 1];
      const endingConsonants = ['t', 'd', 'k', 'p', 's', 'z', 'f', 'v', 'ʃ', 'tʃ', 'dʒ', 'θ', 'ð', 'l', 'n', 'm', 'ŋ'];
      if (lastPh && endingConsonants.includes(lastPh.symbol)) {
        endingTotal++;
        if (lastPh.status === 'ok') endingOk++;
      }

      // Collect specific mispronounced IPA symbols for actionable coaching
      const wordIssues = [];
      nonStress.forEach((ph, pIdx) => {
        if (ph.status !== 'ok') {
          const isEnding = pIdx === nonStress.length - 1 && endingConsonants.includes(ph.symbol);
          const key = isEnding ? `END:${ph.symbol}` : ph.symbol;
          if (!issueMap.has(key)) issueMap.set(key, new Set());
          issueMap.get(key).add(tw.word);
          wordIssues.push({ symbol: ph.symbol, status: ph.status, actual: ph.actual, isEnding });
        }
      });

      const wordScore = nonStress.length
        ? Math.round(((wordOk + wordWarn * 0.55) / nonStress.length) * 100)
        : (exactWordMatch ? 100 : 0);

      wordReports.push({
        word: tw.word,
        ipa: tw.ipa,
        ipaSource: tw.source,
        spokenWord: matchedSw ? matchedSw.word : '(bỏ sót)',
        score: wordScore,
        phonemes: aligned,
        issues: wordIssues
      });
    });

    // 4-part detailed rubric (Total 100)
    const phonemeRatio = totalPhonemes ? (okPhonemes + warnPhonemes * 0.55) / totalPhonemes : 0;
    const endingRatio = endingTotal ? endingOk / endingTotal : phonemeRatio;
    const wordRatio = targetWords.length ? matchedWordCount / targetWords.length : 0;
    const stressRatio = Math.min(1, phonemeRatio * 0.7 + spokenConfidence * 0.3);

    const phonemeScore = Math.round(phonemeRatio * 40);
    const endingScore = Math.round(endingRatio * 25);
    const stressScore = Math.round(stressRatio * 20);
    const fluencyScore = Math.round(((wordRatio * 0.65) + (spokenConfidence * 0.35)) * 15);
    const overallScore = Math.min(100, phonemeScore + endingScore + stressScore + fluencyScore);

    // Build detailed Vietnamese coaching list
    const coaching = [];
    issueMap.forEach((wordSet, key) => {
      const wordsStr = Array.from(wordSet).slice(0, 3).join(', ');
      if (key.startsWith('END:')) {
        const sym = key.slice(4);
        coaching.push({
          tag: `Âm cuối /${sym}/`,
          words: wordsStr,
          tip: `Bạn bị nuốt hoặc bật chưa rõ âm cuối /${sym}/ trong (${wordsStr}). ${IPA_COACH[sym] || 'Hãy bật nhẹ âm cuối trước khi kết thúc từ.'}`
        });
      } else {
        coaching.push({
          tag: `Âm vị /${key}/`,
          words: wordsStr,
          tip: `Cần chỉnh âm /${key}/ trong (${wordsStr}). ${IPA_COACH[key] || 'Hãy nghe lại giọng bản ngữ ở tốc độ 0.75x và bắt chước đúng khẩu hình.'}`
        });
      }
    });

    // Add primary stress guidance for multi-syllable words
    const multiSyllable = targetWords.filter(tw => tw.ipa.includes('ˈ') && tw.ipa.length > 6);
    if (multiSyllable.length && overallScore < 95) {
      const sample = multiSyllable[0];
      coaching.push({
        tag: 'Trọng âm (ˈ)',
        words: sample.word,
        tip: `Chú ý dấu trọng âm chính (ˈ) trong ${sample.word} ${sample.ipa}: đọc âm tiết ngay sau dấu ˈ cao hơn, dài hơn và mạnh hơn; các âm tiết còn lại đọc lướt nhẹ thành /ə/ hoặc /ɪ/.`
      });
    }

    if (!coaching.length) {
      coaching.push({
        tag: 'Rất tốt!',
        words: targetText,
        tip: `Bạn đã khớp rõ các âm vị IPA chính (độ tin cậy nhận diện ${Math.round(spokenConfidence * 100)}%). Hãy nghe lại bản ghi âm giọng mình so với giọng từ điển để trau chuốt thêm ngữ điệu tự nhiên.`
      });
    }

    return {
      engine: 'local-ipa',
      overallScore,
      breakdown: { phonemeScore, endingScore, stressScore, fluencyScore },
      spokenText,
      confidencePct: Math.round(spokenConfidence * 100),
      alternatives: (recResult.alternatives || []).slice(0, 3).map(a => a.transcript),
      audioUrl: recResult.audioUrl || null,
      words: wordReports,
      coaching,
      summary: overallScore >= 90
        ? 'Phát âm rất rõ ràng và sát chuẩn IPA!'
        : overallScore >= 75
        ? 'Phát âm khá tốt — chỉnh thêm vài âm vị và âm cuối tô vàng/đỏ bên dưới để đạt chuẩn 90+.'
        : 'Cần sửa kỹ các âm vị IPA tô đỏ bên dưới. Hãy bấm nghe chậm 0.75x và tập đọc từng âm tiết.'
    };
  }

  // Optional Multimodal Gemini Audio Grader (listens directly to the user's actual audio recording!)
  async function gradePronunciation(targetText, recResult, resolvedTargetWords) {
    const localReport = await gradePronunciationLocal(targetText, recResult, resolvedTargetWords);
    const apiKey = window.ToeicStore?.getState().settings.geminiApiKey?.trim();
    if (!apiKey || !recResult.audioBlob) return localReport;

    try {
      const b64 = await blobToBase64(recResult.audioBlob);
      const targetWords = resolvedTargetWords || await resolvePhraseIPA(targetText);
      const ipaLine = targetWords.map(w => `${w.word} ${w.ipa}`).join(' | ');

      const prompt = `You are a strict English phonetics & TOEIC pronunciation coach.
Listen CAREFULLY to the user's audio recording and compare EVERY IPA phoneme against the target text.
Target text: "${targetText}"
Reference IPA: ${ipaLine}

Grade strictly like a real linguist (detect vowel length /iː/ vs /ɪ/, /æ/ vs /e/, /θ/ /ð/, /ʃ/ /tʃ/ /dʒ/, dropped ending consonants, wrong word stress).
Return ONLY valid JSON with this exact schema:
{
  "overallScore": <0-100>,
  "breakdown": { "phonemeScore": <0-40>, "endingScore": <0-25>, "stressScore": <0-20>, "fluencyScore": <0-15> },
  "summary": "<1 concise Vietnamese sentence summarizing pronunciation quality>",
  "words": [
    {
      "word": "<target word>",
      "ipa": "</ipa/>",
      "score": <0-100>,
      "phonemes": [{ "symbol": "<ipa phoneme or ˈ>", "isStress": <boolean>, "status": "<ok|warn|miss|stress>", "actual": "<what user pronounced if warn/miss, else empty>" }]
    }
  ],
  "coaching": [
    { "tag": "<e.g. Âm /θ/ hoặc Trọng âm>", "words": "<word(s)>", "tip": "<detailed Vietnamese articulatory tip explaining exact mistake and tongue/lip correction>" }
  ]
}`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              parts: [
                { text: prompt },
                { inline_data: { mime_type: recResult.audioBlob.type || 'audio/webm', data: b64 } }
              ]
            }],
            generationConfig: { responseMimeType: 'application/json', temperature: 0.2 }
          })
        }
      );
      if (!res.ok) throw new Error(`Gemini ${res.status}`);
      const data = await res.json();
      const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed.overallScore !== 'number' || !Array.isArray(parsed.words)) {
        return localReport;
      }

      return Object.assign({}, localReport, parsed, {
        engine: 'gemini-audio',
        spokenText: recResult.transcript,
        audioUrl: recResult.audioUrl
      });
    } catch (_) {
      return localReport;
    }
  }

  function compareWords(spoken, expected) {
    const expWords = normalizeText(expected).split(' ').filter(Boolean);
    const spkWords = normalizeText(spoken).split(' ').filter(Boolean);
    const spkSet = new Set(spkWords);
    const tokens = expWords.map(w => {
      const exact = spkSet.has(w);
      const near = !exact && spkWords.some(sw => editDistance(sw, w) <= Math.max(1, Math.floor(w.length / 4)));
      return { word: w, status: exact ? 'ok' : near ? 'warn' : 'miss' };
    });
    return { pct: similarityPct(spoken, expected), tokens };
  }

  function gradeDictation(input, target) {
    const cleanIn = normalizeText(input);
    const cleanTarget = normalizeText(target);
    return { exact: cleanIn === cleanTarget, pct: similarityPct(cleanIn, cleanTarget), cleanIn, cleanTarget };
  }

  function checkTermUsed(sentence, word) {
    const normSentence = normalizeText(sentence);
    const base = normalizeText(word.replace(/\(.*?\)/g, ''));
    if (!base) return false;
    if (normSentence.includes(base)) return true;
    if (!base.includes(' ') && base.length >= 4) {
      const stem = base.replace(/(e|y)$/, '');
      const re = new RegExp(`\\b${stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[a-z]{0,4}\\b`, 'i');
      return re.test(normSentence);
    }
    return false;
  }

  function evaluateSentenceLocally(sentence, wordItem) {
    const text = String(sentence || '').trim();
    const words = text.split(/\s+/).filter(Boolean);
    const termUsed = checkTermUsed(text, wordItem.word);
    const hasCap = /^[A-Z]/.test(text);
    const hasPunct = /[.!?]$/.test(text);
    let score = 40 + (termUsed ? 35 : 0) + (words.length >= 6 ? 15 : words.length >= 4 ? 8 : 0) + (hasCap ? 5 : 0) + (hasPunct ? 5 : 0);
    score = Math.min(98, score);

    const tips = [];
    if (!termUsed) tips.push(`Bạn chưa dùng từ mục tiêu "${wordItem.word}" trong câu.`);
    if (words.length < 6) tips.push('Hãy mở rộng thêm bối cảnh công sở để đạt chuẩn TOEIC 700+.');
    if (!hasCap) tips.push('Nên viết hoa chữ cái đầu câu.');
    if (!hasPunct) tips.push('Nên kết thúc câu bằng dấu chấm (.) hoặc dấu hỏi (?).');
    if (!tips.length) tips.push('Câu có cấu trúc rõ ràng và đã vận dụng đúng từ mục tiêu!');

    const suggested = text ? (hasCap ? text : text.charAt(0).toUpperCase() + text.slice(1)) + (hasPunct ? '' : '.') : wordItem.example;
    return { source: 'local', score, termUsed, cefr: score >= 85 ? 'B2' : score >= 65 ? 'B1' : 'A2', tone: 'Công sở (TOEIC)', corrected: suggested, tip: tips.join(' ') };
  }

  async function evaluateSentenceWithAI(sentence, wordItem) {
    const apiKey = window.ToeicStore?.getState().settings.geminiApiKey?.trim();
    if (!apiKey) return evaluateSentenceLocally(sentence, wordItem);
    const prompt = `You are an English TOEIC tutor.
Target TOEIC word: "${wordItem.word}" (${wordItem.pos}) - Vietnamese meaning: "${wordItem.meaning}".
Learner's sentence: "${sentence}"
Return ONLY valid JSON: {"score":<0-100>,"termUsed":<bool>,"cefr":"<A2|B1|B2|C1>","tone":"<Normal|Formal|Casual>","corrected":"<corrected English>","tip":"<concise Vietnamese feedback>"}`;
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.3 } })
      });
      if (!res.ok) throw new Error(`API ${res.status}`);
      const data = await res.json();
      const parsed = JSON.parse(data?.candidates?.[0]?.content?.parts?.[0]?.text || '');
      return Object.assign({ source: 'gemini' }, parsed);
    } catch (_) {
      return evaluateSentenceLocally(sentence, wordItem);
    }
  }

  function buildSetReadingLocally(setObj, pickedWords) {
    const w = pickedWords;
    const topicEn = setObj.titleEn || setObj.title;
    const sentences = [
      `Dear Team, we are sharing a brief update regarding our upcoming ${topicEn.toLowerCase()} plan.`,
      `First, every department should carefully review "${w[0]?.word || 'policy'}" (${w[0]?.meaning || ''}) before the end of this week.`,
      `Our coordinator highlighted "${w[1]?.word || 'schedule'}" as a key factor to improve efficiency and avoid unnecessary delays.`,
      w[2] ? `In addition, staff members dealing with "${w[2].word}" are advised to document any changes promptly.` : '',
      w[3] ? `Management also emphasized "${w[3].word}" so that clients and partners remain fully informed.` : '',
      w[4] ? `Finally, please contact the office if you have questions about "${w[4].word}" prior to Friday's briefing.` : ''
    ].filter(Boolean);

    const q1Word = w[0];
    const q2Word = w[Math.min(1, w.length - 1)];
    const distractors1 = (setObj.words || []).filter(x => x.id !== q1Word?.id).slice(0, 3);
    const distractors2 = (setObj.words || []).filter(x => x.id !== q2Word?.id).slice(2, 5);
    const makeOpts = (correctItem, others) => {
      const list = [correctItem, ...others.slice(0, 3)].filter(Boolean).sort(() => Math.random() - 0.5);
      return { options: list.map(x => x.meaning), answer: list.findIndex(x => x.id === correctItem.id) };
    };
    const questions = [];
    if (q1Word) {
      const q1 = makeOpts(q1Word, distractors1);
      questions.push({ id: `dyn_q1_${q1Word.id}`, question: `Trong đoạn thông báo trên, từ "${q1Word.word}" mang nghĩa nào sau đây?`, options: q1.options, answer: q1.answer, explanation: `"${q1Word.word}" (${q1Word.pos}) ${q1Word.ipa} = ${q1Word.meaning}.` });
    }
    if (q2Word && q2Word.id !== q1Word?.id) {
      const q2 = makeOpts(q2Word, distractors2);
      questions.push({ id: `dyn_q2_${q2Word.id}`, question: `Thuật ngữ "${q2Word.word}" được người điều phối nhấn mạnh có nghĩa là gì?`, options: q2.options, answer: q2.answer, explanation: `"${q2Word.word}" (${q2Word.pos}) ${q2Word.ipa} = ${q2Word.meaning}.` });
    }
    return { source: 'local', title: `Workplace Memo — ${setObj.title} (${topicEn})`, sentences, glossary: pickedWords, questions };
  }

  return {
    isMicSupported,
    isSecureForPersistentMic,
    releaseMic,
    stopRecording,
    normalizeText,
    similarityPct,
    tokenizeIPA,
    resolvePhraseIPA,
    alignPhonemes,
    recordAndRecognize,
    listenOnce,
    gradePronunciationLocal,
    gradePronunciation,
    compareWords,
    gradeDictation,
    checkTermUsed,
    evaluateSentenceLocally,
    evaluateSentenceWithAI,
    buildSetReadingLocally,
    IPA_COACH
  };
})();
