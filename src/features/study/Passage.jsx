import {ListeningPlayer} from '../audio/Listening'
import React, { useEffect, useMemo, useState } from 'react'
import { Text, View } from 'react-native'
import { Btn, Row, Txt, Muted, useStudy } from '../../components/ui'
import { loadWords } from '../words/wordData'
import { passageParts, glossesFor } from '../words/glossary'
import { SaveWord } from '../words/Words'

export default function Passage({ lesson }) {
  const { p, t, state, save } = useStudy()
  const [words, setWords] = useState([])
  const record=state.learning[lesson.id]
  const index=lesson.sentences[record?.sentence]?record.sentence:0
  const [listen,toggle]=useState(false)
  const [pick, setPick] = useState(null)
  useEffect(() => {
    let live = true
    loadWords().then(list => { if (live) setWords(list) }).catch(() => { /* inline lesson notes remain available */ })
    return () => { live = false }
  }, [])
  const parts = useMemo(() => passageParts(lesson, words), [lesson, words])
  const selected = parts[pick]
  const gloss = selected?.gloss || glossesFor(selected?.word?.word).find(g => !g.lesson)
  return <>
    <Muted>{t('ແຕະຄຳສີມ່ວງເພື່ອເບິ່ງຄວາມໝາຍ', 'Select a purple word to see its meaning.', 'แตะคำสีม่วงเพื่อดูความหมาย')}</Muted>
    <Txt>{parts.map(({ text, word, gloss }, i) => word || gloss
      ? <Text key={i} accessibilityRole="button" onPress={() => setPick(i === pick ? null : i)}
        style={{color:p.brand, textDecorationLine: gloss || pick === i ? 'underline' : 'none'}}>{text}</Text>
      : text)}</Txt>
    <Btn selected={listen} onPress={()=>toggle(!listen)}>{t('ຟັງແຕ່ລະປະໂຫຍກ','Listen sentence by sentence','ฟังทีละประโยค')} · {index+1}/{lesson.sentences.length}</Btn>
    {listen && <>
      <Row>{lesson.sentences.map((v,i)=><Btn key={i} selected={index===i} onPress={()=>{record.sentence=i;save('learning')}}>{i+1}</Btn>)}</Row>
      <Txt>{lesson.sentences[index]}</Txt>
      <ListeningPlayer key={index} text={lesson.sentences[index]}/>
    </>}
    {selected && <View accessibilityLiveRegion="polite" style={{padding:12, backgroundColor:p.tint, borderRadius:12, gap:6}}>
      <Txt bold>{selected.text}</Txt>
      {gloss && <Txt>{gloss.lo} · {gloss.th}</Txt>}
      <Txt>{gloss?.en || selected.word?.meanings[0]}</Txt>
      {selected.word && <SaveWord word={selected.word} />}
    </View>}
  </>
}
