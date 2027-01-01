import Feedback from '../../components/Feedback'
import { AnswerFeedback, AnswerOption } from '../../components/AnswerFeedback'
import { translation } from '../teacher/quality.js'
import React, { useEffect, useState } from 'react'
import { Linking, Pressable, TextInput, View, useWindowDimensions } from 'react-native'
import { ArrowUp, Bookmark, BookmarkCheck, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, ListChecks, Pencil, Search, SlidersHorizontal, X } from 'lucide-react-native'
import Listen, { stop } from '../audio/Listen'
import { Bar, Btn, Card, Input, LevelBadge, LevelFilter, Muted, Row, Txt, useStudy } from '../../components/ui'
import { Reveal } from '../../components/Motion'
import { loadStarter, loadWords } from './wordData'
import { dictionary, glossesFor } from './glossary'
import { formatMeaning, studyDay, choicesFor, markWord, practiceDeck, selectWords, spellingMatches, wordStats } from './wordPractice'

const topics = {
  daily: 'ຊີວິດປະຈຳວັນ', education: 'ການສຶກສາ', travel: 'ທ່ອງທ່ຽວ', work: 'ການເຮັດວຽກ',
  arts: 'ສິລະປະ', city: 'ເມືອງ', sport: 'ກິລາ', health: 'ສຸຂະພາບ', nature: 'ທຳມະຊາດ',
  environment: 'ສິ່ງແວດລ້ອມ', science: 'ວິທະຍາສາດ', technology: 'ເຕັກໂນໂລຊີ', media: 'ສື່',
  emotion: 'ອາລົມ', thinking: 'ຄວາມຄິດ', history: 'ປະຫວັດສາດ', government: 'ລັດຖະບານ',
  society: 'ສັງຄົມ', economy: 'ເສດຖະກິດ',
}
const topicName = (t, k) => t(topics[k], k[0].toUpperCase() + k.slice(1))
const initial = { query: '', level: '', topic: '', mode: '', letter: '' }
const pageSize = 20

export function SaveWord({ word, compact = false }) {
  const { t, state, save, p, ui } = useStudy()
  const record = state.words[word.id]
  const saved = !!record?.saved
  const label = saved ? t('ບັນທຶກແລ້ວ', 'Saved') : t('ບັນທຶກ', 'Save')
  const Icon = saved ? BookmarkCheck : Bookmark
  function toggle() {
    state.words[word.id] = { ...record, saved: !saved }
    save('words')
  }
  if (compact) return <Pressable accessibilityRole="button" accessibilityLabel={label + ' ' + word.word}
    accessibilityState={{selected:saved}} onPress={toggle}
    style={({pressed})=>({...ui.iconButton,alignItems:'center',justifyContent:'center',backgroundColor:pressed?p.tint:'transparent'})}>
    <Icon size={18} color={saved ? p.brand : p.dim} />
  </Pressable>
  return <Btn selected={saved} label={label + ' ' + word.word} icon={Icon} onPress={toggle}>{label}</Btn>
}

