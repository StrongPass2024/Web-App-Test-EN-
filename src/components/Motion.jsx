import { light } from './theme'
import React, { createContext, useContext, useEffect, useLayoutEffect, useState } from 'react'
import { AccessibilityInfo, Animated, Easing, Modal, Platform, Pressable, StyleSheet, View } from 'react-native'

const MotionAllowed = createContext(false)
const nativeDriver = Platform.OS !== 'web'
const easeOut = Easing.out(Easing.cubic)
export function MotionProvider({ children }) {
  const [allowed, allow] = useState(false)
  useEffect(() => {
    let awaitingInitial = true
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (reduced) => {
      awaitingInitial = false
      allow(!reduced)
    })
    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduced) => {
        if (awaitingInitial) allow(!reduced)
      })
      .catch(() => {})
    return () => {
      awaitingInitial = false
      sub?.remove()
    }
  }, [])
  return <MotionAllowed.Provider value={allowed}>{children}</MotionAllowed.Provider>
}

// Keep the same view mounted when the target changes so text fields and controls retain focus.
export function useMotionValue(
  target,
  { from, initial, replay, duration = 290, delay = 0, layout = false } = {},
) {
  const allowed = useContext(MotionAllowed)
  // "initial" only applies on mount. Subsequent progress changes animate from the current value.
  const [value] = useState(() => new Animated.Value(allowed ? (from ?? initial ?? target) : target))
  useLayoutEffect(() => {
    if (!allowed) {
      value.setValue(target)
      return
    }
    if (from !== undefined) value.setValue(from)
    const animation = Animated.timing(value, {
      toValue: target,
      duration,
      delay,
      easing: easeOut,
      useNativeDriver: nativeDriver && !layout,
      isInteraction: false,
    })
    animation.start()
    return () => animation.stop()
  }, [value, allowed, target, from, replay, duration, delay, layout])
  return value
}

export function PageEntrance({ children, style }) {
  // The web stylesheet staggers only the first few sections, even in long catalogs.
  if (Platform.OS === 'web') return <View nativeID="folio-page" style={style}>{children}</View>
  return <Reveal style={style}>{children}</Reveal>
}

export function Reveal({ children, replay, delay, kind = 'rise', style, ...props }) {
  const v = useMotionValue(1, { from: 0, replay, delay, duration: kind === 'detail' ? 210 : 290 })
  const range = (a, b) => v.interpolate({ inputRange: [0, 1], outputRange: [a, b] })
  const transform =
    kind === 'pop'
      ? [{ scale: range(0.86, 1) }]
      : kind === 'book'
        ? [
            { translateY: range(14, 0) },
            {
              rotate: v.interpolate({
                inputRange: [0, 0.7, 1],
                outputRange: ['-6deg', '1deg', '0deg'],
              }),
            },
          ]
        : kind === 'slide'
          ? [{ translateX: range(15, 0) }]
          : [{ translateY: range(kind === 'detail' ? 6 : 12, 0) }]
  return (
    <Animated.View {...props} style={[style, { transform }]}>
      {children}
    </Animated.View>
  )
}

export function Drawer({ open, onClose, children }) {
  const allowed = useContext(MotionAllowed)
  const [visible, setVisible] = useState(open)
  const [progress] = useState(() => new Animated.Value(0))
  useLayoutEffect(() => {
    if (!allowed || (!open && !visible)) {
      progress.setValue(open ? 1 : 0)
      setVisible(open)
      return
    }
    if (!visible) {
      setVisible(true)
      return
    }
    const animation = Animated.timing(progress, {
      toValue: open ? 1 : 0, duration: open ? 260 : 170,
      easing: open ? easeOut : Easing.in(Easing.quad), useNativeDriver: nativeDriver,
    })
    animation.start(({ finished }) => {
      if (finished && !open) setVisible(false)
    })
    return () => animation.stop()
  }, [allowed, open, visible, progress])

  if (!visible) return null
  return (
    <Modal transparent visible animationType="none" onRequestClose={onClose}
      supportedOrientations={['portrait', 'landscape', 'landscape-left', 'landscape-right']}>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: progress, backgroundColor: light.scrim }]}>
        <Pressable accessible={false} focusable={false} tabIndex={-1} aria-hidden
          importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>
      <Animated.View pointerEvents={open ? 'auto' : 'none'} style={{
        flex: 1, width: '86%', maxWidth: 300,
        transform: [{ translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [-300, 0] }) }],
      }}>
        {children}
      </Animated.View>
    </Modal>
  )
}

