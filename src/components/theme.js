import { Platform } from 'react-native'

// Web follows the document theme, including content rendered in modal portals.
// React Native needs concrete colors in place of CSS custom properties.
function palette(night) {
  const color = (name, day, dark = day) => Platform.OS === 'web' ? 'var(--' + name + ')' : night ? dark : day
  return {
    page: color('bg', '#F7F6FC', '#12101A'),
    card: color('surface', '#FFFFFF', '#1B1826'),
    input: color('surface-2', '#EFEBF8', '#262235'),
    hover: color('surface-hover', '#E5DFF4', '#312C43'),
    line: color('border', '#DFD9EE', '#36304A'),
    ink: color('text', '#1E1B2E', '#F4F2FA'),
    dim: color('text-muted', '#635E7A', '#ABA5C4'),
    accent: color('accent', '#6D4AFF', '#A78BFA'),
    accentHover: color('accent-hover', '#5B38EB', '#C4B5FD'),
    tint: color('accent-soft', '#EFEBFF', 'rgba(167, 139, 250, 0.16)'),
    onAccent: color('accent-text', '#FFFFFF', '#1B1433'),
    success: color('success', '#15803D', '#4ADE80'),
    successSoft: color('success-soft', '#F0FDF4', '#142E20'),
    warning: color('warning', '#B45309', '#FBBF24'),
    danger: color('danger', '#B91C1C', '#F87171'),
    dangerSoft: color('danger-soft', '#FEF2F2', '#361D2A'),
    leaf: color('leaf', '#E1F9EF', '#143632'),
    leafInk: color('leaf-ink', '#166044', '#96F0C7'),
    sage: color('sage', '#D3F5EF', '#193936'),
    sageInk: color('sage-ink', '#115B57', '#8BE6DE'),
    sky: color('sky', '#E3F0FF', '#1E2E4A'),
    skyInk: color('sky-ink', '#294F8B', '#ADDBFF'),
    blue: color('blue', '#E5E7FF', '#2B2B51'),
    blueInk: color('blue-ink', '#3B418F', '#C3C9FF'),
    plum: color('plum', '#F1E5FF', '#36254F'),
    plumInk: color('plum-ink', '#643698', '#DCC0FF'),
    rose: color('rose', '#FCE5F3', '#47233D'),
    roseInk: color('rose-ink', '#8D2D66', '#FFC1E8'),
    honey: color('honey', '#FFF8D9', '#352B1E'),
    honeyInk: color('honey-ink', '#72500F', '#FFE29A'),
    scrim: color('scrim', 'rgba(25, 20, 52, 0.44)', 'rgba(8, 6, 20, 0.72)'),
    paper: color('paper', '#FDFCFF'),
    paperEdge: color('paper-edge', '#C6BCFA'),
    binding: color('binding', '#49349B'),
    paperLine: color('paper-line', '#ADA0D7'),
    sparkle: color('sparkle', '#8B6CEC', '#CAB7FF'),
    hero: color('hero', '#EAE5FF', '#2C2349'),
    heroDetail: color('hero-detail', 'rgba(109, 74, 255, 0.07)', 'rgba(167, 139, 250, 0.09)'),
    brand: color('accent-ink', '#5B38EB', '#C4B5FD'),
    action: color('action', '#6D4AFF', '#A78BFA'),
    actionHover: color('action-hover', '#5B38EB', '#C4B5FD'),
  }
}
export const light = palette(false)
export const night = palette(true)
