import { readings } from './reading.js'

export const listeningLessons = [
  { id: 'cafe', title: ['ຢູ່ຮ້ານກາເຟ', 'At the café'], level: 'A1', text: 'Good morning. I would like a small coffee and a cheese sandwich, please. I will take them away. How much is that?', question: 'What does the customer want to eat?', options: ['A cheese sandwich', 'A chocolate cake', 'A bowl of soup'], answer: 0 },
  { id: 'station', title: ['ຢູ່ສະຖານີ', 'At the station'], level: 'A1', text: 'The next train to the city leaves at nine thirty from platform three. Please buy your ticket before you get on the train.', question: 'Which platform does the train leave from?', options: ['Platform nine', 'Platform three', 'Platform two'], answer: 1 },
  { id: 'weekend', title: ['ແຜນວັນພັກ', 'Weekend plans'], level: 'A2', text: 'On Saturday, we wanted to play football in the park, but the weather forecast says it will rain. We have decided to visit the science museum instead. We will meet outside at ten.', question: 'Why did they change their plans?', options: ['The park is closed', 'The museum is free', 'Rain is expected'], answer: 2 },
  { id: 'library', title: ['ຢູ່ຫ້ອງສະໝຸດ', 'Library announcement'], level: 'A2', text: 'The library will close at five today, one hour earlier than usual. You can return books using the box next to the entrance after we close. We will open again tomorrow at eight.', question: 'How can people return books after closing?', options: ['Leave them at the café', 'Use the box by the entrance', 'Give them to a teacher'], answer: 1 },
  { id: 'project', title: ['ໂຄງງານກຸ່ມ', 'A group project'], level: 'B1', text: 'Our group originally planned to present on Monday. However, two members need more time to finish their research, so our teacher agreed to move the presentation to Thursday. We will use the extra days to practise together.', question: 'What will the group do with the extra time?', options: ['Choose a different topic', 'Find a new teacher', 'Practise their presentation'], answer: 2 },
  { id: 'cycling', title: ['ຂີ່ລົດຖີບໄປໂຮງຮຽນ', 'Cycling to school'], level: 'B1', text: 'I started cycling to school last month. At first, I thought the main benefit would be saving money on bus tickets. But now I find that the best part is arriving at school feeling awake and ready to learn. I still take the bus when it rains.', question: 'What does the speaker like most about cycling?', options: ['Feeling more alert at school', 'Saving money on tickets', 'Travelling in rainy weather'], answer: 0 },
  ...readings.map(({ id, title, level, passage, checks }) => ({
    id, title, level, text: passage, lessonId: id, question: checks[0].prompt,
    options: checks[0].options, answer: checks[0].answer, evidence: [...checks[0].why, checks[0].th],
  })),
]
