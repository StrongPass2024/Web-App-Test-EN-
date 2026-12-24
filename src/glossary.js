import { readings } from './reading.js'

// The source sentence is part of the key. A changed example must never inherit a translation.
const examples = [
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

export function passageParts(lesson, words) {
  const index = new Map(words.map(w => [w.word.toLowerCase(), w]))
  const targets = lesson.examples.map(e => e.note[1].split(' · ')[0])
  // Prefer an entire target phrase over its individual words.
  const pattern = new RegExp('(' + targets.map(w => '\\b' + w + '\\b').join('|') + "|[a-z]+(?:['’][a-z]+)*)", 'gi')
  return lesson.passage.split(pattern).map((text, i) => {
    if (i % 2 === 0) return { text }
    const key = text.toLowerCase()
    const gloss = translations.get(key)?.find(g => g.lesson === lesson && g.sentence.includes(text))
    return { text, word: index.get(key), gloss }
  })
}
