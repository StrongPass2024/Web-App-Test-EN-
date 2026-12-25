import Feedback from './Feedback'
import { translation } from './quality'
import React, { useEffect, useState } from 'react'
import { Linking, Pressable, View } from 'react-native'
import { Bookmark, BookmarkCheck, ChevronDown, ChevronUp, Headphones, ListChecks, Pencil } from 'lucide-react-native'
import * as Speech from 'expo-speech'
import { Bar, Btn, Card, Heading, Input, Muted, Row, Txt, useStudy } from './ui'
import { levels } from './practice'
import { loadStarter, loadWords } from './wordData'
import { dictionary, glossesFor } from './glossary'
import { studyDay, choicesFor, markWord, practiceDeck, selectWords, spellingMatches, wordStats } from './wordPractice'

const topics = {
  daily: 'ຊີວິດປະຈຳວັນ', education: 'ການສຶກສາ', travel: 'ທ່ອງທ່ຽວ', work: 'ການເຮັດວຽກ',
  arts: 'ສິລະປະ', city: 'ເມືອງ', sport: 'ກິລາ', health: 'ສຸຂະພາບ', nature: 'ທຳມະຊາດ',
  environment: 'ສິ່ງແວດລ້ອມ', science: 'ວິທະຍາສາດ', technology: 'ເຕັກໂນໂລຊີ', media: 'ສື່',
  emotion: 'ອາລົມ', thinking: 'ຄວາມຄິດ', history: 'ປະຫວັດສາດ', government: 'ລັດຖະບານ',
  society: 'ສັງຄົມ', economy: 'ເສດຖະກິດ',
}
const topicName = (t, k) => t(topics[k], k[0].toUpperCase() + k.slice(1))
const initial = { query: '', level: '', topic: '', mode: '' }
const stop = () => Speech.stop().catch(() => {})

function Listen({ text, language = 'en-US', children }) {
  const { t } = useStudy()
  const [error, setError] = useState(false)
  async function play() {
    setError(false)
    try {
      await stop()
      Speech.speak(text, { language, rate: 0.85, onError: () => setError(true) })
    } catch { setError(true) }
  }
  return <View>
    <Btn icon={Headphones} onPress={play}>{children || t('ຟັງ', 'Listen')}</Btn>
    {error && <Muted>{t('ເປີດສຽງບໍ່ໄດ້', 'Audio unavailable')}</Muted>}
  </View>
}

export function SaveWord({ word }) {
  const { t, state, save } = useStudy()
  const record = state.words[word.id]
  const saved = !!record?.saved
  const label = saved ? t('ບັນທຶກແລ້ວ', 'Saved') : t('ບັນທຶກ', 'Save')
  return <Btn selected={saved} label={label + ' ' + word.word} icon={saved ? BookmarkCheck : Bookmark}
    onPress={() => {
      state.words[word.id] = { ...record, saved: !saved }
      save('words')
    }}>{label}</Btn>
}

function Entry({ word: w }) {
  const { t, p, go, state, view, remember } = useStudy()
  const glosses = glossesFor(w.word)
  const changes = state.revisions.filter(r=>r.word===w.id && r.status==='published')
  const translated=(field,original)=>['lo','th'].map(lang=>translation(w,field,original,lang,changes)).filter(Boolean).join(' · ')
  const [open, setOpen] = useState(!!view.openWords?.[w.id])
  const Icon = open ? ChevronUp : ChevronDown
  return <Card>
    <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }}
      onPress={() => {remember({openWords:{...view.openWords,[w.id]:!open}});setOpen(!open)}} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <View style={{ flex: 1, gap: 4 }}>
        <Muted>{w.level} · {topicName(t, w.topic)}</Muted>
        <Txt size={23} bold color={p.brand}>{w.word}</Txt>
        <Txt>{w.meanings[0]}</Txt>
        {glosses.map((g,i) => <Txt key={i}>{g.sense != null ? w.meanings[g.sense].split(' ')[0] + ' '+translated('meanings',w.meanings[g.sense]) : g.lo+' · '+g.th}</Txt>)}
        {!!changes.length && !glosses.some(g=>g.sense===0) && <Txt>{translated('meanings',w.meanings[0])}</Txt>}
      </View>
      <Icon size={20} color={p.dim} />
    </Pressable>
    {open && <>
      <Feedback id={'word/'+w.id}/>
      {w.meanings.slice(1).map((m, i) => <Txt key={i}>{m} {translated('meanings',m)}</Txt>)}
      {w.uk && <Muted>UK {w.uk} · US {w.us}</Muted>}
      {glosses.filter(g=>g.en && !g.lesson).map(g=><View key={g.en}>
        <Txt bold>{g.en} · {g.lo} · {g.th}</Txt>
        {g.sentence && <><Txt>{g.sentence}</Txt><Muted>{g.lao}{'\n'}{g.thai}</Muted></>}
      </View>)}
      <Row><Listen text={w.word} language="en-GB">UK</Listen><Listen text={w.word}>US</Listen><SaveWord word={w} /></Row>
      {w.examples.map((example, i) => <View key={i} style={{ padding: 14, gap: 8, backgroundColor: p.tint, borderRadius: 16 }}>
        <Txt>{example}</Txt>
        {!!translated('examples',example) && <Muted>{translated('examples',example)}</Muted>}
        <Row><Listen text={example} /></Row>
      </View>)}
      {glosses.filter(g => g.lesson).map(g => <View key={g.sentence} style={{gap:6}}>
        <Txt>{g.sentence}</Txt>
        <Muted>{g.lo} · {g.th}</Muted>
        <Btn onPress={() => go('lesson/' + g.lesson.id)}>{t(...g.lesson.title)}</Btn>
      </View>)}
      {[
        [t('ຄຳທີ່ໃຊ້ນຳກັນ', 'Common phrases'), w.phrases],
        [t('ຄຳຮ່ວມຮາກ', 'Word family'), w.family],
        [t('ຄຳຄວາມໝາຍຄ້າຍກັນ', 'Similar words'), w.synonyms],
        [t('ຄຳກົງກັນຂ້າມ', 'Opposites'), w.opposites],
      ].map(([label, values]) => values.length > 0 && <View key={label}>
        <Muted>{label}</Muted><Txt>{values.join(' · ')}</Txt>
      </View>)}
    </>}
  </Card>
}

