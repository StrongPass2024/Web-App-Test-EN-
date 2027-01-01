import { starterGlosses } from './starterGlosses.js'
import { examGlosses } from './examGlosses.js'
import { readings } from '../../content/reading.js'

// The source sentence is part of the key. A changed example must never inherit a translation.
const examples = [
  ['cat','ແມວ','แมว','Our cat sleeps in a sunny spot by the window.','ແມວຂອງພວກເຮົານອນບ່ອນມີແດດແຄມປ່ອງຢ້ຽມ.','แมวของเรานอนตรงที่มีแดดส่องข้างหน้าต่าง'],
  ['library','ຫໍສະໝຸດ','ห้องสมุด','I borrowed three books from the library after school.','ຫຼັງເລີກຮຽນ ຂ້ອຍຢືມປຶ້ມສາມຫົວຈາກຫໍສະໝຸດ.','หลังเลิกเรียนฉันยืมหนังสือสามเล่มจากห้องสมุด'],
  ['student','ນັກຮຽນ','นักเรียน','A student left her backpack under the library desk.','ນັກຮຽນຄົນໜຶ່ງປະກະເປົາເປ້ໄວ້ກ້ອງໂຕະໃນຫໍສະໝຸດ.','นักเรียนคนหนึ่งทิ้งกระเป๋าเป้ไว้ใต้โต๊ะในห้องสมุด'],
  ['teacher','ຄູ','ครู','Our teacher brought a plant into class today.','ມື້ນີ້ຄູຂອງພວກເຮົາເອົາຕົ້ນໄມ້ຕົ້ນໜຶ່ງມາໃນຫ້ອງຮຽນ.','วันนี้ครูของเรานำต้นไม้ต้นหนึ่งเข้ามาในห้องเรียน'],
  ['school','ໂຮງຮຽນ','โรงเรียน','We walk to school together along the river.','ພວກເຮົາຍ່າງໄປໂຮງຮຽນນຳກັນຕາມແຄມແມ່ນ້ຳ.','เราเดินเลียบแม่น้ำไปโรงเรียนด้วยกัน'],
  ['house','ເຮືອນ','บ้าน','Their house has a small garden behind the kitchen.','ເຮືອນຂອງພວກເຂົາມີສວນນ້ອຍຢູ່ຫຼັງເຮືອນຄົວ.','บ้านของพวกเขามีสวนเล็ก ๆ อยู่หลังครัว'],
  ['water','ນ້ຳ / ຫົດນ້ຳ','น้ำ / รดน้ำ','Please water the plants before we leave today.','ກະລຸນາຫົດນ້ຳຕົ້ນໄມ້ກ່ອນພວກເຮົາຈະອອກໄປມື້ນີ້.','ช่วยรดน้ำต้นไม้ก่อนเราออกไปวันนี้ด้วย'],
  ['family','ຄອບຄົວ','ครอบครัว','My family gathers around the kitchen table every Sunday.','ຄອບຄົວຂອງຂ້ອຍມາລວມກັນອ້ອມໂຕະໃນເຮືອນຄົວທຸກວັນອາທິດ.','ครอบครัวฉันมารวมตัวกันรอบโต๊ะในครัวทุกวันอาทิตย์'],
  ['bag','ກະເປົາ / ຖົງ','กระเป๋า / ถุง','She put the apples in a reusable bag.','ນາງເອົາໝາກແອັບເປິນໃສ່ຖົງທີ່ໃຊ້ຊ້ຳໄດ້.','เธอใส่แอปเปิลลงในถุงที่ใช้ซ้ำได้'],
  ['friend','ໝູ່','เพื่อน','I met an old friend at the market yesterday.','ມື້ວານນີ້ຂ້ອຍພົບໝູ່ເກົ່າຢູ່ຕະຫຼາດ.','เมื่อวานฉันเจอเพื่อนเก่าที่ตลาด'],
  ['book','ປຶ້ມ','หนังสือ','I left my book on the kitchen table.','ຂ້ອຍປະປຶ້ມໄວ້ເທິງໂຕະໃນເຮືອນຄົວ.','ฉันวางหนังสือทิ้งไว้บนโต๊ะในครัว'],
  ['apple','ໝາກແອັບເປິນ','แอปเปิล','I packed an apple and a sandwich for lunch.','ຂ້ອຍກຽມໝາກແອັບເປິນໜ່ວຍໜຶ່ງ ແລະ ແຊນວິດອັນໜຶ່ງໄວ້ເປັນອາຫານທ່ຽງ.','ฉันเตรียมแอปเปิลหนึ่งผลและแซนด์วิชหนึ่งชิ้นไว้เป็นมื้อกลางวัน'],
]
export const translations = new Map()
for (const [word, lo, th, sentence, lao, thai] of examples) {
  translations.set(word, [{lo, th, sentence, lao, thai}])
}
for (const lesson of readings) {
  for (const { text: sentence, note } of lesson.examples) {
    const [word, en] = note[1].split(' · ')
    const entry = { sentence, lesson, en, lo: note[0].split(' · ')[1], th: note[2].split(' · ')[1] }
    translations.set(word, [...(translations.get(word) || []), entry])
  }
}