function Entry({ word: w, compact, first }) {
  const { t, p, ui, go, state, view, remember } = useStudy()
  const glosses = glossesFor(w.word)
  const changes = state.revisions.filter(r=>r.word===w.id && r.status==='published')
  const translated=(field,original)=>['lo','th'].map(lang=>translation(w,field,original,lang,changes)).filter(Boolean).join(' · ')
  const [open, setOpen] = useState(view.openWords?.[w.id] === true)
  const Icon = open ? ChevronUp : ChevronDown
  function meaningTranslation(original) {
    if (state.lang === 'en') return translated('meanings', original)
    const exact = translation(w, 'meanings', original, state.lang, changes)
    if (exact || original !== w.meanings[0]) return exact
    return glosses.find(g => g.sense == null && !g.lesson)?.[state.lang]
  }
  function bilingualSummary() {
    const labels = glosses.map(g => {
      const meaning = w.meanings[g.sense]
      if (!meaning) return g.lo + ' · ' + g.th
      const prefix = g.lesson ? '' : meaning.match(/^[a-z]+\.\s+/)?.[0] || ''
      return prefix + translated('meanings', meaning)
    })
    if (changes.length && !glosses.some(g => g.sense === 0)) labels.unshift(translated('meanings', w.meanings[0]))
    return labels.filter(Boolean).join('  /  ')
  }
  const summary = state.lang === 'en' ? bilingualSummary() : meaningTranslation(w.meanings[0])
  return <View style={{borderTopWidth:first?0:1,borderColor:p.line}}>
    <View style={{flexDirection:'row',alignItems:'center',backgroundColor:p.card}}>
      <Pressable accessibilityRole="button" aria-expanded={open}
        onPress={() => {remember({openWords:{...view.openWords,[w.id]:!open}});setOpen(!open)}}
        style={({pressed,hovered})=>({flex:1,minWidth:0,minHeight:ui.controlHeight,flexDirection:'row',alignItems:'center',
          gap:8,paddingLeft:ui.card.padding,paddingVertical:6,backgroundColor:pressed || hovered ? p.page : p.card})}>
        <View style={{flex:1,minWidth:0,flexDirection:compact?'column':'row',alignItems:compact?'stretch':'center',gap:compact?1:10}}>
          <View style={{flexDirection:'row',alignItems:'center',gap:10,width:compact?'100%':'30%'}}>
            <LevelBadge level={w.level} />
            <Txt size="subtitle" bold style={{flexShrink:1}}>{w.word}</Txt>
          </View>
          <View style={compact?{}:{flex:1,minWidth:0}}>
            {(state.lang !== 'en' || !compact || !summary || open) &&
              <Muted numberOfLines={open ? undefined : 1}>{formatMeaning(w.meanings[0])}</Muted>}
            {!!summary && <Txt color={p.accent} numberOfLines={open ? undefined : 1}>{summary}</Txt>}
          </View>
        </View>
        <View style={{ padding: 4, backgroundColor: open ? p.tint : 'transparent', borderRadius: 16 }}>
          <Icon size={17} color={open ? p.accent : p.dim}/>
        </View>
      </Pressable>
      <SaveWord word={w} compact/>
    </View>
    {open && <Reveal kind="detail" style={{padding:ui.card.padding,gap:10}}>
      <Muted>{topicName(t, w.topic)}</Muted>
      {w.meanings.slice(1).map((m, i) => <View key={i}>
        <Txt>{formatMeaning(m)}</Txt>
        {!!meaningTranslation(m) && <Txt color={p.accent}>{meaningTranslation(m)}</Txt>}
      </View>)}
      {w.uk && <Muted>UK {w.uk} · US {w.us}</Muted>}
      {glosses.filter(g=>g.en && !g.lesson).map(g=><View key={g.en}>
        <Txt bold>{formatMeaning(g.en)} · <Txt bold color={p.accent}>{g.lo} · {g.th}</Txt></Txt>
        {g.sentence && <><Txt>{g.sentence}</Txt><Txt size="label" color={p.accent}>{g.lao}{'\n'}{g.thai}</Txt></>}
      </View>)}
      <Row><Listen text={w.word} language="en-GB">UK</Listen><Listen text={w.word} language="en-US">US</Listen></Row>
      {w.examples.map((example, i) => <View key={i} style={{ ...ui.card, gap: 8, backgroundColor: p.page, borderWidth: 1, borderColor: p.line }}>
        <Txt>{example}</Txt>
        {!!translated('examples',example) && <Txt size="label" color={p.accent}>{translated('examples',example)}</Txt>}
        <Row><Listen text={example} /></Row>
      </View>)}
      {glosses.filter(g => g.lesson).map(g => <View key={g.sentence} style={{gap:6}}>
        <Txt>{g.sentence}</Txt>
        <Txt size="label" color={p.accent}>{g.lo} · {g.th}</Txt>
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
      <Feedback id={'word/'+w.id}/>
    </Reveal>}
  </View>
}

function Round({ session, close, words }) {
  const { state, t, save, activity } = useStudy()
  const { deck, spelling, index, value, result } = session
  const missed = session.missed.map(id => words.get(id)).filter(Boolean)
  const item = deck[index]
  function update(changes) {
    state.wordRound = { ...session, ...changes }
    save('wordRound')
  }
  if (!item) return <Card>
    <Txt bold size="section">{t('ຄະແນນ', 'Score')} · {deck.length - missed.length} / {deck.length}</Txt>
    <Row>
      {!!missed.length && <Btn primary onPress={() => close(missed)}>{t('ຝຶກຄຳທີ່ພາດ', 'Retry missed words')}</Btn>}
      <Btn onPress={() => close()}>{t('ກັບຄືນ', 'Back to words')}</Btn>
    </Row>
    {deck.map(({ id, response }, i) => {
      const word = words.get(id)
      if (!word) return null
      const ok = !session.missed.includes(id)
      return <View key={id} style={{ gap: 6 }}>
        <Txt bold>{i + 1}. {formatMeaning(word.meanings[0])}</Txt>
        <AnswerFeedback ok={ok} value={ok ? word.word :
          response ?? t('ບໍ່ມີຄຳຕອບທີ່ບັນທຶກໄວ້','Answer not recorded','ไม่มีคำตอบที่บันทึกไว้')} answer={word.word} />
      </View>
    })}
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
    update({
      value: answer, result: correct,
      missed: correct ? session.missed : [...session.missed, w.id],
      deck: correct ? deck : deck.map((card, i) => i === index ? { ...card, response: answer } : card),
    })
    state.words[w.id] = markWord(state.words[w.id], correct)
    activity('Vocabulary', Number(correct), 1, true)
    save('words')
  }
  return <Card>
    <Row>
      <LevelBadge level={w.level} />
      <Muted>{index + 1} / {deck.length} · {topicName(t, w.topic)}</Muted>
      <Btn onPress={() => close()}>{t('ອອກ', 'End practice')}</Btn>
    </Row>
    <Bar value={index + Number(result !== null)} total={deck.length} />
    <Reveal kind="slide" replay={index}><Txt bold size="section">{formatMeaning(w.meanings[0])}</Txt></Reveal>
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
    </> : options.map(option => <AnswerOption key={option} selected={value === option}
      checked={result !== null} correct={spellingMatches(w.word, option)}
      disabled={result !== null} onPress={() => check(option)}>{option}</AnswerOption>)}
    {result !== null && <>
      <Reveal kind="detail" style={{ gap: 6 }}>
        {spelling && <AnswerFeedback ok={result} value={value} answer={w.word} />}
        <Txt>{w.examples[0]}</Txt>
      </Reveal>
      <Row>
        <Btn primary onPress={() => { stop(); update({ index:index+1, value:'', result:null }) }}>
          {index + 1 === deck.length ? t('ເບິ່ງຜົນ', 'See score') : t('ຕໍ່ໄປ', 'Next')}
        </Btn>
        <Listen text={w.word} /><SaveWord word={w} />
      </Row>
    </>}
  </Card>
}

