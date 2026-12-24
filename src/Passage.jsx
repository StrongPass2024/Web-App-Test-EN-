import React, { useEffect, useMemo, useState } from 'react'
import { Text, View } from 'react-native'
import { Txt, Muted, useStudy } from './ui'
import { loadWords } from './wordData'
import { passageParts, translations } from './glossary'
import { SaveWord } from './Words'

export default function Passage({ lesson }) {
  const { p, t } = useStudy()
  const [words, setWords] = useState([])
  const [pick, setPick] = useState(null)
  useEffect(() => {
    let live = true
    loadWords().then(list => { if (live) setWords(list) }).catch(() => { /* inline lesson notes remain available */ })
    return () => { live = false }
  }, [])
  const parts = useMemo(() => passageParts(lesson, words), [lesson, words])
  const selected = parts[pick]
  const gloss = selected?.gloss || translations.get(selected?.word?.word)?.find(g => !g.lesson)
  return <>
    <Muted>{t('ແຕະຄຳສີມ່ວງເພື່ອເບິ່ງຄວາມໝາຍ', 'Select a purple word to see its meaning.', 'แตะคำสีม่วงเพื่อดูความหมาย')}</Muted>
    <Txt>{parts.map(({ text, word, gloss }, i) => word || gloss
      ? <Text key={i} accessibilityRole="button" onPress={() => setPick(i === pick ? null : i)}
        style={{color:p.brand, textDecorationLine: gloss || pick === i ? 'underline' : 'none'}}>{text}</Text>
      : text)}</Txt>
    {selected && <View accessibilityLiveRegion="polite" style={{padding:12, backgroundColor:p.tint, borderRadius:14, gap:6}}>
      <Txt bold>{selected.text}</Txt>
      {gloss && <Txt>{gloss.lo} · {gloss.th}</Txt>}
      <Txt>{gloss?.en || selected.word?.meanings[0]}</Txt>
      {selected.word && <SaveWord word={selected.word} />}
    </View>}
  </>
}
