import React, { useState } from 'react'
import { View } from 'react-native'
import { ArrowRight, Check, RotateCcw } from 'lucide-react-native'
import { Achievement, Reveal } from './Motion'
import DeckFilters, { filterDeck } from './DeckFilters'
import { course } from './curriculum'
import { grammar } from './grammar'
import { shuffle } from './practice'
import { Bar, Btn, Card, Heading, Muted, Row, Txt, useStudy } from './ui'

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
          <Txt bold size={20}>
            {t(...round.lesson.title)}
          </Txt>
          <View
            className="rounded-2xl p-4 gap-2"
            style={{ backgroundColor: p.tint, minHeight: 82 }}
          >
            <Muted size={12}>{t('ປະໂຫຍກຂອງເຈົ້າ', 'Your sentence')}</Muted>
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
                  disabled={chosen.length !== round.words.length}
                  onPress={() => {
                    const correct = chosen.every((id, i) => round.words[id] === round.words[i])
                    if (!feedback) activity('Grammar', Number(correct))
                    setFeedback(correct ? 'correct' : 'retry')
                  }}
                >
                  {t('ກວດຄຳຕອບ', 'Check sentence')}
                </Btn>
                <Btn disabled={!chosen.length} icon={RotateCcw} onPress={() => choose([])}>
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
            <Check size={32} color={p.brand} />
          </Achievement>
          <Txt bold size={24}>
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
