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
// Shared by the app shell, standard components and custom editors.
export function getMetrics(wide, largeText) {
  const scale = largeText ? 2 : 1
  const type = {
    title: wide ? 24 : 21,
    section: wide ? 18 : 16,
    subtitle: wide ? 16 : 15,
    body: 14,
    label: 13,
    caption: 12,
  }
  const iconSize = wide ? 34 : 36
  const controlRadius = 8
  return {
    scale, type,
    page: { maxWidth: 1080, padding: wide ? 18 : 12, gap: wide ? 12 : 10 },
    card: { borderRadius: 12, padding: wide ? 14 : 12 },
    controlHeight: wide ? 38 : 40,
    controlRadius,
    iconButton: { width: iconSize, height: iconSize, borderRadius: controlRadius },
    fieldText: { fontFamily: font(), fontSize: type.body * scale, lineHeight: type.body * scale * 1.5 },
  }
}
export function Txt({ children, size = 'body', bold = false, color, style, ...rest }) {
  const { p, ui } = useStudy()
  const fontSize = (typeof size === 'number' ? size : ui.type[size]) * ui.scale
  return (
    <Text
      {...rest}
      style={[
        {
          fontSize,
          maxWidth: '100%',
          ...(Platform.OS==='web' && {overflowWrap:'anywhere'}),
          lineHeight: Math.ceil(fontSize * (size === 'title' ? 1.25 : 1.5)),
          fontFamily: font(bold),
          color: color || p.ink,
          fontWeight: bold ? '700' : '400',
        },
        style,
      ]}
    >
      {children}
    </Text>
  )
}
export function Heading({ title, sub, action }) {
  return (
    <View style={{ gap: 2, marginBottom: 2 }}>
      <View style={{flexDirection:'row', flexWrap:'wrap', alignItems:'center', justifyContent:'space-between', gap:6}}>
        <Txt accessibilityRole="header" size="title" bold>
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
    <Txt color={p.dim} size="label" {...rest}>
      {children}
    </Txt>
  )
}
export function Card({ children, style, className = '' }) {
  const { p, ui } = useStudy()
  return (
    <View
      className={className}
      style={[ui.card, { borderWidth: 1, borderColor: p.line, backgroundColor: p.card, gap: 10 }, style]}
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
  const { p, ui } = useStudy()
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
          minHeight: ui.controlHeight,
          minWidth: ui.controlHeight,
          paddingHorizontal: 10,
          paddingVertical: 6,
          borderRadius: ui.controlRadius,
          borderWidth: 1,
          borderColor: primary ? '#5147c7' : selected || hovered ? p.brand : p.line,
          backgroundColor: primary ? (hovered ? '#4439b4' : '#5147c7') : selected ? p.tint : p.card,
          opacity: disabled ? 0.45 : pressed ? 0.72 : 1,
        },
        style,
      ]}
    >
      {Icon && <Icon size={16} color={ink} />}
      <Txt size="label" color={ink} bold style={{ flexShrink: 1, textAlign:'center' }}>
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
  const { p, ui } = useStudy()
  return (
    <View className="gap-1">
      <Txt bold size="label">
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
          borderRadius: ui.controlRadius,
          ...ui.fieldText,
          paddingHorizontal: 10,
          paddingVertical: 6,
          minHeight: props.multiline ? 100 : ui.controlHeight,
          textAlignVertical: props.multiline ? 'top' : 'center',
        }}
      />
    </View>
  )
}
export function LinkGrid({ children }) {
  const { wide, state } = useStudy()
  const columns = wide && !state.preferences.largeText
  return <View style={{flexDirection:'row',flexWrap:'wrap',gap:10}}>
    {React.Children.map(children, child => child && (
      <View style={{flexBasis:columns?'48%':'100%',flexGrow:1}}>{child}</View>
    ))}
  </View>
}
export function LinkRow({ title, detail, onPress, icon: Icon = ArrowRight, accent, order }) {
  const { p, ui } = useStudy()
  const row = (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      dataSet={Platform.OS === 'web' ? { motion: 'link' } : undefined}
      className="flex-row items-center gap-2.5"
      style={({ pressed, hovered }) => ({
        backgroundColor: pressed ? p.tint : p.card,
        paddingVertical: 8, paddingHorizontal: ui.card.padding, borderRadius: ui.card.borderRadius,
        flexGrow: 1,
        borderWidth: 1,
        borderColor: hovered ? p.brand : p.line,
      })}
    >
      <View className="rounded-lg p-2" style={{ backgroundColor: p.tint }}>
        <Icon color={accent || p.brand} size={17} />
      </View>
      <View className="flex-1">
        <Txt bold size="subtitle">
          {title}
        </Txt>
        {detail && <Muted size="caption">{detail}</Muted>}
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
    layout: true, initial: 0, duration: 420,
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