function Round({ session, close, words }) {
  const { state, t, p, save, activity } = useStudy()
  const { deck, spelling, index, value, result } = session
  const missed = session.missed.map(id => words.get(id)).filter(Boolean)
  const item = deck[index]
  function update(changes) {
    state.wordRound = { ...session, ...changes }
    save('wordRound')
  }
  if (!item) return <Card>
    <Txt bold size={24}>{t('ຄະແນນ', 'Score')} · {deck.length - missed.length} / {deck.length}</Txt>
    {missed.map(w => <View key={w.id}><Txt bold>{w.word}</Txt><Muted>{w.meanings[0]}</Muted></View>)}
    <Row>
      {!!missed.length && <Btn primary onPress={() => close(missed)}>{t('ຝຶກຄຳທີ່ພາດ', 'Retry missed words')}</Btn>}
      <Btn onPress={() => close()}>{t('ກັບຄືນ', 'Back to words')}</Btn>
    </Row>
  </Card>
  const { options } = item
  const w = words.get(item.id)
  if (!w) return <Card>
    <Muted>{t('ບໍ່ພົບຄຳສັບ','Word unavailable in this edition.','ไม่พบคำในคลังรุ่นนี้')}</Muted>
    <Btn onPress={() => close()}>{t('ກັບຄືນ', 'Back to words')}</Btn>
  </Card>
  function check(answer) {
    if (result !== null) return
    const correct = spellingMatches(w.word, answer)
    update({value:answer,result:correct, missed:correct ? session.missed : [...session.missed, w.id]})
    state.words[w.id] = markWord(state.words[w.id], correct)
    activity('Vocabulary', Number(correct), 1, true)
    save('words')
  }
  return <Card>
    <Row>
      <Muted>{index + 1} / {deck.length} · {w.level} · {topicName(t, w.topic)}</Muted>
      <Btn onPress={() => close()}>{t('ອອກ', 'End practice')}</Btn>
    </Row>
    <Bar value={index + Number(result !== null)} total={deck.length} />
    <Txt bold size={22}>{w.meanings[0]}</Txt>
    {studyDay()-state.words[w.id]?.last>=7 && w.examples[1] && <Muted>{w.examples[1].split(/\b/).map(s=>s.toLowerCase().startsWith(w.word.toLowerCase())?'___':s).join('')}</Muted>}
    {spelling ? <>
      <Row><Listen text={w.word}>{t('ຟັງຄຳສັບ', 'Hear the word')}</Listen></Row>
      <Input label={t('ພິມຄຳທີ່ໄດ້ຍິນ', 'Spell the word')} value={value}
        autoCorrect={false} autoCapitalize="none" editable={result === null}
        onChangeText={value => update({value})} onSubmitEditing={() => value.trim() && check(value)} />
      {result === null && <Row>
        <Btn primary disabled={!value.trim()} onPress={() => check(value)}>{t('ກວດຄຳຕອບ', 'Check')}</Btn>
        <Btn onPress={() => check('')}>{t('ຂ້າມ', 'Skip')}</Btn>
      </Row>}
    </> : options.map(option => <Btn key={option} selected={value === option}
      disabled={result !== null} onPress={() => check(option)}>{option}</Btn>)}
    {result !== null && <>
      <View accessibilityLiveRegion="polite" style={{ padding: 16, borderRadius: 16, backgroundColor: p.tint, gap: 6 }}>
        <Txt color={p.brand} bold>{result ? t('ຖືກຕ້ອງ', 'Correct') : t('ຄຳຕອບ', 'Answer')} · {w.word}</Txt>
        <Txt>{w.examples[0]}</Txt>
      </View>
      <Row>
        <Btn primary onPress={() => { stop(); update({ index:index+1, value:'', result:null }) }}>
          {index + 1 === deck.length ? t('ເບິ່ງຜົນ', 'See score') : t('ຕໍ່ໄປ', 'Next')}
        </Btn>
        <Listen text={w.word} /><SaveWord word={w} />
      </Row>
    </>}
  </Card>
}

