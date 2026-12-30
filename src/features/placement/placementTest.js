import { levels } from '../../core/standards.js'

export const placement = [
  ['Grammar', 'My keys ___ on the table.', ['is', 'are', 'am', 'be'], 1],
  ['Vocabulary', 'Which word means the opposite of cold?', ['old', 'long', 'hot', 'thin'], 2],
  ['Reading', 'Where will Sam wait?', ['By the gate', 'At home', 'On the bus', 'In the hall'], 0,
    'Sam sent a message. “I missed the bus. Meet me by the school gate at ten.”'],
  ['Grammar', 'We ___ to the market yesterday.', ['go', 'gone', 'going', 'went'], 3],
  ['Vocabulary', 'Could you ___ me your pen until lunch?', ['borrow', 'lend', 'owe', 'hire'], 1],
  ['Reading', 'What must visitors do on Friday?', ['Buy a new ticket', 'Arrive before noon', 'Use a different door', 'Come back on Monday'], 2,
    'While the main entrance is being repaired on Friday, please enter through the garden. Opening hours remain unchanged.'],
  ['Grammar', 'If I had known, I ___ you a seat.', ['would have saved', 'would save yesterday', 'had save', 'will save'], 0],
  ['Reading', 'What does the result suggest?', ['Everyone travelled less', 'The fare doubled', 'The roads were closed', 'Some drivers switched to buses'], 3,
    'After the bus fare was cut, passenger numbers rose. A third of the new riders said they used to drive the same route.'],
  ['Vocabulary', 'The findings are tentative. How should we treat them?', ['As conclusive', 'As provisional', 'As irrelevant', 'As fabricated'], 1],
  ['Grammar', 'Only after the audit ___ the discrepancy.', ['they noticed', 'had noticed they', 'did they notice', 'they did notice'], 2],
  ['Vocabulary', 'Which verb means to deliberately make an issue harder to understand?', ['corroborate', 'elucidate', 'substantiate', 'obfuscate'], 3],
  ['Reading', 'What is the writer implying?', ['A narrow definition flatters the result', 'No complaints were filed', 'All residents were satisfied', 'The office needs more staff'], 0,
    'The office takes pride in never having upheld a complaint about access. Its insistence that complaints be lodged in person on the fourth floor may have spared it a difficult decision or two.'],
].map(([skill, prompt, options, answer, passage], index) => ({
  skill, prompt, options, answer, passage, level: levels[Math.floor(index / 2)],
}))

export function recommend(answers) {
  const score = placement.filter((q, i) => q.answer === answers[i]).length
  return { score, level: levels[[3, 5, 7, 9, 11, 13].findIndex(limit => score < limit)] }
}
