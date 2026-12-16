'use strict';

const byId = id => document.getElementById(id);
const topic = byId('topic');
const search = byId('search');
const celebration = byId('match-celebration');
celebration.addEventListener('click', event => {
  if (event.target === celebration) celebration.close();
});
const modeButtons = [...document.querySelectorAll('[data-mode]')];
const groupSize = 30;
const groupsByTopic = new Map();
for (const word of words) {
  if (!groupsByTopic.has(word.topic)) groupsByTopic.set(word.topic, []);
  const batches = groupsByTopic.get(word.topic);
  if (!batches.length || batches.at(-1).words.length === groupSize) {
    batches.push({ topic: word.topic, number: batches.length + 1, words: [] });
  }
  batches.at(-1).words.push(word);
}
const scopes = { match: new Set(), spell: new Set() };
const scopeInputs = new Map();
let matchSelection = null;
const progressBase = 'word-accumulator.progress.v1';
const progressKey = deckStorageKey(progressBase);
const sourceProgressKeys = new Set(selectedDeckIds.map(id => storageKeyForDeck(progressBase, id)));
const filter = byId('word-filter');
const filterOptions = {
  browse: [['all', '全部词汇'], ['unmastered', '未掌握'], ['mastered', '已掌握'], ['wrong', '有错题记录']],
  match: [['all', '全部词汇'], ['new', '仅未练习'], ['wrong', '仅错词'], ['mixed', '错词 + 未掌握']],
  spell: [['all', '全部词汇'], ['new', '仅未练习'], ['wrong', '仅错词'], ['mixed', '错词 + 未掌握']]
};
const filters = { browse: 'all', match: 'all', spell: 'all' };
let records = readProgress();

function readProgressFile(key = progressKey) {
  try {
    const stored = JSON.parse(localStorage.getItem(key));
    return stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
  } catch {
    byId('save-note').textContent = '浏览器无法读取进度，当前记录可能只在这一页有效。';
    return {};
  }
}

function readProgress() {
  if (!studyOrigins.size) return readProgressFile();
  const stored = new Map(selectedDeckIds.map(id => [id, readProgressFile(storageKeyForDeck(progressBase, id))]));
  const combined = Object.create(null);
  for (const [key, { deckId, originalKey }] of studyOrigins) {
    const entry = stored.get(deckId)[originalKey];
    if (entry) combined[key] = entry;
  }
  return combined;
}

let activeWord;
let mode = 'browse';
let round = [];
const matchAppearances = new Map();
let selected = null;
let matched = new Set();
let spellingQueue = [];
const spellingAppearances = new Map();
const classicSpellingAnswers = new Set();
let question;
let checked = false;

for (const [name, batches] of groupsByTopic) {
  topic.add(new Option(name, name));
  const fieldset = document.createElement('fieldset');
  const legend = document.createElement('legend');
  legend.textContent = name;
  const options = document.createElement('div');
  options.className = 'scope-options';
  for (const batch of batches) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.addEventListener('change', () => {
      if (mode === 'match') matchSelection = null;
      const scope = scopes[mode];
      if (input.checked) scope.add(batch);
      else scope.delete(batch);
      spellingQueue = [];
      refresh(false);
    });
    scopeInputs.set(batch, input);
    label.append(input, '第 ' + batch.number + ' 组');
    options.append(label);
  }
  fieldset.append(legend, options);
  byId('scope-list').append(fieldset);
}

function visibleBatches() {
  return topic.value ? groupsByTopic.get(topic.value) : [...groupsByTopic.values()].flat();
}

function scopedWords() {
  if (mode === 'match' && matchSelection) return [...matchSelection];
  const scope = scopes[mode];
  if (scope?.size) return [...scope].flatMap(batch => batch.words);
  return topic.value ? visibleBatches().flatMap(batch => batch.words) : words;
}

function passesFilter(word) {
  const record = earned(word);
  switch (filters[mode]) {
    case 'mastered': return isMastered(word);
    case 'unmastered': return !isMastered(word);
    case 'new': return !record[mode + 'Tried'];
    case 'wrong': return wasWrong(word);
    case 'mixed': return wasWrong(word) || !isMastered(word);
    default: return true;
  }
}

