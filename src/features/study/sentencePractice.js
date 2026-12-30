// Each topic retains its original contrast and adds a second correction pair.
const prompts = {
  'g-be': [
    ['ນາງພ້ອມແລ້ວບໍ?', 'เธอพร้อมหรือยัง'],
    ['ພວກເຂົາເປັນໝູ່ຮ່ວມຫ້ອງຂອງຂ້ອຍ', 'พวกเขาเป็นเพื่อนร่วมชั้นของฉัน', 'They is my classmates.', 'They are my classmates.'],
  ],
  'g-present-simple': [
    ['ນາງບໍ່ມັກຊາ', 'เธอไม่ชอบชา'],
    ['ລາວຍ່າງໄປໂຮງຮຽນທຸກມື້', 'เขาเดินไปโรงเรียนทุกวัน', 'He walk to school daily.', 'He walks to school daily.'],
  ],
  'g-articles': [
    ['ນາງຮຽນຢູ່ມະຫາວິທະຍາໄລແຫ່ງໜຶ່ງ', 'เธอเรียนอยู่ที่มหาวิทยาลัยแห่งหนึ่ง'],
    ['ຂ້ອຍຊື້ຄັນຮົ່ມໜຶ່ງຄັນ', 'ฉันซื้อร่มหนึ่งคัน', 'I bought a umbrella.', 'I bought an umbrella.'],
  ],
  'g-pronouns': [
    ['ກະລຸນານັ່ງຂ້າງຂ້ອຍ', 'กรุณานั่งข้างฉัน'],
    ['ພວກເຮົາເຫັນພວກເຂົາຢູ່ໃນສວນ', 'เราเห็นพวกเขาในสวน', 'We saw they in the park.', 'We saw them in the park.'],
  ],
  'g-there-be': [
    ['ມີປ່ອງຢ້ຽມສາມປ່ອງ', 'มีหน้าต่างสามบาน'],
    ['ມີແມວໂຕໜຶ່ງຢູ່ຂ້າງນອກ', 'มีแมวตัวหนึ่งอยู่ข้างนอก', 'There are a cat outside.', 'There is a cat outside.'],
  ],
  'g-frequency': [
    ['ພວກເຮົາບໍ່ເຄີຍຂາດການຝຶກຊ້ອມ', 'เราไม่เคยขาดซ้อม'],
    ['ນາງມາກ່ອນເວລາສະເໝີ', 'เธอมาถึงก่อนเวลาเสมอ', 'She always is arrives early.', 'She always arrives early.'],
  ],
  'g-past-simple': [
    ['ເຈົ້າໄດ້ກັບບ້ານບໍ?', 'คุณได้กลับบ้านไหม'],
    ['ຂ້ອຍພົບເພື່ອນມື້ວານນີ້', 'ฉันเจอเพื่อนเมื่อวาน', 'I meet my friend yesterday.', 'I met my friend yesterday.'],
  ],
  'g-continuous': [
    ['ຕອນນີ້ລາວກຳລັງຮຽນ', 'เขากำลังเรียนอยู่ตอนนี้'],
    ['ພວກເຮົາກຳລັງແຕ່ງກິນ', 'เรากำลังทำอาหารเย็น', 'We are cook dinner.', 'We are cooking dinner.'],
  ],
  'g-countability': [
    ['ນາງໃຫ້ຄຳແນະນຳຫຼາຍຢ່າງແກ່ຂ້ອຍ', 'เธอให้คำแนะนำฉันมากมาย'],
    ['ພວກເຮົາຕ້ອງການນ້ຳຫຼາຍປານໃດ?', 'เราต้องใช้น้ำเท่าไร', 'How many water do we need?', 'How much water do we need?'],
  ],
  'g-comparatives': [
    ['ປຶ້ມຫົວນີ້ຖືກກວ່າ', 'หนังสือเล่มนี้ถูกกว่า'],
    ['ລົດໄຟໄວກວ່າລົດເມ', 'รถไฟเร็วกว่ารถเมล์', 'Trains are more faster than buses.', 'Trains are faster than buses.'],
  ],
  'g-time-preps': [
    ['ພວກເຮົາມາຮອດໃນວັນອັງຄານ', 'เรามาถึงวันอังคาร'],
    ['ຫ້ອງຮຽນເລີ່ມຕອນແປດໂມງ', 'ชั้นเรียนเริ่มตอนแปดโมง', 'Class starts on eight.', 'Class starts at eight.'],
  ],
  'g-obligation': [
    ['ຫ້າມລອກຄຳຕອບ', 'ห้ามลอกคำตอบ'],
    ['ພວກເຮົາຕ້ອງໃສ່ໝວກກັນກະທົບ', 'เราต้องสวมหมวกกันน็อก', 'We must wearing helmets.', 'We must wear helmets.'],
  ],
  'g-past-progressive': [
    ['ພວກເຂົາກຳລັງຖ້າຢູ່ຂ້າງນອກ', 'พวกเขากำลังรออยู่ข้างนอก'],
    ['ຕອນເຈົ້າໂທມາ ຂ້ອຍກຳລັງອ່ານປຶ້ມ', 'ฉันกำลังอ่านหนังสือตอนคุณโทรมา', 'I were reading when you called.', 'I was reading when you called.'],
  ],
  'g-perfect': [
    ['ນາງໄດ້ຂຽນຈົດໝາຍແລ້ວ', 'เธอเขียนจดหมายแล้ว'],
    ['ພວກເຮົາເຄີຍເຫັນແມ່ນ້ຳນີ້ມາກ່ອນ', 'เราเคยเห็นแม่น้ำสายนี้มาก่อน', 'We have saw this river before.', 'We have seen this river before.'],
  ],
  'g-since-for': [
    ['ຂ້ອຍຢູ່ທີ່ນີ້ມາສອງປີແລ້ວ', 'ฉันอยู่ที่นี่มาสองปีแล้ว'],
    ['ພວກເຂົາເຮັດວຽກຢູ່ນີ້ຕັ້ງແຕ່ເດືອນພຶດສະພາ', 'พวกเขาทำงานที่นี่ตั้งแต่เดือนพฤษภาคม', 'They have worked here for May.', 'They have worked here since May.'],
  ],
  'g-first-if': [
    ['ຖ້າຝົນຕົກ ຂ້ອຍຈະຢູ່ເຮືອນ', 'ถ้าฝนตกฉันจะอยู่บ้าน'],
    ['ຖ້າເຈົ້າຟ້າວ ເຈົ້າຈະທັນລົດເມ', 'ถ้าคุณรีบ คุณจะทันรถเมล์', 'If you will hurry, you will catch the bus.', 'If you hurry, you will catch the bus.'],
  ],
  'g-relative': [
    ['ເດັກຊາຍທີ່ຊະນະແມ່ນໝູ່ຂອງຂ້ອຍ', 'เด็กผู้ชายที่ชนะเป็นเพื่อนของฉัน'],
    ['ນີ້ແມ່ນປຶ້ມທີ່ຂ້ອຍຢືມ', 'นี่คือหนังสือที่ฉันยืม', 'This is the book that I borrowed it.', 'This is the book that I borrowed.'],
  ],
  'g-passive': [
    ['ຂົວຖືກສ້າງໃນເດືອນພຶດສະພາ', 'สะพานสร้างขึ้นในเดือนพฤษภาคม'],
    ['ບັດເຊີນຖືກສົ່ງມື້ວານນີ້', 'บัตรเชิญถูกส่งเมื่อวาน', 'The invitations were send yesterday.', 'The invitations were sent yesterday.'],
  ],
  'g-past-perfect': [
    ['ລາວເຫັນມັນແລ້ວກ່ອນພວກເຮົາມາຮອດ', 'เขาเห็นมันก่อนเรามาถึง'],
    ['ລົດໄຟອອກໄປແລ້ວກ່ອນຕອນທ່ຽງ', 'รถไฟออกไปแล้วก่อนเที่ยง', 'The train had leave before noon.', 'The train had left before noon.'],
  ],
  'g-second-if': [
    ['ຖ້າຂ້ອຍຮູ້ ຂ້ອຍຈະບອກເຈົ້າ', 'ถ้าฉันรู้ ฉันจะบอกคุณ'],
    ['ຖ້າຂ້ອຍມີເວລາ ຂ້ອຍຈະເດີນທາງ', 'ถ้าฉันมีเวลา ฉันคงเดินทาง', 'If I had time, I will travel.', 'If I had time, I would travel.'],
  ],
  'g-third-if': [
    ['ຖ້ານາງມາ ນາງຄົງຈະເຫັນພວກເຮົາແລ້ວ', 'ถ้าเธอมา เธอคงได้เห็นพวกเราแล้ว'],
    ['ຖ້າພວກເຮົາຟ້າວ ຄົງຈະທັນລົດໄຟ', 'ถ้าเรารีบกว่านี้ เราคงทันรถไฟ', 'If we had hurried, we would have catch the train.', 'If we had hurried, we would have caught the train.'],
  ],
  'g-indirect': [
    ['ເຈົ້າຮູ້ບໍວ່ານາງຢູ່ໃສ?', 'คุณรู้ไหมว่าเธออยู่ที่ไหน'],
    ['ເຈົ້າບອກໄດ້ບໍວ່າຕອນນີ້ຈັກໂມງ?', 'ช่วยบอกหน่อยได้ไหมว่ากี่โมงแล้ว', 'Could you tell me what time is it?', 'Could you tell me what time it is?'],
  ],
  'g-gerunds': [
    ['ຂ້ອຍມັກອ່ານນິຍາຍລຶກລັບ', 'ฉันชอบอ่านนิยายลึกลับ'],
    ['ນາງຕັດສິນໃຈຮຽນລອຍນ້ຳ', 'เธอตัดสินใจหัดว่ายน้ำ', 'She decided learning to swim.', 'She decided to learn to swim.'],
  ],
  'g-reported': [
    ['ນາງບອກຂ້ອຍວ່າມັນເດິກແລ້ວ', 'เธอบอกฉันว่าดึกแล้ว'],
    ['ລາວເວົ້າວ່າລາວເມື່ອຍ', 'เขาพูดว่าเขาเหนื่อย', 'He told that he was tired.', 'He said that he was tired.'],
  ],
  'g-inversion': [
    ['ນາງບໍ່ຄ່ອຍເດີນທາງຄົນດຽວ', 'เธอแทบไม่เดินทางคนเดียว'],
    ['ຂ້ອຍບໍ່ເຄີຍເຫັນຫິມະເລີຍ', 'ฉันไม่เคยเห็นหิมะเลย', 'Never I have seen snow.', 'Never have I seen snow.'],
  ],
  'g-mixed-if': [
    ['ຖ້າຂ້ອຍຢູ່ຕໍ່ ຕອນນີ້ຂ້ອຍຄົງຮູ້ຈັກນາງ', 'ถ้าฉันอยู่ต่อ ตอนนี้ฉันคงรู้จักเธอ'],
    ['ຖ້າເຮົາອອກໄວກວ່ານີ້ ຕອນນີ້ຄົງຮອດບ້ານແລ້ວ', 'ถ้าเราออกเร็วกว่านี้ ตอนนี้คงถึงบ้านแล้ว', 'If we had left earlier, we would are home now.', 'If we had left earlier, we would be home now.'],
  ],
  'g-subjunctive': [
    ['ພວກເຂົາຮ້ອງຂໍໃຫ້ລາວເຂົ້າຮ່ວມ', 'พวกเขาขอให้เขาเข้าร่วม'],
    ['ພວກເຮົາສະເໜີໃຫ້ນາງເປັນຜູ້ນຳ', 'เราเสนอให้เธอเป็นผู้นำ', 'We suggested that she to lead.', 'We suggested that she lead.'],
  ],
  'g-perfect-participle': [
    ['ຫຼັງຈາກຂຽນບົດລາຍງານແລ້ວ ຄິມກໍອອກໄປ', 'เมื่อเขียนรายงานเสร็จ คิมก็ออกไป'],
    ['ເມື່ອກິນເຂົ້າແລ້ວ ພວກເຮົາກໍອອກເດີນທາງ', 'เมื่อกินเสร็จแล้วเราก็ออกเดินทาง', 'Having ate, we set off.', 'Having eaten, we set off.'],
  ],
  'g-cleft': [
    ['ສິ່ງທີ່ພວກເຮົາຕ້ອງການແມ່ນເວລາ', 'สิ่งที่เราต้องการคือเวลา'],
    ['ສິ່ງທີ່ຂ້ອຍຄິດຮອດແມ່ນບ້ານ', 'สิ่งที่ฉันคิดถึงคือบ้าน', 'That I miss is home.', 'What I miss is home.'],
  ],
  'g-passive-report': [
    ['ວ່າກັນວ່າລາວໄປຕ່າງປະເທດແລ້ວ', 'ว่ากันว่าเขาไปต่างประเทศแล้ว'],
    ['ເຊື່ອກັນວ່ານາງຊະນະແລ້ວ', 'เชื่อกันว่าเธอชนะแล้ว', 'She is believed to have win.', 'She is believed to have won.'],
  ],
  'g-concession': [
    ['ເຖິງຈະເມື່ອຍ ລາວກໍຍັງສືບຕໍ່', 'แม้จะเหนื่อย เขาก็ยังทำต่อ'],
    ['ເຖິງຈະຍາກ ພວກເຮົາກໍສຳເລັດ', 'แม้จะยาก เราก็ทำสำเร็จ', 'Hard though was it, we succeeded.', 'Hard though it was, we succeeded.'],
  ],
  'g-were-to': [
    ['ຖ້າພວກເຮົາອອກໄປ ພວກເຂົາຄົງສັງເກດເຫັນ', 'หากเราออกไป พวกเขาคงสังเกตเห็น'],
    ['ຖ້າຝົນຕົກ ພວກເຮົາຄົງລໍຖ້າ', 'หากฝนตก เราคงจะรอ', 'Were it rain, we would wait.', 'Were it to rain, we would wait.'],
  ],
  'g-correlative': [
    ['ຍິ່ງຊັກຊ້າ ຍິ່ງສ່ຽງ', 'ยิ่งล่าช้า ความเสี่ยงยิ่งสูง'],
    ['ຍິ່ງຝຶກ ຍິ່ງເກັ່ງ', 'ยิ่งฝึกก็ยิ่งเก่ง', 'The more you practise, better you get.', 'The more you practise, the better you get.'],
  ],
  'g-no-sooner': [
    ['ພໍຂ້ອຍນັ່ງລົງ ລະຄັງກໍດັງ', 'ทันทีที่ฉันนั่งลง ระฆังก็ดัง'],
    ['ພໍພວກເຮົາມາຮອດ ຝົນກໍຕົກ', 'พอเรามาถึงฝนก็ตก', 'No sooner had we arrived when it rained.', 'No sooner had we arrived than it rained.'],
  ],
  'g-lest': [
    ['ຂ້ອຍຊື່ມໃສ່ຫູເພາະຢ້ານລາວຕື່ນ', 'ฉันกระซิบเพราะกลัวเขาตื่น'],
    ['ພວກເຮົາຟ້າວໄປເພາະຢ້ານຈະຊ້າ', 'เรารีบเพราะกลัวจะสาย', 'We hurried lest we to be late.', 'We hurried lest we be late.'],
  ],
  'g-so-inversion': [
    ['ລົມດັງແຮງຈົນພວກເຮົາຕ້ອງຢຸດ', 'ลมดังมากจนเราต้องหยุด'],
    ['ທ້ອງຟ້າແຈ້ງຈົນເຮົາເຫັນດາວ', 'ฟ้าใสมากจนเรามองเห็นดวงดาว', 'So clear the sky was that we saw stars.', 'So clear was the sky that we saw stars.'],
  ],
}

export function practiceSentences(lesson) {
  const [original, extra] = prompts[lesson.id]
  return [original, extra].map(([lo, th, wrong = lesson.contrast[0], target = lesson.contrast[1]]) =>
    ({ lesson, wrong, target, hint: [lo, lesson.intro[1], th] }))
}