function PageControls({ page, total, jump }) {
  const { t, p, ui } = useStudy()
  if (total < 2) return null
  const arrow = (Icon, label, to) => {
    const disabled = to < 1 || to > total
    return <Pressable accessibilityRole="button" accessibilityLabel={label}
      disabled={disabled} accessibilityState={{disabled}} onPress={()=>jump(to)}
      style={({pressed})=>({...ui.iconButton,justifyContent:'center',alignItems:'center',
        backgroundColor:pressed?p.tint:'transparent',opacity:disabled?0.35:1})}>
      <Icon size={19} color={p.brand}/>
    </Pressable>
  }
  return <View style={{flexDirection:'row',alignItems:'center'}}>
    {arrow(ChevronLeft,t('ໜ້າກ່ອນ','Previous page','หน้าก่อน'),page-1)}
    <Txt bold size="label">{page} / {total}</Txt>
    {arrow(ChevronRight,t('ໜ້າຕໍ່ໄປ','Next page','หน้าถัดไป'),page+1)}
  </View>
}

export default function Words({ mode, scrollToTop }) {
  const { t, state, p, ui, save, view, remember, saving } = useStudy()
  const { width } = useWindowDimensions()
  const large = state.preferences.largeText
  const compact = width < 720 || large
  const [words, setWords] = useState(null)
  const [starter,setStarter]=useState(null)
  const [attempt, setAttempt] = useState(0)
  const [expanded,setExpanded] = useState(!!view.expanded)
  const [filters, setFilters] = useState(view.filters || (mode === 'due' ? {...initial,mode} : initial))
  const [showTopics, setShowTopics] = useState(false)
  const [alphabet, setAlphabet] = useState(false)
  const [current, setCurrent] = useState(view.wordPage || 1)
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
  function jump(page) {
    remember({wordPage:page,y:0})
    setCurrent(page)
    scrollToTop()
  }
  function update(change) {
    const next = {...filters,...change}
    remember({filters:next})
    setFilters(next)
    jump(1)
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
  const count = [filters.topic,filters.level,filters.mode,filters.letter].filter(Boolean).length
  const excluded = !matches.length && count && selectWords(available,{}, {query:filters.query,revisions:state.revisions}).length>0
  const pages = Math.ceil(matches.length / pageSize)
  const page = Math.max(1,Math.min(current,pages))
  const pageControls = <PageControls page={page} total={pages} jump={jump}/>
  const searchLabel = t('ຄົ້ນຫາຄຳ ຫຼື ວະລີ', 'Find a word or phrase')
  const clearFilters = () => { update({...initial,query:filters.query}); setShowTopics(false) }
  return <View style={{gap:ui.page.gap}}>
    <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:6}}>
      <Txt accessibilityRole="header" bold size="title">{t('ຄັງຄຳສັບ', 'Word bank')}</Txt>
      <Row>
        <Btn primary icon={compact?null:ListChecks} disabled={!words || !matches.length} onPress={() => start(practiceDeck(matches, state.words), false)}>
          {t('ເລືອກຄຳຕອບ', 'Word quiz')}
        </Btn>
        <Btn icon={compact?null:Pencil} disabled={!words || !matches.length} onPress={() => start(practiceDeck(matches, state.words), true)}>
          {t('ຝຶກສະກົດຄຳ', 'Spelling')}
        </Btn>
      </Row>
    </View>
    <View style={{flexDirection:large?'column':'row',gap:8}}>
      <View dataSet={{ searchField: 'true' }} style={{flex:large?undefined:1,minWidth:0,flexDirection:'row',alignItems:'center',paddingLeft:12,
        borderColor:p.line,borderWidth:1,borderRadius:ui.controlRadius,backgroundColor:p.card}}>
        <Search size={18} color={p.dim}/>
        <TextInput accessibilityLabel={searchLabel} placeholder={searchLabel} placeholderTextColor={p.dim}
          autoCapitalize="none" autoCorrect={false} returnKeyType="search" value={filters.query}
          onChangeText={query=>{setAlphabet(false);update({query,letter:''})}}
          style={{flex:1,minWidth:0,minHeight:ui.controlHeight-2,paddingHorizontal:8,paddingVertical:4,color:p.ink,...ui.fieldText}}/>
        {!!filters.query && <Pressable accessibilityRole="button" accessibilityLabel={t('ລ້າງຄຳຄົ້ນ','Clear search','ล้างคำค้น')}
          onPress={()=>update({query:''})} style={{...ui.iconButton,alignItems:'center',justifyContent:'center'}}>
          <X size={17} color={p.dim}/>
        </Pressable>}
      </View>
      <Btn selected={expanded || count>0} icon={SlidersHorizontal}
        onPress={()=>{remember({expanded:!expanded});setExpanded(!expanded);setAlphabet(false)}}>
        {t('ຕົວກອງ','Filters','ตัวกรอง')} · {count}
      </Btn>
    </View>
    {expanded && <Card>
      <LevelFilter value={filters.level} onChange={level => update({level})} />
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
        <Btn onPress={clearFilters}>{t('ລ້າງຕົວກອງ', 'Clear filters')}</Btn>
      </Row>
      {showTopics && <Row>{['', ...Object.keys(topics)].map(topic => <Btn key={topic}
        selected={filters.topic === topic} onPress={() => { update({ topic }); setShowTopics(false) }}>
        {topic ? topicName(t, topic) : t('ທຸກຫົວຂໍ້', 'All topics')}
      </Btn>)}</Row>}
    </Card>}
    <View style={{flexDirection:'row',alignItems:'center',flexWrap:'wrap',justifyContent:'space-between',gap:4}}>
      <Row>
        <Btn selected={alphabet || !!filters.letter} icon={alphabet?ChevronUp:ChevronDown}
          onPress={()=>setAlphabet(!alphabet)}>{filters.letter || 'A–Z'}</Btn>
        <Muted size="label" accessibilityLiveRegion="polite">{matches.length} {t('ຄຳ',matches.length===1?'word':'words','คำ')}</Muted>
      </Row>
      {pageControls}
    </View>
    {alphabet && <Row>
      {['', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(letter=><Btn key={letter} selected={filters.letter===letter}
        onPress={()=>{update({letter,query:''});setAlphabet(false)}}>
        {letter || t('ທັງໝົດ','All')}
      </Btn>)}
    </Row>}
    {!words && <Muted>{t('ກຳລັງໂຫຼດຄັງຄຳສັບ…', 'Loading words…')}</Muted>}
    {words && !matches.length && <Muted>{excluded ? t('ຕົວກອງຕັດທຸກຄຳ','No words match these filters.','ตัวกรองตัดผลลัพธ์ทั้งหมด') : t('ບໍ່ພົບຄຳ','No matching word. Check the spelling.','ไม่พบคำ ลองตรวจการสะกด')}</Muted>}
    {!!excluded && !expanded && <Btn onPress={clearFilters}>{t('ລ້າງຕົວກອງ', 'Clear filters')}</Btn>}
    {!!matches.length && <View dataSet={{card:'true'}} style={{backgroundColor:p.card,borderWidth:1,borderColor:p.line,borderRadius:ui.card.borderRadius,overflow:'hidden'}}>
      {matches.slice((page-1)*pageSize,page*pageSize).map((w,i)=>
        <Entry key={w.id} word={w} compact={compact} first={i===0}/>)}
    </View>}
    {matches.length > 5 && <View style={{flexDirection:'row',flexWrap:'wrap',alignItems:'center',justifyContent:'space-between'}}>
      <Btn icon={ArrowUp} onPress={scrollToTop}>{t('ກັບໄປເທິງ','Back to top','กลับด้านบน')}</Btn>
      {pageControls}
    </View>}
    <Card>
      <Muted>{t('ເປົ້າໝາຍຄຳສັບມື້ນີ້', 'Daily word goal')} · {stats.today} / {wordGoal}</Muted>
      {!!recalled.length && <Muted>{t('ຈື່ໄດ້ຫຼັງ 7 ມື້','Remembered after 7+ days','จำได้หลังเว้นอย่างน้อย 7 วัน')} · {recalled.filter(w=>state.words[w.id].retained).length}/{recalled.length} · {recalled.filter(w=>state.words[w.id].retained).map(w=>w.word).join(', ')}</Muted>}
      <Bar value={Math.min(stats.today,wordGoal)} total={wordGoal} />
    </Card>
    <Row>
      <Muted onPress={() => Linking.openURL('https://github.com/designfuchen/word-atlas')} accessibilityRole="link">
        Word Atlas contributors（词光） · English selection ↗
      </Muted>
      <Muted onPress={() => Linking.openURL('https://creativecommons.org/licenses/by/4.0/')} accessibilityRole="link">CC BY 4.0 ↗</Muted>
    </Row>
  </View>
}