function pool() {
  return scopedWords().filter(passesFilter);
}

byId('scope-clear').addEventListener('click', () => {
  if (mode === 'match') matchSelection = null;
  scopes[mode].clear();
  spellingQueue = [];
  refresh(false);
});

function shuffle(entries) {
  const copy = [...entries];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function button(label, action) {
  const control = document.createElement('button');
  control.type = 'button';
  control.textContent = label;
  control.addEventListener('click', action);
  return control;
}

function wordKey(word) {
  return combinedWordKeys.get(word) || word.topic + ':' + word.term;
}

function earned(word) {
  return records[wordKey(word)] || {};
}

function wordStars(word) {
  const record = earned(word);
  const group = document.createElement('span');
  group.className = 'word-stars';
  group.setAttribute('role', 'img');
  group.setAttribute('aria-label', [
    '配对' + (record.match ? '已点亮' : '未点亮'),
    '拼写' + (record.spell ? '已点亮' : '未点亮'),
  ].join('，'));
  for (const earnedStar of [record.match, record.spell]) {
    const star = document.createElement('span');
    star.className = earnedStar ? 'word-star-earned' : 'word-star-pending';
    star.textContent = earnedStar ? '★' : '☆';
    group.append(star);
  }
  return group;
}

function isMastered(word) {
  const record = earned(word);
  return Boolean(record.match && record.spell);
}

function wasWrong(word) {
  const record = earned(word);
  return Boolean(record.matchWrong || record.spellWrong);
}

function updateProgress() {
  const selectedWords = pool();
  const total = selectedWords.reduce((sum, word) => {
    const record = earned(word);
    return sum + Number(Boolean(record.match)) + Number(Boolean(record.spell));
  }, 0);
  byId('count').textContent = selectedWords.length + ' 个词';
  byId('progress').textContent = '★ ' + total + ' / ' + (selectedWords.length * 2);

  const mastered = words.filter(isMastered).length;
  const ratio = words.length ? mastered / words.length : 0;
  byId('mastered-count').textContent = mastered.toLocaleString();
  byId('unmastered-percent').textContent = new Intl.NumberFormat('zh-CN', {
    style: 'percent', maximumFractionDigits: 2
  }).format(1 - ratio);
  const top = 63 * (1 - ratio);
  const bottom = 63 * ratio;
  byId('sand-top').setAttribute('y', String(86 - top));
  byId('sand-top').setAttribute('height', String(top));
  byId('sand-bottom').setAttribute('y', String(150 - bottom));
  byId('sand-bottom').setAttribute('height', String(bottom));
  renderWrongWords();
  document.dispatchEvent(new Event('vocab-progress-updated'));
}

function recordAttempt(entries, skill, wrong, star = false) {
  const updates = new Map();
  for (const word of entries) {
    const key = wordKey(word);
    const origin = studyOrigins.get(key);
    const target = origin ? storageKeyForDeck(progressBase, origin.deckId) : progressKey;
    if (!updates.has(target)) updates.set(target, readProgressFile(target));
    const stored = updates.get(target);
    const entryKey = origin?.originalKey ?? key;
    const record = { ...records[key], ...stored[entryKey], [skill + 'Tried']: true };
    if (wrong) record[skill + 'Wrong'] = true;
    if (star) record[skill] = true;
    stored[entryKey] = record;
    records[key] = record;
  }
  try {
    for (const [key, stored] of updates) localStorage.setItem(key, JSON.stringify(stored));
  } catch {
    byId('save-note').textContent = '浏览器拒绝保存进度，刷新或关闭页面可能会丢失本次记录。';
  }
  updateProgress();
}

function renderWrongWords() {
  byId('wrong-side').hidden = mode === 'browse' || mode === 'study';
  const wrongWords = scopedWords().filter(wasWrong);
  byId('wrong-count').textContent = wrongWords.length + ' 个';
  byId('wrong-empty').hidden = wrongWords.length > 0;
  const items = wrongWords.map(word => {
    const item = document.createElement('li');
    const term = document.createElement('strong');
    term.lang = 'en';
    term.textContent = word.term;
    const description = document.createElement('small');
    const record = earned(word);
    const types = [record.matchWrong && '配对', record.spellWrong && '拼写'].filter(Boolean).join('、');
    description.textContent = word.topic + ' · ' + types;
    item.append(term, description);
    return item;
  });
  byId('wrong-list').replaceChildren(...items);
  for (const control of document.querySelectorAll('[data-review]')) {
    control.disabled = !wrongWords.length;
  }
}

function showWord(word) {
  activeWord = word;
  byId('detail-word').textContent = word?.term || '选择一个单词';
  byId('detail-pos').textContent = word ? word.pos + ' · ' + word.topic : '';
  byId('detail-meaning').textContent = word?.meaning || '';
  byId('detail-example').textContent = word?.example || extraExamples[word?.term] || '暂无匹配的例句。';
  byId('example-block').hidden = !word;
  const source = byId('example-source');
  source.hidden = !word?.exampleId;
  if (word?.exampleId) {
    source.href = 'https://tatoeba.org/en/sentences/show/' + word.exampleId;
    source.textContent = 'Tatoeba · ' + word.exampleAuthor;
  } else {
    source.removeAttribute('href');
    source.textContent = '';
  }
  const detailStars = byId('detail-stars');
  detailStars.replaceChildren();
  if (word) detailStars.append(wordStars(word), '　配对 / 拼写');
}

function renderList() {
  const query = search.value.trim().toLowerCase();
  const batches = visibleBatches().map(batch => ({
    ...batch,
    matches: batch.words.filter(word => passesFilter(word) && (word.term.toLowerCase().includes(query) || word.meaning.includes(query)))
  })).filter(batch => batch.matches.length);
  const results = batches.flatMap(batch => batch.matches);
  showWord(results.includes(activeWord) ? activeWord : results[0]);
  const list = byId('word-list');
  let current;
  const items = [];
  for (const batch of batches) {
    const heading = document.createElement('h3');
    heading.className = 'word-group-title';
    const first = (batch.number - 1) * groupSize + 1;
    heading.textContent = batch.topic + ' · 第 ' + batch.number + ' 组（' + first + '–' + (first + batch.words.length - 1) + '）';
    items.push(heading);
    for (const word of batch.matches) {
      const control = button(word.term, () => {
        current?.setAttribute('aria-pressed', 'false');
        control.setAttribute('aria-pressed', 'true');
        current = control;
        showWord(word);
      });
      control.setAttribute('aria-pressed', String(word === activeWord));
      if (word === activeWord) current = control;
      control.append(wordStars(word));
      items.push(control);
    }
  }
  list.replaceChildren(...items);
  byId('empty').hidden = results.length > 0;
}

function feedback(id, message, style = '') {
  const element = byId(id);
  element.textContent = message;
  element.className = 'feedback ' + style;
}

function startMatch() {
  const orderedByCoverage = practiceOrder(pool().filter(word => word.meaning), 'match', matchAppearances, new Set(round));
  let ordered = orderedByCoverage;
  if (filters.match === 'mixed') {
    const wrong = ordered.filter(wasWrong);
    const other = ordered.filter(word => !wasWrong(word));
    ordered = [];
    while (wrong.length || other.length) {
      if (wrong.length) ordered.push(wrong.shift());
      if (other.length) ordered.push(other.shift());
    }
  }
  const terms = new Set();
  const meanings = new Set();
  round = [];
  for (const word of ordered) {
    if (terms.has(word.term) || meanings.has(word.meaning)) continue;
    terms.add(word.term);
    meanings.add(word.meaning);
    round.push(word);
    if (round.length === (Number(byId('match-size')?.value) || 10)) break;
  }
  for (const word of round) markPracticeAppearance(matchAppearances, word);
  const range = practiceRange('match');
  const renderProgress = () => {
    byId('match-range').textContent = range + ' · 本轮已配对 ' + matched.size + ' / ' + round.length + ' 对';
  };
  selected = null;
  matched = new Set();
  renderProgress();
  const mistakes = new Set();
  let newStars = 0;
  const left = new Map();
  const right = new Map();
  for (const word of shuffle(round)) {
    const control = button(word.term, () => {
      if (selected) left.get(selected).setAttribute('aria-pressed', 'false');
      selected = word;
      control.setAttribute('aria-pressed', 'true');
      feedback('match-feedback', matched.size + ' / ' + round.length);
    });
    control.setAttribute('aria-pressed', 'false');
    control.addEventListener('animationend', () => control.classList.remove('match-miss'));
    left.set(word, control);
  }
  for (const word of shuffle(round)) {
    right.set(word, button(word.meaning, () => {
      if (!selected) {
        feedback('match-feedback', '请先选一个英文单词。');
        return;
      }
      if (selected !== word) {
        const wrongCard = left.get(selected);
        if (!reduceMotion.matches) wrongCard.classList.add('match-miss');
        mistakes.add(selected);
        mistakes.add(word);
        feedback('match-feedback', '配错了。这次选中的两个词本轮都不能获得新星，再试一次。', 'bad');
        return;
      }
      flashMatch(left.get(word), right.get(word));
      matched.add(word);
      renderProgress();
      const earnsStar = !mistakes.has(word) && !earned(word).match;
      recordAttempt([word], 'match', false, earnsStar);
      if (earnsStar) newStars++;
      selected = null;
      left.get(word).setAttribute('aria-pressed', 'false');
      left.get(word).disabled = true;
      right.get(word).disabled = true;
      const nextWord = round.find(entry => !matched.has(entry));
      if (nextWord) left.get(nextWord).focus();
      else byId('new-round').focus();
      if (nextWord) {
        feedback('match-feedback', matched.size + ' / ' + round.length, 'good');
      } else {
        if (typeof LearningProgress !== 'undefined') for (const entry of round) LearningProgress.record(entry,mistakes.has(entry)?1:3,'match');
        const missedWords = round.filter(entry => mistakes.has(entry));
        if (missedWords.length) recordAttempt(missedWords, 'match', true);
        const missed = missedWords.map(entry => entry.term);
        const result = '全部配对完成，本轮新点亮 ' + newStars + ' 颗星。';
        const missedNote = missed.length ? '曾配错、本轮未获新星：' + missed.join('、') + '。' : '';
        feedback('match-feedback', result + missedNote + '按 Enter 可以换一轮。', missed.length ? '' : 'good');
        if (!mistakes.size) showMatchCelebration();
      }
    }));
  }
  byId('english').replaceChildren(...left.values());
  byId('chinese').replaceChildren(...right.values());
  byId('new-round').disabled = !round.length;
  feedback('match-feedback', round.length ? '0 / ' + round.length : '当前筛选没有可练习的词，请调整范围。');
}

function nextSpelling(focus = true) {
  if (!spellingQueue.length) {
    spellingQueue = practiceOrder(pool().filter(word => word.meaning), 'spell', spellingAppearances, new Set([question])).reverse();
    if (spellingQueue.length > 1 && spellingQueue.at(-1) === question) {
      spellingQueue.unshift(spellingQueue.pop());
    }
  }
  question = spellingQueue.pop();
  if (question) markPracticeAppearance(spellingAppearances, question);
  checked = false;
  byId('submit').disabled = !question;
  byId('answer').disabled = !question;
  if (!question) {
    byId('spell-clue').textContent = '当前筛选没有可练习的词，请调整范围。';
    byId('spell-hint').textContent = '';
    byId('typed-letters').replaceChildren();
    byId('correction').hidden = true;
    feedback('spell-feedback', '');
    return;
  }
  byId('spell-clue').textContent = [question.pos, question.meaning].filter(Boolean).join(' · ');
  byId('spell-hint').textContent = '首字母 ' + question.term[0].toUpperCase() + ' · ' + question.term.replace(/[^a-z]/gi, '').length + ' 个字母';
  const answer = byId('answer');
  answer.value = '';
  answer.dataset.letters = question.term.replace(/[^a-z]/gi, '').length;
  byId('correction').hidden = true;
  drawSpelling();
  answer.readOnly = false;
  byId('submit').textContent = '提交';
  feedback('spell-feedback', '');
  if (focus) answer.focus();
}

function markPracticeAppearance(appearances, word) {
  appearances.set(word, (appearances.get(word) || 0) + 1);
}

function practiceOrder(entries, skill, appearances, recent) {
  const count = word => (appearances.get(word) || 0) + Number(Boolean(earned(word)[skill + 'Tried']));
  return shuffle(entries).sort((a, b) =>
    count(a) - count(b) || Number(recent.has(a)) - Number(recent.has(b)));
}

function drawSpelling(reveal = false) {
  if (!question) return;
  const entered = byId('answer').value.toLowerCase();
  function row(correctRow) {
    let index = 0;
    return [...question.term.toLowerCase()].map(expected => {
      const cell = document.createElement('span');
      cell.className = 'letter';
      if (!/[a-z]/.test(expected)) {
        cell.textContent = expected === ' ' ? ' ' : expected;
        if (expected === ' ') cell.classList.add('space');
        return cell;
      }
      const actual = entered[index++];
      cell.textContent = correctRow ? expected : (actual || '_');
      if (reveal && !correctRow) cell.classList.add(actual === expected ? 'good' : 'bad');
      return cell;
    });
  }
  byId('typed-letters').replaceChildren(...row(false));
  if (reveal) byId('correct-letters').replaceChildren(...row(true));
}

byId('answer').addEventListener('input', event => {
  if (event.isComposing) return;
  event.target.value = event.target.value.replace(/[^a-z]/gi, '').slice(0, Number(event.target.dataset.letters));
  drawSpelling();
});

byId('spell-form').addEventListener('submit', event => {
  event.preventDefault();
  if (!question) return;
  if (checked) return nextSpelling();
  const answer = byId('answer');
  const value = answer.value.toLowerCase().replace(/[^a-z]/g, '');
  if (!value) {
    feedback('spell-feedback', '先输入一个答案。');
    answer.focus();
    return;
  }
  checked = true;
  answer.readOnly = true;
  const correct = value === question.term.toLowerCase().replace(/[^a-z]/g, '');
  recordAttempt([question], 'spell', !correct, correct);
  if (byId('spell-classic-progress')) {
    classicSpellingAnswers.add(question);
    showClassicSpellingProgress();
  }
  if (typeof LearningProgress !== 'undefined') LearningProgress.record(question,correct?3:1,'spell');
  drawSpelling(!correct);
  byId('correction').hidden = correct;
  feedback('spell-feedback', correct ? '拼写正确！' : '正确拼写是 ' + question.term, correct ? 'good' : 'bad');
  byId('submit').textContent = '下一题';
  document.dispatchEvent(new CustomEvent('spelling-answered',{detail:{word:question,correct}}));
  byId('submit').focus();
});

function scopeLabel(scope) {
  if (scope?.size === 1) {
    const [batch] = scope;
    return batch.topic + ' · 第 ' + batch.number + ' 组';
  }
  if (scope?.size) return '已选 ' + scope.size + ' 组';
  return topic.value || '全部主题';
}

function practiceRange(skill) {
  const scope = scopes[skill];
  const groups = new Map();
  for (const batch of scope) {
    if (!groups.has(batch.topic)) groups.set(batch.topic, []);
    groups.get(batch.topic).push(batch.number);
  }
  const range = skill === 'match' && matchSelection
    ? '自选 ' + matchSelection.size + ' 词'
    : [...groups].map(([name, numbers]) => name + ' 第 ' + numbers.sort((a, b) => a - b).join('、') + ' 组').join('，')
      || topic.value || '全部分组';
  const label = filterOptions[skill].find(([value]) => value === filters[skill])?.[1];
  return '范围 · ' + [activeDeck?.name || '雅思词汇', range, filters[skill] !== 'all' && label].filter(Boolean).join(' · ');
}

function showClassicSpellingProgress() {
  const progress = byId('spell-classic-progress');
  if (progress) {
    const completed = scopedWords().filter(word => classicSpellingAnswers.has(word)).length;
    progress.textContent = '本次在当前范围已练 ' + completed + ' 词';
  }
}

const studioModes = {
  study: ['01 / FLASHCARDS', '背词卡', '选一个词组，先回忆词义，再翻卡确认。'],
  browse: ['02 / WORD INDEX', '查词', '按主题浏览，或者搜索单词和中文释义。'],
  match: ['03 / MATCHING', '英汉配对', '每轮最多 10 对。把单词与释义连起来。'],
  spell: ['04 / SPELLING', '拼写', '根据词义填字母，按 Enter 提交，再按一次进入下一题。'],
  quiz: ['05 / IN CONTEXT', '句子选择', '根据上下文选词，提交后查看答案解析。']
};

function refresh(focusSpelling = true) {
  const scope = scopes[mode];
  byId('practice-scope').hidden = !scope;
  if (scope) {
    for (const [batch, input] of scopeInputs) input.checked = scope.has(batch);
    byId('scope-clear').disabled = !scope.size;
    byId('scope-summary').textContent = scopeLabel(scope);
  }
  updateProgress();
  if (mode === 'browse') renderList();
  if (mode === 'match') startMatch();
  if (mode === 'spell') {
    byId('spell-range').textContent = practiceRange('spell');
    showClassicSpellingProgress();
    nextSpelling(focusSpelling);
    document.dispatchEvent(new Event('exercise-reset'));
  }
  document.dispatchEvent(new Event('study-controls-updated'));
}

function activateMode(nextMode, focusSpelling = true) {
  mode = nextMode;
  document.body.dataset.mode = mode;
  if (typeof cancelStudyMotion === 'function') cancelStudyMotion();
  if (mode !== 'study') stopSpeech();
  const [kicker, title, description] = studioModes[mode];
  byId('studio-mode').textContent = title;
  byId('studio-kicker').textContent = kicker;
  byId('studio-title').textContent = title;
  byId('studio-description').textContent = description;
  for (const tab of modeButtons) {
    const active = tab.dataset.mode === mode;
    tab.setAttribute('aria-pressed', String(active));
    byId(tab.dataset.mode).hidden = !active;
  }
  byId('exercise-layout').classList.toggle('browsing', mode === 'browse' || mode === 'study');
  byId('word-toolbar').hidden = mode === 'quiz' || mode === 'study';
  filter.replaceChildren(...(filterOptions[mode] || []).map(([value, label]) => new Option(label, value)));
  filter.value = filters[mode];
  spellingQueue = [];
  refresh(focusSpelling);
  if (mode === 'quiz') nextSentence();
  if (mode === 'study') renderMap();
}

for (const control of modeButtons) {
  control.addEventListener('click', () => {
    if (mode !== control.dataset.mode) {
      if (control.dataset.mode === 'quiz') openSentencePractice(false);
      else activateMode(control.dataset.mode);
    }
  });
}

filter.addEventListener('change', () => {
  filters[mode] = filter.value;
  spellingQueue = [];
  byId('word-list').scrollTop = 0;
  refresh(false);
});

for (const control of document.querySelectorAll('[data-review]')) {
  control.addEventListener('click', () => {
    const nextMode = control.dataset.review;
    if (nextMode === 'match' && mode !== 'match') matchSelection = null;
    scopes[nextMode] = new Set(scopes[mode]);
    filters[nextMode] = 'wrong';
    activateMode(nextMode, false);
  });
}

window.addEventListener('storage', event => {
  if (event.key === progressKey || sourceProgressKeys.has(event.key) || event.key === null) {
    records = readProgress();
    updateProgress();
    if (mode === 'browse') renderList();
    if (mode === 'study') renderMap();
  }
});

topic.addEventListener('change', () => {
  if (mode === 'match') matchSelection = null;
  scopes[mode]?.clear();
  spellingQueue = [];
  byId('word-list').scrollTop = 0;
  refresh(false);
});
search.addEventListener('input', () => {
  byId('word-list').scrollTop = 0;
  renderList();
});

document.addEventListener('keydown', event => {
  const { key, target } = event;
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(key) ||
      mode !== 'browse' || (document.body.dataset.view && document.body.dataset.view !== 'browse') ||
      event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
      target.closest('input, textarea, select, [contenteditable], summary, a') ||
      document.querySelector('dialog[open]')) return;

  const list = byId('word-list');
  const controls = [...list.querySelectorAll('button[aria-pressed]')];
  const current = target.closest('#word-list button') || list.querySelector('button[aria-pressed="true"]');
  if (!current) return;

  event.preventDefault();
  let next;
  if (key === 'ArrowLeft' || key === 'ArrowRight') {
    next = controls[controls.indexOf(current) + (key === 'ArrowLeft' ? -1 : 1)];
  } else {
    // Use the rendered rows so reflow, search results and group headings need no special cases.
    const origin = current.getBoundingClientRect();
    let rowDistance = Infinity;
    let columnDistance = Infinity;
    for (const control of controls) {
      const position = control.getBoundingClientRect();
      const vertical = (position.top - origin.top) * (key === 'ArrowUp' ? -1 : 1);
      const horizontal = Math.abs(position.left - origin.left);
      if (vertical > 0 && (vertical < rowDistance || (vertical === rowDistance && horizontal < columnDistance))) {
        next = control;
        rowDistance = vertical;
        columnDistance = horizontal;
      }
    }
  }

  if (next) {
    next.click();
    next.focus({ preventScroll: true });
    next.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
  }
});

