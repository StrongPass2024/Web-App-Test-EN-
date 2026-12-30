import { Platform } from 'react-native'

// Web follows the document theme, including content rendered in modal portals.
// React Native needs concrete colors in place of CSS custom properties.
function palette(night) {
  const color = (name, day, dark = day) => Platform.OS === 'web' ? 'var(--' + name + ')' : night ? dark : day
  return {
    page: color('bg', '#FAF7F4', '#141210'),
    card: color('surface', '#FFFFFF', '#1E1B18'),
    input: color('surface-2', '#F2ECE6', '#292521'),
    hover: color('surface-hover', '#EAE2DA', '#332E29'),
    line: color('border', '#E6DDD4', '#3B352F'),
    ink: color('text', '#1F1A17', '#F7F3EE'),
    dim: color('text-muted', '#695F58', '#B5AAA0'),
    accent: color('accent', '#E85D3F', '#FB7B5C'),
    accentHover: color('accent-hover', '#D14A2E', '#FC9379'),
    tint: color('accent-soft', '#FFF0EC', 'rgba(251,123,92,0.16)'),
    onAccent: color('accent-text', '#FFFFFF', '#1F1411'),
    success: color('success', '#15803D', '#4ADE80'),
    successSoft: color('success-soft', '#F0FDF4', '#142E20'),
    warning: color('warning', '#C2410C', '#FBBF24'),
    danger: color('danger', '#B91C1C', '#F87171'),
    dangerSoft: color('danger-soft', '#FEF2F2', '#361D20'),
    brand: color('accent-ink', '#AA321C', '#FB7B5C'),
    action: color('action', '#C84329', '#FB7B5C'),
    actionHover: color('action-hover', '#AF341E', '#FC9379'),
    leaf: color('leaf', '#E1F2E3', '#183526'),
    leafInk: color('leaf-ink', '#215B39', '#9FE1AC'),
    sage: color('sage', '#DDEEE0', '#22372B'),
    sageInk: color('sage-ink', '#285839', '#B4EAC2'),
    sky: color('sky', '#E3EFF6', '#1D3244'),
    skyInk: color('sky-ink', '#325674', '#A8D6F7'),
    blue: color('blue', '#E0E9F6', '#25334B'),
    blueInk: color('blue-ink', '#284A76', '#B2D5FF'),
    peach: color('peach', '#FFE4D9', '#442923'),
    peachInk: color('peach-ink', '#8D311D', '#FFB8A3'),
    plum: color('plum', '#F3E3EB', '#402838'),
    plumInk: color('plum-ink', '#763254', '#F6BEDD'),
    honey: color('honey', '#FFEFCE', '#3D2D1E'),
    honeyInk: color('honey-ink', '#75410C', '#FFD699'),
    scrim: color('scrim', 'rgba(31,20,17,0.46)', 'rgba(10,8,7,0.70)'),
    paper: color('paper', '#FFFAF3'),
    paperEdge: color('paper-edge', '#F3C497'),
    binding: color('binding', '#81311F', '#812D20'),
    gold: color('gold', '#F6AA45'),
    paperLine: color('paper-line', '#CCA788'),
    hero: color('hero', '#FFE6DA', '#3E261F'),
    heroDetail: color('hero-detail', 'rgba(232,93,63,0.08)', 'rgba(251,123,92,0.07)'),
  }
}
export const light = palette(false)
export const night = palette(true)
