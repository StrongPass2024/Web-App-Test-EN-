import React, { createContext, useContext, useState } from 'react'
import { useMotionValue, Reveal } from './Motion'
import { Animated, Platform, Pressable, Text, TextInput, View } from 'react-native'
import { ArrowRight, ChevronRight, Search } from 'lucide-react-native'
import { levels } from '../core/standards'
export const StudyContext = createContext(null)
export const useStudy = () => useContext(StudyContext)
export { light, night } from './theme'
export const font = (bold = false) => Platform.OS === 'web'
  ? 'var(--font)'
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
  const controlRadius = Platform.OS === 'web' ? 'var(--radius-control)' : 12
  return {
    scale, type,
    page: { maxWidth: 1080, padding: wide ? 18 : 12, gap: wide ? 12 : 10 },
    card: { borderRadius: Platform.OS === 'web' ? 'var(--radius-card)' : 16, padding: wide ? 14 : 12 },
    controlHeight: wide ? 38 : 40,
    controlRadius,
    iconButton: { width: iconSize, height: iconSize, borderRadius: controlRadius },
    fieldText: { fontFamily: font(), fontSize: type.body * scale, lineHeight: Math.ceil(type.body * scale * 1.65) },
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
          lineHeight: Math.ceil(fontSize * 1.65),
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
      dataSet={Platform.OS === 'web' ? { card: 'true' } : undefined}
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
  color,
  live,
  style,
  label,
  level,
}) {
  const { p, ui } = useStudy()
  const tone = level && levelTone(p, level)
  const ink = primary ? p.onAccent : tone ? tone.ink : selected ? p.brand : p.ink
  return (
    <Pressable
      accessibilityRole="button"
      dataSet={primary && Platform.OS === 'web' ? { primary: 'true' } : undefined}
      aria-pressed={Platform.OS==='web' ? selected : undefined}
      accessibilityLabel={label}
      accessibilityLiveRegion={live}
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
          borderRadius: tone ? 999 : ui.controlRadius,
          borderWidth: 1,
          borderColor: primary ? 'transparent' : selected ? ink : hovered ? p.accent : p.line,
          backgroundColor: primary ? (hovered || pressed ? p.actionHover : p.action)
            : tone ? tone.bg : selected ? p.tint : hovered || pressed ? p.hover : p.input,
          ...(disabled && { backgroundColor: p.input, borderColor: p.line }),
        },
        style,
      ]}
    >
      {Icon && <Icon size={16} color={color || (disabled ? p.dim : ink)} />}
      <Txt size="label" color={color || (disabled ? p.dim : ink)} bold style={{ flexShrink: 1, textAlign:'center' }}>
        {children}
      </Txt>
    </Pressable>
  )
}
export function Row({ children }) {
  return <View className="flex-row flex-wrap items-center gap-1.5" style={{maxWidth:'100%'}}>{children}</View>
}
const levelTones = { A1: 'leaf', A2: 'sage', B1: 'sky', B2: 'blue', C1: 'plum', C2: 'rose' }
function levelTone(p, level) {
  const name = levelTones[level]
  return name ? { bg: p[name], ink: p[name + 'Ink'] } : { bg: p.tint, ink: p.brand }
}

export function LevelBadge({ level }) {
  const { p } = useStudy()
  const tone = levelTone(p, level)
  return <View style={{ alignSelf: 'center', paddingHorizontal: 8, paddingVertical: 2,
    borderRadius: 999, backgroundColor: tone.bg }}>
    <Txt bold size="caption" color={tone.ink}>{level}</Txt>
  </View>
}

export function LevelFilter({ value, onChange, options = levels }) {
  const { t, wide, state } = useStudy()
  const compact = !wide && !state.preferences.largeText
  const all = t('ທຸກລະດັບ', 'All levels')
  return <View style={{flexDirection:'row', flexWrap:'wrap', gap:compact?3:6}}>
    {['', ...options].map(level =>
      <Btn key={level} level={level} selected={level === value} label={level || all} onPress={() => onChange(level)}
        style={compact ? {flex:level ? 1 : 1.65, minWidth:0, paddingHorizontal:2} : undefined}>
        {level || (compact ? t('ທັງໝົດ','All') : all)}
      </Btn>
    )}
  </View>
}
export function Input({ label, search = false, ...props }) {
  const { p, ui } = useStudy()
  const [focused, setFocused] = useState(false)
  return (
    <View className="gap-1">
      <Txt bold size="label">
        {label}
      </Txt>
      <View style={{ justifyContent: 'center' }}>
      <TextInput
        accessibilityLabel={label}
        placeholder={search ? label : undefined}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholderTextColor={p.dim}
        {...props}
        style={{
          color: p.ink,
          backgroundColor: p.card,
          borderWidth: 1,
          borderColor: focused ? p.accent : p.line,
          borderRadius: ui.controlRadius,
          ...ui.fieldText,
          paddingLeft: search ? 38 : 10,
          paddingRight: 10,
          paddingVertical: 6,
          minHeight: props.multiline ? 100 : ui.controlHeight,
          textAlignVertical: props.multiline ? 'top' : 'center',
        }}
      />
      {search && <View pointerEvents="none" style={{ position: 'absolute', left: 12 }}>
        <Search size={17} color={focused ? p.brand : p.dim} />
      </View>}
      </View>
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
export function LinkRow({ title, subtitle, level, detail, onPress, icon: Icon = ArrowRight, accent, order }) {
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
        {subtitle && <Muted>{subtitle}</Muted>}
        {detail && <Row>{level && <LevelBadge level={level} />}<Muted size="caption" style={{ flexShrink: 1 }}>{detail}</Muted></Row>}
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
          backgroundColor: p.accent,
          width: fraction.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
        }}
      />
    </View>
  )
}
