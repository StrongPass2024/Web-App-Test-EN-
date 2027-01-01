import React from 'react'
import { Animated, Platform, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { useMotionValue } from '../components/Motion'
import { Txt, useStudy } from '../components/ui'

export function MobileTabs({ tabs, selected }) {
  const { state } = useStudy()
  const { width, height } = useWindowDimensions()
  const current = ['path/reading', 'grammar'].includes(selected) ? 'courses' : selected
  const large = state.preferences.largeText
  const barWidth = Math.min(width - 20, large ? 720 : 540)
  const rows = large && barWidth < 570 ? [tabs.slice(0, 3), tabs.slice(3)] : [tabs]

  return (
    <View style={{
      width: barWidth, alignSelf: 'center', marginTop: 6,
      marginBottom: Platform.OS === 'ios' ? 24 : 8,
    }}>
      {rows.map(row => (
        <TabRow key={row[0][0]} tabs={row} current={current} width={barWidth} compact={height < 500 || large} />
      ))}
    </View>
  )
}

function TabRow({ tabs, current, width, compact }) {
  const { t, go, p } = useStudy()
  const index = tabs.findIndex(([key]) => key === current)
  const ActiveIcon = tabs[index]?.[1]
  const position = useMotionValue(Math.max(0, index), { duration: 340 })
  const lift = useMotionValue(1, { from: 0, replay: index, duration: 420 })
  const inset = 10
  const step = (width - inset * 2) / tabs.length
  const scale = Math.min(step / 68, compact ? 0.75 : 1)
  const iconSize = Math.max(19, 22 * scale)
  const diameter = 46 * scale
  const iconY = 38 * scale
  const labelY = 54 * scale

  return (
    <View style={{ paddingHorizontal: inset }}>
      <View style={[StyleSheet.absoluteFill, {
        top: 16 * scale, borderRadius: 21 * scale,
        borderTopLeftRadius: 7 * scale, borderTopRightRadius: 7 * scale,
        backgroundColor: p.card, borderWidth: 1, borderColor: p.line,
      }]} />
      <View pointerEvents="none" style={{
        position: 'absolute', left: inset, right: inset, top: iconY - iconSize / 2, flexDirection: 'row',
      }}>
        {tabs.map(([key, Icon], i) => (
          <Animated.View key={key} style={{
            flex: 1, alignItems: 'center',
            opacity: !ActiveIcon ? 1 : position.interpolate({
              inputRange: [i - 0.7, i, i + 0.7], outputRange: [1, 0, 1], extrapolate: 'clamp',
            }),
          }}>
            <Icon size={iconSize} color={p.dim} strokeWidth={1.9} />
          </Animated.View>
        ))}
      </View>
      {/* Moving the cutout and button together keeps them aligned during rapid taps. */}
      {ActiveIcon && (
        <Animated.View pointerEvents="none" style={{
          position: 'absolute', left: inset, width: step, alignItems: 'center',
          transform: [{ translateX: Animated.multiply(position, step) }],
        }}>
          <View style={{ position: 'absolute', top: 14 * scale }}>
            <Svg width={72 * scale} height={40 * scale} viewBox="0 0 72 40" accessible={false}>
              <Path fill={p.page} stroke={p.line} strokeWidth={1 / scale}
                d="M0 2.5C12 2.5 2 38 36 38S60 2.5 72 2.5" />
            </Svg>
          </View>
          <Animated.View style={{
            width: diameter, height: diameter, borderRadius: diameter / 2,
            backgroundColor: p.action, alignItems: 'center', justifyContent: 'center',
            transform: [
              { translateY: lift.interpolate({ inputRange: [0, 0.55, 1], outputRange: [0, -4, 0] }) },
              { scale: lift.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0.9, 1.05, 1] }) },
            ],
          }}>
            <ActiveIcon size={iconSize + 1} color={p.onAccent} strokeWidth={2.25} />
          </Animated.View>
        </Animated.View>
      )}
      <View style={{ flexDirection: 'row' }}>
        {tabs.map(([key, , ...labels], i) => {
          const active = index === i
          const label = t(...labels)
          return (
            <Pressable key={key} accessibilityRole="button" accessibilityLabel={label}
              accessibilityState={{ selected: active }} aria-current={active ? 'page' : undefined}
              onPress={() => go(key)}
              style={({ pressed }) => ({
                flex: 1, paddingTop: labelY, paddingBottom: 8, alignItems: 'center',
                borderRadius: 18, backgroundColor: pressed && !active ? p.tint : 'transparent',
              })}>
              <Txt bold={active} size="caption" color={active ? p.accent : p.dim}
                style={{ textAlign: 'center' }}>{label}</Txt>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}