const forms = {
  coldest:'cold',shorter:'short',shortest:'short',soonest:'soon',took:'take',
  is:'be',was:'be',has:'have',did:'do',books:'book', booked:'book', booking:'book', cats:'cat', dogs:'dog', starts:'start',
  raining:'rain', drawers:'drawer', arrived:'arrive', colder:'cold', lasts:'last', turned:'turn',
  turns:'turn', 'signed up':'sign up', received:'receive', working:'work', extended:'extend',
  introduced:'introduce', interruptions:'interruption', recorded:'record', observing:'observe',
  relies:'rely', intended:'intend', reduced:'reduce', invites:'invite', hailed:'hail', paid:'pay',
  dispenses:'dispense', waived:'waive', sooner:'soon', does:'do', had:'have', begs:'beg', infers:'infer',
  postponed:'postpone', repeated:'repeat', cancelled:'cancel', 'woke up':'wake up',
  'wakes up':'wake up', 'waking up':'wake up', 'putting up':'put up', 'puts up':'put up',
  'signs up':'sign up','signing up':'sign up', 'use to':'used to','using to':'used to',
  borrowed:'borrow', lent:'lend', went:'go', taught:'teach', ran:'run', running:'run',
}
export const normalizeTerm = text => text.normalize('NFKC').trim().toLowerCase().replace(/’/g,"'").replace(/\s+/g,' ')
export function lemma(term, index) {
  if (Object.hasOwn(forms, term)) return forms[term]
  if (index.has(term)) return term
  const roots = []
  if (term.endsWith('ies')) roots.push(term.slice(0,-3)+'y')
  if (term.endsWith('es')) roots.push(term.slice(0,-2))
  if (term.endsWith('s')) roots.push(term.slice(0,-1))
  if (/ed$|ing$/.test(term)) {
    const stem = term.replace(/(ed|ing)$/,'')
    roots.push(stem,stem+'e',stem.replace(/(.)\1$/,'$1'))
  }
  return roots.find(r => index.has(r)) || term
}

const notes = new Map()
function add(word, entry) {
  if (!notes.has(word)) notes.set(word, [])
  notes.get(word).push(entry)
}
for (const [text, entries] of translations) {
  const word = Object.hasOwn(forms,text) ? forms[text] : text
  for (const g of entries) {
    // Only link examples whose sense matches the dictionary headword.
    const firstSense = g.lesson
      ? g.lesson.id === 'read-deadline' && word === 'acceptable'
      : ['book', 'cat'].includes(word)
    add(word, { ...g, text, level: g.lesson?.level, sense: firstSense ? 0 : undefined })
  }
}
add('book',{sense:1,lo:'ຈອງ',th:'จอง',en:'reserve in advance',sentence:'Can I book a table for two?',
  lao:'ຂ້ອຍຂໍຈອງໂຕະສຳລັບສອງຄົນໄດ້ບໍ?',thai:'ขอจองโต๊ะสำหรับสองคนได้ไหม'})
for (const [level,word,en,lo,th] of examGlosses) if (word !== 'cat') add(word,{level,en,lo,th})
for (const [word, lo, th] of starterGlosses) add(word, { sense: 0, lo, th })
export const glossesFor = word => notes.get(word) || []
const dictionaries = new WeakMap()
export function dictionary(words) {
  if (dictionaries.has(words)) return dictionaries.get(words)
  const index = new Map(words.map(w=>[normalizeTerm(w.word),w]))
  const list = [...words]
  for (const [word,entries] of notes) {
    if (index.has(word)) continue
    const w = {word, id:'folio-'+word.replaceAll(' ','-'), level:entries[0].level, topic:'education',
      meanings:entries.map(e=>e.en), examples:[], phrases:[], synonyms:[], family:[], opposites:[], supplement:true}
    list.push(w)
    index.set(word,w)
  }
  const data = {list,index}
  dictionaries.set(words,data)
  dictionaries.set(list,data)
  return data
}

export function passageParts(lesson, words) {
  const index = words.length ? dictionary(words).index : new Map()
  const targets = lesson.examples.map(e => e.note[1].split(' · ')[0]).sort((a,b)=>b.length-a.length)
  const pattern = new RegExp('(' + targets.map(w => '\\b' + w + '\\b').join('|') + "|[a-z]+(?:['’][a-z]+)*)", 'gi')
  return lesson.passage.split(pattern).map((text, i) => {
    if (i % 2 === 0) return { text }
    const key = normalizeTerm(text)
    const gloss = translations.get(key)?.find(g => g.lesson === lesson && normalizeTerm(g.sentence).includes(key))
    return { text, word: index.get(lemma(key,index)), gloss }
  })
}
