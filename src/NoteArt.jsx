import React from 'react'
import Svg, { Circle, G, Path, Rect } from 'react-native-svg'

export default function NoteArt() {
  return (
    <Svg width={172} height={136} viewBox="0 0 200 160" accessible={false}>
      <Circle cx="99" cy="80" r="67" fill="#dcd7ff" opacity=".56" />
      <Path d="M20 52l3 8 8 3-8 3-3 8-3-8-8-3 8-3zM158 14l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#ffbb46" />
      <G transform="rotate(-10 100 80)">
        <Rect x="48" y="23" width="96" height="119" rx="11" fill="#5145b8" />
        <Rect x="52" y="23" width="89" height="114" rx="9" fill="#bcb3f6" />
        <Rect x="54" y="20" width="87" height="112" rx="8" fill="#fffdf2" />
        <Path d="M141 43h7v18h-7" fill="#ff9690" />
        <Path d="M141 66h7v18h-7" fill="#58c8af" />
        <Path d="M69 20v112" stroke="#f4caca" strokeWidth="1.6" />
        <Path d="M76 43h41" stroke="#8374d6" strokeWidth="7" strokeLinecap="round" />
        <Path d="M77 61h49M77 74h39M77 87h46M77 100h21" stroke="#cdc9df" strokeWidth="3" strokeLinecap="round" />
        {[36, 54, 72, 90, 108, 124].map(y => (
          <G key={y}>
            <Circle cx="58" cy={y} r="4" fill="#c1bce6" />
            <Path d={'M44 ' + y + 'h14'} stroke="#433780" strokeWidth="4" strokeLinecap="round" />
          </G>
        ))}
      </G>
      <G transform="rotate(35 142 95)">
        <Rect x="134" y="42" width="17" height="83" rx="3" fill="#ffb643" />
        <Path d="M139 56v68" stroke="#ffe393" strokeWidth="6" />
        <Rect x="134" y="38" width="17" height="14" rx="4" fill="#f68d9a" />
        <Path d="M134 50h17v8h-17z" fill="#7266c7" />
        <Path d="M134 124h17l-8.5 19z" fill="#f5c994" />
        <Path d="M139 135h7l-3.5 8z" fill="#342576" />
      </G>
    </Svg>
  )
}
