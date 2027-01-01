import { useStudy } from './ui'
import React from 'react'
import Svg, { G, Path, Rect, Circle, Ellipse, Line, Text as Letter } from 'react-native-svg'
export default function BookArt({ height = 206 }) {
  const { p } = useStudy()
  return (
    <Svg width="100%" height={height} viewBox="0 0 380 215" accessible={false}>
      <G fill="none" stroke={p.accent} strokeWidth="1">
        <Ellipse cx="194" cy="112" rx="158" ry="56" transform="rotate(-18 194 112)" />
        <Ellipse
          cx="200"
          cy="110"
          rx="169"
          ry="66"
          transform="rotate(-18 200 110)"
          strokeDasharray="3 8"
        />
      </G>
      <G fill={p.sparkle}>
        <Path d="m63 38 3 9 9 3-9 3-3 9-3-9-9-3 9-3zM307 143l2 6 7 2-7 2-2 7-2-7-7-2 7-2z" />
        <Circle cx="319" cy="79" r="3" />
        <Circle cx="88" cy="163" r="2" />
      </G>
      <G transform="rotate(-13 185 101)">
        <Path
          d="M67 47Q125 26 182 52Q224 28 292 45L292 164Q237 151 184 179Q133 151 69 166Z"
          fill={p.binding}
          stroke={p.binding}
          strokeWidth="4"
        />
        <Path
          d="M64 40Q124 19 181 46Q224 22 290 38L290 155Q232 144 182 172Q132 144 65 157Z"
          fill={p.paperEdge}
        />
        <Path d="M63 34Q124 15 181 41L181 164Q131 137 64 149Z" fill={p.paper} />
        <Path d="M181 41Q225 18 287 31L287 147Q232 138 181 164Z" fill={p.paper} />
        <Path d="M181 42v121" stroke={p.paperEdge} strokeWidth="3" />
        <Path
          d="M80 57Q117 45 160 61M80 65q39-10 68 2"
          fill="none"
          stroke={p.paperLine}
          strokeWidth="3"
        />
        <Letter x="79" y="105" fontSize="40" fontWeight="bold" fontFamily="Georgia" fill={p.binding}>
          Aa
        </Letter>
        <Path
          d="M80 116q41-10 75 5M80 126q29-8 54 0"
          fill="none"
          stroke={p.paperLine}
          strokeWidth="3"
        />
        {[0, 1, 2, 3].map((n) => (
          <G key={n} transform={'translate(0 ' + n * 18 + ')'}>
            <Rect x="198" y="54" width="8" height="8" rx="2" fill={p.leaf} />
            <Path d="m199 57 3 3 6-9" stroke={p.leafInk} strokeWidth="2" fill="none" />
            <Path d="M214 55q23-5 48-2" stroke={p.paperLine} strokeWidth="3" fill="none" />
          </G>
        ))}
        <Path d="M250 29l15 1v39l-7-5-8 8z" fill={p.accent} />
      </G>
      <G transform="rotate(27 295 119)">
        <Rect x="290" y="46" width="13" height="97" rx="3" fill={p.sparkle} />
        <Rect x="290" y="44" width="13" height="10" rx="3" fill={p.accent} />
        <Path d="M290 55h13v6h-13z" fill={p.paperEdge} />
        <Path d="M290 143h13l-6.5 16z" fill={p.paperEdge} />
        <Path d="m294 154 2.5 6 2.5-6z" fill={p.binding} />
        <Line x1="294" x2="294" y1="63" y2="141" stroke={p.paper} strokeWidth="3" />
      </G>
    </Svg>
  )
}
