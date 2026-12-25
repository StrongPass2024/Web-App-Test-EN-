import React, { useState } from 'react'
import { View } from 'react-native'
import { ArrowRight, Check, RotateCcw } from 'lucide-react-native'
import { Achievement, Reveal } from './Motion'
import DeckFilters, { filterDeck } from './DeckFilters'
import { course } from './curriculum'
import { shuffle } from './practice'
import { Bar, Btn, Card, Heading, Input, Muted, Row, Txt, useStudy } from './ui'

const grammar = course.filter(l => l.track === 'grammar')
const alternatives = {
  'Is she ready?':['Is she ready now?'],
  "She doesn't like tea.":['She does not like tea.'],
  'We arrived on Tuesday.':['On Tuesday, we arrived.'],
  "You mustn't copy answers.":['You must not copy answers.'],
  "If it rains, I'll stay in.":["I'll stay in if it rains.",'I will stay in if it rains.','If it rains, I will stay in.'],
  'He had seen it before we arrived.':['Before we arrived, he had seen it.'],
  'If I knew, I would tell you.':['I would tell you if I knew.'],
  'If she had come, she would have seen us.':['She would have seen us if she had come.'],
  'She told me that it was late.':['She told me it was late.'],
}
const normal=text=>text.toLowerCase().replace(/’/g,"'").replace(/[.,?!]/g,'').trim().replace(/\s+/g,' ')
function makeRound(lesson) {
  const words = lesson.contrast[1].split(/\s+/)
  const ids = shuffle(words.map((_, i) => i))
  if (ids.every((id, i) => words[id] === words[i])) ids.push(ids.shift())
  return { lesson, words, ids }
}
export default function SentenceBuilder() {
  const { p, t, state, go, activity } = useStudy()
  const inProgress = Object.keys(state.learning).reverse().find(id => !state.learning[id].completed)
  const current = course.find(l => l.id === inProgress)
  const [fix,toggle]=useState(false)
  const [answer,write]=useState('')
  const [filters, setFilters] = useState({ level: state.level || current?.level || grammar.find(l => !state.learning[l.id]?.completed)?.level || 'A1', topic: '' })
  const rounds = selection => shuffle(filterDeck(grammar, selection)).map(makeRound)
  const [deck, setDeck] = useState(() => rounds(filters))
  const [index, setIndex] = useState(0),
    [chosen, setChosen] = useState([]),
    [feedback, setFeedback] = useState('')
  const round = deck[index]
  const completed = feedback === 'correct'
  function choose(next) {
    setChosen(next)
    write('')
    setFeedback('')
  }
  function advance() {
    setIndex(index + 1)
    choose([])
  }
  return (
    <>
      <Heading
        title={t('ຮຽງປະໂຫຍກ', 'Sentence builder')}
        sub={t(
          'ແຕະຄຳຕາມລຳດັບເພື່ອສ້າງປະໂຫຍກ. ແຕະຄຳໃນແຖວຄຳຕອບເພື່ອເອົາອອກ.',
          'Tap the words in sentence order. Tap a word in your answer to remove it.',
        )}
      />
      <DeckFilters lessons={grammar} value={filters} onChange={selection => {
        setFilters(selection)
        setDeck(rounds(selection))
        setIndex(0)
        choose([])
      }} />
      {round ? (
        <Card>
          <Muted>
            {index + 1} / {deck.length} · {round.lesson.level}
          </Muted>
          <Bar value={index} total={deck.length} />
          <Txt bold size="section">
            {t(...round.lesson.title)}
          </Txt>
          <Btn selected={fix} onPress={()=>{toggle(!fix);choose([])}}>{t('ແກ້ປະໂຫຍກ','Correct the sentence','แก้ประโยคผิด')}</Btn>
          {fix?<><Txt>{round.lesson.contrast[0]}</Txt>
            <Input label={t('ຂຽນໃໝ່','Rewrite','เขียนใหม่')} value={answer} editable={!completed} onChangeText={write}/></>:<>
          <View
            className="rounded-xl p-3 gap-2"
            style={{ backgroundColor: p.tint, minHeight: 72 }}
          >
            <Muted size="caption">{t('ປະໂຫຍກຂອງເຈົ້າ', 'Your sentence')}</Muted>
            <Row>
              {chosen.map((id) => (
                <Reveal key={id} kind="pop">
                  <Btn
                    disabled={completed}
                    selected
                    onPress={() => choose(chosen.filter((v) => v !== id))}
                  >
                    {round.words[id]}
                  </Btn>
                </Reveal>
              ))}
            </Row>
          </View>
          <Row>
            {round.ids.map((id) => (
              <Btn
                key={id}
                disabled={chosen.includes(id) || completed}
                onPress={() => choose([...chosen, id])}
              >
                {round.words[id]}
              </Btn>
            ))}
          </Row>
          </>}
          {feedback !== '' && (
            <Reveal kind="slide">
              <View accessibilityLiveRegion="polite">
                <Txt bold>
                  {completed
                    ? t('ຖືກຕ້ອງ', 'Correct!')
                    : t('ລອງກວດລຳດັບຄຳອີກຄັ້ງ', 'Check the word order and try again.')}
                </Txt>
                <Muted>
                  {t(...round.lesson.intro)}
                </Muted>
              </View>
            </Reveal>
          )}
          <Row>
            {completed ? (
              <Btn primary icon={ArrowRight} onPress={advance}>
                {t('ຕໍ່ໄປ', 'Next sentence')}
              </Btn>
            ) : (
              <>
                <Btn
                  primary
                  icon={Check}
                  disabled={fix?!answer.trim():chosen.length !== round.words.length}
                  onPress={() => {
                    const target=round.lesson.contrast[1]
                    const response=fix?answer:chosen.map(id=>round.words[id]).join(' ')
                    const correct=[target,...(alternatives[target]||[])].some(v=>normal(v)===normal(response))
                    if (!feedback) activity('Grammar', Number(correct))
                    setFeedback(correct ? 'correct' : 'retry')
                  }}
                >
                  {t('ກວດຄຳຕອບ', 'Check sentence')}
                </Btn>
                <Btn disabled={fix?!answer:!chosen.length} icon={RotateCcw} onPress={() => choose([])}>
                  {t('ເລີ່ມຄືນ', 'Clear')}
                </Btn>
              </>
            )}
            <Btn onPress={() => go('lesson/' + round.lesson.id)}>
              {t('ອ່ານບົດຮຽນ', 'Read the rule')}
            </Btn>
          </Row>
        </Card>
      ) : (
        <Card>
          <Achievement>
            <Check size={24} color={p.brand} />
          </Achievement>
          <Txt bold size="section">
            {t('ຮຽງປະໂຫຍກຄົບແລ້ວ', 'All sentences complete!')}
          </Txt>
          <Btn
            primary
            onPress={() => {
              setDeck(rounds(filters))
              setIndex(0)
              choose([])
            }}
          >
            {t('ຝຶກອີກຮອບ', 'Practise again')}
          </Btn>
        </Card>
      )}
    </>
  )
}
