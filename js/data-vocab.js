// Unified Loader for all 44 TOEIC PDF Study Sets (~2,000+ entries) + Smart Example Templates
(function () {
  const chunks = window.TOEIC_PDF_CHUNKS || [];

  function buildContextSentence(word, pos, topicEn) {
    const w = word.trim();
    const p = (pos || '').toLowerCase();
    const lower = w.charAt(0).toLowerCase() + w.slice(1);
    if (p.startsWith('v')) {
      return `Our team needs to ${lower} carefully in this ${topicEn.toLowerCase()} situation.`;
    }
    if (p.startsWith('adj')) {
      return `This ${lower} detail is important for our ${topicEn.toLowerCase()} plan.`;
    }
    if (p.startsWith('adv')) {
      return `Please review the ${topicEn.toLowerCase()} report ${lower} before Friday.`;
    }
    if (p.startsWith('prep')) {
      return `The staff updated the schedule ${lower} the latest ${topicEn.toLowerCase()} policy.`;
    }
    return `We discussed the ${lower} during today's ${topicEn.toLowerCase()} briefing.`;
  }

  const sets = [];
  const allWords = [];

  chunks.forEach((chunk, sIdx) => {
    const setWords = chunk.words.map((row, wIdx) => {
      const id = `${chunk.id}_w${String(wIdx + 1).padStart(3, '0')}`;
      const item = {
        id,
        setId: chunk.id,
        topic: `${chunk.title} (${chunk.titleEn})`,
        topicVi: chunk.title,
        topicEn: chunk.titleEn,
        category: chunk.category,
        word: row[0],
        pos: row[1],
        ipa: row[2],
        meaning: row[3],
        example: row[4] || buildContextSentence(row[0], row[1], chunk.titleEn)
      };
      allWords.push(item);
      return item;
    });

    sets.push({
      id: chunk.id,
      index: sIdx + 1,
      title: chunk.title,
      titleEn: chunk.titleEn,
      category: chunk.category,
      count: setWords.length,
      words: setWords
    });
  });

  window.TOEIC_SETS = sets;
  window.TOEIC_VOCAB = allWords;
})();
