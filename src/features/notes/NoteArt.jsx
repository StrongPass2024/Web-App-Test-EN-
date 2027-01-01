import { useStudy } from '../../components/ui'
import React from 'react'
import Svg, { Circle, G, Path, Rect } from 'react-native-svg'

export default function NoteArt() {
  const { p } = useStudy()
  return (
    <Svg width={130} height={104} viewBox="0 0 200 160" accessible={false}>
      <Circle cx="99" cy="80" r="67" fill={p.rose} opacity=".56" />
      <Path d="M20 52l3 8 8 3-8 3-3 8-3-8-8-3 8-3zM158 14l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill={p.sparkle} />
      <G transform="rotate(-10 100 80)">
        <Rect x="48" y="23" width="96" height="119" rx="11" fill={p.binding} />
        <Rect x="52" y="23" width="89" height="114" rx="9" fill={p.accent} />
        <Rect x="54" y="20" width="87" height="112" rx="8" fill={p.paper} />
        <Path d="M141 43h7v18h-7" fill={p.accent} />
        <Path d="M141 66h7v18h-7" fill={p.leafInk} />
        <Path d="M69 20v112" stroke={p.paperEdge} strokeWidth="1.6" />
        <Path d="M76 43h41" stroke={p.binding} strokeWidth="7" strokeLinecap="round" />
        <Path d="M77 61h49M77 74h39M77 87h46M77 100h21" stroke={p.paperLine} strokeWidth="3" strokeLinecap="round" />
        {[36, 54, 72, 90, 108, 124].map(y => (
          <G key={y}>
            <Circle cx="58" cy={y} r="4" fill={p.paperEdge} />
            <Path d={'M44 ' + y + 'h14'} stroke={p.binding} strokeWidth="4" strokeLinecap="round" />
          </G>
        ))}
      </G>
      <G transform="rotate(35 142 95)">
        <Rect x="134" y="42" width="17" height="83" rx="3" fill={p.sparkle} />
        <Path d="M139 56v68" stroke={p.paper} strokeWidth="6" />
        <Rect x="134" y="38" width="17" height="14" rx="4" fill={p.accent} />
        <Path d="M134 50h17v8h-17z" fill={p.binding} />
        <Path d="M134 124h17l-8.5 19z" fill={p.paperEdge} />
        <Path d="M139 135h7l-3.5 8z" fill={p.binding} />
      </G>
    </Svg>
  )
}
