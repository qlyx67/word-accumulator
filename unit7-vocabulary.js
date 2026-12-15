'use strict';

const unit7Vocabulary = [
  // 192 Reading 1 · New words
  ["cabin", "n.", "小木屋；（尤指林中或山上的）小屋", "We stayed in a cabin near the lake."],
  ["meteor", "n.", "流星", "A meteor flashed across the sky."],
  ["smoky", "adj.", "烟雾弥漫的；有烟味的", "The room smelled smoky after dinner."],
  ["trail", "n.; v.", "踪迹；拖；拉在后面", "The hikers followed a trail of footprints."],
  ["sugary", "adj.", "糖状的；表面呈颗粒状的；含糖的", "The rock had a sugary texture."],
  ["winter solstice", "n.", "冬至", "The winter solstice marks the shortest day of the year."],
  ["irreplaceable", "adj.", "无法替代的；独一无二的", "These old photographs are irreplaceable."],
  ["rhythm", "n.", "节律；规律性的变化；节拍", "Our sleep follows a daily rhythm."],
  ["nightfall", "n.", "黄昏；傍晚", "We reached the village before nightfall."],
  ["night shift", "n.", "夜班", "He works the night shift at the hospital."],
  ["probable", "adj.", "很可能的；可能发生的", "A delay is the most probable outcome."],
  ["reduction", "n.", "减少；缩小；下降", "The new lights led to a reduction in energy use."],
  ["hormone", "n.", "激素", "Melatonin is a hormone linked to sleep."],
  ["melatonin", "n.", "褪黑素", "The body usually produces more melatonin after dark."],
  ["disorder", "n.", "失调；紊乱；障碍", "The doctor checked for a sleep disorder."],
  ["diabetes", "n.", "糖尿病", "The class discussed how diabetes affects blood sugar."],
  ["obesity", "n.", "肥胖；肥胖症", "The study looked at links between sleep and obesity."],
  ["migrate", "vi.", "迁徙；定期迁移", "Some birds migrate before winter."],
  ["sea turtle", "n.", "海龟", "We watched a sea turtle swim away."],
  ["pest", "n.", "害虫；有害小动物", "This insect is a common garden pest."],
  ["bulldozer", "n.", "推土机", "A bulldozer cleared the road."],
  ["wreck", "vt.", "破坏；损毁；毁坏", "One mistake could wreck the whole plan."],
  // 193 Reading 1 · New words / Phrases
  ["habitat", "n.", "栖息地；生存环境", "The wetland is an important habitat for birds."],
  ["disrupt", "vt.", "扰乱；打乱；使中断", "Bright lights can disrupt your sleep."],
  ["ecosystem", "n.", "生态系统", "The pond is home to a small ecosystem."],
  ["collapse", "vi.", "崩溃；突然失灵；倒塌", "The old bridge could collapse in a storm."],
  ["illuminate", "vt.", "照亮；照射", "Small lamps illuminate the path at night."],
  ["intimate", "adj.", "幽静舒适的；温馨的；亲密的", "It was an intimate gathering of close friends."],
  ["flame", "n.", "火焰", "A small flame lit up the room."],
  ["solitude", "n.", "独处；清静", "She enjoyed the solitude of the mountains."],
  ["invaluable", "adj.", "极其有用的；非常宝贵的", "Your advice was invaluable during the project."],
  ["soulful", "adj.", "富有感情的；带有伤感的", "The singer had a warm, soulful voice."],
  ["starry", "adj.", "繁星点点的", "The children slept under a starry sky."],
  ["blanket", "n.", "厚厚的覆盖层；毯子", "A blanket of snow covered the field."],
  ["diminish", "v.", "减少；减弱；缩小", "The noise began to diminish after midnight."],
  ["monument", "n.", "纪念碑；纪念塔；纪念建筑", "A monument stands in the town square."],
  ["in the making", "phr.", "正在形成；正在制作", "The film was years in the making."],
  ["simply put", "phr.", "简单地说", "Simply put, we need more time."],
  ["to put it simply", "phr.", "简单地说", "To put it simply, the plan costs too much."],
  ["in short supply", "phr.", "供应不足；短缺", "Clean water is in short supply after the storm."],
  // 194 Reading 1 · Proper names; Reading 2 · New words
  ["Minnesota", "prop. n.", "明尼苏达州（美国北部）", "She grew up in Minnesota."],
  ["the Milky Way", "prop. n.", "银河；银河系", "We could see the Milky Way away from the city."],
  ["the World Health Organization", "prop. n.", "世界卫生组织（WHO）", "The World Health Organization published an update."],
  ["the American Medical Association", "prop. n.", "美国医学会（AMA）", "The American Medical Association issued a statement."],
  ["Vincent van Gogh", "prop. n.", "文森特·凡·高（荷兰画家）", "Vincent van Gogh painted many landscapes."],
  ["NASA", "prop. n.", "美国国家航空航天局（National Aeronautics and Space Administration）", "NASA shared an image of the planet."],
  ["salmon", "n.", "鲑鱼（肉）；三文鱼（肉）", "We had salmon for dinner."],
  ["pal", "n.", "密友；好朋友", "My old pal called me last night."],
  ["skitter", "vi.", "轻快地跑动；蹦跳着跑", "Leaves skitter across the pavement in the wind."],
  ["highway", "n.", "公路；连接城镇的主干道", "We took the highway out of town."],
  ["windup", "adj.", "装有发条的；用手柄操作的（英式 wind-up）", "He found a windup toy in the drawer."],
  ["spray", "vi.; vt.", "飞溅；飞散；喷；喷洒", "Please spray a little water on the plants."],
  ["flop", "vi.", "重重落下；一下子倒下", "I wanted to flop onto the sofa after work."],
  ["magnetic", "adj.", "磁的；磁性的", "A compass responds to the Earth's magnetic field."],
  ["alas", "adv.", "不幸地；可惜", "Alas, the shop had already closed."],
  ["classification", "n.", "归类；分类；分级", "The classification of plants can help us identify them."],
  ["rainbow trout", "n.", "虹鳟", "We saw a rainbow trout in the clear stream."],
  ["exquisitely", "adv.", "精美地；精致地", "The box was exquisitely decorated."],
  ["rocky", "adj.", "多岩石的；岩石构成的", "They climbed a rocky path to the hilltop."],
  ["Omega-3", "n.", "欧米伽-3脂肪酸", "Salmon is a source of omega-3."],
  ["staple", "n.", "基本食物；主食", "Rice is a staple in many homes."],
  // 195 Reading 2 · New words
  ["spawn", "v.; vt.", "（鱼或蛙）大量产卵；大量产生；酿成", "Many fish return to the river to spawn."],
  ["cod", "n.", "鳕鱼（肉）", "The restaurant serves grilled cod."],
  ["backfire", "vi.", "（计划或行动）适得其反；产生意外的反效果", "The shortcut could backfire if the road is closed."],
  ["coastal", "adj.", "近海的；沿海的；海岸的", "We spent a week in a coastal town."],
  ["thrive", "vi.", "茁壮成长；兴旺；蓬勃发展", "These plants thrive in moist soil."],
  ["abundance", "n.", "充裕；丰富；大量", "The park has an abundance of wildflowers."],
  ["blessing", "n.", "幸事；幸运；福气", "The rain was a blessing for local farmers."],
  ["diner", "n.", "（餐厅的）用餐者", "One diner asked for a glass of water."],
  ["fattiness", "n.", "脂肪含量高；肥腻", "The lemon cuts through the fattiness of the fish."],
  ["moist", "adj.", "潮湿的；湿润的", "Keep the soil moist in summer."],
  ["overcook", "vt.", "把食物煮得过熟", "Try not to overcook the vegetables."],
  ["roast", "v.", "烤；烘烤（肉等）", "We can roast the chicken with potatoes."],
  ["Norwegian", "n.", "挪威人", "A Norwegian showed us around the harbour."],
  ["surplus", "n.", "剩余；过剩；多余的量", "We donated the surplus food."],
  ["incorporate", "vt.", "把……并入；纳入；包含", "We will incorporate your ideas into the next design."],
  ["flesh", "n.", "（人或动物的）肉", "The fish has firm white flesh."],
  ["sushi", "n.", "寿司", "They ordered sushi for lunch."],
  ["avocado", "n.", "鳄梨；牛油果", "Slice the avocado before making the salad."],
  ["marketing", "n.", "营销；促销；销售", "The company changed its marketing strategy."],
  ["antibiotic", "n.", "抗生素", "The article explained how an antibiotic works."],
  ["toxin", "n.", "毒素（尤指细菌等产生的毒性物质）", "The test detected a toxin in the sample."],
  ["overtake", "v.", "赶上并超过；在发展或增长上超越", "Solar power could overtake coal in the region."],
  ["fragile", "adj.", "脆弱的；易受损的", "The island has a fragile ecosystem."],
  // 196 Reading 2 · New words / Phrases / Proper names
  ["belly", "n.", "腹部；肚子", "The dog rolled over and showed its belly."],
  ["domesticated", "adj.", "驯化的（动植物）", "Sheep are domesticated animals."],
  ["breed", "n.; vi.", "（动物的）品种；繁殖", "This breed of dog needs plenty of exercise."],
  ["joyride", "n.", "驾车兜风；尤指未经许可开他人的车兜风", "The teenagers took the car for a joyride."],
  ["tap into", "phr.", "利用；发掘；开发已有资源", "The project will tap into local knowledge."],
  ["to the point", "phr.", "简明扼要的；切中要点的", "Her reply was short and to the point."],
  ["in large part", "phr.", "在很大程度上；基本上", "The event succeeded in large part because of the volunteers."],
  ["in large measure", "phr.", "在很大程度上；基本上", "The improvement was due in large measure to better training."],
  ["lend oneself to", "phr.", "适合用于；适宜做……", "The story lends itself to a film adaptation."],
  ["cut corners", "phr.", "为省时间、钱或精力而偷工减料；马虎行事", "We cannot cut corners on safety."],
  ["phase out", "phr.", "逐步停止使用或提供", "The city plans to phase out old buses."],
  ["in my book", "phr.", "依我看；在我看来", "In my book, keeping your word matters."],
  ["GPS", "prop. n.", "全球定位系统（Global Positioning System）", "We used GPS to find the trail."],
  ["Yukon River", "prop. n.", "育空河（流经加拿大和美国）", "The Yukon River flows through Alaska."],
  ["the Hudson", "prop. n.", "哈得孙河（Hudson River，主要流经美国纽约州）", "We walked beside the Hudson."],
  ["Maine", "prop. n.", "缅因州（美国东北部）", "The family spent the summer in Maine."],
  ["Scandinavia", "prop. n.", "斯堪的纳维亚（通常指丹麦、挪威和瑞典）", "They travelled through Scandinavia by train."],
  ["Puget Sound", "prop. n.", "皮吉特湾（美国华盛顿州）", "A ferry crosses Puget Sound."],
  ["Skagit River", "prop. n.", "斯卡吉特河（流经加拿大和美国）", "The Skagit River flows into Puget Sound."],
];

function installUnit7Vocabulary(decks, storage, deckListKey) {
  const installedKey = 'word-accumulator:unit7-vocabulary';
  if (storage.getItem(installedKey)) return;

  const name = '大英3 unit7';
  const normalize = value => String(value).normalize('NFKC').toLowerCase()
    .trim().replace(/[\s_-]+/g, '');
  const id = 'college-english-3-unit-7';
  const existing = decks.find(deck => deck.id === id) ||
    decks.find(deck => ['大英3unit7', '大英三unit7'].includes(normalize(deck.name)));
  const knownTerms = new Set(existing?.words.map(word => normalize(word.term)));
  const additions = unit7Vocabulary.filter(([term]) => !knownTerms.has(normalize(term)))
    .map(([term, pos, meaning, example]) => ({
      term, pos, meaning, example, exampleZh: '', topic: existing?.name || name,
    }));

  if (additions.length) {
    const updated = decks.slice();
    if (existing) {
      updated[decks.indexOf(existing)] = { ...existing, words: [...existing.words, ...additions] };
    } else {
      updated.push({ id, name, words: additions });
    }
    storage.setItem(deckListKey, JSON.stringify(updated));
    decks.splice(0, decks.length, ...updated);
  }
  storage.setItem(installedKey, '1');
}