export function FlipSurface({ back, frontFace, backFace, color }) {
  const v = useMotionValue(back ? 1 : 0, { duration: 340 })
  return (
    <View pointerEvents="none" style={{ borderRadius: 16, overflow: 'hidden' }}>
      {[frontFace, backFace].map((face, i) => {
        const visible = back === Boolean(i)
        const angle = v.interpolate({
          inputRange: [0, 1],
          outputRange: i ? ['-180deg', '0deg'] : ['0deg', '180deg'],
        })
        const opacity = v.interpolate({
          inputRange: [0, 0.499, 0.501, 1],
          outputRange: i ? [0, 0, 1, 1] : [1, 1, 0, 0],
        })
        return (
          <Animated.View
            key={i}
            accessibilityElementsHidden={!visible}
            importantForAccessibility={visible ? 'auto' : 'no-hide-descendants'}
            aria-hidden={!visible}
            style={[
              !visible && StyleSheet.absoluteFill,
              {
                minHeight: 136,
                padding: 12,
                gap: 10,
                borderRadius: 16,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: color,
                backfaceVisibility: 'hidden',
                opacity,
                transform: [{ perspective: 950 }, { rotateY: angle }],
              },
            ]}
          >
            {face}
          </Animated.View>
        )
      })}
    </View>
  )
}

const petals = [
  [-17, -12, light.accent],
  [1, -21, light.sparkle],
  [17, -12, light.success],
  [21, 7, light.roseInk],
  [-17, 10, light.sparkle],
]
export function Achievement({ children }) {
  const v = useMotionValue(1, { from: 0, duration: 620 })
  return (
    <View style={{ width: 52, height: 52, alignItems: 'center', justifyContent: 'center' }}>
      {petals.map(([x, y, color], i) => (
        <Animated.View
          key={i}
          pointerEvents="none"
          accessible={false}
          style={{
            position: 'absolute',
            width: 5,
            height: 7,
            borderRadius: 2,
            backgroundColor: color,
            opacity: v.interpolate({ inputRange: [0, 0.18, 0.75, 1], outputRange: [0, 1, 0.8, 0] }),
            transform: [
              {
                translateX: v.interpolate({ inputRange: [0, 1], outputRange: [x * 0.4, x * 1.48] }),
              },
              {
                translateY: v.interpolate({ inputRange: [0, 1], outputRange: [y * 0.4, y * 1.45] }),
              },
              { rotate: i * 48 + 'deg' },
            ],
          }}
        />
      ))}
      <Animated.View
        style={{
          transform: [
            { scale: v.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0.76, 1.1, 1] }) },
          ],
        }}
      >
        {children}
      </Animated.View>
    </View>
  )
}

export function VoiceActivity({ active, color }) {
  const allowed = useContext(MotionAllowed)
  const [phase] = useState(() => new Animated.Value(0))
  useEffect(() => {
    phase.setValue(0)
    if (!active || !allowed) return
    const loop = Animated.loop(
      Animated.timing(phase, {
        toValue: 1,
        duration: 900,
        easing: Easing.linear,
        useNativeDriver: nativeDriver,
        isInteraction: false,
      }),
    )
    loop.start()
    return () => loop.stop()
  }, [allowed, active, phase])
  return (
    <View
      accessible={false}
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      style={{ flexDirection: 'row', height: 24, alignItems: 'center', gap: 3 }}
    >
      {[10, 17, 22, 14, 20, 12, 8].map((height, i) => {
        const low = i % 2 === 0 ? 0.44 : 1,
          high = i % 2 === 0 ? 1 : 0.44
        return (
          <Animated.View
            key={i}
            style={{
              width: 3,
              height,
              borderRadius: 3,
              backgroundColor: color,
              transform: [
                {
                  scaleY: phase.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: [low, high, low],
                  }),
                },
              ],
            }}
          />
        )
      })}
    </View>
  )
}
