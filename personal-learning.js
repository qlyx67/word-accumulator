/* Quick capture, personal collections, and self-checked translations. */
(() => {
  'use strict';

  const collectionId = 'personal-words';
  const collectionName = '收藏单词';
  const sentenceStorageKey = 'word-accumulator.translation.v1';
  const dialog = byId('quick-add');
  const quickText = byId('quick-text');
  const quickType = byId('quick-type');
  const quickStatus = byId('quick-status');
  const quickPreview = byId('quick-preview');
  const quickSave = byId('quick-save');
  const collectionStatus = byId('collection-status');
  const dictionaryForm = byId('dictionary-form');
  const dictionaryInput = byId('dictionary-input');
  const dictionaryStatus = byId('dictionary-status');
  const dictionaryResult = byId('dictionary-result');
  const dictionaryPronunciation = byId('dictionary-pronunciation');
  const quickPronunciation = byId('quick-pronunciation');
  const answer = byId('translation-answer');
  const ratings = [...document.querySelectorAll('[data-translation-rating]')];
  const normalize = text => text.normalize('NFKC').trim().replace(/[‘’]/g, "'")
    .replace(/\s+/g, ' ').toLowerCase();
  const comparable = text => normalize(text).replace(/[.!?。！？]+$/, '');
  const otherLanguage = lang => lang === 'en' ? 'zh' : 'en';
  const directionLabel = lang => lang === 'en' ? '英译中' : '汉译英';
  const navigate = view => document.dispatchEvent(new CustomEvent('personal-navigate', { detail: view }));

  let kind = 'word';
  let drafts = [];
  let lookup;
  let quickTimer;
  let dictionaryTimer;
  let dictionaryTask;
  let dictionaryEntry;
  let edit = null;
  let direction = 'en';
  let reviewOnly = false;
  let roundDirty = true;
  let queue = [];
  let step = 0;
  let passed = 0;
  let submitted = false;
  const translationSeen = { en: new Set(), zh: new Set() };
  const lastTranslation = {};
  let noticeTimer;

  function readList(key) {
    try {
      const parsed = JSON.parse(localStorage.getItem(key));
      if (Array.isArray(parsed)) return parsed;
    } catch {}
    return [];
  }

  function savedWords() {
    return readList(deckListKey).find(deck => deck.id === collectionId)?.words || [];
  }

  function savedSentences() {
    return readList(sentenceStorageKey).filter(item => item && typeof item.id === 'string' &&
      typeof item.en === 'string' && typeof item.zh === 'string' &&
      (item.source === 'en' || item.source === 'zh'));
  }

  function storeChanges(wordEntries, sentences) {
    const changes = [];
    if (wordEntries) {
      const otherDecks = readList(deckListKey).filter(deck => deck.id !== collectionId);
      if (wordEntries.length) otherDecks.push({ id: collectionId, name: collectionName, words: wordEntries });
      changes.push([deckListKey, JSON.stringify(otherDecks)]);
    }
    if (sentences) changes.push([sentenceStorageKey, JSON.stringify(sentences)]);

    const previous = changes.map(([key]) => [key, localStorage.getItem(key)]);
    let written = 0;
    try {
      for (const [key, value] of changes) {
        localStorage.setItem(key, value);
        written++;
      }
    } catch (error) {
      for (const [key, value] of previous.slice(0, written)) {
        if (value === null) localStorage.removeItem(key);
        else localStorage.setItem(key, value);
      }
      throw error;
    }
    if (sentences) roundDirty = true;
    if (wordEntries) syncDeckOption(wordEntries.length);
  }

  function syncDeckOption(count) {
    const existing = [...deckSelect.options].find(option => option.value === collectionId);
    if (count) {
      const option = existing || new Option('', collectionId);
      option.textContent = collectionName + ' · ' + count + ' 词';
      if (!existing) deckSelect.add(option);
    } else if (existing && activeDeck?.id !== collectionId) {
      existing.remove();
    }
  }

  function reloadInto(deckId, view, notice = '') {
    try {
      sessionStorage.setItem('word-accumulator.next-view', view);
      if (notice) sessionStorage.setItem('word-accumulator.collection-notice', notice);
    } catch {}
    localStorage.setItem(deckSelectionKey, deckId);
    location.reload();
  }

  function resetDrafts() {
    clearTimeout(quickTimer);
    lookup?.abort();
    lookup = undefined;
    drafts = [];
    quickPreview.disabled = false;
    quickSave.disabled = false;
    quickStatus.textContent = '';
    byId('quick-review').hidden = true;
  }

  function openQuick(type = 'auto') {
    edit = null;
    resetDrafts();
    quickText.value = '';
    quickType.value = type;
    quickPronunciation.hidden = true;
    stopSpeech();
    prepareStudySpeech();
    byId('quick-add-title').textContent = '添加单词或句子';
    byId('quick-form').hidden = false;
    quickSave.textContent = '加入学习';
    document.dispatchEvent(new Event('study-controls-updated'));
    dialog.showModal();
    quickText.focus();
  }

  function parseQuickLine(line, type) {
    const parts = line.split(line.includes('\t') ? '\t' : '|').map(part => part.trim());
    const [source, second = '', third = '', fourth = ''] = parts;
    const identified = /[\u3400-\u9fff]/.test(source) ? 'zh' :
      /^[a-z]+(?:[-'’][a-z]+)*$/i.test(source) ? 'word' : 'en';
    const format = type === 'auto' ? identified : type;
    if (!source) return null;

    if (format === 'word') {
      if (!termPattern.test(source) || source.length > 90) return null;
      const hasPos = parts.length >= 2 && (posPattern.test(second) || (!second && parts.length >= 3));
      return {
        kind: 'word',
        term: source,
        pos: hasPos ? second : '',
        meaning: (hasPos ? third : second).slice(0, 1000),
        example: (hasPos ? fourth : third).slice(0, 1000)
      };
    }

    return {
      kind: 'sentence',
      source: format,
      [format]: source.slice(0, 1500),
      [otherLanguage(format)]: second.slice(0, 1500)
    };
  }

  function addField(container, row, key, title, multiline = false, locked = false) {
    const label = document.createElement('label');
    const input = document.createElement(multiline ? 'textarea' : 'input');
    input.value = row[key] || '';
    input.maxLength = key === 'term' ? 90 : key === 'pos' ? 150 : 1500;
    if (multiline) input.rows = 2;
    input.readOnly = locked;
    if (key === 'en' || key === 'term' || key === 'example') input.lang = 'en';
    input.addEventListener('input', () => {
      if (key === 'term' && normalize(row.term) !== normalize(input.value)) {
        for (const field of ['audio', 'audioUs', 'audioUk', 'phonetic', 'phoneticUs', 'phoneticUk']) delete row[field];
      }
      if (key === 'example' || key === 'term') {
        for (const field of ['exampleId', 'exampleAuthor', 'exampleZh', 'exampleZhId', 'exampleZhAuthor', 'exampleMachineTranslated']) delete row[field];
      }
      row[key] = input.value.trim();
    });
    label.append(title, input);
    container.append(label);
    return input;
  }

  function renderDrafts() {
    byId('quick-rows').replaceChildren(...drafts.map((row, index) => {
      const entry = document.createElement('div');
      entry.className = 'quick-row';
      const tools = document.createElement('div');
      tools.className = 'quick-row-tools';
      if (!edit) tools.append(button('移除', () => {
        drafts.splice(index, 1);
        renderDrafts();
      }));
      if (row.kind === 'word') {
        const status = document.createElement('span');
        status.className = 'tag';
        status.setAttribute('role', 'status');
        if (drafts.length !== 1 || quickPronunciation.hidden || edit) {
          tools.prepend(button('试听发音', () => speakStudy(row, status)), status);
        }
        addField(entry, row, 'term', '单词或短语', false, Boolean(edit));
        const fields = document.createElement('div');
        fields.className = 'quick-word-fields';
        addField(fields, row, 'pos', '词性');
        addField(fields, row, 'meaning', '释义');
        entry.append(fields);
        const field = addField(entry, row, 'example', '例句', true);
        appendExampleDetails(entry, row);
        field.addEventListener('input', () => entry.querySelector('.example-details')?.remove(), { once: true });
      } else {
        for (const lang of [row.source, otherLanguage(row.source)]) {
          addField(entry, row, lang, lang === 'en' ? '英文' : '中文', true);
        }
      }
      entry.append(tools);
      return entry;
    }));
    byId('quick-review').hidden = !drafts.length;
  }

  function appendExampleDetails(container, row) {
    const details = document.createElement('div');
    details.className = 'example-details';
    if (row.exampleZh) {
      const translation = document.createElement('p');
      translation.textContent = row.exampleZh + (row.exampleMachineTranslated ? '（机器翻译）' : '');
      details.append(translation);
    }
    for (const [id, author] of [[row.exampleId, row.exampleAuthor], [row.exampleZhId, row.exampleZhAuthor]]) {
      if (!id) continue;
      const source = document.createElement('a');
      source.href = 'https://tatoeba.org/en/sentences/show/' + encodeURIComponent(id);
      source.textContent = 'Tatoeba · ' + author;
      source.target = '_blank';
      source.rel = 'noopener';
      details.append(source);
    }
    if (details.childElementCount) container.append(details);
  }

  async function previewQuick() {
    resetDrafts();
    const lines = quickText.value.split(/\r?\n/).filter(line => line.trim());
    if (lines.length > 50) {
      quickStatus.textContent = '一次最多添加 50 条。更多词汇可以用批量导入。';
      return;
    }
    const rows = lines.map(line => parseQuickLine(line, quickType.value)).filter(Boolean);
    if (!rows.length) {
      quickStatus.textContent = '请检查输入，或手动选择内容类型。';
      return;
    }

    const task = new AbortController();
    lookup = task;
    quickPreview.disabled = true;
    const wordsToLookup = rows.filter(row => row.kind === 'word');
    if (wordsToLookup.length) quickStatus.textContent = '正在查找单词的释义和例句…';
    let next = 0;
    await Promise.all(Array.from({ length: Math.min(5, wordsToLookup.length) }, async () => {
      while (next < wordsToLookup.length && !task.signal.aborted) {
        const row = wordsToLookup[next++];
        WordDictionary.fill(row, await WordDictionary.lookup(row.term, task.signal));
      }
    }));
    if (task.signal.aborted) return;
    lookup = undefined;
    quickPreview.disabled = false;
    drafts = rows;
    renderDrafts();
    const messages = [];
    if (lines.length !== rows.length) messages.push('已跳过 ' + (lines.length - rows.length) + ' 条格式无效的内容。');
    if (wordsToLookup.some(row => !row.meaning || !row.example)) messages.push('有些词缺少释义或例句，可以手动补上，也可先保存。');
    if (rows.some(row => row.kind === 'sentence' && (!row.zh || !row.en))) messages.push('句子可以先收藏。补齐中英两栏后，就能用于翻译练习。');
    quickStatus.textContent = messages.join(' ');
  }

  byId('quick-form').addEventListener('submit', event => {
    event.preventDefault();
    previewQuick();
  });

  function announce(message) {
    collectionStatus.textContent = message;
    const toast = byId('personal-notice');
    toast.textContent = document.body.dataset.view === 'collection' ? '' : message;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { toast.textContent = ''; }, 3200);
  }

  function renderDictionary(entry, pending = false) {
    dictionaryResult.replaceChildren();
    dictionaryResult.hidden = !(entry?.meaning || entry?.englishMeaning || entry?.example);
    if (dictionaryResult.hidden) return;

    const heading = document.createElement('h2');
    heading.lang = 'en';
    heading.textContent = entry.term;
    const pronunciationBar = document.createElement('div');
    pronunciationBar.className = 'dictionary-audio';
    for (const [label, value] of [['英', entry.phoneticUk], ['美', entry.phoneticUs], ['', entry.phonetic]]) {
      if (!value || !label && (entry.phoneticUk && entry.phoneticUs)) continue;
      const ipa = document.createElement('span');
      ipa.lang = 'en-fonipa';
      ipa.textContent = (label ? label + ' ' : '') + '/' + value.replace(/^\/|\/$/g, '') + '/';
      pronunciationBar.append(ipa);
    }
    dictionaryResult.append(heading, pronunciationBar);

    const meanings = document.createElement('dl');
    meanings.className = 'dictionary-meanings';
    const groups = entry.definitions || [[entry.pos || '释义', [entry.meaning || entry.englishMeaning || '']]];
    for (const [pos, senses] of groups) {
      const text = senses.filter(Boolean).join('；');
      if (!text) continue;
      const label = document.createElement('dt');
      label.textContent = pos;
      const definition = document.createElement('dd');
      definition.textContent = text;
      meanings.append(label, definition);
    }
    if (meanings.childElementCount) dictionaryResult.append(meanings);

    if (entry.example) {
      const example = document.createElement('div');
      example.className = 'dictionary-example';
      const title = document.createElement('h3');
      title.textContent = '例句';
      const sentence = document.createElement('p');
      sentence.lang = 'en';
      sentence.textContent = entry.example;
      example.append(title, sentence);
      appendExampleDetails(example, entry);
      dictionaryResult.append(example);
    }

    const saved = savedWords().some(word => WordDictionary.normalize(word.term) === entry.term);
    const add = button(saved ? '已加入学习' : entry.meaning ? '＋ 加入学习' : '＋ 补充释义后添加', () => {
      const draft = { kind: 'word', term: entry.term, pos: '', meaning: '', example: '' };
      WordDictionary.fill(draft, entry);
      if (!entry.meaning) {
        openQuick('word');
        quickText.value = draft.term;
        drafts = [draft];
        renderDrafts();
        return;
      }
      try {
        const entries = savedWords();
        if (!entries.some(word => WordDictionary.normalize(word.term) === entry.term)) {
          const { kind: ignored, ...fields } = draft;
          entries.push({ ...fields, topic: collectionName });
          storeChanges(entries);
        }
        kind = 'word';
        if (activeDeck?.id === collectionId) {
          try { sessionStorage.setItem('word-accumulator.lookup-term', entry.term); } catch {}
          reloadInto(collectionId, 'lookup', '已加入学习，可在「已添加」查看。');
          return;
        }
        announce('已加入学习，可在「已添加」查看。');
        add.textContent = '已加入学习';
        add.disabled = true;
      } catch {
        dictionaryStatus.textContent = '无法保存，请检查浏览器存储空间。';
      }
    });
    add.className = 'primary dictionary-add';
    add.disabled = saved || pending && !entry.meaning;
    dictionaryResult.append(add);
  }

  function cancelDictionary() {
    clearTimeout(dictionaryTimer);
    dictionaryTask?.abort();
    dictionaryTask = undefined;
  }

  async function searchDictionary() {
    cancelDictionary();
    const term = WordDictionary.normalize(dictionaryInput.value);
    dictionaryPronunciation.hidden = !termPattern.test(term);
    dictionaryEntry = undefined;
    dictionaryResult.hidden = true;
    if (!termPattern.test(term)) {
      dictionaryStatus.textContent = term ? '请输入英文单词或短语，例如 plot。' : '';
      return;
    }
    const task = new AbortController();
    dictionaryTask = task;
    dictionaryStatus.textContent = '正在查词…';
    const entry = await WordDictionary.lookup(term, task.signal, partial => {
      renderDictionary(partial, true);
      if (!dictionaryResult.hidden) dictionaryStatus.textContent = partial.exampleZh ? '' : '正在补充例句…';
    });
    if (task.signal.aborted) return;
    dictionaryTask = undefined;
    dictionaryEntry = entry;
    renderDictionary(entry);
    if (dictionaryResult.hidden) {
      dictionaryStatus.textContent = '暂未查到这个词。检查拼写后可再试一次。';
      return;
    }
    const notes = [];
    if (!entry.meaning) notes.push('暂无中文释义。');
    else if (entry.translated) notes.push('中文释义由 MyMemory 翻译，供参考。');
    if (!entry.exampleZh) notes.push(entry.example ? '暂无例句的中文译文。' : '暂无可用例句。');
    dictionaryStatus.textContent = notes.join(' ');
  }

  function queueDictionarySearch() {
    cancelDictionary();
    stopSpeech();
    dictionaryEntry = undefined;
    dictionaryResult.hidden = true;
    dictionaryStatus.textContent = '';
    const term = WordDictionary.normalize(dictionaryInput.value);
    dictionaryPronunciation.hidden = !termPattern.test(term);
    if (term) dictionaryTimer = setTimeout(searchDictionary, 300);
  }

  function saveDrafts() {
    const wordEntries = savedWords();
    const sentences = savedSentences();
    let wordsChanged = false;
    let sentencesChanged = false;
    let added = 0;
    let duplicates = 0;
    const focusedKind = drafts[0]?.kind;

    for (const row of drafts) {
      if (row.kind === 'word') {
        if (!termPattern.test(row.term)) throw Error('请填写有效的英文单词或短语。');
        const { kind: ignored, ...fields } = row;
        const word = { ...fields, topic: collectionName };
        const index = wordEntries.findIndex(item => normalize(item.term) === normalize(word.term));
        if (edit && index >= 0) wordEntries[index] = word;
        else if (edit) throw Error('这条单词已移除，请重新添加。');
        else if (index < 0) wordEntries.push(word);
        else { duplicates++; continue; }
        wordsChanged = true;
      } else {
        if (!row[row.source]) throw Error('请保留原句。');
        const sameSource = item => item.source === row.source && comparable(item[row.source]) === comparable(row[row.source]);
        const samePair = item => row.en && row.zh && comparable(item.en) === comparable(row.en) && comparable(item.zh) === comparable(row.zh);
        const index = edit ? sentences.findIndex(item => item.id === edit.id) : -1;
        if (edit && index < 0) throw Error('这条句子已移除，请重新添加。');
        if (sentences.some((item, i) => i !== index && (sameSource(item) || samePair(item)))) { duplicates++; continue; }
        const sentence = {
          id: index >= 0 ? sentences[index].id : crypto.randomUUID(),
          source: row.source,
          en: row.en || '',
          zh: row.zh || ''
        };
        if (index >= 0) {
          sentence.wrong = sentences[index].wrong || {};
          sentences[index] = sentence;
        } else sentences.push(sentence);
        sentencesChanged = true;
      }
      added++;
    }
    if (!added) {
      quickStatus.textContent = '这些内容已在收藏里。可到收藏中编辑。';
      return;
    }
    storeChanges(wordsChanged ? wordEntries : null, sentencesChanged ? sentences : null);
    kind = focusedKind || kind;
    const notice = edit ? '已保存修改。' : '已收藏 ' + added + ' 条。' + (duplicates ? ' 跳过 ' + duplicates + ' 条重复内容。' : '');
    dialog.close();
    if (wordsChanged && activeDeck?.id === collectionId) {
      reloadInto(collectionId, 'collection', notice);
      return;
    }
    renderCollection();
    announce(notice);
    if (document.body.dataset.view === 'translate') showTranslation();
  }

  function openEditor(item, type) {
    resetDrafts();
    edit = item;
    byId('quick-form').hidden = true;
    byId('quick-add-title').textContent = type === 'word' ? '编辑收藏单词' : '编辑收藏句子';
    quickSave.textContent = '保存修改';
    drafts = [{ ...item, kind: type }];
    renderDrafts();
    dialog.showModal();
    dialog.querySelector('.quick-row input:not([readonly]), .quick-row textarea')?.focus();
  }

  function renderCollection() {
    const wordEntries = savedWords();
    const entries = kind === 'word' ? wordEntries : savedSentences();
    for (const control of document.querySelectorAll('[data-collection]')) {
      control.setAttribute('aria-pressed', String(control.dataset.collection === kind));
    }
    byId('collection-study').hidden = kind !== 'word';
    byId('collection-study').disabled = !wordEntries.length;
    byId('collection-translate').hidden = kind !== 'sentence';
    byId('collection-translate').disabled = !entries.some(item => item.en && item.zh);
    byId('collection-empty').hidden = entries.length > 0;
    byId('collection-empty').textContent = kind === 'word'
      ? '还没有收藏单词。点顶部「＋ 添加」收下第一个生词。'
      : '还没有收藏句子。点顶部「＋ 添加」，输入中文或英文句子。';
    byId('collection-list').replaceChildren(...entries.map(item => {
      const li = document.createElement('li');
      const text = document.createElement('div');
      const title = document.createElement('strong');
      title.lang = kind === 'word' ? 'en' : item.source;
      title.textContent = kind === 'word' ? item.term : item[item.source];
      const subtitle = document.createElement('p');
      subtitle.textContent = kind === 'word' ? [item.pos, item.meaning].filter(Boolean).join(' · ') || '待补释义'
        : item[otherLanguage(item.source)] || '待补译文';
      text.append(title, subtitle);
      if (kind === 'word' && item.example) {
        const example = document.createElement('small');
        example.lang = 'en';
        example.textContent = item.example;
        text.append(example);
        appendExampleDetails(text, item);
      }
      const actions = document.createElement('div');
      actions.className = 'collection-row-actions';
      const type = kind;
      if (type === 'word') actions.append(button('发音', () => speakStudy(item, byId('collection-audio'))));
      actions.append(button(type === 'sentence' && (!item.en || !item.zh) ? '补译文' : '编辑', () => openEditor(item, type)));
      li.append(text, actions);
      return li;
    }));
  }

  function startRound() {
    const complete = savedSentences().filter(item => item.en && item.zh);
    const seen = translationSeen[direction];
    queue = shuffle(reviewOnly ? complete.filter(item => item.wrong?.[direction]) : complete)
      .sort((a, b) => Number(seen.has(a.id)) - Number(seen.has(b.id)) ||
        Number(a.id === lastTranslation[direction]) - Number(b.id === lastTranslation[direction]));
    step = 0;
    passed = 0;
    roundDirty = false;
    nextTranslation();
  }

  function nextTranslation() {
    submitted = false;
    answer.value = '';
    answer.readOnly = false;
    byId('translation-form').querySelector('button').hidden = false;
    byId('translation-result').hidden = true;
    const item = queue[step];
    if (item) {
      translationSeen[direction].add(item.id);
      lastTranslation[direction] = item.id;
    }
    showTranslation();
  }

  function showTranslation() {
    if (roundDirty) {
      startRound();
      return;
    }
    const item = queue[step];
    const done = step > 0 && !item;
    const empty = !item && !done;
    for (const control of document.querySelectorAll('[data-direction]')) {
      control.setAttribute('aria-pressed', String(control.dataset.direction === direction));
    }
    byId('translation-all').hidden = !reviewOnly;
    byId('translation-question').hidden = !item;
    byId('translation-empty').hidden = !empty;
    byId('translation-add').hidden = !empty || reviewOnly;
    byId('translation-done').hidden = !done;
    byId('translation-progress').textContent = `范围 · ${reviewOnly ? '收藏错句' : '收藏句子'} · ${directionLabel(direction)} · 本轮已练 ${step} / ${queue.length} 句`;
    if (empty) {
      byId('translation-empty').textContent = reviewOnly ? '这个方向没有待重练的句子。' : '收藏一个句子，补齐中英译文后就可以开始。';
    } else if (done) {
      byId('translation-summary').textContent = `本轮通过 ${passed} / ${step} 句` +
        (passed < step ? '。需要重练的句子已加入复习。' : '。');
    } else {
      byId('translation-prompt').lang = direction;
      byId('translation-prompt').textContent = item[direction];
      answer.lang = otherLanguage(direction);
      answer.placeholder = direction === 'en' ? '写下中文意思' : '写下英文译文';
    }
  }

  byId('translation-form').addEventListener('submit', event => {
    event.preventDefault();
    if (submitted || !queue[step] || !answer.value.trim()) return;
    submitted = true;
    answer.readOnly = true;
    const reference = queue[step][otherLanguage(direction)];
    byId('translation-reference').lang = otherLanguage(direction);
    byId('translation-reference').textContent = reference;
    byId('translation-feedback').textContent = comparable(reference) === comparable(answer.value)
      ? '和参考译文一致。请选择本题结果。'
      : '请对照参考译文。人物、否定、数字和时间等信息一致时，换一种说法也可以通过。';
    byId('translation-result').hidden = false;
    byId('translation-form').querySelector('button').hidden = true;
    ratings[0].focus();
  });

  for (const control of ratings) control.addEventListener('click', () => {
    if (!submitted || !queue[step]) return;
    const sentences = savedSentences();
    const item = sentences.find(entry => entry.id === queue[step].id);
    const correct = control.dataset.translationRating !== 'again';
    if (item) {
      item.wrong = { ...item.wrong, [direction]: !correct };
      try { localStorage.setItem(sentenceStorageKey, JSON.stringify(sentences)); }
      catch { byId('translation-feedback').textContent = '无法保存结果，请检查浏览器存储后重试。'; return; }
    }
    if (correct) passed++;
    step++;
    nextTranslation();
    (queue[step] ? byId('translation-prompt') : byId('translation-repeat')).focus();
  });

  function renderTranslationReview() {
    const list = byId('translation-review');
    const entries = savedSentences().filter(item => item.en && item.zh);
    const groups = ['en', 'zh'].map(lang => {
      const mistakes = entries.filter(item => item.wrong?.[lang]);
      if (!mistakes.length) return null;
      const group = document.createElement('div');
      group.append(button('重练' + directionLabel(lang) + ' · ' + mistakes.length + ' 句', () => {
        direction = lang;
        reviewOnly = true;
        startRound();
        navigate('translate');
      }));
      const rows = document.createElement('ul');
      rows.className = 'wrong-list';
      for (const item of mistakes) {
        const li = document.createElement('li');
        li.lang = lang;
        li.textContent = item[lang];
        rows.append(li);
      }
      group.append(rows);
      return group;
    });
    list.replaceChildren(...groups.filter(Boolean));
  }

  document.addEventListener('click', event => {
    const add = event.target.closest('[data-add]');
    if (add) openQuick(add.id === 'translation-add' ? direction : 'auto');
    const collection = event.target.closest('[data-collection]');
    if (collection) {
      kind = collection.dataset.collection;
      renderCollection();
    }
    const choice = event.target.closest('[data-direction]');
    if (choice && direction !== choice.dataset.direction) {
      direction = choice.dataset.direction;
      startRound();
    }
  });

  function queueQuickPreview() {
    resetDrafts();
    stopSpeech();
    const word = quickPronunciationWord();
    quickPronunciation.hidden = !word;
    if (word?.term.length >= 2) quickTimer = setTimeout(previewQuick, 300);
  }

  function quickPronunciationWord() {
    const text = quickText.value.trim();
    const row = !/\r|\n/.test(text) && parseQuickLine(text, quickType.value);
    return row?.kind === 'word' ? row : null;
  }

  byId('quick-speak').onclick = () => speakStudy(quickPronunciationWord(), byId('quick-audio-status'));
  dictionaryPronunciation.addEventListener('click', event => {
    const locale = event.target.closest('[data-pronunciation]')?.dataset.pronunciation;
    const term = WordDictionary.normalize(dictionaryInput.value);
    if (locale && termPattern.test(term)) speakStudy({ term }, byId('dictionary-audio-status'), locale);
  });
  quickText.addEventListener('input', queueQuickPreview);
  quickType.addEventListener('change', queueQuickPreview);
  dictionaryInput.addEventListener('input', event => {
    if (!event.isComposing) queueDictionarySearch();
  });
  dictionaryInput.addEventListener('compositionend', queueDictionarySearch);
  dictionaryForm.addEventListener('submit', event => {
    event.preventDefault();
    searchDictionary();
  });
  byId('dictionary-suggestions').addEventListener('click', event => {
    const suggestion = event.target.closest('[data-lookup]');
    if (!suggestion) return;
    dictionaryInput.value = suggestion.dataset.lookup;
    searchDictionary();
  });
  byId('quick-close').onclick = () => dialog.close();
  dialog.addEventListener('close', () => { resetDrafts(); stopSpeech(); });
  quickSave.onclick = () => {
    try { saveDrafts(); }
    catch (error) { quickStatus.textContent = error instanceof DOMException ? '无法保存，请检查浏览器存储空间。' : error.message; }
  };

  byId('collection-import').onclick = () => deckField('import').click();
  byId('collection-study').onclick = () => {
    try {
      const current = savedWords();
      if (activeDeck?.id !== collectionId || JSON.stringify(activeDeck.words) !== JSON.stringify(current)) {
        reloadInto(collectionId, 'study');
      } else if (!studyQueue.length) {
        startStudy();
        navigate('study');
      } else navigate('study');
    } catch { announce('浏览器无法切换词库。'); }
  };
  byId('collection-translate').onclick = () => {
    reviewOnly = false;
    startRound();
    navigate('translate');
  };
  byId('translation-all').onclick = () => { reviewOnly = false; startRound(); };
  byId('translation-repeat').onclick = startRound;
  document.addEventListener('studio-view-changed', () => {
    const view = document.body.dataset.view;
    if (view !== 'lookup') cancelDictionary();
    else {
      prepareStudySpeech();
      if (dictionaryEntry) renderDictionary(dictionaryEntry);
      else if (dictionaryInput.value.trim()) searchDictionary();
    }
    if (view === 'collection') renderCollection();
    if (view === 'translate') showTranslation();
    if (view === 'mistakes') renderTranslationReview();
  });

  document.addEventListener('vocabulary-library-changed', () => {
    roundDirty = true;
    renderCollection();
    renderTranslationReview();
  });
  window.addEventListener('storage', event => {
    if (event.key === deckListKey) {
      renderCollection();
      if (dictionaryEntry) renderDictionary(dictionaryEntry);
    }
    if (event.key === sentenceStorageKey) {
      roundDirty = true;
      renderCollection();
      renderTranslationReview();
      if (document.body.dataset.view === 'translate' && !submitted && !answer.value.trim()) showTranslation();
    }
  });

  renderCollection();
  try {
    const term = sessionStorage.getItem('word-accumulator.lookup-term');
    if (term) {
      sessionStorage.removeItem('word-accumulator.lookup-term');
      if (document.body.dataset.view === 'lookup') {
        dictionaryInput.value = term;
        searchDictionary();
      }
    }
    const notice = sessionStorage.getItem('word-accumulator.collection-notice');
    if (notice) {
      announce(notice);
      sessionStorage.removeItem('word-accumulator.collection-notice');
    }
  } catch {}
})();
