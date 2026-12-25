import React, { createContext, useContext } from 'react'
import { useMotionValue, Reveal } from './Motion'
import { Animated, Platform, Pressable, Text, TextInput, View } from 'react-native'
import { ArrowRight, ChevronRight } from 'lucide-react-native'
export const StudyContext = createContext(null)
export const useStudy = () => useContext(StudyContext)
export const light = {
  page: '#f7f7fc',
  card: '#ffffff',
  ink: '#25263f',
  dim: '#62647b',
  line: '#dedfeb',
  brand: '#5044c5',
  tint: '#eceaff',
  input: '#fafaff',
}
export const night = {
  page: '#181928',
  card: '#222337',
  ink: '#f5f3ff',
  dim: '#b8b7cc',
  line: '#434358',
  brand: '#bbb3ff',
  tint: '#35304c',
  input: '#2b2b41',
}
export const font = (bold = false) => Platform.OS === 'web'
  ? '"Noto Sans Lao", "Noto Sans Thai", "Lao UI", "Phetsarath OT", sans-serif'
  : bold ? 'FolioBold' : 'Folio'
export function Txt({ children, size = 16, bold = false, color, style, ...rest }) {
  const { p,state } = useStudy()
  const scale=state.preferences.largeText?2:1
  return (
    <Text
      {...rest}
      style={[
        {
          fontSize: size*scale,
          maxWidth: '100%',
          ...(Platform.OS==='web' && {overflowWrap:'anywhere'}),
          lineHeight: Math.ceil(size * scale * 1.52),
          fontFamily: font(bold),
          color: color || p.ink,
          fontWeight: bold ? '700' : '400',
        },
        style,
        scale===2 && {lineHeight:Math.ceil(size * scale * 1.52)},
      ]}
    >
      {children}
    </Text>
  )
}
export function Heading({ title, sub }) {
  return (
    <View className="gap-1 mb-3">
      <Txt accessibilityRole="header" size={31} bold>
        {title}
      </Txt>
      {sub && <Muted>{sub}</Muted>}
    </View>
  )
}
export function Muted({ children, ...rest }) {
  const { p } = useStudy()
  return (
    <Txt color={p.dim} size={14} {...rest}>
      {children}
    </Txt>
  )
}
export function Card({ children, style, className = '' }) {
  const { p } = useStudy()
  return (
    <View
      className={'rounded-3xl p-5 gap-3 ' + className}
      style={[{ borderWidth: 1, borderColor: p.line, backgroundColor: p.card }, style]}
    >
      {children}
    </View>
  )
}
export function Btn({
  children,
  onPress,
  primary = false,
  selected,
  disabled = false,
  icon: Icon,
  style,
  label,
}) {
  const { p } = useStudy()
  const ink = primary ? '#fff' : selected ? p.brand : p.ink
  return (
    <Pressable
      accessibilityRole="button"
      aria-pressed={Platform.OS==='web' ? selected : undefined}
      accessibilityLabel={label}
      accessibilityState={{ disabled, ...(selected!==undefined && { selected }) }}
      disabled={disabled}
      onPress={onPress}
      className="flex-row gap-2 items-center justify-center rounded-2xl px-4 py-2.5"
      style={({ pressed }) => [
        {
          maxWidth:'100%',
          minHeight: 44,
          borderWidth: 1,
          borderColor: primary ? '#5147c7' : selected ? p.brand : p.line,
          backgroundColor: primary ? '#5147c7' : selected ? p.tint : p.card,
          opacity: disabled ? 0.45 : pressed ? 0.72 : 1,
        },
        style,
      ]}
    >
      {Icon && <Icon size={17} color={ink} />}
      <Txt size={14} color={ink} bold style={{ flexShrink: 1 }}>
        {children}
      </Txt>
    </Pressable>
  )
}
export function Row({ children }) {
  return <View className="flex-row flex-wrap items-center gap-2">{children}</View>
}
export function Input({ label, ...props }) {
  const { p,state } = useStudy()
  return (
    <View className="gap-1">
      <Txt bold size={14}>
        {label}
      </Txt>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={p.dim}
        {...props}
        style={{
          color: p.ink,
          backgroundColor: p.input,
          borderWidth: 1,
          borderColor: p.line,
          borderRadius: 13,
          fontFamily: font(),
          fontSize: state.preferences.largeText?32:16,
          padding: 12,
          minHeight: props.multiline ? 136 : 43,
          textAlignVertical: props.multiline ? 'top' : 'center',
        }}
      />
    </View>
  )
}
export function LinkRow({ title, detail, onPress, icon: Icon = ArrowRight, accent, order }) {
  const { p } = useStudy()
  const row = (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      className="flex-row items-center gap-3 p-4 rounded-2xl"
      style={({ pressed }) => ({
        backgroundColor: pressed ? p.tint : p.card,
        borderWidth: 1,
        borderColor: p.line,
      })}
    >
      <View className="rounded-xl p-2" style={{ backgroundColor: p.tint }}>
        <Icon color={accent || p.brand} size={19} />
      </View>
      <View className="flex-1">
        <Txt bold size={16}>
          {title}
        </Txt>
        {detail && <Muted size={13}>{detail}</Muted>}
      </View>
      <ChevronRight size={16} color={p.dim} />
    </Pressable>
  )
  return order >= 0 && order < 5 ? (
    <Reveal kind="slide" delay={order * 36}>
      {row}
    </Reveal>
  ) : (
    row
  )
}
export function Bar({ value, total }) {
  const { p } = useStudy()
  const fraction = useMotionValue(Math.min(1, Math.max(0, value / Math.max(1, total))), {
    layout: true,
  })
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: total, now: value }}
      className="h-2 overflow-hidden rounded-full"
      style={{ backgroundColor: p.tint }}
    >
      <Animated.View
        style={{
          height: '100%',
          borderRadius: 99,
          backgroundColor: '#5147cb',
          width: fraction.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
        }}
      />
    </View>
  )
}
