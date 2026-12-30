import { moreLessons } from './moreLessons.js'

const example = (text, lo, en) => ({ text, note: [lo, en] })
const check = (prompt, options, answer, lo, en) => ({ prompt, options, answer, why: [lo, en] })

export const lessons = [
  {
    id: 'at-the-cafe', track: 'everyday', level: 'A1', minutes: 4,
    title: ['ຢູ່ຮ້ານກາເຟ', 'At the café'],
    intro: ['ຝຶກສັ່ງເຄື່ອງດື່ມຢ່າງສຸພາບ ແລະ ເລືອກວ່າຈະນັ່ງດື່ມຢູ່ຮ້ານ ຫຼື ເອົາກັບບ້ານ.', 'Order a drink politely and say whether you want to stay or take it away.'],
    examples: [
      example('Could I have a hot chocolate, please?', 'ໃຊ້ “Could I have …, please?” ເມື່ອຢາກສັ່ງສິ່ງໃດໜຶ່ງຢ່າງສຸພາບ.', 'Put the drink after “Could I have” and add “please” to make a polite request.'),
      example('“For here or to go?” “For here, please.”', '“For here” ໝາຍເຖິງດື່ມຢູ່ຮ້ານ. “To go” ໝາຍເຖິງເອົາອອກໄປ.', 'The server is asking where you will drink it. “For here” means you are staying.'),
    ],
    checks: [
      check('Which request politely orders a tea?', ['Do you like tea?', 'Could I have a tea, please?', 'I make tea every day.'], 1, 'ປະໂຫຍກນີ້ໃຊ້ “Could I have” ເພື່ອຂໍຊາຈາກພະນັກງານ.', '“Could I have” asks the server for the tea.'),
      check('You want to take your drink to the park. How do you answer “For here or to go?”', ['For here, please.', 'A small one, please.', 'To go, please.'], 2, 'ເຈົ້າຈະເອົາເຄື່ອງດື່ມອອກຈາກຮ້ານ ຈຶ່ງຕອບວ່າ “To go”.', '“To go” tells the server that you are taking the drink away.'),
    ],
  },
  {
    id: 'market-day', track: 'everyday', level: 'A1', minutes: 4,
    title: ['ໄປຕະຫຼາດ', 'Market day'],
    intro: ['ຊີ້ໄປທີ່ສິນຄ້າແລ້ວຖາມລາຄາ. ສັງເກດວ່າຄຳຖາມປ່ຽນແນວໃດເມື່ອຖາມເຖິງຫຼາຍອັນ.', 'Point to something at a market and ask its price. Watch how the question changes for several items.'],
    examples: [
      example('How much is this notebook?', 'ໃຊ້ “is this” ກັບສິ່ງຂອງອັນດຽວທີ່ຢູ່ໃກ້.', 'Use “is this” for one item near you.'),
      example('How much are these postcards?', 'ໃຊ້ “are these” ກັບສິ່ງຂອງຫຼາຍອັນທີ່ຢູ່ໃກ້.', 'Use “are these” for several items near you.'),
    ],
    checks: [
      check('You pick up one scarf. Complete the question. “How much ___ this scarf?”', ['is', 'are', 'am'], 0, '“Scarf” ໃນທີ່ນີ້ມີຜືນດຽວ ຈຶ່ງໃຊ້ “is”.', 'One scarf takes the singular verb “is”.'),
      check('You are holding two cups. Which question asks their price?', ['Where are these cups?', 'How much are these cups?', 'How much is this cup?'], 1, '“How much” ໃຊ້ຖາມລາຄາ ແລະ “these cups” ໝາຍເຖິງຈອກຫຼາຍໜ່ວຍ.', '“How much” asks the price, and “these cups” refers to both cups.'),
    ],
  },
  {
    id: 'weekly-routines', track: 'everyday', level: 'A2', minutes: 5,
    title: ['ກິດຈະກຳປະຈຳອາທິດ', 'My weekly routine'],
    intro: ['ໃຊ້ “usually” ເພື່ອເລົ່າວ່າປົກກະຕິເຮົາເຮັດຫຍັງ ຫຼື ຢູ່ໃສ.', 'Use “usually” to describe a habit or say where someone generally is.'],
    examples: [
      example('I usually walk to school.', 'ໃນປະໂຫຍກນີ້ “usually” ຢູ່ກ່ອນຄຳກິລິຍາ “walk”.', 'In the usual word order, “usually” goes before the action verb “walk”.'),
      example('Mali is usually at home on Sundays.', 'ເມື່ອໃຊ້ “is” ໃຫ້ວາງ “usually” ໄວ້ທາງຫຼັງ.', 'With the verb “be”, put “usually” after “am”, “is”, or “are”.'),
    ],
    checks: [
      check('Complete the sentence. “After dinner, I ___ the dishes.”', ['wash usually the', 'usually am', 'usually wash'], 2, 'ວາງ “usually” ກ່ອນ “wash” ເພື່ອບອກວ່ານີ້ເປັນກິດຈະກຳທີ່ເຮັດເປັນປະຈຳ.', 'Put “usually” before the action verb “wash” to describe the habit.'),
      check('Choose the natural word order.', ['We are usually early.', 'We usually early are.', 'Are early we usually.'], 0, 'ໃນປະໂຫຍກບອກເລົ່ານີ້ “usually” ຢູ່ຫຼັງ “are”.', 'In this statement, “usually” follows “are”.'),
    ],
  },
  {
    id: 'weekend-plans', track: 'everyday', level: 'A2', minutes: 5,
    title: ['ນັດໝາຍທ້າຍອາທິດ', 'Weekend plans'],
    intro: ['ຊວນໝູ່ໄປທ່ຽວ ແລະ ສະເໜີເວລາໃໝ່ເມື່ອເວລາເດີມບໍ່ສະດວກ.', 'Invite a friend to do something and suggest another time if the first one does not work.'],
    examples: [
      example('Would you like to visit the museum on Saturday?', 'ຫຼັງ “Would you like to” ໃຊ້ຄຳກິລິຍາຮູບພື້ນຖານ ເຊັ່ນ “visit”.', 'To make an invitation, follow “Would you like to” with a base verb such as “visit”.'),
      example('I’m busy on Saturday. How about Sunday?', 'ໃຊ້ “How about” ຕາມດ້ວຍມື້ ຫຼື ເວລາອື່ນທີ່ຢາກສະເໜີ.', '“How about” followed by a day or time offers an alternative.'),
    ],
    checks: [
      check('Complete the invitation. “Would you like to ___ a film with us?”', ['watching', 'watch', 'watched'], 1, 'ຫຼັງ “to” ໃນຄຳຊວນນີ້ ໃຊ້ “watch”.', 'The invitation needs the base verb “watch” after “to”.'),
      check('A friend suggests 10 a.m. You are free only after lunch. Which reply offers another time?', ['Ten is perfect.', 'Where is the café?', 'How about two o’clock instead?'], 2, '“How about two o’clock” ເປັນການສະເໜີເວລາຫຼັງອາຫານທ່ຽງ.', '“How about two o’clock” proposes a time after lunch.'),
    ],
  },
  {
    id: 'at-the-station', track: 'travel', level: 'A1', minutes: 4,
    title: ['ຢູ່ສະຖານີ', 'At the station'],
    intro: ['ອ່ານປະກາດຂອງສະຖານີ ເພື່ອຫາເວລາອອກລົດ ແລະ ເລກຊານຊາລາ.', 'Read a departure time and identify the platform number in a station announcement.'],
    examples: [
      example('The train leaves at half past eight.', '“Half past eight” ແມ່ນແປດໂມງເຄິ່ງ ຫຼື 8:30.', '“Half past eight” is thirty minutes after eight, or 8:30.'),
      example('The train to Vientiane leaves from platform two.', '“Leaves from platform two” ບອກວ່າຕ້ອງໄປຂຶ້ນລົດໄຟຢູ່ຊານຊາລາທີສອງ.', '“Leaves from platform two” tells you where to board the train.'),
    ],
    checks: [
      check('The bus leaves at half past nine. Which time is on the ticket?', ['9:30', '8:30', '9:15'], 0, '“Half past nine” ແມ່ນເກົ້າໂມງເຄິ່ງ.', 'Half past nine means thirty minutes after nine.'),
      check('“The ten o’clock train leaves from platform four.” Where should you wait?', ['Platform ten', 'Platform four', 'Platform fourteen'], 1, '“Ten o’clock” ບອກເວລາ. “Platform four” ບອກບ່ອນຂຶ້ນລົດໄຟ.', 'Ten o’clock gives the time. Platform four gives the boarding place.'),
    ],
  },
  {
    id: 'finding-your-way', track: 'travel', level: 'A2', minutes: 5,
    title: ['ຖາມທາງ', 'Finding your way'],
    intro: ['ຕາມຄຳບອກທາງສັ້ນໆ ໂດຍສັງເກດບ່ອນທີ່ຕ້ອງລ້ຽວ ແລະ ຕຳແໜ່ງຂອງຈຸດໝາຍ.', 'Follow short directions by finding the turning point and the location of your destination.'],
    examples: [
      example('Go straight. Turn left at the bank.', 'ໄປຊື່ໆກ່ອນ. ເມື່ອຮອດທະນາຄານຈຶ່ງລ້ຽວຊ້າຍ.', 'Continue straight until you reach the bank. That is where you turn left.'),
      example('The library is opposite the park.', '“Opposite” ບອກວ່າຫໍສະໝຸດຢູ່ກົງກັນຂ້າມກັບສວນສາທາລະນະ.', '“Opposite” means that the library and the park face each other.'),
    ],
    checks: [
      check('“Go straight past the school. Turn right at the bridge.” Where do you turn?', ['At the school', 'Before the school', 'At the bridge'], 2, 'ເຈົ້າຕ້ອງຍ່າງກາຍໂຮງຮຽນໄປກ່ອນ ແລ້ວຈຶ່ງລ້ຽວຢູ່ຂົວ.', 'You pass the school and turn when you reach the bridge.'),
      check('The café faces the hotel across the street. Which word fits? “The café is ___ the hotel.”', ['opposite', 'inside', 'behind'], 0, '“Opposite” ກົງກັບພາບຂອງສອງຕຶກທີ່ຫັນໜ້າເຂົ້າຫາກັນຄົນລະຟາກຖະໜົນ.', '“Opposite” describes two places facing each other across the street.'),
    ],
  },
  {
    id: 'packing-for-rain', track: 'travel', level: 'A2', minutes: 5,
    title: ['ກຽມກະເປົາເດີນທາງ', 'Packing for the trip'],
    intro: ['ບອກເຫດຜົນວ່າເປັນຫຍັງຈຶ່ງເລືອກເອົາສິ່ງຂອງແຕ່ລະຢ່າງໄປນຳ.', 'Explain a packing decision by connecting a reason to its result.'],
    examples: [
      example('I’m packing a jacket because the evenings are cool.', 'ຂໍ້ຄວາມຫຼັງ “because” ບອກເຫດຜົນທີ່ເອົາເສື້ອກັນໜາວໄປ.', 'The words after “because” give the reason for packing the jacket.'),
      example('It might rain, so I’m taking an umbrella.', 'ຂໍ້ຄວາມຫຼັງ “so” ບອກສິ່ງທີ່ຕັດສິນໃຈເຮັດຍ້ອນຝົນອາດຈະຕົກ.', 'The words after “so” give the decision that follows from the weather forecast.'),
    ],
    checks: [
      check('“I’m taking a water bottle ___ it will be hot.” Which word introduces the reason?', ['so', 'because', 'but'], 1, 'ອາກາດຮ້ອນແມ່ນເຫດຜົນທີ່ເອົາກະຕຸກນ້ຳໄປ ຈຶ່ງໃຊ້ “because”.', 'The hot weather explains the decision, so introduce it with “because”.'),
      check('“The path will be muddy, so I’m packing boots.” What is the result?', ['The path will be muddy.', 'The trip is over.', 'I’m packing boots.'], 2, 'ການເອົາເກີບບູດໄປແມ່ນຜົນທີ່ຕາມມາຈາກສະພາບທາງ.', 'Packing boots is the action the speaker takes because of the muddy path.'),
    ],
  },
  {
    id: 'a-change-of-plan', track: 'travel', level: 'B1', minutes: 6,
    title: ['ເມື່ອແຜນເດີນທາງປ່ຽນ', 'A change of plan'],
    intro: ['ວາງແຜນສຳຮອງດ້ວຍ “if”. ໃຊ້ຮູບປັດຈຸບັນກັບເງື່ອນໄຂ ແລະ “will” ກັບສິ່ງທີ່ຈະເຮັດ.', 'Make a backup plan with “if”. Use the present simple for the condition and “will” for the planned response.'],
    examples: [
      example('If the bus is late, we’ll take the train.', '“If the bus is late” ແມ່ນເງື່ອນໄຂ. “We’ll” ຫຍໍ້ມາຈາກ “we will”.', 'The delay is a possibility. “We’ll” means “we will” and introduces the backup plan.'),
      example('We’ll eat outside if the weather improves.', 'ສາມາດວາງສ່ວນທີ່ມີ “if” ໄວ້ທ້າຍປະໂຫຍກໄດ້. “Improves” ຍັງຢູ່ໃນຮູບປັດຈຸບັນ.', 'The condition can come last. “Improves” stays in the present simple.'),
    ],
    checks: [
      check('Complete this backup plan. “If it ___, we’ll visit the museum.”', ['rained', 'to rain', 'rains'], 2, 'ໃຊ້ຮູບປັດຈຸບັນ “rains” ຫຼັງ “if” ໃນແຜນນີ້.', 'For this possible future condition, use the present simple “rains”.'),
      check('“We’ll take a taxi if we miss the last bus.” What would make the travellers take a taxi?', ['Missing the last bus', 'Finding an earlier train', 'Arriving at the bus stop early'], 0, 'ສ່ວນທີ່ຕາມຫຼັງ “if” ບອກເງື່ອນໄຂວ່າຂຶ້ນລົດເມຖ້ຽວສຸດທ້າຍບໍ່ທັນ.', 'The “if” clause gives the condition that triggers the taxi plan.'),
    ],
  },
  {
    id: 'first-then-finally', track: 'stories', level: 'A2', minutes: 4,
    title: ['ເລົ່າເລື່ອງຕາມລຳດັບ', 'First, then, finally'],
    intro: ['ຕິດຕາມເຫດການໃນເລື່ອງສັ້ນດ້ວຍຄຳທີ່ບອກລຳດັບ.', 'Follow a short story by spotting the words that put its events in order.'],
    examples: [
      example('First, Dao found a seed. Then she planted it.', '“First” ບອກເຫດການທຳອິດ. “Then” ພາໄປຫາເຫດການຕໍ່ໄປ.', '“First” introduces the starting event. “Then” moves to the next one.'),
      example('She watered the soil each day. Finally, a leaf appeared.', '“Finally” ບອກເຫດການທີ່ມາໃນຕອນທ້າຍ.', '“Finally” marks the event that comes at the end of this sequence.'),
    ],
    checks: [
      check('“First, I drew a bird. Then I coloured its wings.” What happened first?', ['I coloured the wings.', 'I drew a bird.', 'The bird flew away.'], 1, '“First” ຢູ່ໜ້າການແຕ້ມຮູບນົກ.', '“First” introduces the drawing, before the colouring.'),
      check('Which word marks the last step? “We mixed the paint and filled the shapes. ___, we signed the picture.”', ['First', 'Yesterday', 'Finally'], 2, '“Finally” ເໝາະສຳລັບຂັ້ນຕອນສຸດທ້າຍ ຄືການເຊັນຊື່ໃສ່ຮູບ.', '“Finally” identifies signing the picture as the last step.'),
    ],
  },
  {
    id: 'setting-the-scene', track: 'stories', level: 'B1', minutes: 6,
    title: ['ເປີດສາກເລື່ອງ', 'Setting the scene'],
    intro: ['ແຍກເຫດການທີ່ກຳລັງດຳເນີນຢູ່ໃນອະດີດ ອອກຈາກເຫດການສັ້ນໆທີ່ເກີດຂຶ້ນໃນຊ່ວງນັ້ນ.', 'Describe an activity in progress in the past, then add a shorter event that happened during it.'],
    examples: [
      example('Noy was reading when the lights went out.', '“Was reading” ບອກສິ່ງທີ່ນ້ອຍກຳລັງເຮັດຕອນໄຟດັບ.', '“Was reading” gives the activity already in progress when the lights failed.'),
      example('While the children were playing, a bell rang.', 'ໃຊ້ “were playing” ກັບ “the children”. “Rang” ເປັນຮູບອະດີດຂອງ “ring”.', 'Use “were playing” with the plural subject “the children”. “Rang” is the past form of “ring”.'),
    ],
    checks: [
      check('“I was writing a letter when the phone rang.” Which action was already in progress?', ['Writing a letter', 'Answering the phone', 'Opening a letter'], 0, '“Was writing” ບອກວ່າການຂຽນຈົດໝາຍກຳລັງດຳເນີນຢູ່.', '“Was writing” marks the action in progress when the phone rang.'),
      check('Choose the background action. “The musicians ___ when a string broke.”', ['was playing', 'were playing', 'is playing'], 1, '“The musicians” ເປັນພະຫູພົດ ຈຶ່ງໃຊ້ “were playing”.', 'The plural subject “the musicians” needs “were playing”.'),
    ],
  },
  {
    id: 'following-the-clues', track: 'stories', level: 'B1', minutes: 6,
    title: ['ອ່ານຫາເບາະແສ', 'Following the clues'],
    intro: ['ສັງເກດສິ່ງທີ່ຕົວລະຄອນເຮັດ ເພື່ອຄາດເດົາວ່າຕົວລະຄອນຮູ້ສຶກແນວໃດ ຫຼື ຕ້ອງການຫຍັງ.', 'Use a character’s actions as clues to a feeling or intention the writer leaves unstated.'],
    examples: [
      example('Mali checked the clock twice and hurried to the gate.', 'ການເບິ່ງໂມງແລ້ວຟ້າວໄປ ເປັນເບາະແສວ່າມາລີອາດຈະຢ້ານໄປບໍ່ທັນ.', 'Checking the time and hurrying suggest Mali is worried about being late.'),
      example('He tiptoed past the sleeping puppy.', 'ການຍ່າງຄ່ອຍໆຜ່ານລູກໝາທີ່ກຳລັງນອນ ບອກໃບ້ວ່າລາວຢາກໃຫ້ມັນນອນຕໍ່.', 'Tiptoeing past the puppy suggests he wants it to stay asleep.'),
    ],
    checks: [
      check('“Lina held the surprise gift behind her back as her friend came in.” What is Lina most likely trying to do?', ['Return the gift to a shop', 'Measure the box', 'Keep the gift out of sight'], 2, 'ການເຊື່ອງຂອງຂວັນໄວ້ທາງຫຼັງເປັນເບາະແສວ່າລີນາຍັງບໍ່ຢາກໃຫ້ໝູ່ເຫັນ.', 'Holding the surprise behind her back suggests that Lina wants to hide it for now.'),
      check('“After the race, Tom sank onto the bench and closed his eyes.” Which feeling is best supported?', ['Tired', 'Jealous', 'Confused'], 0, 'ການທິ້ງຕົວລົງນັ່ງຫຼັງແຂ່ງຂັນ ແລະ ຫຼັບຕາ ເປັນເບາະແສຂອງຄວາມເມື່ອຍ.', 'Sinking onto the bench and closing his eyes after a race are signs of tiredness.'),
    ],
  },
  {
    id: 'telling-it-again', track: 'stories', level: 'B1', minutes: 6,
    title: ['ເລົ່າຄຳເວົ້າຕໍ່', 'Telling it again'],
    intro: ['ຝຶກເລົ່າສິ່ງທີ່ຜູ້ອື່ນເຄີຍເວົ້າ. ປ່ຽນຄຳແທນຊື່ໃຫ້ກົງກັບຜູ້ເວົ້າ ແລະ ປັບຄຳບອກເວລາຕາມມື້ທີ່ເລົ່າ.', 'Retell someone’s words later. Match pronouns to the speaker and time expressions to the day you are reporting.'],
    examples: [
      example('Mia said, “I am tired.” Later, her sister said that Mia was tired.', '“I” ໃນຄຳເວົ້າເດີມໝາຍເຖິງ Mia. ເອື້ອຍຂອງລາວໃຊ້ “was” ເມື່ອເລົ່າຄືນເຖິງເວລານັ້ນ.', 'Mia is the original speaker. Her sister uses “was” to describe how Mia felt at that earlier time.'),
      example('On Monday, Ben said, “I will go tomorrow.” On Friday, I wrote that Ben would go the next day.', '“The next day” ນັບຈາກມື້ທີ່ Ben ເວົ້າ ຈຶ່ງໝາຍເຖິງວັນອັງຄານ.', '“The next day” is measured from Monday, the day Ben spoke. It means Tuesday.'),
    ],
    checks: [
      check('Nina said, “I am ready.” Later, her brother described Nina at that moment. Which report fits?', ['Her brother said that he was ready.', 'Her brother said that Nina was ready.', 'Nina said that her brother was late.'], 1, 'Nina ເປັນຜູ້ເວົ້າວ່າຕົນເອງພ້ອມ. ຄຳເລົ່າຕໍ່ຈຶ່ງລະບຸຊື່ Nina.', 'Nina was describing herself, so the report names Nina as the person who was ready.'),
      check('On Thursday, Dao said, “I will visit tomorrow.” You report this a week later. Which day did Dao mean?', ['Wednesday', 'Saturday', 'Friday'], 2, '“Tomorrow” ຂອງວັນພະຫັດແມ່ນວັນສຸກ ເຖິງວ່າຈະເລົ່າຕໍ່ໃນອາທິດຖັດໄປ.', 'Dao spoke on Thursday, so her “tomorrow” was Friday regardless of when you retell it.'),
    ],
  },
  ...moreLessons,
]
