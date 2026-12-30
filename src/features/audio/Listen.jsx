import React, { useEffect, useRef, useState } from 'react'
import { View } from 'react-native'
import * as Speech from 'expo-speech'
import { Headphones } from 'lucide-react-native'
import { Btn, Muted, useStudy } from '../../components/ui'

export const stop = () => Speech.stop().catch(() => {})

export default function Listen({ text, language, children }) {
  const { t, state } = useStudy()
  const [error, setError] = useState(false)
  const playing = useRef(false)
  useEffect(() => {
    setError(false)
    return () => {
      if (playing.current) stop()
      playing.current = false
    }
  }, [text])
  async function play() {
    setError(false)
    try {
      await stop()
      playing.current = true
      Speech.speak(text, {
        language: language || 'en-US', rate: 0.85,
        voice: language ? undefined : state.voice || undefined,
        onDone: () => { playing.current = false },
        onStopped: () => { playing.current = false },
        onError: () => { playing.current = false; setError(true) },
      })
    } catch { setError(true) }
  }
  return <View>
    <Btn icon={Headphones} onPress={play}>{children || t('ຟັງ', 'Listen', 'ฟังเสียง')}</Btn>
    {error && <Muted>{t('ເປີດສຽງບໍ່ໄດ້', 'Audio unavailable')}</Muted>}
  </View>
}