function setupMatchPicker() {
  const picker = byId('match-picker');
  if (!picker) return;
  const group = byId('match-picker-group');
  const search = byId('match-picker-search');
  const list = byId('match-picker-list');
  const more = byId('match-picker-more');
  const bulk = byId('match-picker-select');
  const clear = byId('match-picker-clear');
  const apply = byId('match-picker-apply');
  const batches = [...groupsByTopic.values()].flat();
  const chosen = new Set();
  const pageSize = 60;
  let filtered = [];
  let limit = pageSize;
  for (const [index, batch] of batches.entries()) {
    group.add(new Option(batch.topic + ' · 第 ' + batch.number + ' 组', String(index)));
  }

  function updateCount() {
    apply.disabled = !chosen.size;
    clear.disabled = !chosen.size;
    bulk.disabled = !filtered.length;
    byId('match-picker-status').textContent =
      `已选 ${chosen.size} 词 · 当前列表 ${filtered.length} 词`;
  }

  function render() {
    const query = search.value.trim().toLowerCase();
    const candidates = group.value ? batches[Number(group.value)].words : words;
    filtered = candidates.filter(word => word.meaning &&
      (word.term.toLowerCase().includes(query) || word.meaning.toLowerCase().includes(query)));
    list.replaceChildren(...filtered.slice(0, limit).map(word => {
      const row = document.createElement('label');
      const check = document.createElement('input');
      check.type = 'checkbox';
      check.checked = chosen.has(word);
      check.addEventListener('change', () => {
        if (check.checked) chosen.add(word);
        else chosen.delete(word);
        updateCount();
      });
      const label = document.createElement('span');
      const term = document.createElement('strong');
      term.lang = 'en';
      term.textContent = word.term;
      const meaning = document.createElement('small');
      meaning.textContent = word.meaning + (studyOrigins.size ? ' · ' + word.topic : '');
      label.append(term, meaning);
      row.append(check, label);
      return row;
    }));
    more.hidden = filtered.length <= limit;
    updateCount();
  }

  function filterChanged() {
    limit = pageSize;
    list.scrollTop = 0;
    render();
  }

  picker.addEventListener('toggle', () => {
    if (!picker.open) return;
    chosen.clear();
    matchSelection?.forEach(word => chosen.add(word));
    filterChanged();
  });
  group.addEventListener('change', filterChanged);
  search.addEventListener('input', filterChanged);
  more.addEventListener('click', () => { limit += pageSize; render(); });
  bulk.addEventListener('click', () => { filtered.forEach(word => chosen.add(word)); render(); });
  clear.addEventListener('click', () => { chosen.clear(); render(); });
  apply.addEventListener('click', () => {
    if (!chosen.size) return;
    matchSelection = new Set(chosen);
    filters.match = 'all';
    byId('word-filter').value = 'all';
    picker.open = false;
    refresh(false);
    byId('english').firstElementChild?.focus({ preventScroll: true });
  });
  byId('match-picker-default').addEventListener('click', () => {
    matchSelection = null;
    picker.open = false;
    refresh(false);
    picker.querySelector('summary').focus();
  });
}

setupMatchPicker();
byId('new-round').addEventListener('click', startMatch);
