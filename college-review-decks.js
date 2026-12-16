'use strict';

const unit5Vocabulary = [
  ["console", "vt.", "安慰；慰藉", "She tried to console her friend after the match."],
  ["heal", "v.", "（使）康复；（使）恢复；（使）伤口愈合", "The wound will heal in time."],
  ["coincidence", "n.", "巧合；巧事", "Meeting again on the train was a coincidence."],
  ["therapy", "n.", "治疗；疗法", "Music therapy can help people express feelings."],
  ["propose", "vt.", "提议；建议", "I propose a shorter meeting next week."],
  ["fleeting", "adj.", "短暂的；飞逝的", "I caught a fleeting glimpse of the sea."],
  ["betrayal", "n.", "背叛；出卖", "He saw the broken promise as a betrayal."],
  ["companionship", "n.", "友伴；陪伴", "Her dog offered quiet companionship."],
  ["insight", "n.", "洞察；领悟；深刻见解", "The interview gave me new insight into her work."],
  ["narrator", "n.", "叙述者；讲述者", "The narrator describes the town in winter."],
  ["monologue", "n.", "长篇独白", "She rehearsed her monologue before the show."],
  ["paradoxically", "adv.", "自相矛盾地；反常地", "Paradoxically, slowing down helped us finish sooner."],
  ["interior", "adj.; n.", "内心的；精神的；内部", "The interior of the house was surprisingly bright."],
  ["universal", "adj.", "普遍的；共同的；全体的", "The need for friendship is almost universal."],
  ["universality", "n.", "普遍性；通用性", "The universality of the story gives it broad appeal."],
  ["timelessness", "n.", "永恒；不朽", "The melody has a sense of timelessness."],
  ["subconscious", "adj.", "下意识的；潜意识的", "She wondered what subconscious fears shaped the dream."],
  ["ease", "v.; n.", "缓解；减轻；容易；轻松", "Short breaks can ease the pressure."],
  ["empathetic", "adj.", "有同理心的；能体会他人感受的", "He was empathetic when I described my worries."],
  ["mild", "adj.", "轻微的；不严重的；味淡的；不辣的", "The soup has a mild flavour."],
  ["symptom", "n.", "症状", "A sore throat may be an early symptom."],
  ["bibliotherapist", "n.", "阅读治疗专家", "The bibliotherapist suggested a novel to start with."],
  ["continually", "adv.", "反复地；频繁地；持续地", "The sign was continually falling down."],
  ["grieve", "v.", "悲伤；哀悼", "People need time to grieve after a loss."],
  ["plot", "n.", "（书、电影或戏剧的）情节", "The plot takes an unexpected turn."],
  ["fictional", "adj.", "虚构的；小说中的", "The novel is set in a fictional city."],
  ["retirement", "n.", "退休；退职", "She took up painting after retirement."],
  ["transient", "adj.", "短暂的；转瞬即逝的", "The error was transient and soon disappeared."],
  ["transience", "n.", "短暂；转瞬即逝", "The poem reflects on the transience of childhood."],
  ["messy", "adj.", "棘手的；脏乱的", "The desk looked messy after the project."],
  ["grief", "n.", "悲痛；极度悲伤", "She wrote about her grief in a journal."],
  ["despair", "n.", "绝望", "The letter helped him overcome his despair."],
  ["memoir", "n.", "回忆录；传略；实录", "Her memoir describes life in a small town."],
  ["narrative", "n.", "叙述；叙述技巧；故事记叙", "The narrative follows two families."],
  ["optimistic", "adj.", "乐观的", "She felt optimistic about the new semester."],
  ["one after the other", "phr.", "一个接一个地；接二连三地", "The lights went out one after the other."],
  ["one after another", "phr.", "一个接一个地；接二连三地", "The buses arrived one after another."],
  ["in the hope of", "phr.", "抱着……的希望", "We left early in the hope of avoiding traffic."],
  ["in the hope that", "phr.", "希望……", "They waited in the hope that the rain would stop."],
  ["Michel de Montaigne", "prop. n.", "米歇尔·德·蒙田（法国作家、哲学家）"],
  ["University of Sussex", "prop. n.", "萨塞克斯大学（英国）"],
  ["Helen Garner", "prop. n.", "海伦·加纳（澳大利亚作家）"],
  ["Robert Dessaix", "prop. n.", "罗伯特·德塞（澳大利亚作家）"],
  ["evolution", "n.", "演变；逐步发展；进化（论）", "The lecture traced the evolution of written English."],
  ["netspeak", "n.", "网络语言", "Some forms of netspeak are hard to translate."],
  ["slang", "n.", "俚语", "The film uses local slang."],
  ["abbreviation", "n.", "缩略语；缩写形式", "The abbreviation is common in text messages."],
  ["stretch", "v.", "拉长；（使）变大或变松", "The material can stretch without tearing."],
  ["crowdfunding", "n.", "众筹", "The group used crowdfunding to pay for the equipment."],
  ["selfie", "n.", "自拍照", "We took a selfie by the lake."],
  ["cyberbullying", "n.", "网络霸凌；网络欺凌", "The school discussed ways to prevent cyberbullying."],
  ["pre-existing", "adj.", "先前存在的；原有的", "They built on pre-existing research."],
  ["engagement", "n.", "参与；密切接触；婚约；订婚期间", "The school wants to increase student engagement."],
  ["accelerate", "v.", "（使）加快；（使）加速", "The train began to accelerate."],
  ["lexicon", "n.", "（个人、语言或学科的）词汇", "The term entered the scientific lexicon."],
  ["TTFN", "abbr.", "回头见（ta-ta for now）"],
  ["trace", "vt.", "追溯；追查；追踪寻找", "We tried to trace the source of the sound."],
  ["doh", "interj.", "哎呀（意识到自己做了傻事时的感叹，也写作 d’oh）"],
  ["directory", "n.", "名录；姓名地址录；电话簿", "I found the office number in the directory."],
  ["assistance", "n.", "帮助；援助", "Thank you for your assistance."],
  ["blur", "v.", "（使）难以区分；（使）模糊", "Moving the camera can blur the picture."],
  ["distinction", "n.", "差别；区别", "There is a distinction between the two terms."],
  ["prevalent", "adj.", "常见的；盛行的", "This spelling was prevalent a century ago."],
  ["linguistics", "n.", "语言学", "She decided to study linguistics."],
  ["acronym", "n.", "首字母缩略词", "NASA is an acronym."],
  ["LOL", "abbr.", "大声笑（笑得很大声，laughing out loud）"],
  ["longevity", "n.", "持续时间；寿命", "The company tests the longevity of its batteries."],
  ["eligible", "adj.", "合格的；有资格的", "First-year students are eligible to apply."],
  ["revisit", "vt.", "重新考虑；再次讨论；重游", "We plan to revisit the question tomorrow."],
  ["usage", "n.", "使用方式；使用量；（词语的）用法", "The dictionary explains the usage of each word."],
  ["mainstream", "adj.; n.", "主流的；主要的；主流", "The term quickly entered mainstream media."],
  ["fuzzy", "adj.", "含糊的；不明确的；模糊的", "The old photograph looks fuzzy."],
  ["appearance", "n.", "出现；问世；外表；外观", "Her appearance in the film surprised the audience."],
  ["jargon", "n.", "行话；术语", "The guide explains the process without jargon."],
  ["timeless", "adj.", "不受时间影响的；永不过时的", "The song has a timeless melody."],
  ["impose", "vt.", "把（想法等）强加于；推行；强制实施", "The council may impose a new rule."],
  ["dislike", "n.; vt.", "不喜欢的事物；不喜欢；讨厌", "Many people dislike waiting in long queues."],
  ["worrisome", "adj.", "令人忧虑的", "A drop in attendance is worrisome."],
  ["fascinating", "adj.", "迷人的；非常有趣的", "We heard a fascinating story about the island."],
  ["remake", "vt.", "重新制作；改制", "The studio plans to remake the film."],
  ["one's fair share", "phr.", "相当多的；应有的一份", "Everyone should do their fair share of the work."],
  ["come and go", "phr.", "断断续续地出现；时来时去", "The headaches come and go."],
  ["speed up", "phr.", "（使）加快速度", "A better tool could speed up the work."],
  ["through word of mouth", "phr.", "通过口口相传", "We heard about the café through word of mouth."],
  ["by word of mouth", "phr.", "通过口口相传", "News of the event spread by word of mouth."],
  ["stick around", "phr.", "待在原处或附近；暂时别走", "Can you stick around until I finish?"],
  ["keep up with", "phr.", "跟上；保持同步", "I read the notes to keep up with the class."],
  ["Bangor University", "prop. n.", "班戈大学（英国威尔士）"],
];

