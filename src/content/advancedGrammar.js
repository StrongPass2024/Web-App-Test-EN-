// The first two contexts teach the pattern. The third is reserved for the mock exam.
const units = [
  ['inversion', 'ການປີ້ນລຳດັບຫຼັງ rarely', 'Negative inversion', 'Rarely + auxiliary + subject + verb',
    'ເມື່ອ Rarely ຢູ່ຕົ້ນປະໂຫຍກ ໃຫ້ວາງກິລິຍາຊ່ວຍໄວ້ກ່ອນປະທານ.',
    'Fronting rarely requires an auxiliary before the subject. Use do or does for the simple present.',
    'Rarely she travels alone.', 'Rarely [does she/she does/is she] travel alone.',
    'Rarely [have we/we have/we did] seen such care.', 'Rarely [did he/he did/was he] speak in class.'],
  ['mixed-if', 'ເງື່ອນໄຂປະສົມ', 'Mixed conditionals', 'If + past perfect, would + base verb',
    'ໃຊ້ past perfect ເພື່ອສົມມຸດເຫດການໃນອະດີດ ແລະ would ເພື່ອບອກຜົນໃນປັດຈຸບັນ.',
    'Imagine a different past with had + participle. Use would + base verb for the present consequence.',
    'If I had stayed, I would knew her now.', 'If I had stayed, I [would know/would knew/had known] her now.',
    'If we [had left/have left/would leave] earlier yesterday, we would be home now.', 'If he had trained, he [would be/would been/had been] ready now.'],
  ['subjunctive', 'ຮູບກິລິຍາຫຼັງຄຳສະເໜີ', 'Mandative subjunctive', 'recommend that + subject + base verb',
    'ໃນຄຳສະເໜີແບບທາງການ ໃຊ້ຮູບເດີມຂອງກິລິຍາຫຼັງປະທານ.',
    'In the formal subjunctive, a recommendation takes the base form, even with a singular subject.',
    'They requested that he to attend.', 'They requested that he [attend/to attend/attending].',
    'It is essential that each form [be/being/to be] signed.', 'We recommend that she [apply/applies to/applying] today.'],
  ['perfect-participle', 'ການກະທຳທີ່ຈົບກ່ອນ', 'Perfect participle clauses', 'Having + past participle, subject + verb',
    'ໃຊ້ Having ກັບກິລິຍາຊ່ອງສາມ ເມື່ອປະທານດຽວກັນເຮັດສິ່ງໜຶ່ງສຳເລັດກ່ອນ.',
    'Having + past participle places a completed action before the main event. Both actions share a subject.',
    'Having wrote the report, Kim left.', 'Having [written/wrote/write] the report, Kim left.',
    'Having [seen/saw/see] the price, I hesitated.', 'Having [made/make/making] a choice, we relaxed.'],
  ['cleft', 'ການເນັ້ນດ້ວຍ What', 'What-clefts', 'What + clause + be + focus',
    'ໃຊ້ What ນຳໜ້າອະນຸປະໂຫຍກ ແລ້ວເນັ້ນຂໍ້ມູນຫຼັງ be.',
    'A what-clause names a gap in the message. Put the information that fills it after be.',
    'That we need is time.', '[What/That/Which] we need is time.',
    '[What/It/That] surprised me was the cost.', '[What/That/It] she missed most was the sea.'],
  ['passive-report', 'ການລາຍງານແບບຖືກກະທຳ', 'Passive reporting', 'is thought + to have + participle',
    'ໃຊ້ to have ກັບກິລິຍາຊ່ອງສາມ ເມື່ອເຫດການເກີດກ່ອນການລາຍງານ.',
    'Use a perfect infinitive when the reported event happened before the current belief.',
    'He is said to have went abroad.', 'He is said to have [gone/went/go] abroad.',
    'The lake is thought [to have formed/to forming/form] centuries ago.', 'The team is believed to have [won/win/winning] last year.'],
  ['concession', 'ການຍອມຮັບດ້ວຍ though', 'Fronted concession', 'Adjective + though + subject + be',
    'ຍ້າຍຄຳຄຸນນາມມາໄວ້ກ່ອນ though ເພື່ອເນັ້ນຈຸດຂັດແຍ້ງ.',
    'Front the adjective before though to concede a point emphatically. Keep subject–verb order after though.',
    'Tired though was he, he continued.', 'Tired though [he was/was he/he be], he continued.',
    'Unlikely [though/despite/however] it seemed, the plan worked.', 'Costly though [it was/was it/it being], the repair lasted.'],
  ['were-to', 'ເງື່ອນໄຂດ້ວຍ Were', 'Formal conditional inversion', 'Were + subject + to + verb',
    'ໃຊ້ Were ກ່ອນປະທານແທນ If ... were ໃນເງື່ອນໄຂສົມມຸດ.',
    'In a remote hypothetical condition, move were before the subject and omit if. Keep the to-infinitive.',
    'Were we leave, they would notice.', 'Were we [to leave/leave/left], they would notice.',
    '[Were/Did/Had] prices to rise, demand might fall.', 'Were the vote [to fail/fail/failed], talks would resume.'],
  ['correlative', 'ການປຽບທຽບຄູ່', 'Correlative comparatives', 'The + comparative …, the + comparative …',
    'ໃຊ້ the ກັບຂັ້ນກວ່າທັງສອງສ່ວນ ເພື່ອສະແດງການປ່ຽນແປງທີ່ສຳພັນກັນ.',
    'Use the before both comparatives to show how one change accompanies another, even when a clause is reduced.',
    'The longer the delay, greater the risk.', 'The longer the delay, [the greater/greater/greatest] the risk.',
    'The less we assume, [the more/more/most] we discover.', 'The finer the detail, [the harder/harder/hardest] it is to reproduce.'],
  ['no-sooner', 'ເຫດການຕໍ່ເນື່ອງ', 'No sooner and scarcely', 'No sooner had … than … / Scarcely had … when …',
    'ເມື່ອຂຶ້ນຕົ້ນດ້ວຍ No sooner ໃຊ້ than ສ່ວນ Scarcely ໃຊ້ when.',
    'Invert the first clause. Pair no sooner with than and scarcely with when to express immediate succession.',
    'No sooner had I sat down when the bell rang.', 'No sooner had I sat down [than/when/then] the bell rang.',
    'Scarcely had we begun [when/than/then] the lights failed.', 'No sooner [had she/she had/she] arrived than it snowed.'],
  ['lest', 'ການປ້ອງກັນດ້ວຍ lest', 'Precaution with lest', 'lest + subject + base verb',
    'ໃຊ້ lest ກັບກິລິຍາຮູບເດີມ ເພື່ອບອກສິ່ງທີ່ຢາກຫຼີກລ່ຽງ.',
    'Formal lest introduces an outcome to be avoided. The subjunctive uses the bare verb and already carries the negative sense.',
    'I whispered lest he to wake.', 'I whispered lest he [wake/to wake/waking].',
    'She kept a copy lest the file [be/being/to be] lost.', 'We paused lest the noise [disturb/disturbing/to disturb] them.'],
  ['so-inversion', 'ການເນັ້ນຜົນດ້ວຍ So', 'Inversion with so', 'So + adjective + be + subject + that …',
    'ວາງ So ແລະ ຄຳຄຸນນາມໄວ້ຕົ້ນປະໂຫຍກ ແລ້ວວາງ be ກ່ອນປະທານ.',
    'Fronting so and an adjective for emphasis places be before the subject. The that-clause gives the consequence.',
    'So loud the wind was that we stopped.', 'So loud [was the wind/the wind was/the wind] that we stopped.',
    'So rare [were the birds/the birds were/was the birds] that visitors queued.', 'So narrow [was the gap/the gap was/the gap] that light barely entered.'],
]

export const advancedGrammar = units.map(([slug, lo, en, form, rule, explanation, error, ...tasks], i) => {
  const intro = [rule, explanation]
  const items = tasks.map((task, j) => {
    const [slot, choices] = task.match(/\[([^\]]+)\]/)
    const [key, ...options] = choices.split('/')
    const answer = (i + j) % 3
    options.splice(answer, 0, key)
    const text = task.replace(slot, key)
    return { text, check: { prompt: task.replace(slot, '___'), options, answer, why: intro } }
  })
  return {
    id: 'g-' + slug, track: 'grammar', level: i < 6 ? 'C1' : 'C2', minutes: 8,
    title: [lo, en], form, intro, contrast: [error, items[0].text],
    examples: items.slice(0, 2).map(item => ({ text: item.text, note: intro })),
    checks: items.slice(0, 2).map(item => item.check), transfer: items[2].check,
  }
})
