import { useEffect, useState } from 'react'
import { Platform } from 'react-native'

export const audioUrl = file => new URL('audio/listening/' + file, window.location.href).href

export function useAudioManifest() {
  const [manifest, setManifest] = useState({})
  useEffect(() => {
    if (Platform.OS !== 'web') return
    const controller = new AbortController()
    fetch(audioUrl('manifest.json'), { signal: controller.signal, cache: 'no-store' })
      .then(response => response.ok ? response.json() : {})
      .then(setManifest).catch(() => {})
    return () => controller.abort()
  }, [])
  return manifest
}
