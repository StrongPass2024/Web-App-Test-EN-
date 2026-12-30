import { advancedGrammar } from './advancedGrammar.js'

export const grammar = [
  {
    id: 'g-be',
    track: 'grammar',
    level: 'A1',
    minutes: 6,
    title: ['ຄຳກິລິຍາ be', 'The verb be'],
    intro: [
      'ໃຊ້ be ບອກວ່າໃຜເປັນຫຍັງ ຫຼື ຮູ້ສຶກແນວໃດ. ເລືອກ am, is ຫຼື are ຕາມປະທານ. ເມື່ອຖາມ ໃຫ້ຍ້າຍ be ໄປຂ້າງໜ້າ.',
      'Match be to the subject when describing identity, age or a condition. For a question move be before the subject. A negative puts not directly after be.',
    ],
    th: 'ใช้บอกตัวตน อายุ หรือสภาพ เลือก am กับ I, is กับประธานเอกพจน์บุรุษที่สาม และ are กับ you หรือพหูพจน์ เมื่อถามให้ย้าย be ไว้หน้าประธาน เมื่อปฏิเสธเติม not หลัง be',
    form: 'Subject + am / is / are',
    contrast: ['Does she is ready?', 'Is she ready?'],
    examples: [
      {
        text: 'My cousins are ready.',
        note: [
          'ໃຊ້ be ບອກວ່າໃຜເປັນຫຍັງ ຫຼື ຮູ້ສຶກແນວໃດ. ເລືອກ am, is ຫຼື are ຕາມປະທານ. ເມື່ອຖາມ ໃຫ້ຍ້າຍ be ໄປຂ້າງໜ້າ.',
          '“Cousins” is plural, so we use “are”.',
        ],
      },
      {
        text: 'Is your sister at home?',
        note: [
          'ໃຊ້ be ບອກວ່າໃຜເປັນຫຍັງ ຫຼື ຮູ້ສຶກແນວໃດ. ເລືອກ am, is ຫຼື are ຕາມປະທານ. ເມື່ອຖາມ ໃຫ້ຍ້າຍ be ໄປຂ້າງໜ້າ.',
          '“Your sister” is singular. Put “is” before the subject to form a question.',
        ],
      },
    ],
    checks: [
      {
        prompt: 'My cousins ___ ready.',
        options: ['is', 'am', 'are'],
        answer: 2,
        why: [
          'ໃຊ້ be ບອກວ່າໃຜເປັນຫຍັງ ຫຼື ຮູ້ສຶກແນວໃດ. ເລືອກ am, is ຫຼື are ຕາມປະທານ. ເມື່ອຖາມ ໃຫ້ຍ້າຍ be ໄປຂ້າງໜ້າ.',
          '“Cousins” is plural, so we use “are”.',
        ],
        th: 'cousins เป็นพหูพจน์จึงคู่กับ are',
      },
      {
        prompt: '___ your sister at home?',
        options: ['Does', 'Is', 'Are'],
        answer: 1,
        why: [
          'ໃຊ້ be ບອກວ່າໃຜເປັນຫຍັງ ຫຼື ຮູ້ສຶກແນວໃດ. ເລືອກ am, is ຫຼື are ຕາມປະທານ. ເມື່ອຖາມ ໃຫ້ຍ້າຍ be ໄປຂ້າງໜ້າ.',
          '“Your sister” is singular. Put “is” before the subject to form a question.',
        ],
        th: 'your sister เป็นเอกพจน์ เลื่อน is มาหน้าประธาน',
      },
    ],
  },
  {
    id: 'g-present-simple',
    track: 'grammar',
    level: 'A1',
    minutes: 6,
    title: ['ປັດຈຸບັນທຳມະດາ', 'Present simple'],
    intro: [
      'ໃຊ້ກັບນິໄສ ຫຼື ຄວາມຈິງ. ຖ້າປະທານເປັນ he, she, it ໃຫ້ເຕີມ -s ໃນປະໂຫຍກບອກເລົ່າ. ຫຼັງ does ໃຊ້ກິລິຍາຮູບເດີມ.',
      'Use this tense for habits and general facts. With he, she or it, most verbs take -s or -es in affirmative sentences. In questions and negatives, use “does” with the base form of the main verb.',
    ],
    th: 'ใช้กับกิจวัตรหรือข้อเท็จจริง ประโยคบอกเล่าที่มีประธาน he, she, it เติม -s หรือ -es ที่กริยา เมื่อมี does หรือ doesn’t ตัวช่วยรับหน้าที่แสดงบุรุษแล้ว กริยาหลักจึงกลับเป็นรูปเดิม',
    form: 'He / she / it + verb-s',
    contrast: ["She doesn't likes tea.", "She doesn't like tea."],
    examples: [
      {
        text: 'Mina walks to school every day.',
        note: [
          'ໃຊ້ກັບນິໄສ ຫຼື ຄວາມຈິງ. ຖ້າປະທານເປັນ he, she, it ໃຫ້ເຕີມ -s ໃນປະໂຫຍກບອກເລົ່າ. ຫຼັງ does ໃຊ້ກິລິຍາຮູບເດີມ.',
          'Every day marks a habit. Mina is one person, so walk gains -s.',
        ],
      },
      {
        text: 'Does your brother play chess?',
        note: [
          'ໃຊ້ກັບນິໄສ ຫຼື ຄວາມຈິງ. ຖ້າປະທານເປັນ he, she, it ໃຫ້ເຕີມ -s ໃນປະໂຫຍກບອກເລົ່າ. ຫຼັງ does ໃຊ້ກິລິຍາຮູບເດີມ.',
          '“Does” agrees with “your brother”, so the main verb stays in its base form, “play”.',
        ],
      },
    ],
    checks: [
      {
        prompt: 'Mina ___ to school every day.',
        options: ['walking', 'walks', 'walk'],
        answer: 1,
        why: [
          'ໃຊ້ກັບນິໄສ ຫຼື ຄວາມຈິງ. ຖ້າປະທານເປັນ he, she, it ໃຫ້ເຕີມ -s ໃນປະໂຫຍກບອກເລົ່າ. ຫຼັງ does ໃຊ້ກິລິຍາຮູບເດີມ.',
          'Every day marks a habit. Mina is one person, so walk gains -s.',
        ],
        th: 'every day บอกกิจวัตร Mina คนเดียวจึงเติม -s',
      },
      {
        prompt: 'Does your brother ___ chess?',
        options: ['play', 'plays', 'playing'],
        answer: 0,
        why: [
          'ໃຊ້ກັບນິໄສ ຫຼື ຄວາມຈິງ. ຖ້າປະທານເປັນ he, she, it ໃຫ້ເຕີມ -s ໃນປະໂຫຍກບອກເລົ່າ. ຫຼັງ does ໃຊ້ກິລິຍາຮູບເດີມ.',
          '“Does” agrees with “your brother”, so the main verb stays in its base form, “play”.',
        ],
        th: 'does รับเครื่องหมายบุรุษแล้ว play จึงอยู่รูปเดิม',
      },
    ],
  },
  {
    id: 'g-articles',
    track: 'grammar',
    level: 'A1',
    minutes: 6,
    title: ['ຄຳນຳໜ້ານາມ', 'A, an and the'],
    intro: [
      'ໃຊ້ a ຫຼື an ກັບນາມນັບໄດ້ໜຶ່ງອັນທີ່ຍັງບໍ່ເຈາະຈົງ. ເລືອກຕາມສຽງຕົ້ນ. ໃຊ້ the ເມື່ອຮູ້ວ່າແມ່ນອັນໃດ.',
      'Use a or an to introduce one unspecified countable item. Choose by the sound that follows. Use the when the listener can identify which particular item you mean, including one you just introduced.',
    ],
    th: 'ใช้ a/an เมื่อพูดถึงสิ่งหนึ่งแบบไม่เจาะจง เลือกตามเสียงต้นของคำถัดไป เช่น hour เริ่มด้วยเสียงสระ เมื่อผู้ฟังรู้แล้วว่าหมายถึงสิ่งไหน ให้ใช้ the',
    form: 'a / an + singular count noun',
    contrast: ['She studies at an university.', 'She studies at a university.'],
    examples: [
      {
        text: 'We waited for an hour.',
        note: [
          'ໃຊ້ a ຫຼື an ກັບນາມນັບໄດ້ໜຶ່ງອັນທີ່ຍັງບໍ່ເຈາະຈົງ. ເລືອກຕາມສຽງຕົ້ນ. ໃຊ້ the ເມື່ອຮູ້ວ່າແມ່ນອັນໃດ.',
          'The h in hour is silent, so the first sound is a vowel.',
        ],
      },
      {
        text: 'I bought a map. The map was torn.',
        note: [
          'ໃຊ້ a ຫຼື an ກັບນາມນັບໄດ້ໜຶ່ງອັນທີ່ຍັງບໍ່ເຈາະຈົງ. ເລືອກຕາມສຽງຕົ້ນ. ໃຊ້ the ເມື່ອຮູ້ວ່າແມ່ນອັນໃດ.',
          'The second sentence refers to the specific map already introduced.',
        ],
      },
    ],
    checks: [
      {
        prompt: 'We waited for ___ hour.',
        options: ['an', 'a', 'these'],
        answer: 0,
        why: [
          'ໃຊ້ a ຫຼື an ກັບນາມນັບໄດ້ໜຶ່ງອັນທີ່ຍັງບໍ່ເຈາະຈົງ. ເລືອກຕາມສຽງຕົ້ນ. ໃຊ້ the ເມື່ອຮູ້ວ່າແມ່ນອັນໃດ.',
          'The h in hour is silent, so the first sound is a vowel.',
        ],
        th: 'hour ไม่ออกเสียง h จึงขึ้นต้นด้วยเสียงสระ',
      },
      {
        prompt: 'I bought a map. ___ map was torn.',
        options: ['An', 'These', 'The'],
        answer: 2,
        why: [
          'ໃຊ້ a ຫຼື an ກັບນາມນັບໄດ້ໜຶ່ງອັນທີ່ຍັງບໍ່ເຈາະຈົງ. ເລືອກຕາມສຽງຕົ້ນ. ໃຊ້ the ເມື່ອຮູ້ວ່າແມ່ນອັນໃດ.',
          'The second sentence refers to the specific map already introduced.',
        ],
        th: 'ผู้ฟังรู้ว่าเป็นแผนที่ที่เพิ่งพูดถึง',
      },
    ],
  },
  {
    id: 'g-pronouns',
    track: 'grammar',
    level: 'A1',
    minutes: 6,
    title: ['ຄຳແທນຊື່', 'Subject and object pronouns'],
    intro: [
      'ເລືອກຄຳແທນຊື່ຕາມໜ້າທີ່. ໃຊ້ she ຫຼື they ເປັນປະທານ. ຫຼັງກິລິຍາ ຫຼື ບຸພະບົດ ໃຊ້ her ຫຼື them.',
      'Use a subject pronoun for the person doing the action. Use an object pronoun after a verb or a preposition. Decide what job the missing word does before choosing its form.',
    ],
    th: 'ดูหน้าที่ของคำในประโยค ผู้ทำกริยาใช้ I, he, she, we, they ส่วนผู้รับการกระทำหรือคำที่ตามหลังบุพบทใช้ me, him, her, us, them',
    form: 'subject + verb + object',
    contrast: ['Please sit next to I.', 'Please sit next to me.'],
    examples: [
      {
        text: 'My aunt called me after school. (I)',
        note: [
          'ເລືອກຄຳແທນຊື່ຕາມໜ້າທີ່. ໃຊ້ she ຫຼື they ເປັນປະທານ. ຫຼັງກິລິຍາ ຫຼື ບຸພະບົດ ໃຊ້ her ຫຼື them.',
          'The caller is my aunt. The missing word receives the call.',
        ],
      },
      {
        text: 'My friends are here. They brought snacks.',
        note: [
          'ເລືອກຄຳແທນຊື່ຕາມໜ້າທີ່. ໃຊ້ she ຫຼື they ເປັນປະທານ. ຫຼັງກິລິຍາ ຫຼື ບຸພະບົດ ໃຊ້ her ຫຼື them.',
          'The friends are doing the bringing, so the new sentence needs a subject.',
        ],
      },
    ],
    checks: [
      {
        prompt: 'My aunt called ___ after school. (I)',
        options: ['I', 'my', 'me'],
        answer: 2,
        why: [
          'ເລືອກຄຳແທນຊື່ຕາມໜ້າທີ່. ໃຊ້ she ຫຼື they ເປັນປະທານ. ຫຼັງກິລິຍາ ຫຼື ບຸພະບົດ ໃຊ້ her ຫຼື them.',
          'The caller is my aunt. The missing word receives the call.',
        ],
        th: 'my aunt เป็นผู้โทร ช่องว่างเป็นกรรมจึงใช้ me',
      },
      {
        prompt: 'My friends are here. ___ brought snacks.',
        options: ['Their', 'They', 'Them'],
        answer: 1,
        why: [
          'ເລືອກຄຳແທນຊື່ຕາມໜ້າທີ່. ໃຊ້ she ຫຼື they ເປັນປະທານ. ຫຼັງກິລິຍາ ຫຼື ບຸພະບົດ ໃຊ້ her ຫຼື them.',
          'The friends are doing the bringing, so the new sentence needs a subject.',
        ],
        th: 'ประโยคใหม่ต้องการประธานแทน my friends',
      },
    ],
  },
  {
    id: 'g-there-be',
    track: 'grammar',
    level: 'A1',
    minutes: 6,
    title: ['ບອກວ່າມີຫຍັງ', 'There is and there are'],
    intro: [
      'ໃຊ້ there is ເມື່ອມີສິ່ງດຽວ ແລະ there are ເມື່ອມີຫຼາຍສິ່ງ. ເບິ່ງຄຳນາມຫຼັງກິລິຍາກ່ອນເລືອກ.',
      'Introduce something in a place with there is or there are. In standard written English choose the verb by the number of the noun that follows it. In questions put is or are first.',
    ],
    th: 'เมื่อต้องการบอกว่ามีสิ่งใดอยู่ ให้ดูคำนามหลังช่องว่าง เอกพจน์หรือนามนับไม่ได้ใช้ is พหูพจน์ใช้ are ส่วนคำถามสลับ is/are ไปไว้หน้า there',
    form: 'There + is / are + noun',
    contrast: ['There is three windows.', 'There are three windows.'],
    examples: [
      {
        text: 'There are two tickets on the desk.',
        note: [
          'ໃຊ້ there is ເມື່ອມີສິ່ງດຽວ ແລະ there are ເມື່ອມີຫຼາຍສິ່ງ. ເບິ່ງຄຳນາມຫຼັງກິລິຍາກ່ອນເລືອກ.',
          'Two tickets is plural, even though desk is singular.',
        ],
      },
      {
        text: 'Is there any milk left?',
        note: [
          'ໃຊ້ there is ເມື່ອມີສິ່ງດຽວ ແລະ there are ເມື່ອມີຫຼາຍສິ່ງ. ເບິ່ງຄຳນາມຫຼັງກິລິຍາກ່ອນເລືອກ.',
          'Milk is uncountable and takes singular agreement.',
        ],
      },
    ],
    checks: [
      {
        prompt: 'There ___ two tickets on the desk.',
        options: ['am', 'are', 'is'],
        answer: 1,
        why: [
          'ໃຊ້ there is ເມື່ອມີສິ່ງດຽວ ແລະ there are ເມື່ອມີຫຼາຍສິ່ງ. ເບິ່ງຄຳນາມຫຼັງກິລິຍາກ່ອນເລືອກ.',
          'Two tickets is plural, even though desk is singular.',
        ],
        th: 'two tickets เป็นพหูพจน์ ไม่ต้องดูจำนวนของ desk',
      },
      {
        prompt: '___ there any milk left?',
        options: ['Is', 'Are', 'Do'],
        answer: 0,
        why: [
          'ໃຊ້ there is ເມື່ອມີສິ່ງດຽວ ແລະ there are ເມື່ອມີຫຼາຍສິ່ງ. ເບິ່ງຄຳນາມຫຼັງກິລິຍາກ່ອນເລືອກ.',
          'Milk is uncountable and takes singular agreement.',
        ],
        th: 'milk เป็นนามนับไม่ได้จึงใช้ is',
      },
    ],
  },
  {
    id: 'g-frequency',
    track: 'grammar',
    level: 'A1',
    minutes: 6,
    title: ['ຄຳບອກຄວາມຖີ່', 'Adverbs of frequency'],
    intro: [
      'ວາງ usually, often, never ກ່ອນກິລິຍາບອກການກະທຳ. ແຕ່ຖ້າມີແຕ່ be ໃຫ້ວາງຄຳບອກຄວາມຖີ່ໄວ້ຫຼັງ be.',
      'Put usually, often and never before a main action verb. When be is the only verb, the adverb normally comes after it. Never already has a negative meaning.',
    ],
    th: 'วางคำบอกความถี่หน้ากริยาหลัก แต่ถ้าเป็น verb to be ให้วางไว้หลัง be คำว่า never มีความหมายปฏิเสธอยู่แล้ว จึงไม่เติม don’t ซ้ำ',
    form: 'usually + verb  /  be + usually',
    contrast: ["We don't never skip practice.", 'We never skip practice.'],
    examples: [
      {
        text: 'I usually read my notes before class.',
        note: [
          'ວາງ usually, often, never ກ່ອນກິລິຍາບອກການກະທຳ. ແຕ່ຖ້າມີແຕ່ be ໃຫ້ວາງຄຳບອກຄວາມຖີ່ໄວ້ຫຼັງ be.',
          'Usually comes before the action verb read.',
        ],
      },
      {
        text: 'She is never late for practice.',
        note: [
          'ວາງ usually, often, never ກ່ອນກິລິຍາບອກການກະທຳ. ແຕ່ຖ້າມີແຕ່ be ໃຫ້ວາງຄຳບອກຄວາມຖີ່ໄວ້ຫຼັງ be.',
          'With be, place never after is.',
        ],
      },
    ],
    checks: [
      {
        prompt: 'I ___ my notes before class.',
        options: ['usually read', 'read usually my', 'am usually read'],
        answer: 0,
        why: [
          'ວາງ usually, often, never ກ່ອນກິລິຍາບອກການກະທຳ. ແຕ່ຖ້າມີແຕ່ be ໃຫ້ວາງຄຳບອກຄວາມຖີ່ໄວ້ຫຼັງ be.',
          'Usually comes before the action verb read.',
        ],
        th: 'usually มาก่อนกริยาหลัก read',
      },
      {
        prompt: 'She ___ late for practice.',
        options: ['never are', 'never does', 'is never'],
        answer: 2,
        why: [
          'ວາງ usually, often, never ກ່ອນກິລິຍາບອກການກະທຳ. ແຕ່ຖ້າມີແຕ່ be ໃຫ້ວາງຄຳບອກຄວາມຖີ່ໄວ້ຫຼັງ be.',
          'With be, place never after is.',
        ],
        th: 'never อยู่หลัง is',
      },
    ],
  },
  {
    id: 'g-past-simple',
    track: 'grammar',
    level: 'A2',
    minutes: 6,
    title: ['ອະດີດທຳມະດາ', 'Past simple'],
    intro: [
      'ໃຊ້ກັບເຫດການທີ່ຈົບໃນອະດີດ. ກິລິຍາບາງຄຳເຕີມ -ed ແຕ່ບາງຄຳປ່ຽນຮູບ. ຫຼັງ did ໃຊ້ຮູບເດີມ.',
      'Use the past simple for a finished event at a finished time. Regular verbs usually add -ed, while irregular verbs have their own forms. After did use the base verb even with an irregular verb.',
    ],
    th: 'ใช้กับเหตุการณ์ที่จบแล้วในเวลาที่สิ้นสุด เช่น yesterday กริยาปกติเติม -ed ส่วนคำอย่าง go เปลี่ยนเป็น went ถ้าตั้งคำถามด้วย did ให้ตามด้วยกริยารูปเดิม',
    form: 'subject + past verb  /  did + base verb',
    contrast: ['Did you went home?', 'Did you go home?'],
    examples: [
      {
        text: 'We took the evening train yesterday.',
        note: [
          'ໃຊ້ກັບເຫດການທີ່ຈົບໃນອະດີດ. ກິລິຍາບາງຄຳເຕີມ -ed ແຕ່ບາງຄຳປ່ຽນຮູບ. ຫຼັງ did ໃຊ້ຮູບເດີມ.',
          'Yesterday places this finished trip in the past. Take becomes took.',
        ],
      },
      {
        text: 'Did Nina see the film last night?',
        note: [
          'ໃຊ້ກັບເຫດການທີ່ຈົບໃນອະດີດ. ກິລິຍາບາງຄຳເຕີມ -ed ແຕ່ບາງຄຳປ່ຽນຮູບ. ຫຼັງ did ໃຊ້ຮູບເດີມ.',
          'Did marks the past, so see stays in its base form.',
        ],
      },
    ],
    checks: [
      {
        prompt: 'We ___ the evening train yesterday.',
        options: ['take', 'taken', 'took'],
        answer: 2,
        why: [
          'ໃຊ້ກັບເຫດການທີ່ຈົບໃນອະດີດ. ກິລິຍາບາງຄຳເຕີມ -ed ແຕ່ບາງຄຳປ່ຽນຮູບ. ຫຼັງ did ໃຊ້ຮູບເດີມ.',
          'Yesterday places this finished trip in the past. Take becomes took.',
        ],
        th: 'yesterday บอกอดีตที่จบแล้ว take เปลี่ยนเป็น took',
      },
      {
        prompt: 'Did Nina ___ the film last night?',
        options: ['seen', 'see', 'saw'],
        answer: 1,
        why: [
          'ໃຊ້ກັບເຫດການທີ່ຈົບໃນອະດີດ. ກິລິຍາບາງຄຳເຕີມ -ed ແຕ່ບາງຄຳປ່ຽນຮູບ. ຫຼັງ did ໃຊ້ຮູບເດີມ.',
          'Did marks the past, so see stays in its base form.',
        ],
        th: 'did แสดงอดีตแล้วจึงใช้ see',
      },
    ],
  },
  {
    id: 'g-continuous',
    track: 'grammar',
    level: 'A2',
    minutes: 6,
    title: ['ກຳລັງເຮັດຫຍັງ', 'Present continuous'],
    intro: [
      'ໃຊ້ກັບການກະທຳທີ່ກຳລັງເກີດຂຶ້ນ. ຕ້ອງມີທັງ be ທີ່ກົງກັບປະທານ ແລະ ກິລິຍາລົງທ້າຍ -ing.',
      'Use the continuous for an action in progress around now. Keep both parts of the verb. Choose be to agree with the subject and add -ing to the action verb.',
    ],
    th: 'ใช้กับเหตุการณ์ที่กำลังดำเนินอยู่ สังเกตบริบท เช่น Look! หรือ right now เลือก am/is/are ให้ตรงประธาน แล้วตามด้วยกริยา -ing การใช้ -ing โดยไม่มี be ทำให้ประโยคไม่สมบูรณ์',
    form: 'am / is / are + verb-ing',
    contrast: ['He studying now.', 'He is studying now.'],
    examples: [
      {
        text: 'Look! The dog is running across the yard.',
        note: [
          'ໃຊ້ກັບການກະທຳທີ່ກຳລັງເກີດຂຶ້ນ. ຕ້ອງມີທັງ be ທີ່ກົງກັບປະທານ ແລະ ກິລິຍາລົງທ້າຍ -ing.',
          'Look directs attention to an action happening now. Dog takes is.',
        ],
      },
      {
        text: 'The players are training right now.',
        note: [
          'ໃຊ້ກັບການກະທຳທີ່ກຳລັງເກີດຂຶ້ນ. ຕ້ອງມີທັງ be ທີ່ກົງກັບປະທານ ແລະ ກິລິຍາລົງທ້າຍ -ing.',
          'Players is plural. The -ing form training needs are.',
        ],
      },
    ],
    checks: [
      {
        prompt: 'Look! The dog ___ across the yard.',
        options: ['are running', 'is running', 'run'],
        answer: 1,
        why: [
          'ໃຊ້ກັບການກະທຳທີ່ກຳລັງເກີດຂຶ້ນ. ຕ້ອງມີທັງ be ທີ່ກົງກັບປະທານ ແລະ ກິລິຍາລົງທ້າຍ -ing.',
          'Look directs attention to an action happening now. Dog takes is.',
        ],
        th: 'Look! บอกเหตุการณ์ตรงหน้า dog เอกพจน์จึงใช้ is running',
      },
      {
        prompt: 'The players ___ training right now.',
        options: ['are', 'is', 'do'],
        answer: 0,
        why: [
          'ໃຊ້ກັບການກະທຳທີ່ກຳລັງເກີດຂຶ້ນ. ຕ້ອງມີທັງ be ທີ່ກົງກັບປະທານ ແລະ ກິລິຍາລົງທ້າຍ -ing.',
          'Players is plural. The -ing form training needs are.',
        ],
        th: 'players พหูพจน์ใช้ are ก่อน training',
      },
    ],
  },
  {
    id: 'g-countability',
    track: 'grammar',
    level: 'A2',
    minutes: 6,
    title: ['ນາມນັບໄດ້ ແລະ ນັບບໍ່ໄດ້', 'Much, many and a few'],
    intro: [
      'ໃຊ້ many ແລະ a few ກັບນາມນັບໄດ້ຫຼາຍອັນ. ໃຊ້ much ແລະ a little ກັບປະລິມານທີ່ນັບເປັນອັນບໍ່ໄດ້.',
      'Decide whether the noun can be counted in this meaning. Use many or a few with plural count nouns. Use much or a little with uncountable amounts such as time or water.',
    ],
    th: 'แยกก่อนว่าคำนามนับเป็นชิ้นได้หรือเป็นปริมาณ ใช้ many/a few กับนามพหูพจน์ที่นับได้ และ much/a little กับนามนับไม่ได้ เช่น time หรือ advice',
    form: 'many + plural  /  much + uncountable',
    contrast: ['She gave me many advice.', 'She gave me a lot of advice.'],
    examples: [
      {
        text: 'How much advice did you get?',
        note: [
          'ໃຊ້ many ແລະ a few ກັບນາມນັບໄດ້ຫຼາຍອັນ. ໃຊ້ much ແລະ a little ກັບປະລິມານທີ່ນັບເປັນອັນບໍ່ໄດ້.',
          'Advice is uncountable in English, so ask how much.',
        ],
      },
      {
        text: 'We have a few spare pencils.',
        note: [
          'ໃຊ້ many ແລະ a few ກັບນາມນັບໄດ້ຫຼາຍອັນ. ໃຊ້ much ແລະ a little ກັບປະລິມານທີ່ນັບເປັນອັນບໍ່ໄດ້.',
          'Pencils can be counted individually. A few means a small number.',
        ],
      },
    ],
    checks: [
      {
        prompt: 'How ___ advice did you get?',
        options: ['much', 'many', 'few'],
        answer: 0,
        why: [
          'ໃຊ້ many ແລະ a few ກັບນາມນັບໄດ້ຫຼາຍອັນ. ໃຊ້ much ແລະ a little ກັບປະລິມານທີ່ນັບເປັນອັນບໍ່ໄດ້.',
          'Advice is uncountable in English, so ask how much.',
        ],
        th: 'advice นับไม่ได้จึงถามปริมาณด้วย much',
      },
      {
        prompt: 'We have a ___ spare pencils.',
        options: ['little', 'much', 'few'],
        answer: 2,
        why: [
          'ໃຊ້ many ແລະ a few ກັບນາມນັບໄດ້ຫຼາຍອັນ. ໃຊ້ much ແລະ a little ກັບປະລິມານທີ່ນັບເປັນອັນບໍ່ໄດ້.',
          'Pencils can be counted individually. A few means a small number.',
        ],
        th: 'pencils นับเป็นแท่งได้จึงใช้ a few',
      },
    ],
  },
  {
    id: 'g-comparatives',
    track: 'grammar',
    level: 'A2',
    minutes: 6,
    title: ['ປຽບທຽບສອງສິ່ງ', 'Comparing two things'],
    intro: [
      'ເມື່ອປຽບທຽບສອງສິ່ງ ໃຊ້ -er ກັບຄຳສັ້ນ ຫຼື more ກັບຄຳຍາວ. ໃຊ້ than ເມື່ອບອກອີກສິ່ງທີ່ນຳມາປຽບທຽບ.',
      'Use a comparative for a difference between two things. Short adjectives often take -er. Longer adjectives usually take more. Good and bad have irregular forms, better and worse.',
    ],
    th: 'เมื่อเปรียบเทียบสองสิ่ง คำสั้นมักเติม -er คำยาวมักวาง more ข้างหน้า ใช้ than นำสิ่งที่สอง ระวังรูปพิเศษ good → better และไม่ใช้ more ซ้อนกับ -er',
    form: 'adjective-er / more + adjective + than',
    contrast: ['This book is more cheaper.', 'This book is cheaper.'],
    examples: [
      {
        text: 'This exercise is easier than the last one.',
        note: [
          'ເມື່ອປຽບທຽບສອງສິ່ງ ໃຊ້ -er ກັບຄຳສັ້ນ ຫຼື more ກັບຄຳຍາວ. ໃຊ້ than ເມື່ອບອກອີກສິ່ງທີ່ນຳມາປຽບທຽບ.',
          'Two exercises are being compared. Easy changes y to i before -er.',
        ],
      },
      {
        text: 'The new route is more convenient than the old route.',
        note: [
          'ເມື່ອປຽບທຽບສອງສິ່ງ ໃຊ້ -er ກັບຄຳສັ້ນ ຫຼື more ກັບຄຳຍາວ. ໃຊ້ than ເມື່ອບອກອີກສິ່ງທີ່ນຳມາປຽບທຽບ.',
          'Convenient takes more to form its comparative.',
        ],
      },
    ],
    checks: [
      {
        prompt: 'This exercise is ___ than the last one.',
        options: ['easiest', 'more easier', 'easier'],
        answer: 2,
        why: [
          'ເມື່ອປຽບທຽບສອງສິ່ງ ໃຊ້ -er ກັບຄຳສັ້ນ ຫຼື more ກັບຄຳຍາວ. ໃຊ້ than ເມື່ອບອກອີກສິ່ງທີ່ນຳມາປຽບທຽບ.',
          'Two exercises are being compared. Easy changes y to i before -er.',
        ],
        th: 'เทียบสองแบบฝึก easy เปลี่ยน y เป็น i แล้วเติม -er',
      },
      {
        prompt: 'The new route is ___ convenient than the old route.',
        options: ['muchest', 'more', 'most'],
        answer: 1,
        why: [
          'ເມື່ອປຽບທຽບສອງສິ່ງ ໃຊ້ -er ກັບຄຳສັ້ນ ຫຼື more ກັບຄຳຍາວ. ໃຊ້ than ເມື່ອບອກອີກສິ່ງທີ່ນຳມາປຽບທຽບ.',
          'Convenient takes more to form its comparative.',
        ],
        th: 'convenient ใช้ more เมื่อเปรียบเทียบ',
      },
    ],
  },
  {
    id: 'g-time-preps',
    track: 'grammar',
    level: 'A2',
    minutes: 6,
    title: ['ບຸພະບົດບອກເວລາ', 'At, on and in'],
    intro: [
      'ໃຊ້ at ກັບໂມງ, on ກັບມື້ ແລະ in ກັບເດືອນ ຫຼື ປີ. ຖ້າລະບຸມື້ພ້ອມຊ່ວງເວລາ ເຊັ່ນ Monday morning ກໍໃຊ້ on.',
      'Use at for a clock time, on for a day or date, and in for a month, year or season. A named day plus a part of that day still takes on, as in on Monday morning.',
    ],
    th: 'ดูความละเอียดของเวลา เวลาเป็นนาฬิกาใช้ at วันที่หรือวันในสัปดาห์ใช้ on เดือนและปีใช้ in แม้ morning ปกติใช้ in แต่ถ้าระบุ Monday morning ให้ใช้ on',
    form: 'at + clock time  /  on + day  /  in + month',
    contrast: ['We arrived in Tuesday.', 'We arrived on Tuesday.'],
    examples: [
      {
        text: "Our test starts at nine o'clock.",
        note: [
          'ໃຊ້ at ກັບໂມງ, on ກັບມື້ ແລະ in ກັບເດືອນ ຫຼື ປີ. ຖ້າລະບຸມື້ພ້ອມຊ່ວງເວລາ ເຊັ່ນ Monday morning ກໍໃຊ້ on.',
          "Nine o'clock is a specific clock time.",
        ],
      },
      {
        text: 'The class meets on Friday afternoon.',
        note: [
          'ໃຊ້ at ກັບໂມງ, on ກັບມື້ ແລະ in ກັບເດືອນ ຫຼື ປີ. ຖ້າລະບຸມື້ພ້ອມຊ່ວງເວລາ ເຊັ່ນ Monday morning ກໍໃຊ້ on.',
          'Friday identifies a particular weekday, so use on.',
        ],
      },
    ],
    checks: [
      {
        prompt: "Our test starts ___ nine o'clock.",
        options: ['on', 'at', 'in'],
        answer: 1,
        why: [
          'ໃຊ້ at ກັບໂມງ, on ກັບມື້ ແລະ in ກັບເດືອນ ຫຼື ປີ. ຖ້າລະບຸມື້ພ້ອມຊ່ວງເວລາ ເຊັ່ນ Monday morning ກໍໃຊ້ on.',
          "Nine o'clock is a specific clock time.",
        ],
        th: 'nine o’clock เป็นเวลานาฬิกา',
      },
      {
        prompt: 'The class meets ___ Friday afternoon.',
        options: ['on', 'in', 'at'],
        answer: 0,
        why: [
          'ໃຊ້ at ກັບໂມງ, on ກັບມື້ ແລະ in ກັບເດືອນ ຫຼື ປີ. ຖ້າລະບຸມື້ພ້ອມຊ່ວງເວລາ ເຊັ່ນ Monday morning ກໍໃຊ້ on.',
          'Friday identifies a particular weekday, so use on.',
        ],
        th: 'Friday ระบุวันชัดเจนจึงใช้ on',
      },
    ],
  },
  {
    id: 'g-obligation',
    track: 'grammar',
    level: 'A2',
    minutes: 6,
    title: ['ຂໍ້ຫ້າມ ແລະ ຄວາມຈຳເປັນ', 'Rules and permission'],
    intro: [
      "mustn't ໝາຍເຖິງຫ້າມເຮັດ. don't have to ໝາຍເຖິງບໍ່ຈຳເປັນ ແຕ່ເຮັດໄດ້. ອ່ານກົດ ຫຼື ສະຖານະການໃຫ້ຄົບ.",
      "Mustn't means something is forbidden. Don't have to means it is optional. Read the situation carefully because both forms look negative but lead to different actions.",
    ],
    th: 'mustn’t แปลว่าห้าม ส่วน don’t have to แปลว่าไม่จำเป็นแต่ทำได้ มองหาคำใบ้อย่าง forbidden หรือ optional ก่อนตัดสินใจ หลังทั้งสองรูปตามด้วยกริยารูปเดิม',
    form: "mustn't / don't have to + base verb",
    contrast: ["You mustn't to copy answers.", "You mustn't copy answers."],
    examples: [
      {
        text: "Phones are forbidden. You mustn't use one here.",
        note: [
          "mustn't ໝາຍເຖິງຫ້າມເຮັດ. don't have to ໝາຍເຖິງບໍ່ຈຳເປັນ ແຕ່ເຮັດໄດ້. ອ່ານກົດ ຫຼື ສະຖານະການໃຫ້ຄົບ.",
          'Forbidden expresses a rule against the action.',
        ],
      },
      {
        text: "The essay is optional. You don't have to write it.",
        note: [
          "mustn't ໝາຍເຖິງຫ້າມເຮັດ. don't have to ໝາຍເຖິງບໍ່ຈຳເປັນ ແຕ່ເຮັດໄດ້. ອ່ານກົດ ຫຼື ສະຖານະການໃຫ້ຄົບ.",
          'Optional leaves the decision to the student.',
        ],
      },
    ],
    checks: [
      {
        prompt: 'Phones are forbidden. You ___ use one here.',
        options: ["mustn't", "don't have to", 'should'],
        answer: 0,
        why: [
          "mustn't ໝາຍເຖິງຫ້າມເຮັດ. don't have to ໝາຍເຖິງບໍ່ຈຳເປັນ ແຕ່ເຮັດໄດ້. ອ່ານກົດ ຫຼື ສະຖານະການໃຫ້ຄົບ.",
          'Forbidden expresses a rule against the action.',
        ],
        th: 'forbidden แปลว่าห้าม จึงใช้ mustn’t',
      },
      {
        prompt: 'The essay is optional. You ___ write it.',
        options: ["mustn't", 'must', "don't have to"],
        answer: 2,
        why: [
          "mustn't ໝາຍເຖິງຫ້າມເຮັດ. don't have to ໝາຍເຖິງບໍ່ຈຳເປັນ ແຕ່ເຮັດໄດ້. ອ່ານກົດ ຫຼື ສະຖານະການໃຫ້ຄົບ.",
          'Optional leaves the decision to the student.',
        ],
        th: 'optional แปลว่าเลือกทำได้ จึงใช้ don’t have to',
      },
    ],
  },
  {
    id: 'g-past-progressive',
    track: 'grammar',
    level: 'B1',
    minutes: 6,
    title: ['ການກະທຳທີ່ກຳລັງເກີດໃນອະດີດ', 'Past continuous'],
    intro: [
      'ໃຊ້ was ຫຼື were ກັບ -ing ເພື່ອບອກສິ່ງທີ່ກຳລັງເຮັດໃນອະດີດ. ເຫດການສັ້ນທີ່ແຊກເຂົ້າມາໃຊ້ past simple.',
      'Describe an action in progress at a past moment. A shorter event in the past simple can interrupt it. Decide which event was already happening before choosing the two forms.',
    ],
    th: 'หาเหตุการณ์ที่กำลังดำเนินอยู่ก่อน ใช้ was/were + V-ing กับเหตุการณ์นั้น ส่วนเหตุการณ์สั้นที่แทรกเข้ามาใช้ past simple จึงต้องดูความหมาย ไม่ใช่เลือกจากคำว่า when อย่างเดียว',
    form: 'was / were + verb-ing',
    contrast: ['They was waiting outside.', 'They were waiting outside.'],
    examples: [
      {
        text: 'At eight yesterday I was doing my homework when the bell rang.',
        note: [
          'ໃຊ້ was ຫຼື were ກັບ -ing ເພື່ອບອກສິ່ງທີ່ກຳລັງເຮັດໃນອະດີດ. ເຫດການສັ້ນທີ່ແຊກເຂົ້າມາໃຊ້ past simple.',
          'The homework was in progress at that past moment.',
        ],
      },
      {
        text: 'While we were reading, the lights went out.',
        note: [
          'ໃຊ້ was ຫຼື were ກັບ -ing ເພື່ອບອກສິ່ງທີ່ກຳລັງເຮັດໃນອະດີດ. ເຫດການສັ້ນທີ່ແຊກເຂົ້າມາໃຊ້ past simple.',
          'The lights going out was a completed event during the reading.',
        ],
      },
    ],
    checks: [
      {
        prompt: 'At eight yesterday I ___ my homework when the bell rang.',
        options: ['am doing', 'have done', 'was doing'],
        answer: 2,
        why: [
          'ໃຊ້ was ຫຼື were ກັບ -ing ເພື່ອບອກສິ່ງທີ່ກຳລັງເຮັດໃນອະດີດ. ເຫດການສັ້ນທີ່ແຊກເຂົ້າມາໃຊ້ past simple.',
          'The homework was in progress at that past moment.',
        ],
        th: 'การบ้านกำลังทำอยู่ตอนที่กริ่งดัง',
      },
      {
        prompt: 'While we were reading, the lights ___ out.',
        options: ['going', 'went', 'go'],
        answer: 1,
        why: [
          'ໃຊ້ was ຫຼື were ກັບ -ing ເພື່ອບອກສິ່ງທີ່ກຳລັງເຮັດໃນອະດີດ. ເຫດການສັ້ນທີ່ແຊກເຂົ້າມາໃຊ້ past simple.',
          'The lights going out was a completed event during the reading.',
        ],
        th: 'ไฟดับครั้งเดียวแทรกตอนกำลังอ่าน จึงใช้ went',
      },
    ],
  },
  {
    id: 'g-perfect',
    track: 'grammar',
    level: 'B1',
    minutes: 6,
    title: ['ອະດີດທີ່ເຊື່ອມກັບປັດຈຸບັນ', 'Present perfect'],
    intro: [
      'ໃຊ້ have ຫຼື has ກັບກິລິຍາຊ່ອງສາມ ເມື່ອເວົ້າເຖິງປະສົບການຈົນຮອດຕອນນີ້. ຖ້າລະບຸເວລາທີ່ຈົບແລ້ວ ເຊັ່ນ yesterday ໃຊ້ past simple.',
      'Use the present perfect for experience up to now or a past action with a present result. A finished past time such as last Friday normally takes the past simple instead. Check both the time frame and the participle.',
    ],
    th: 'ใช้เมื่อพูดถึงประสบการณ์จนถึงปัจจุบัน หรือผลของเหตุการณ์ที่ยังเห็นได้ เลือก have/has ตามประธานแล้วตามด้วยกริยาช่องสาม ถ้าระบุเวลาอดีตที่จบแล้ว เช่น last Friday มักใช้ past simple',
    form: 'have / has + past participle',
    contrast: ['She has wrote a letter.', 'She has written a letter.'],
    examples: [
      {
        text: 'Have you ever ridden a horse?',
        note: [
          'ໃຊ້ have ຫຼື has ກັບກິລິຍາຊ່ອງສາມ ເມື່ອເວົ້າເຖິງປະສົບການຈົນຮອດຕອນນີ້. ຖ້າລະບຸເວລາທີ່ຈົບແລ້ວ ເຊັ່ນ yesterday ໃຊ້ past simple.',
          'After have use the past participle ridden. Ever asks about experience up to now.',
        ],
      },
      {
        text: 'We visited the castle last June.',
        note: [
          'ໃຊ້ have ຫຼື has ກັບກິລິຍາຊ່ອງສາມ ເມື່ອເວົ້າເຖິງປະສົບການຈົນຮອດຕອນນີ້. ຖ້າລະບຸເວລາທີ່ຈົບແລ້ວ ເຊັ່ນ yesterday ໃຊ້ past simple.',
          'Last June is a finished time, so use the past simple.',
        ],
      },
    ],
    checks: [
      {
        prompt: 'Have you ever ___ a horse?',
        options: ['ride', 'ridden', 'rode'],
        answer: 1,
        why: [
          'ໃຊ້ have ຫຼື has ກັບກິລິຍາຊ່ອງສາມ ເມື່ອເວົ້າເຖິງປະສົບການຈົນຮອດຕອນນີ້. ຖ້າລະບຸເວລາທີ່ຈົບແລ້ວ ເຊັ່ນ yesterday ໃຊ້ past simple.',
          'After have use the past participle ridden. Ever asks about experience up to now.',
        ],
        th: 'หลัง have ใช้ช่องสามของ ride คือ ridden',
      },
      {
        prompt: 'We ___ the castle last June.',
        options: ['visited', 'have visited', 'visiting'],
        answer: 0,
        why: [
          'ໃຊ້ have ຫຼື has ກັບກິລິຍາຊ່ອງສາມ ເມື່ອເວົ້າເຖິງປະສົບການຈົນຮອດຕອນນີ້. ຖ້າລະບຸເວລາທີ່ຈົບແລ້ວ ເຊັ່ນ yesterday ໃຊ້ past simple.',
          'Last June is a finished time, so use the past simple.',
        ],
        th: 'last June เป็นช่วงเวลาที่จบแล้ว จึงใช้ visited',
      },
    ],
  },
  {
    id: 'g-since-for',
    track: 'grammar',
    level: 'B1',
    minutes: 6,
    title: ['ຈຸດເລີ່ມ ແລະ ໄລຍະເວລາ', 'Since and for'],
    intro: [
      'since ບອກຈຸດເລີ່ມ. for ບອກວ່າດົນປານໃດ. ຖ້າສະພາບນັ້ນຍັງສືບຕໍ່ ໃຫ້ໃຊ້ present perfect.',
      'Since points to the moment a continuing situation began. For measures its length. Use the present perfect for a situation that started earlier and is still true now.',
    ],
    th: 'ถามตัวเองว่าคำหลังช่องว่างตอบว่า “ตั้งแต่เมื่อไร” หรือ “นานเท่าไร” ถ้าระบุจุดเริ่มใช้ since ถ้าบอกระยะใช้ for เมื่อเหตุการณ์ยังต่อเนื่องถึงตอนนี้ให้ใช้ present perfect',
    form: 'since + starting point  /  for + duration',
    contrast: ['I have lived here since two years.', 'I have lived here for two years.'],
    examples: [
      {
        text: 'I have known Ben since primary school.',
        note: [
          'since ບອກຈຸດເລີ່ມ. for ບອກວ່າດົນປານໃດ. ຖ້າສະພາບນັ້ນຍັງສືບຕໍ່ ໃຫ້ໃຊ້ present perfect.',
          'Primary school marks when the friendship began.',
        ],
      },
      {
        text: 'She has worked here for six months.',
        note: [
          'since ບອກຈຸດເລີ່ມ. for ບອກວ່າດົນປານໃດ. ຖ້າສະພາບນັ້ນຍັງສືບຕໍ່ ໃຫ້ໃຊ້ present perfect.',
          'Six months measures the duration.',
        ],
      },
    ],
    checks: [
      {
        prompt: 'I have known Ben ___ primary school.',
        options: ['since', 'for', 'during of'],
        answer: 0,
        why: [
          'since ບອກຈຸດເລີ່ມ. for ບອກວ່າດົນປານໃດ. ຖ້າສະພາບນັ້ນຍັງສືບຕໍ່ ໃຫ້ໃຊ້ present perfect.',
          'Primary school marks when the friendship began.',
        ],
        th: 'primary school บอกจุดเริ่มของการรู้จักกัน',
      },
      {
        prompt: 'She has worked here ___ six months.',
        options: ['since', 'from', 'for'],
        answer: 2,
        why: [
          'since ບອກຈຸດເລີ່ມ. for ບອກວ່າດົນປານໃດ. ຖ້າສະພາບນັ້ນຍັງສືບຕໍ່ ໃຫ້ໃຊ້ present perfect.',
          'Six months measures the duration.',
        ],
        th: 'six months บอกระยะเวลา',
      },
    ],
  },
  {
    id: 'g-first-if',
    track: 'grammar',
    level: 'B1',
    minutes: 6,
    title: ['ເງື່ອນໄຂທີ່ເປັນໄປໄດ້', 'First conditional'],
    intro: [
      'ໃຊ້ if ກັບ present simple ໃນສ່ວນເງື່ອນໄຂທີ່ອາດເກີດ. ໃຊ້ will ໃນສ່ວນບອກຜົນ.',
      'Use this pattern for a real future possibility. Use the present simple in the condition even when you mention tomorrow. Put will in the clause describing the expected result.',
    ],
    th: 'แบ่งประโยคเป็นส่วนเงื่อนไขกับส่วนผล ถ้าเป็นเหตุการณ์อนาคตที่เป็นไปได้จริง หลัง if ใช้ present simple แม้มี tomorrow ส่วนผลใช้ will + กริยารูปเดิม สลับลำดับสองส่วนได้',
    form: 'If + present simple, will + base verb',
    contrast: ["If it will rain, I'll stay in.", "If it rains, I'll stay in."],
    examples: [
      {
        text: "If the shop opens early tomorrow, we'll go before class.",
        note: [
          'ໃຊ້ if ກັບ present simple ໃນສ່ວນເງື່ອນໄຂທີ່ອາດເກີດ. ໃຊ້ will ໃນສ່ວນບອກຜົນ.',
          'The opening is the condition. Shop is singular, so use opens.',
        ],
      },
      {
        text: 'If I finish on time, I will call you tonight.',
        note: [
          'ໃຊ້ if ກັບ present simple ໃນສ່ວນເງື່ອນໄຂທີ່ອາດເກີດ. ໃຊ້ will ໃນສ່ວນບອກຜົນ.',
          'The call is a possible future result.',
        ],
      },
    ],
    checks: [
      {
        prompt: "If the shop ___ early tomorrow, we'll go before class.",
        options: ['will open', 'opening', 'opens'],
        answer: 2,
        why: [
          'ໃຊ້ if ກັບ present simple ໃນສ່ວນເງື່ອນໄຂທີ່ອາດເກີດ. ໃຊ້ will ໃນສ່ວນບອກຜົນ.',
          'The opening is the condition. Shop is singular, so use opens.',
        ],
        th: 'ส่วนเงื่อนไขใช้ present simple และ shop เป็นเอกพจน์',
      },
      {
        prompt: 'If I finish on time, I ___ you tonight.',
        options: ['would have called', 'will call', 'called'],
        answer: 1,
        why: [
          'ໃຊ້ if ກັບ present simple ໃນສ່ວນເງື່ອນໄຂທີ່ອາດເກີດ. ໃຊ້ will ໃນສ່ວນບອກຜົນ.',
          'The call is a possible future result.',
        ],
        th: 'การโทรคืนนี้เป็นผลในอนาคต ใช้ will call',
      },
    ],
  },
  {
    id: 'g-relative',
    track: 'grammar',
    level: 'B1',
    minutes: 6,
    title: ['ອະນຸປະໂຫຍກຂະຫຍາຍນາມ', 'Relative clauses'],
    intro: [
      'ໃຊ້ who ຂະຫຍາຍຄົນ ແລະ which ຂະຫຍາຍສິ່ງຂອງ. ຖ້າ who ເປັນປະທານຂອງສ່ວນຂະຫຍາຍ ບໍ່ຕ້ອງເຕີມ he ຫຼື she ຊ້ຳ.',
      'Use a defining relative clause to identify a noun. Who refers to people and which to things. When the relative pronoun is the subject of its clause, keep it and avoid repeating the subject.',
    ],
    th: 'หา noun ที่ต้องการขยายก่อน ถ้าเป็นคนใช้ who ถ้าเป็นสิ่งของใช้ which กรณีที่คำเชื่อมเป็นประธานของส่วนขยาย ห้ามตัดออกหรือใส่ประธานซ้ำ เช่น the girl who won',
    form: 'person + who  /  thing + which',
    contrast: ['The boy who he won is my friend.', 'The boy who won is my friend.'],
    examples: [
      {
        text: 'The nurse who helped us was kind.',
        note: [
          'ໃຊ້ who ຂະຫຍາຍຄົນ ແລະ which ຂະຫຍາຍສິ່ງຂອງ. ຖ້າ who ເປັນປະທານຂອງສ່ວນຂະຫຍາຍ ບໍ່ຕ້ອງເຕີມ he ຫຼື she ຊ້ຳ.',
          'The antecedent is a person and the gap is the subject of helped.',
        ],
      },
      {
        text: 'The lamp which broke was new.',
        note: [
          'ໃຊ້ who ຂະຫຍາຍຄົນ ແລະ which ຂະຫຍາຍສິ່ງຂອງ. ຖ້າ who ເປັນປະທານຂອງສ່ວນຂະຫຍາຍ ບໍ່ຕ້ອງເຕີມ he ຫຼື she ຊ້ຳ.',
          'Lamp is a thing and the relative pronoun is the subject of broke.',
        ],
      },
    ],
    checks: [
      {
        prompt: 'The nurse ___ helped us was kind.',
        options: ['whose', 'who', 'which'],
        answer: 1,
        why: [
          'ໃຊ້ who ຂະຫຍາຍຄົນ ແລະ which ຂະຫຍາຍສິ່ງຂອງ. ຖ້າ who ເປັນປະທານຂອງສ່ວນຂະຫຍາຍ ບໍ່ຕ້ອງເຕີມ he ຫຼື she ຊ້ຳ.',
          'The antecedent is a person and the gap is the subject of helped.',
        ],
        th: 'nurse เป็นคนและช่องว่างเป็นประธานของ helped',
      },
      {
        prompt: 'The lamp ___ broke was new.',
        options: ['which', 'who', 'where'],
        answer: 0,
        why: [
          'ໃຊ້ who ຂະຫຍາຍຄົນ ແລະ which ຂະຫຍາຍສິ່ງຂອງ. ຖ້າ who ເປັນປະທານຂອງສ່ວນຂະຫຍາຍ ບໍ່ຕ້ອງເຕີມ he ຫຼື she ຊ້ຳ.',
          'Lamp is a thing and the relative pronoun is the subject of broke.',
        ],
        th: 'lamp เป็นสิ่งของ ใช้ which เป็นประธานของ broke',
      },
    ],
  },
  {
    id: 'g-passive',
    track: 'grammar',
    level: 'B1',
    minutes: 6,
    title: ['ປະໂຫຍກຖືກກະທຳ', 'Passive voice'],
    intro: [
      'ຍົກສິ່ງທີ່ຖືກກະທຳເປັນປະທານ. ເລືອກ be ຕາມເວລາ ແລະ ຈຳນວນ ແລ້ວໃຊ້ກິລິຍາຊ່ອງສາມ.',
      'Use the passive to focus on the receiver of an action. Choose the tense and number of be first, then use a past participle. Add by plus the agent only when the doer matters.',
    ],
    th: 'ให้สิ่งที่ได้รับการกระทำเป็นประธาน เลือก be ให้ตรงทั้งกาลและจำนวน แล้วใช้กริยาช่องสาม เติม by + ผู้กระทำได้เมื่อจำเป็น สังเกตว่า changed tense ที่ be แต่กริยาช่องสามคงรูป',
    form: 'subject + be + past participle',
    contrast: ['The bridge was build in May.', 'The bridge was built in May.'],
    examples: [
      {
        text: 'The invitations were sent yesterday.',
        note: [
          'ຍົກສິ່ງທີ່ຖືກກະທຳເປັນປະທານ. ເລືອກ be ຕາມເວລາ ແລະ ຈຳນວນ ແລ້ວໃຊ້ກິລິຍາຊ່ອງສາມ.',
          'Invitations is plural and yesterday is past, so use were.',
        ],
      },
      {
        text: 'Rice is grown in this valley.',
        note: [
          'ຍົກສິ່ງທີ່ຖືກກະທຳເປັນປະທານ. ເລືອກ be ຕາມເວລາ ແລະ ຈຳນວນ ແລ້ວໃຊ້ກິລິຍາຊ່ອງສາມ.',
          'The rice receives the action. After is use the participle grown.',
        ],
      },
    ],
    checks: [
      {
        prompt: 'The invitations ___ sent yesterday.',
        options: ['were', 'was', 'have'],
        answer: 0,
        why: [
          'ຍົກສິ່ງທີ່ຖືກກະທຳເປັນປະທານ. ເລືອກ be ຕາມເວລາ ແລະ ຈຳນວນ ແລ້ວໃຊ້ກິລິຍາຊ່ອງສາມ.',
          'Invitations is plural and yesterday is past, so use were.',
        ],
        th: 'invitations พหูพจน์และ yesterday บอกอดีต จึงใช้ were',
      },
      {
        prompt: 'Rice is ___ in this valley.',
        options: ['grew', 'grow', 'grown'],
        answer: 2,
        why: [
          'ຍົກສິ່ງທີ່ຖືກກະທຳເປັນປະທານ. ເລືອກ be ຕາມເວລາ ແລະ ຈຳນວນ ແລ້ວໃຊ້ກິລິຍາຊ່ອງສາມ.',
          'The rice receives the action. After is use the participle grown.',
        ],
        th: 'ข้าวเป็นสิ่งที่ถูกปลูก หลัง is ต้องใช้ grown',
      },
    ],
  },
  {
    id: 'g-past-perfect',
    track: 'grammar',
    level: 'B2',
    minutes: 6,
    title: ['ອະດີດກ່ອນອະດີດ', 'Past perfect'],
    intro: [
      'ປຽບທຽບສອງເຫດການໃນອະດີດ. ໃຊ້ had ກັບຊ່ອງສາມສຳລັບເຫດການທີ່ຈົບກ່ອນອີກເຫດການໜຶ່ງ.',
      'Compare two past moments. Use had plus a participle for the action already complete before the later past reference point. The later event is often in the past simple.',
    ],
    th: 'วาดเส้นเวลาสองจุดในอดีต เหตุการณ์ที่จบก่อนอีกจุดใช้ had + V3 โดย had ใช้เหมือนกันทุกประธาน เหตุการณ์ที่เกิดทีหลังมักใช้ past simple',
    form: 'had + past participle',
    contrast: ['He had saw it before we arrived.', 'He had seen it before we arrived.'],
    examples: [
      {
        text: 'By the time we got there, the concert had already ended.',
        note: [
          'ປຽບທຽບສອງເຫດການໃນອະດີດ. ໃຊ້ had ກັບຊ່ອງສາມສຳລັບເຫດການທີ່ຈົບກ່ອນອີກເຫດການໜຶ່ງ.',
          'The ending came before our arrival, both in the past.',
        ],
      },
      {
        text: 'She could open the door because she had found the key.',
        note: [
          'ປຽບທຽບສອງເຫດການໃນອະດີດ. ໃຊ້ had ກັບຊ່ອງສາມສຳລັບເຫດການທີ່ຈົບກ່ອນອີກເຫດການໜຶ່ງ.',
          'The key was found first. Had needs the participle found.',
        ],
      },
    ],
    checks: [
      {
        prompt: 'By the time we got there, the concert ___ already ended.',
        options: ['has', 'is', 'had'],
        answer: 2,
        why: [
          'ປຽບທຽບສອງເຫດການໃນອະດີດ. ໃຊ້ had ກັບຊ່ອງສາມສຳລັບເຫດການທີ່ຈົບກ່ອນອີກເຫດການໜຶ່ງ.',
          'The ending came before our arrival, both in the past.',
        ],
        th: 'คอนเสิร์ตจบก่อนที่เราไปถึง จึงใช้ had ended',
      },
      {
        prompt: 'She could open the door because she had ___ the key.',
        options: ['finding', 'found', 'find'],
        answer: 1,
        why: [
          'ປຽບທຽບສອງເຫດການໃນອະດີດ. ໃຊ້ had ກັບຊ່ອງສາມສຳລັບເຫດການທີ່ຈົບກ່ອນອີກເຫດການໜຶ່ງ.',
          'The key was found first. Had needs the participle found.',
        ],
        th: 'เจอกุญแจก่อนเปิดประตู หลัง had ใช้ found',
      },
    ],
  },
  {
    id: 'g-second-if',
    track: 'grammar',
    level: 'B2',
    minutes: 6,
    title: ['ສົມມຸດໃນປັດຈຸບັນ', 'Second conditional'],
    intro: [
      'ໃຊ້ຮູບອະດີດຫຼັງ if ເພື່ອສົມມຸດສິ່ງທີ່ຕ່າງຈາກຕອນນີ້. ໃຊ້ would ກັບຮູບເດີມບອກຜົນທີ່ຈິນຕະນາການ.',
      'Imagine a present or future situation that is unlikely or contrary to fact. The past form marks distance from reality. Would introduces the imagined consequence.',
    ],
    th: 'ใช้กับสถานการณ์สมมุติที่ต่างจากความจริงหรือไม่น่าเกิด รูปอดีตหลัง if ใช้บอกความห่างจากความจริง ไม่ได้หมายถึงเวลาอดีตเสมอ ส่วนผลใช้ would + V1',
    form: 'If + past simple, would + base verb',
    contrast: ['If I would know, I would tell you.', 'If I knew, I would tell you.'],
    examples: [
      {
        text: "I don't own a bike. If I owned one, I would cycle to class.",
        note: [
          'ໃຊ້ຮູບອະດີດຫຼັງ if ເພື່ອສົມມຸດສິ່ງທີ່ຕ່າງຈາກຕອນນີ້. ໃຊ້ would ກັບຮູບເດີມບອກຜົນທີ່ຈິນຕະນາການ.',
          'The speaker imagines ownership contrary to the present fact.',
        ],
      },
      {
        text: 'If we lived near the sea, we would swim every day.',
        note: [
          'ໃຊ້ຮູບອະດີດຫຼັງ if ເພື່ອສົມມຸດສິ່ງທີ່ຕ່າງຈາກຕອນນີ້. ໃຊ້ would ກັບຮູບເດີມບອກຜົນທີ່ຈິນຕະນາການ.',
          'Swimming is the imagined result of living there.',
        ],
      },
    ],
    checks: [
      {
        prompt: "I don't own a bike. If I ___ one, I would cycle to class.",
        options: ['will own', 'owned', 'own'],
        answer: 1,
        why: [
          'ໃຊ້ຮູບອະດີດຫຼັງ if ເພື່ອສົມມຸດສິ່ງທີ່ຕ່າງຈາກຕອນນີ້. ໃຊ້ would ກັບຮູບເດີມບອກຜົນທີ່ຈິນຕະນາການ.',
          'The speaker imagines ownership contrary to the present fact.',
        ],
        th: 'ความจริงคือไม่มีจักรยาน จึงใช้ owned ในเงื่อนไขสมมุติ',
      },
      {
        prompt: 'If we lived near the sea, we ___ swim every day.',
        options: ['would', 'had', 'are'],
        answer: 0,
        why: [
          'ໃຊ້ຮູບອະດີດຫຼັງ if ເພື່ອສົມມຸດສິ່ງທີ່ຕ່າງຈາກຕອນນີ້. ໃຊ້ would ກັບຮູບເດີມບອກຜົນທີ່ຈິນຕະນາການ.',
          'Swimming is the imagined result of living there.',
        ],
        th: 'การว่ายน้ำเป็นผลที่จินตนาการ ใช้ would',
      },
    ],
  },
  {
    id: 'g-third-if',
    track: 'grammar',
    level: 'B2',
    minutes: 6,
    title: ['ສົມມຸດອະດີດ', 'Third conditional'],
    intro: [
      'ສົມມຸດໃຫ້ເຫດການອະດີດແຕກຕ່າງຈາກທີ່ເກີດຈິງ. ໃຊ້ had ກັບຊ່ອງສາມຫຼັງ if ແລະ would have ກັບຊ່ອງສາມໃນສ່ວນຜົນ.',
      'Imagine a different outcome for a finished past event. Use had plus a participle in the condition and would have plus a participle in the imagined result. Neither actually happened as described.',
    ],
    th: 'ใช้ย้อนคิดถึงอดีตที่แก้ไม่ได้ หลัง if ใช้ had + V3 เพื่อเปลี่ยนเงื่อนไขในจินตนาการ ส่วนผลใช้ would have + V3 ลองแปลกลับเป็นข้อเท็จจริงเพื่อเช็กความหมาย',
    form: 'If + had + V3, would have + V3',
    contrast: [
      'If she had came, she would have seen us.',
      'If she had come, she would have seen us.',
    ],
    examples: [
      {
        text: 'If I had set an alarm, I would have woken up earlier.',
        note: [
          'ສົມມຸດໃຫ້ເຫດການອະດີດແຕກຕ່າງຈາກທີ່ເກີດຈິງ. ໃຊ້ had ກັບຊ່ອງສາມຫຼັງ if ແລະ would have ກັບຊ່ອງສາມໃນສ່ວນຜົນ.',
          'The speaker imagines changing a past action, so the condition uses had.',
        ],
      },
      {
        text: 'If we had left earlier, we would have caught the train.',
        note: [
          'ສົມມຸດໃຫ້ເຫດການອະດີດແຕກຕ່າງຈາກທີ່ເກີດຈິງ. ໃຊ້ had ກັບຊ່ອງສາມຫຼັງ if ແລະ would have ກັບຊ່ອງສາມໃນສ່ວນຜົນ.',
          'Have in the result needs the participle caught.',
        ],
      },
    ],
    checks: [
      {
        prompt: 'If I ___ set an alarm, I would have woken up earlier.',
        options: ['had', 'have', 'would'],
        answer: 0,
        why: [
          'ສົມມຸດໃຫ້ເຫດການອະດີດແຕກຕ່າງຈາກທີ່ເກີດຈິງ. ໃຊ້ had ກັບຊ່ອງສາມຫຼັງ if ແລະ would have ກັບຊ່ອງສາມໃນສ່ວນຜົນ.',
          'The speaker imagines changing a past action, so the condition uses had.',
        ],
        th: 'ผู้พูดสมมุติอดีตที่ต่างออกไป จึงใช้ had set',
      },
      {
        prompt: 'If we had left earlier, we would have ___ the train.',
        options: ['catch', 'catching', 'caught'],
        answer: 2,
        why: [
          'ສົມມຸດໃຫ້ເຫດການອະດີດແຕກຕ່າງຈາກທີ່ເກີດຈິງ. ໃຊ້ had ກັບຊ່ອງສາມຫຼັງ if ແລະ would have ກັບຊ່ອງສາມໃນສ່ວນຜົນ.',
          'Have in the result needs the participle caught.',
        ],
        th: 'หลังกริยาช่วย would have ต้องตามด้วย caught',
      },
    ],
  },
  {
    id: 'g-indirect',
    track: 'grammar',
    level: 'B2',
    minutes: 6,
    title: ['ຄຳຖາມທາງອ້ອມ', 'Indirect questions'],
    intro: [
      'ຫຼັງ Could you tell me ໃຫ້ວາງປະທານກ່ອນກິລິຍາໃນສ່ວນຄຳຖາມຂ້າງໃນ. ຖ້າຖາມ yes/no ໃຫ້ໃຊ້ if ຫຼື whether.',
      'After a polite question opener, use statement word order in the embedded question. Keep the question word. For a yes/no question use if or whether instead.',
    ],
    th: 'เมื่อใส่คำถามไว้หลัง Could you tell me หรือ Do you know ส่วนคำถามย่อยใช้ลำดับบอกเล่า คือประธานก่อนกริยา ถ้าเดิมเป็น yes/no ให้เติม if หรือ whether',
    form: 'Could you tell me + question word + subject + verb?',
    contrast: ['Do you know where does she live?', 'Do you know where she lives?'],
    examples: [
      {
        text: 'Could you tell me where the station is?',
        note: [
          'ຫຼັງ Could you tell me ໃຫ້ວາງປະທານກ່ອນກິລິຍາໃນສ່ວນຄຳຖາມຂ້າງໃນ. ຖ້າຖາມ yes/no ໃຫ້ໃຊ້ if ຫຼື whether.',
          'The embedded clause puts the station before is.',
        ],
      },
      {
        text: 'Do you know whether the library is open?',
        note: [
          'ຫຼັງ Could you tell me ໃຫ້ວາງປະທານກ່ອນກິລິຍາໃນສ່ວນຄຳຖາມຂ້າງໃນ. ຖ້າຖາມ yes/no ໃຫ້ໃຊ້ if ຫຼື whether.',
          'The underlying question asks for yes or no, so whether fits.',
        ],
      },
    ],
    checks: [
      {
        prompt: 'Could you tell me where ___?',
        options: ['is the station', 'does the station', 'the station is'],
        answer: 2,
        why: [
          'ຫຼັງ Could you tell me ໃຫ້ວາງປະທານກ່ອນກິລິຍາໃນສ່ວນຄຳຖາມຂ້າງໃນ. ຖ້າຖາມ yes/no ໃຫ້ໃຊ້ if ຫຼື whether.',
          'The embedded clause puts the station before is.',
        ],
        th: 'ส่วนคำถามย่อยเรียง the station ก่อน is',
      },
      {
        prompt: 'Do you know ___ the library is open?',
        options: ['which', 'whether', 'what'],
        answer: 1,
        why: [
          'ຫຼັງ Could you tell me ໃຫ້ວາງປະທານກ່ອນກິລິຍາໃນສ່ວນຄຳຖາມຂ້າງໃນ. ຖ້າຖາມ yes/no ໃຫ້ໃຊ້ if ຫຼື whether.',
          'The underlying question asks for yes or no, so whether fits.',
        ],
        th: 'คำถามเดิมตอบ yes/no ได้ จึงใช้ whether',
      },
    ],
  },
  {
    id: 'g-gerunds',
    track: 'grammar',
    level: 'B2',
    minutes: 6,
    title: ['ກິລິຍາທີ່ຕາມຫຼັງກິລິຍາ', 'Gerunds and infinitives'],
    intro: [
      'ຮູບຂອງກິລິຍາທີສອງຂຶ້ນກັບຄຳທຳອິດ. ຫຼັງ enjoy, avoid, finish ໃຊ້ -ing. ຫຼັງ decide, plan, hope ໃຊ້ to ກັບຮູບເດີມ.',
      'The first verb can determine the form of the next one. Enjoy, avoid and finish take -ing. Decide, plan and hope take a to-infinitive. Learn each verb together with its pattern.',
    ],
    th: 'ดูคำกริยาตัวแรกเป็นหลัก เช่น enjoy, avoid, finish ตามด้วย V-ing ส่วน decide, plan, hope ตามด้วย to + V1 ควรจำเป็นคู่พร้อมตัวอย่าง ไม่เลือกจากคำแปลไทยอย่างเดียว',
    form: 'enjoy + verb-ing  /  decide + to + verb',
    contrast: ['I enjoy to read mysteries.', 'I enjoy reading mysteries.'],
    examples: [
      {
        text: 'We decided to take the early bus.',
        note: [
          'ຮູບຂອງກິລິຍາທີສອງຂຶ້ນກັບຄຳທຳອິດ. ຫຼັງ enjoy, avoid, finish ໃຊ້ -ing. ຫຼັງ decide, plan, hope ໃຊ້ to ກັບຮູບເດີມ.',
          'Decide takes a to-infinitive, so use to take.',
        ],
      },
      {
        text: 'She avoids writing notes during the listening test.',
        note: [
          'ຮູບຂອງກິລິຍາທີສອງຂຶ້ນກັບຄຳທຳອິດ. ຫຼັງ enjoy, avoid, finish ໃຊ້ -ing. ຫຼັງ decide, plan, hope ໃຊ້ to ກັບຮູບເດີມ.',
          'Avoid takes the -ing form writing.',
        ],
      },
    ],
    checks: [
      {
        prompt: 'We decided ___ the early bus.',
        options: ['took', 'to take', 'taking'],
        answer: 1,
        why: [
          'ຮູບຂອງກິລິຍາທີສອງຂຶ້ນກັບຄຳທຳອິດ. ຫຼັງ enjoy, avoid, finish ໃຊ້ -ing. ຫຼັງ decide, plan, hope ໃຊ້ to ກັບຮູບເດີມ.',
          'Decide takes a to-infinitive, so use to take.',
        ],
        th: 'decide ตามด้วย to + กริยา จึงใช้ to take',
      },
      {
        prompt: 'She avoids ___ notes during the listening test.',
        options: ['writing', 'to write', 'write'],
        answer: 0,
        why: [
          'ຮູບຂອງກິລິຍາທີສອງຂຶ້ນກັບຄຳທຳອິດ. ຫຼັງ enjoy, avoid, finish ໃຊ້ -ing. ຫຼັງ decide, plan, hope ໃຊ້ to ກັບຮູບເດີມ.',
          'Avoid takes the -ing form writing.',
        ],
        th: 'avoid ตามด้วย -ing จึงใช้ writing',
      },
    ],
  },
  {
    id: 'g-reported',
    track: 'grammar',
    level: 'B2',
    minutes: 6,
    title: ['ການລາຍງານຄຳເວົ້າ', 'Reported speech'],
    intro: [
      'ເມື່ອເລົ່າຄຳເວົ້າຄືນ ໃຫ້ປ່ຽນຄຳແທນຊື່ຕາມຜູ້ເລົ່າ ແລະ ປັບເວລາຕາມສະຖານະການ. ຫຼັງ told ຕ້ອງມີຜູ້ຟັງ.',
      "Report what someone said from a new point of view. After a past reporting verb, backshift when describing the speaker's earlier situation. Adjust pronouns and time words to fit when and by whom the report is made.",
    ],
    th: 'คิดจากมุมของคนเล่าคำพูดใหม่ เปลี่ยนสรรพนามและคำบอกเวลาให้ตรงสถานการณ์ ถ้ารายงานสถานะเดิมในอดีต มักเลื่อนกาลกลับ ระวัง said ตามด้วยข้อความได้ แต่ told ต้องมีผู้ฟัง',
    form: 'said (that) + clause  /  told + person + clause',
    contrast: ['She said me that it was late.', 'She told me that it was late.'],
    examples: [
      {
        text: 'Yesterday Kim said, “I am tired.” She meant she was tired then.',
        note: [
          'ເມື່ອເລົ່າຄຳເວົ້າຄືນ ໃຫ້ປ່ຽນຄຳແທນຊື່ຕາມຜູ້ເລົ່າ ແລະ ປັບເວລາຕາມສະຖານະການ. ຫຼັງ told ຕ້ອງມີຜູ້ຟັງ.',
          "Then refers to Kim's state yesterday. Am backshifts to was.",
        ],
      },
      {
        text: 'Lee told me that the class had ended.',
        note: [
          'ເມື່ອເລົ່າຄຳເວົ້າຄືນ ໃຫ້ປ່ຽນຄຳແທນຊື່ຕາມຜູ້ເລົ່າ ແລະ ປັບເວລາຕາມສະຖານະການ. ຫຼັງ told ຕ້ອງມີຜູ້ຟັງ.',
          'The listener me directly follows the verb, which fits told.',
        ],
      },
    ],
    checks: [
      {
        prompt: 'Yesterday Kim said, “I am tired.” She meant she ___ tired then.',
        options: ['was', 'will be', 'has been tomorrow'],
        answer: 0,
        why: [
          'ເມື່ອເລົ່າຄຳເວົ້າຄືນ ໃຫ້ປ່ຽນຄຳແທນຊື່ຕາມຜູ້ເລົ່າ ແລະ ປັບເວລາຕາມສະຖານະການ. ຫຼັງ told ຕ້ອງມີຜູ້ຟັງ.',
          "Then refers to Kim's state yesterday. Am backshifts to was.",
        ],
        th: 'then หมายถึงสภาพของ Kim เมื่อวาน จึงใช้ was',
      },
      {
        prompt: 'Lee ___ me that the class had ended.',
        options: ['said', 'spoke', 'told'],
        answer: 2,
        why: [
          'ເມື່ອເລົ່າຄຳເວົ້າຄືນ ໃຫ້ປ່ຽນຄຳແທນຊື່ຕາມຜູ້ເລົ່າ ແລະ ປັບເວລາຕາມສະຖານະການ. ຫຼັງ told ຕ້ອງມີຜູ້ຟັງ.',
          'The listener me directly follows the verb, which fits told.',
        ],
        th: 'มีกรรม me เป็นผู้ฟังโดยตรง จึงใช้ told',
      },
    ],
  },
  ...advancedGrammar,
]
