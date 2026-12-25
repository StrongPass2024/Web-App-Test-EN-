import React, { createContext, useContext } from 'react'
import { useMotionValue, Reveal } from './Motion'
import { Animated, Platform, Pressable, Text, TextInput, View } from 'react-native'
import { ArrowRight, ChevronRight } from 'lucide-react-native'
import { levels } from './standards'
export const StudyContext = createContext(null)
export const useStudy = () => useContext(StudyContext)
export const light = {
  page: '#f6f7fc',
  card: '#ffffff',
  ink: '#20223e',
  dim: '#5f6480',
  line: '#dfe2ef',
  brand: '#5042bf',
  tint: '#eeecff',
  input: '#f9faff',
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
export function Txt({ children, size = 15, bold = false, color, style, ...rest }) {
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
export function Heading({ title, sub, action }) {
  const { wide } = useStudy()
  return (
    <View style={{ gap: 2, marginBottom: 2 }}>
      <View style={{flexDirection:'row', flexWrap:'wrap', alignItems:'center', justifyContent:'space-between', gap:6}}>
        <Txt accessibilityRole="header" size={wide ? 25 : 22} bold>
          {title}
        </Txt>
        {action}
      </View>
      {sub && <Muted>{sub}</Muted>}
    </View>
  )
}
export function Muted({ children, ...rest }) {
  const { p } = useStudy()
  return (
    <Txt color={p.dim} size={13} {...rest}>
      {children}
    </Txt>
  )
}
export function Card({ children, style, className = '' }) {
  const { p, wide } = useStudy()
  return (
    <View
      className={className}
      style={[{ borderWidth: 1, borderColor: p.line, backgroundColor: p.card,
        borderRadius: 16, padding: wide ? 16 : 13, gap: 10 }, style]}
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
  const { p, wide } = useStudy()
  const ink = primary ? '#fff' : selected ? p.brand : p.ink
  return (
    <Pressable
      accessibilityRole="button"
      aria-pressed={Platform.OS==='web' ? selected : undefined}
      accessibilityLabel={label}
      accessibilityState={{ disabled, ...(selected!==undefined && { selected }) }}
      disabled={disabled}
      onPress={onPress}
      className="flex-row gap-1.5 items-center justify-center"
      style={({ pressed, hovered }) => [
        {
          maxWidth:'100%',
          minHeight: wide ? 37 : 44,
          minWidth: wide ? 37 : 44,
          paddingHorizontal: wide ? 12 : 10,
          paddingVertical: 6,
          borderRadius: 10,
          borderWidth: 1,
          borderColor: primary ? '#5147c7' : selected || hovered ? p.brand : p.line,
          backgroundColor: primary ? (hovered ? '#4439b4' : '#5147c7') : selected ? p.tint : p.card,
          opacity: disabled ? 0.45 : pressed ? 0.72 : 1,
        },
        style,
      ]}
    >
      {Icon && <Icon size={16} color={ink} />}
      <Txt size={13} color={ink} bold style={{ flexShrink: 1, textAlign:'center' }}>
        {children}
      </Txt>
    </Pressable>
  )
}
export function Row({ children }) {
  return <View className="flex-row flex-wrap items-center gap-1.5" style={{maxWidth:'100%'}}>{children}</View>
}
export function LevelFilter({ value, onChange, options = levels }) {
  const { t, wide, state } = useStudy()
  const compact = !wide && !state.preferences.largeText
  const all = t('ທຸກລະດັບ', 'All levels')
  return <View style={{flexDirection:'row', flexWrap:'wrap', gap:compact?3:6}}>
    {['', ...options].map(level =>
      <Btn key={level} selected={level === value} label={level || all} onPress={() => onChange(level)}
        style={compact ? {flex:level ? 1 : 1.65, minWidth:0, paddingHorizontal:2} : undefined}>
        {level || (compact ? t('ທັງໝົດ','All') : all)}
      </Btn>
    )}
  </View>
}
export function Input({ label, ...props }) {
  const { p,state,wide } = useStudy()
  return (
    <View className="gap-1">
      <Txt bold size={13}>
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
          borderRadius: 10,
          fontFamily: font(),
          fontSize: state.preferences.largeText?32:16,
          paddingHorizontal: 11,
          paddingVertical: 8,
          minHeight: props.multiline ? 116 : wide ? 40 : 44,
          textAlignVertical: props.multiline ? 'top' : 'center',
        }}
      />
    </View>
  )
}
export function LinkGrid({ children }) {
  const { wide, state } = useStudy()
  const columns = wide && !state.preferences.largeText
  return <View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',rowGap:9}}>
    {React.Children.map(children, child => child && (
      <View style={{width:columns?'49.5%':'100%'}}>{child}</View>
    ))}
  </View>
}
export function LinkRow({ title, detail, onPress, icon: Icon = ArrowRight, accent, order }) {
  const { p } = useStudy()
  const row = (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      className="flex-row items-center gap-2.5"
      style={({ pressed, hovered }) => ({
        backgroundColor: pressed ? p.tint : p.card, minHeight: 52,
        paddingVertical: 10, paddingHorizontal: 12, borderRadius: 14,
        flexGrow: 1,
        borderWidth: 1,
        borderColor: hovered ? p.brand : p.line,
      })}
    >
      <View className="rounded-xl p-2" style={{ backgroundColor: p.tint }}>
        <Icon color={accent || p.brand} size={17} />
      </View>
      <View className="flex-1">
        <Txt bold size={15}>
          {title}
        </Txt>
        {detail && <Muted size={12}>{detail}</Muted>}
      </View>
      <ChevronRight size={16} color={p.dim} />
    </Pressable>
  )
  return order >= 0 && order < 5 ? (
    <Reveal kind="slide" delay={order * 36} style={{flexGrow:1}}>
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
      className="h-1.5 overflow-hidden rounded-full"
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
