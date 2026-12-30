import { readings } from './reading.js'

const samples = {
  bag: 'My bag is small and green. It has two pockets. It is under my chair.',
  breakfast: 'I get up at seven. I eat rice and eggs with my sister.',
  plant: 'There is a little red lamp near my window. I use it at night.',
  family: 'This is my aunt May. She is a nurse. The boy next to her is my cousin Tom.',
  match: 'Can you play football with us on Friday? Meet us at the school field at four.',
  shop: 'Open daily from 8 am to 5 pm. We sell fresh bread and fruit.',
  rain: 'It is cold and wet today. I am wearing boots and a blue coat.',
  desk: 'My book is on the left. My pen is on the book. My clock is next to the pen.',
  parcel: 'Your parcel is at the front desk. Please show your card to the receptionist before six.',
  tent: 'It was colder in the tent than in my room. At home I sleep better, but outside I can see the stars.',
  bike: 'Could I borrow your bike this afternoon? I will bring it back by five.',
  cake: 'Please buy six eggs and a kilo of flour on your way home.',
  lost: 'I lost a blue scarf with white stripes near the gym. Please leave it at the school office.',
  choir: 'Come and sing with us on Tuesday! Beginners are welcome. We now meet in Room 6 instead of the hall.',
  museum: 'The tour starts at ten and lasts forty minutes. Please arrive at nine fifty to collect your ticket.',
  size: 'Could I exchange this jacket for a larger one? The sleeves are too short.',
  garden: 'We could turn the empty corner into a garden. Two families could prepare the soil this weekend, and the rest of us could take turns watering the plants.',
  delay: 'My bus broke down just outside town, so I will miss the start of the film. Go in without me and I will meet you at the exit afterwards.',
  swap: 'I can help you edit photos if you teach me to play the guitar. Shall we meet every Saturday at two and spend half an hour on each skill?',
  festival: 'I helped at the school fair last year. When the queue blocked the entrance, I drew arrows on the ground to guide visitors to a second gate.',
  review: 'The riverside park is quiet and the paths are wide enough for bikes. Bring water because the only shop closes at midday.',
  screen: 'I used to check messages as soon as I woke up. Now I leave my phone in the kitchen overnight, so I have time for breakfast.',
  radio: 'I suggest adding a short interview to our Friday show. Hearing how older students chose their subjects could help younger listeners make decisions.',
  repair: 'My desk lamp stopped working, and I nearly threw it away. My uncle showed me how to replace the bulb and it worked again.',
  'library-hours': 'With the last bus leaving at 7.30, few students could use the library after eight. I would move those extra hours to the morning and compare attendance over the next exam period.',
  design: 'Visitors miss the small signs at the fork in the path. I would put up a larger sign at eye level and count wrong turns on two equally busy weekends, one with each design.',
  remote: 'Keep mornings free for focused work. Post routine questions in the team channel and allow until the following afternoon for a reply. If a delay would stop work, call the person on duty.',
  river: 'A larger total may simply reflect the extra time spent counting. Once we divide sightings by hours of observation, the apparent rise disappears.',
  film: 'I understand why some viewers found the ending abrupt. To me, however, the sudden cut made the empty chair more memorable than any closing speech could have been.',
  bridge: 'A gently sloping path from the bus stop would make the clinic accessible to wheelchair users. It could follow the edge of the square, leaving the central steps in place.',
  food: 'After we put smaller plates by the buffet, food waste fell by a quarter, while the number of diners remained steady.',
  archive: 'A child might remember the station opening as a day of flags and music. A shopkeeper who lost passing trade could recall the same ceremony as the beginning of a difficult year.',
  survey: 'When did you last consider visiting the centre, and what influenced your decision? Even if you have never been inside, your experience can help us improve access. Reply online or by freepost.',
  translation: 'I replaced the pun on pears with a local joke about dates. The substitute keeps the second meaning hidden until the last syllable, giving the actor the pause on which the laugh depends.',
  rent: 'Each artist shall have uninterrupted use of the studio for six months. Any decision against renewal must be communicated in writing at least eight weeks before the term expires.',
  tree: 'A school can meet its annual target for distributing books in a single afternoon. Whether those books foster a habit of reading becomes apparent only when pupils are still borrowing them a year later.',
  memoir: 'On Sundays the blue jug went round the table twice before it reached me. This morning I filled it to the same mark and poured the rest down the sink.',
  pilot: 'The improvement is consistent with a benefit from mentoring, although the volunteers’ prior attendance at workshops could account for some of the gain. A comparison group with similar attendance would help distinguish the two effects.',
  concert: 'We look forward to welcoming you on Friday. If your plans have changed, please release your free seat using the link below so we can offer it to someone on the waiting list.',
  deadline: 'Please send your draft by 5 pm on 12 June. If you need more time, write to me by 9 June with a proposed submission date so that we can agree on an extension.',
  'museum-label': 'By allocating a room to one collector and a shelf to a century, the exhibition quietly makes individual taste the organising principle of history. Visitors encounter that claim in the distance they walk before they read a word.',
  praise: '“The orchestra finished together” sounds complimentary until one recalls that the review concerns a celebrated ensemble. By singling out the bare minimum of coordination, the critic implies that nothing in the interpretation merited attention.',
  map: 'The obsolete map preserves shortcuts erased by redevelopment. Set beside a current street plan, its inaccuracies trace the gradual loss of public access more precisely than a contemporary account of the building works might.',
  silence: 'The chair invited objections immediately after circulating the proposal. None were voiced. Several members were still opening the attachment, so the record does not establish whether those present endorsed the proposal.',
  restoration: 'Removing the balcony would bring the façade closer to the earliest drawing. Yet the balcony is itself a record of how audiences came to use the theatre, and preserving it keeps that later history legible.',
  fiction: 'I had quite forgotten that the prize was to be announced that evening. I moved the name cards merely to spare the judges the inconvenience of crossing the room to congratulate me.',
  speed: 'Count cases that users confirm are resolved and that remain closed for a fortnight. Staff might discourage dissatisfied users from replying, so publish the response rate alongside the result and sample unanswered cases independently.',
  letters: 'The abrupt end of the correspondence might mark a quarrel neither party cared to document. Equally, the rent book suggests that a conversation across the landing had become easier than a letter.',
}

export function sampleAnswer(id) {
  return samples[id.replace(/^read-/, '')]
}

export const writingBank = readings.filter((_, i) => i % 8 < 2).map(l => ({
  id: 'write-' + l.id, lessonId: l.id, level: l.level, skill: 'Writing', type: 'writing',
  prompt: l.write, passage: l.passage, sample: sampleAnswer(l.id), options: [], key: [],
}))
export const writingSets = [...new Set(writingBank.map(q => q.level))].map(level => ({
  id: 'writing-' + level, level, skill: 'Writing',
  title: 'ຝຶກຂຽນ ' + level, en: level + ' Writing practice',
  ids: writingBank.filter(q => q.level === level).map(q => q.id),
  minutes: level.startsWith('A') ? 10 : 20, pass: 0, shuffle: false, log: false, limit: 0,
}))