const unit6ProperNames = [
  ['Megan Elias', '梅甘·伊莱亚斯'],
  ['Boston University', '波士顿大学'],
  ['Paul Freedman', '保罗·弗里德曼'],
  ['Yale University', '耶鲁大学'],
  ['Waldorf', '沃尔多夫'],
  ['Fall River', '福尔里弗'],
  ['Massachusetts', '马萨诸塞州'],
  ['Imogene Lim', '伊莫金·林'],
  ['Vancouver Island University', '温哥华岛大学'],
  ['Brown University', '布朗大学'],
  ['New England', '新英格兰'],
  ['Appalachia', '阿巴拉契亚'],
];

const unit6Examples = new Map([
  ['whole wheat', 'We bought whole wheat bread for breakfast.'],
  ['toast', 'I had a slice of toast with jam.'],
  ['historian', 'A historian explained how the recipe became popular.'],
  ['conserve', 'We need to conserve water during the summer.'],
  ['leftover', 'She used the leftover rice to make lunch.'],
  ['downside', 'The only downside was the long wait.'],
  ['cuisine', 'The region is known for its spicy cuisine.'],
  ['resourcefulness', 'Their resourcefulness helped them solve the problem.'],
  ['from scratch', 'We made the sauce from scratch.'],
  ['come up with', 'They need to come up with a better plan.'],
  ['craving', 'I had a craving for fresh fruit.'],
  ['adjust', 'It took a week to adjust to the new schedule.'],
  ['motivation', 'A clear goal can give you motivation.'],
  ['priority', 'Food safety is our top priority.'],
  ['prediction', 'Her prediction turned out to be correct.'],
  ['rely on', 'Many farmers rely on rain for their crops.'],
  ['in season', 'Strawberries are in season now.'],
]);