export default function Words({ mode }) {
  const { t, state, p, save } = useStudy()
  const [words, setWords] = useState(null)
  const [starter,setStarter]=useState(null)
  const [attempt, setAttempt] = useState(0)
  const { view, remember, saving } = useStudy()
  const [expanded,setExpanded] = useState(!!view.expanded)
  const [filters, setFilters] = useState(view.filters || (mode === 'due' ? {...initial,mode} : initial))
  const [showTopics, setShowTopics] = useState(false)
  const [limit, setLimit] = useState(view.limit || 12)
  const session = state.wordRound
  const available=words || starter
  const matches = React.useMemo(()=>available && !session ? selectWords(available,state.words,{...filters,revisions:state.revisions}):[],
    [available,session,filters,state.revisions.length,saving.at])
  useEffect(()=>{
    if (!words || session || !filters.query.trim() || matches.length) return
    const timer=setTimeout(()=>{
      if(!selectWords(words,{}, {query:filters.query,revisions:state.revisions}).length)saving.noResults++
    },800)
    return ()=>clearTimeout(timer)
  },[filters.query,words,session,matches.length])
  const byId = React.useMemo(() => new Map((words || []).map(w => [w.id,w])), [words])
  function setSession(next) {
    state.wordRound = next
    save('wordRound')
  }
  useEffect(() => {
    let live = true
    if (!session) loadStarter().then(data=>{if(live && data)setStarter(dictionary(data).list)}).catch(()=>{})
    loadWords().then(data => { if (live) setWords(dictionary(data).list) }).catch(() => { if (live) setWords(false) })
    return () => { live = false; stop() }
  }, [attempt])
  if (words === false) return <Card>
    <Txt>{t('ໂຫຼດຄັງຄຳສັບບໍ່ໄດ້', 'Could not load the word bank.')}</Txt>
    <Btn onPress={() => { setWords(null); setAttempt(attempt + 1) }}>{t('ລອງໃໝ່', 'Try again')}</Btn>
  </Card>
  if (!available || (!words && session)) return <Muted>{t('ກຳລັງໂຫຼດຄຳສັບ…', 'Loading words…')}</Muted>
  const stats = wordStats(state.words)
  const { wordGoal } = state.preferences
  function update(change) {
    const next = {...filters,...change}
    remember({filters:next,limit:12,y:0})
    setFilters(next)
    setLimit(12)
  }
  function start(list, spelling) {
    stop()
    const deck = list.map(word => ({ id:word.id, options: spelling ? [] : choicesFor(word, words) }))
    setSession({ deck, spelling, index:0, value:'', result:null, missed:[] })
  }
  if (session) return <Round words={byId}
    session={session} close={retry => {
      stop()
      if (retry) {
        start(retry, session.spelling)
      } else setSession(null)
    }} />

  const recalled=available.filter(w=>state.words[w.id]?.recalledAt!=null)
  const count = [filters.topic,filters.level,filters.mode].filter(Boolean).length
  const excluded = !matches.length && count && selectWords(available,{}, {query:filters.query,revisions:state.revisions}).length>0
  return <>
    <Heading title={t('ຄັງຄຳສັບ', 'Word bank')} />
    <Card>
      <Input label={t('ຄົ້ນຫາຄຳ ຫຼື ວະລີ', 'Find a word or phrase')} value={filters.query}
        autoCapitalize="none" onChangeText={query => update({ query })} />
      <Row>
        <Btn selected={expanded || count>0} icon={expanded?ChevronUp:ChevronDown} onPress={()=>{remember({expanded:!expanded});setExpanded(!expanded)}}>
          {t('ຕົວກອງ','Filters','ตัวกรอง')} · {count}
        </Btn>
        <Muted accessibilityLiveRegion="polite">{matches.length} {t('ຄຳ',matches.length===1?'word':'words','คำ')}</Muted>
      </Row>
      {expanded && <>
      <Row>{['', ...levels].map(level => <Btn key={level} selected={level === filters.level}
        onPress={() => update({ level })}>{level || t('ທຸກລະດັບ', 'All levels')}</Btn>)}</Row>
      <Row>
        <Btn selected={showTopics || !!filters.topic} icon={showTopics ? ChevronUp : ChevronDown}
          onPress={() => setShowTopics(!showTopics)}>{filters.topic ? topicName(t, filters.topic) : t('ຫົວຂໍ້', 'Topics')}</Btn>
        <Btn selected={filters.mode === 'saved'} icon={Bookmark} onPress={() => update({ mode: filters.mode === 'saved' ? '' : 'saved' })}>
          {t('ບັນທຶກ', 'Saved')} · {stats.saved}
        </Btn>
        <Btn selected={filters.mode === 'due'} onPress={() => update({ mode: filters.mode === 'due' ? '' : 'due' })}>
          {t('ຕ້ອງທວນ', 'Due')} · {stats.due}
        </Btn>
        <Btn selected={filters.mode === 'missed'} onPress={() => update({ mode: filters.mode === 'missed' ? '' : 'missed' })}>
          {t('ຜິດຢ່າງໜ້ອຍ 2 ຄັ້ງ', 'Missed twice or more', 'ผิดอย่างน้อย 2 ครั้ง')}
        </Btn>
        <Btn onPress={() => { update({...initial,query:filters.query}); setShowTopics(false) }}>{t('ລ້າງຕົວກອງ', 'Clear filters')}</Btn>
      </Row>
      {showTopics && <Row>{['', ...Object.keys(topics)].map(topic => <Btn key={topic}
        selected={filters.topic === topic} onPress={() => { update({ topic }); setShowTopics(false) }}>
        {topic ? topicName(t, topic) : t('ທຸກຫົວຂໍ້', 'All topics')}
      </Btn>)}</Row>}
      </>}
    </Card>
    {!words && <Muted>{t('ກຳລັງໂຫຼດຄັງຄຳສັບ…', 'Loading words…')}</Muted>}
    {words && !matches.length && <Muted>{excluded ? t('ຕົວກອງຕັດທຸກຄຳ','No words match these filters.','ตัวกรองตัดผลลัพธ์ทั้งหมด') : t('ບໍ່ພົບຄຳ','No matching word. Check the spelling.','ไม่พบคำ ลองตรวจการสะกด')}</Muted>}
    {matches[0] && <Entry key={matches[0].id} word={matches[0]} />}
    <Card>
      <Muted>{t('ເປົ້າໝາຍຄຳສັບມື້ນີ້', 'Daily word goal')} · {stats.today} / {wordGoal}</Muted>
      {!!recalled.length && <Muted>{t('ຈື່ໄດ້ຫຼັງ 7 ມື້','Remembered after 7+ days','จำได้หลังเว้นอย่างน้อย 7 วัน')} · {recalled.filter(w=>state.words[w.id].retained).length}/{recalled.length} · {recalled.filter(w=>state.words[w.id].retained).map(w=>w.word).join(', ')}</Muted>}
      <Bar value={Math.min(stats.today,wordGoal)} total={wordGoal} />
      <Row>
        <Btn primary icon={ListChecks} disabled={!words || !matches.length} onPress={() => start(practiceDeck(matches, state.words), false)}>
          {t('ເລືອກຄຳຕອບ', 'Word quiz')}
        </Btn>
        <Btn icon={Pencil} disabled={!words || !matches.length} onPress={() => start(practiceDeck(matches, state.words), true)}>
          {t('ຝຶກສະກົດຄຳ', 'Spelling')}
        </Btn>
      </Row>
    </Card>
    <Row>
      <Muted onPress={() => Linking.openURL('https://github.com/designfuchen/word-atlas')} accessibilityRole="link">
        Word Atlas contributors（词光） · English selection ↗
      </Muted>
      <Muted onPress={() => Linking.openURL('https://creativecommons.org/licenses/by/4.0/')} accessibilityRole="link">CC BY 4.0 ↗</Muted>
    </Row>
    {matches.slice(1, limit).map(w => <Entry key={w.id} word={w} />)}
    {matches.length > limit && <Btn onPress={() => {setLimit(limit+12); remember({limit:limit+12})}}>{t('ເບິ່ງເພີ່ມ', 'Show more words')}</Btn>}
  </>
}