function installCollegeReviewDecks(decks, storage, deckListKey) {
  const marker = 'word-accumulator:college-review-units5-6';
  if (storage.getItem(marker)) return;

  const normalizeName = name => String(name).normalize('NFKC').toLowerCase().replace(/[\s_-]+/g, '');
  const unit6 = unit6Vocabulary.map(([term, meaning]) => [term, '', meaning, unit6Examples.get(term)]);
  const names = unit6ProperNames.map(([term, meaning]) => [term, 'prop. n.', meaning]);
  const readingTwo = unit6.findIndex(([term]) => term === 'confession');
  const specs = [
    [5, unit5Vocabulary],
    [6, [...unit6.slice(0, readingTwo), ...names.slice(0, -1), ...unit6.slice(readingTwo), names.at(-1)]],
  ];

  const additions = specs.flatMap(([unit, entries]) => {
    const id = 'college-english-3-unit-' + unit;
    const name = '大英3 unit' + unit;
    const aliases = [normalizeName(name), '大英三unit' + unit, 'unit' + unit];
    if (decks.some(deck => deck.id === id || aliases.includes(normalizeName(deck.name)))) return [];
    const words = entries.map(([term, pos, meaning, example = '']) => ({
      term, pos, meaning, example, exampleZh: '', topic: name,
    }));
    return [{ id, name, words }];
  });

  if (additions.length) {
    storage.setItem(deckListKey, JSON.stringify([...decks, ...additions]));
    decks.push(...additions);
  }
  storage.setItem(marker, '1');
}
